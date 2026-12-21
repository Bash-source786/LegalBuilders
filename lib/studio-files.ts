export type StudioFile = { path: string; content: string };

export class RequestBodyTooLargeError extends Error {
  constructor() {
    super("request_body_too_large");
    this.name = "RequestBodyTooLargeError";
  }
}

export async function readJsonBody(request: Request, maxBytes: number): Promise<unknown> {
  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
    throw new RequestBodyTooLargeError();
  }

  const reader = request.body?.getReader();
  if (!reader) throw new Error("empty_request_body");

  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel();
        throw new RequestBodyTooLargeError();
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const bytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return JSON.parse(new TextDecoder().decode(bytes));
}

export function isSafeStudioPath(value: unknown): value is string {
  if (
    typeof value !== "string" ||
    value.length < 1 ||
    value.length > 180 ||
    value !== value.trim() ||
    value.startsWith("/") ||
    /^[a-zA-Z]:/.test(value) ||
    value.includes("\\") ||
    /[\u0000-\u001f\u007f]/.test(value)
  ) return false;

  const segments = value.split("/");
  return !segments.some(segment => !segment || segment === "." || segment === "..");
}

export function isSafeGeneratedStudioPath(value: unknown): value is string {
  if (!isSafeStudioPath(value)) return false;
  const filename = value.split("/").pop()!.toLowerCase();
  if (
    filename === ".env" ||
    (/^\.env\./.test(filename) && filename !== ".env.example") ||
    /\.(pem|key|p8|p12|pfx|jks)$/i.test(filename) ||
    filename === "id_rsa" ||
    filename === "id_ed25519"
  ) return false;
  return true;
}

export function validateStudioFiles(value: unknown): StudioFile[] | null {
  if (!Array.isArray(value) || value.length > 100) return null;
  const files: StudioFile[] = [];
  const paths = new Set<string>();
  let totalBytes = 0;
  const encoder = new TextEncoder();

  for (const file of value) {
    if (!file || !isSafeStudioPath(file.path) || typeof file.content !== "string") return null;
    const canonicalPath = file.path.toLowerCase();
    if (paths.has(canonicalPath)) return null;
    paths.add(canonicalPath);

    const pathBytes = encoder.encode(file.path).byteLength;
    const contentBytes = encoder.encode(file.content).byteLength;
    if (contentBytes > 100_000) return null;
    totalBytes += pathBytes + contentBytes;
    if (totalBytes > 450_000) return null;

    files.push({ path: file.path, content: file.content });
  }

  // Match the database's JSONB text-size constraint, including escaping overhead.
  if (encoder.encode(JSON.stringify(files)).byteLength > 450_000) return null;
  return files;
}

export function parseGeneratedStudioFiles(
  output: string,
  maxFiles: number,
  maxBytes: number,
): StudioFile[] | null {
  if (new TextEncoder().encode(output).byteLength > maxBytes * 6) return null;
  const cleaned = output.trim().replace(/^\x60{3}(?:json)?\s*/i, "").replace(/\s*\x60{3}$/i, "");
  let parsed: any;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    return null;
  }

  if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.files) || parsed.files.length > maxFiles) {
    return null;
  }

  const paths = new Set<string>();
  const files: StudioFile[] = [];
  let totalBytes = 0;
  const encoder = new TextEncoder();

  for (const file of parsed.files) {
    if (!file || !isSafeGeneratedStudioPath(file.path) || typeof file.content !== "string") return null;
    const canonicalPath = file.path.toLowerCase();
    if (paths.has(canonicalPath)) return null;
    paths.add(canonicalPath);

    totalBytes += encoder.encode(file.content).byteLength;
    if (totalBytes > maxBytes) return null;
    files.push({ path: file.path, content: file.content });
  }

  return files;
}
