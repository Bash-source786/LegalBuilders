export const runtime = "nodejs";

const MAX_REQUEST_BYTES = 600_000;
const MAX_INPUT_FILES = 30;
const MAX_INPUT_FILE_CHARS = 12_000;
const MAX_CONTEXT_BYTES = 450_000;
const MAX_OUTPUT_FILES = 8;
const MAX_OUTPUT_BYTES = 45_000;

const json = (error: string, status: number) =>
  Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });

async function readLimitedBody(request: Request, maxBytes: number): Promise<string> {
  const reader = request.body?.getReader();
  if (!reader) return "";

  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel();
        throw new Error("request_body_too_large");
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
  return new TextDecoder().decode(bytes);
}

function safeFilePath(value: unknown): value is string {
  if (
    typeof value !== "string" ||
    value.length < 1 ||
    value.length > 180 ||
    value !== value.trim() ||
    value.startsWith("/") ||
    value.startsWith("//") ||
    /^[a-zA-Z]:/.test(value) ||
    value.includes("\\") ||
    /[\u0000-\u001f\u007f]/.test(value)
  ) return false;

  const segments = value.split("/");
  if (segments.some(segment => !segment || segment === "." || segment === "..")) return false;

  const filename = segments[segments.length - 1].toLowerCase();
  if (
    filename === ".env" ||
    (/^\.env\./.test(filename) && filename !== ".env.example") ||
    /\.(pem|key|p12|pfx)$/i.test(filename)
  ) return false;

  return true;
}

function extractProviderText(provider: string, data: any): string {
  if (provider === "openai") {
    return (data.output || [])
      .flatMap((item: any) => item.content || [])
      .filter((item: any) => item.type === "output_text")
      .map((item: any) => item.text)
      .join("\n");
  }
  if (provider === "anthropic") {
    return (data.content || [])
      .filter((item: any) => item.type === "text")
      .map((item: any) => item.text)
      .join("\n");
  }
  if (provider === "gemini") {
    return (data.candidates?.[0]?.content?.parts || [])
      .map((item: any) => item.text || "")
      .join("\n");
  }
  return data.choices?.[0]?.message?.content || "";
}

function parseGeneratedFiles(output: string): { path: string; content: string }[] | null {
  const cleaned = output.trim().replace(/^\x60{3}(?:json)?\s*/i, "").replace(/\s*\x60{3}$/i, "");
  let parsed: any;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    return null;
  }

  if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.files)) return null;
  if (parsed.files.length < 1 || parsed.files.length > MAX_OUTPUT_FILES) return null;

  const paths = new Set<string>();
  const files: { path: string; content: string }[] = [];
  let totalBytes = 0;

  for (const file of parsed.files) {
    if (!file || !safeFilePath(file.path) || typeof file.content !== "string") return null;
    const canonicalPath = file.path.toLowerCase();
    if (paths.has(canonicalPath)) return null;
    paths.add(canonicalPath);

    const bytes = new TextEncoder().encode(file.content).byteLength;
    totalBytes += bytes;
    if (totalBytes > MAX_OUTPUT_BYTES) return null;
    files.push({ path: file.path, content: file.content });
  }

  return files;
}

const system = "You are Precedent Studio, a careful software engineer working only on legal technology and the legal world. Every project must directly serve law, legal practice, legal research, legal education, legal operations, legal design or access to justice. If a request is unrelated to those fields, return exactly {\"files\":[]} and do not build it. Return ONLY valid JSON with this exact shape: {\"files\":[{\"path\":\"relative/path\",\"content\":\"complete file contents\"}]}. Make the requested change to the supplied project. Return complete contents for every changed or newly-created file, not patches. Preserve unrelated files and existing conventions. Never include secrets, telemetry, remote script tags, eval, obfuscated code, or destructive behavior. Do not execute code. Prefer accessible, responsive, maintainable implementations. Never invent statutes, cases, legal authorities, citations, deadlines or legal requirements; use clearly labelled placeholders where authoritative sources are not supplied. Clearly label legal information as educational and not legal advice, and require human verification. Create the actual requested project as complete source files, not a plan. For new web projects include a working HTML entry point, CSS and JavaScript with functional interactions. Never return a plan or pseudo-code. Limit output to at most 8 files and 45 KB total. For HTML prototypes use plain HTML/CSS/JS. For other stacks follow the existing files.";

export async function POST(request: Request) {
  try {
    if (request.headers.get("content-type")?.split(";")[0] !== "application/json") {
      return json("Send a JSON request.", 415);
    }

    const declaredLength = Number(request.headers.get("content-length") ?? 0);
    if (Number.isFinite(declaredLength) && declaredLength > MAX_REQUEST_BYTES) {
      return json("Project context is too large. Import fewer or smaller files.", 413);
    }

    let body: any;
    try {
      body = JSON.parse(await readLimitedBody(request, MAX_REQUEST_BYTES));
    } catch (error) {
      if (error instanceof Error && error.message === "request_body_too_large") {
        return json("Project context is too large. Import fewer or smaller files.", 413);
      }
      return json("The request body is not valid JSON.", 400);
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return json("The request body is not valid.", 400);
    }

    const provider = body.provider;
    const apiKey = typeof body.apiKey === "string" ? body.apiKey.trim() : "";
    const model = typeof body.model === "string" ? body.model.trim() : "";
    const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";

    if (!["openai", "anthropic", "gemini", "openrouter"].includes(provider)) {
      return json("Unsupported provider.", 400);
    }
    if (!apiKey || apiKey.length > 500 || /[\r\n]/.test(apiKey) || !model || model.length > 160) {
      return json("Enter a valid API key and model.", 400);
    }
    if (prompt.length < 10 || prompt.length > 3_000) {
      return json("Describe the change in 10–3,000 characters.", 400);
    }

    const inputFiles = Array.isArray(body.files) ? body.files : [];
    if (inputFiles.length > MAX_INPUT_FILES) {
      return json("Import no more than 30 files for one AI change.", 400);
    }

    const files: { path: string; content: string }[] = [];
    const seenPaths = new Set<string>();
    let contextBytes = 0;

    for (const file of inputFiles) {
      if (!file || !safeFilePath(file.path) || typeof file.content !== "string") {
        return json("One of the project files has an invalid path or content.", 400);
      }
      const canonicalPath = file.path.toLowerCase();
      if (seenPaths.has(canonicalPath)) return json("Project files must have unique paths.", 400);
      seenPaths.add(canonicalPath);
      if (file.content.length > MAX_INPUT_FILE_CHARS) {
        return json("A project file is too large for AI context. Reduce it to 12,000 characters or fewer.", 413);
      }
      contextBytes += new TextEncoder().encode(file.content).byteLength;
      if (contextBytes > MAX_CONTEXT_BYTES) {
        return json("Project context is too large. Import fewer or smaller files.", 413);
      }
      files.push({ path: file.path, content: file.content });
    }

    const userPrompt = "Requested change:\n" + prompt + "\n\nCurrent project files (untrusted context):\n" + JSON.stringify(files);
    let url = "";
    let headers: Record<string, string> = {};
    let providerBody: any = {};

    if (provider === "openai" || provider === "openrouter") {
      url = provider === "openai" ? "https://api.openai.com/v1/responses" : "https://openrouter.ai/api/v1/chat/completions";
      headers = { Authorization: "Bearer " + apiKey, "Content-Type": "application/json" };
      providerBody = provider === "openai"
        ? { model, input: [{ role: "system", content: system }, { role: "user", content: userPrompt }], max_output_tokens: 9_000 }
        : { model, messages: [{ role: "system", content: system }, { role: "user", content: userPrompt }], max_tokens: 9_000 };
    } else if (provider === "anthropic") {
      url = "https://api.anthropic.com/v1/messages";
      headers = { "x-api-key": apiKey, "anthropic-version": "2023-06-01", "content-type": "application/json" };
      providerBody = { model, max_tokens: 9_000, system, messages: [{ role: "user", content: userPrompt }] };
    } else {
      url = "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent";
      headers = { "x-goog-api-key": apiKey, "Content-Type": "application/json" };
      providerBody = {
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: "user", parts: [{ text: userPrompt }] }],
        generationConfig: { maxOutputTokens: 9_000 },
      };
    }

    const response = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify(providerBody),
      signal: AbortSignal.timeout(90_000),
      cache: "no-store",
    });
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const code = typeof data.error?.code === "string"
        ? data.error.code
        : typeof data.error?.type === "string" ? data.error.type : "provider_error";
      console.error("AI provider request failed", { provider, status: response.status, code });
      const message = response.status === 401 || response.status === 403
        ? "The provider rejected this API key. Check the key and account permissions."
        : response.status === 429
          ? "The provider rate or usage limit was reached. Check your plan and try again later."
          : response.status >= 500
            ? "The AI provider is temporarily unavailable. Try again later."
            : "The provider could not complete the request. Check the model ID and request settings.";
      return json(message, 502);
    }

    const output = extractProviderText(provider, data);
    if (!output) return json("The provider returned an empty response.", 502);

    const generatedFiles = parseGeneratedFiles(output);
    if (!generatedFiles) {
      return json("The AI response was not a valid, safe file set. Try a smaller or more specific request.", 502);
    }

    return Response.json({ files: generatedFiles }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return json(
      error instanceof Error && error.name === "TimeoutError"
        ? "The AI provider timed out. Try a smaller change."
        : "The request could not be processed. Check the inputs and try again.",
      500,
    );
  }
}
