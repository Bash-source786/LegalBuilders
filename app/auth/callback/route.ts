import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { safeInternalRedirect } from "@/lib/safe-redirect";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next");
  const destination = new URL(safeInternalRedirect(next, url.origin, "/studio"), url.origin);

  if (code) {
    const projectUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!projectUrl || !publishableKey) {
      return NextResponse.redirect(new URL("/login?error=config", url.origin));
    }

    const cookieStore = await cookies();
    const supabase = createServerClient(projectUrl, publishableKey, {
      cookies: {
        getAll() { return cookieStore.getAll(); },
        setAll(values: Array<{ name: string; value: string; options?: Parameters<typeof cookieStore.set>[2] }>) {
          values.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        }
      }
    });

    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(destination);
  }

  return NextResponse.redirect(new URL("/login?error=auth", url.origin));
}
