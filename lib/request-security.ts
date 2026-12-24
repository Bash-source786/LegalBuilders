export function isSameOriginRequest(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;

  try {
    const supplied = new URL(origin).origin;
    const requestOrigin = new URL(request.url).origin;
    const configured = process.env.PRECEDENT_SITE_URL || process.env.NEXT_PUBLIC_SITE_URL;
    const allowed = new Set([requestOrigin]);
    if (configured) allowed.add(new URL(configured).origin);
    return allowed.has(supplied);
  } catch {
    return false;
  }
}

export function isJsonRequest(request: Request): boolean {
  return request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() === "application/json";
}
