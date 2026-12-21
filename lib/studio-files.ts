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

const SECRET_FILE_NAMES = new Set([
  ".env", ".npmrc", ".pypirc", ".netrc", "credentials", "credentials.json",
  "secrets", "secrets.json", "secrets.yaml", "secrets.yml",
  "service-account.json", "firebase-adminsdk.json", "dockerconfig.json",
  ".dockerconfigjson", "id_rsa", "id_ed25519"
]);

const LIKELY_SECRET_PATTERNS = [
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/i,
  /\bsk-(?:proj|ant)-[A-Za-z0-9_-]{20,}\b/i,
  /\bsk_(?:live|test)_[A-Za-z0-9]{20,}\b/i,
  /\bgh[pousr]_[A-Za-z0-9]{20,}\b/i,
  /\bgitlab-[A-Za-z0-9_-]{20,}\b/i,
  /\bAKIA[0-9A-Z]{16}\b/,
  /\bAIza[0-9A-Za-z_-]{35}\b/,
  /\bsb_secret_[A-Za-z0-9_-]{20,}\b/i,
  /\b(?:SUPABASE_SERVICE_ROLE_KEY|SERVICE_ROLE_KEY|OPENAI_API_KEY|ANTHROPIC_API_KEY|GEMINI_API_KEY|BREVO_API_KEY)\s*=\s*(?!your_|placeholder|example|<)[A-Za-z0-9/+=._-]{16,}/i,
  /\bAuthorization\s*:\s*Bearer\s+(?!your|placeholder)[A-Za-z0-9._-]{24,}/i,
  /\bpostgres(?:ql)?:\/\/[^\s:@/]+:[^\s@/]+@/i
];

export function containsLikelySecret(content: string): boolean {
  return LIKELY_SECRET_PATTERNS.some(pattern => pattern.test(content));
}

export function isSafeGeneratedStudioPath(value: unknown): value is string {
  if (!isSafeStudioPath(value)) return false;
  const parts = value.split("/").map(part => part.toLowerCase());
  const filename = parts[parts.length - 1];
  if (
    parts.some(part => [".aws", ".ssh", ".gnupg", ".terraform"].includes(part)) ||
    SECRET_FILE_NAMES.has(filename) ||
    (/^\.env\./.test(filename) && filename !== ".env.example") ||
    /\.(pem|key|p8|p12|pfx|jks|keystore|crt|cer|der|tfstate)$/i.test(filename)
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
    if (!file || !isSafeGeneratedStudioPath(file.path) || typeof file.content !== "string" || containsLikelySecret(file.content)) return null;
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
    if (!file || !isSafeGeneratedStudioPath(file.path) || typeof file.content !== "string" || containsLikelySecret(file.content)) return null;
    const canonicalPath = file.path.toLowerCase();
    if (paths.has(canonicalPath)) return null;
    paths.add(canonicalPath);

    totalBytes += encoder.encode(file.content).byteLength;
    if (totalBytes > maxBytes) return null;
    files.push({ path: file.path, content: file.content });
  }

  return files;
}
