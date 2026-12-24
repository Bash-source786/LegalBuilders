/**
 * Accept only unambiguous same-origin absolute paths for post-auth redirects.
 * Reject network-path references and backslashes before URL normalisation.
 */
export function safeInternalRedirect(value: unknown, origin: string, fallback = "/") {
  if (
    typeof value !== "string" ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\") ||
    /[\u0000-\u001f\u007f]/.test(value)
  ) {
    return fallback;
  }

  try {
    const destination = new URL(value, origin);
    if (destination.origin !== new URL(origin).origin) return fallback;
    return destination.pathname + destination.search + destination.hash;
  } catch {
    return fallback;
  }
}
