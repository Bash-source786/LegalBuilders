import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { isSameOriginRequest } from "@/lib/request-security";
import { sendBrevoTransactionalEmail } from "@/lib/brevo";

export const runtime = "nodejs";

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char] || char);

const fail = (status: number) =>
  NextResponse.json({ ok: false }, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return fail(403);
  let db: Awaited<ReturnType<typeof createSupabaseServerClient>> | null = null;

  try {
    db = await createSupabaseServerClient();
    const { data: { user }, error: authError } = await db.auth.getUser();
    if (authError || !user) return fail(401);

    const destination = process.env.PRECEDENT_NOTIFICATION_EMAIL;
    if (!destination || !process.env.BREVO_API_KEY || !process.env.BREVO_SENDER_EMAIL) {
      return NextResponse.json({ ok: false, configured: false }, { status: 503, headers: { "Cache-Control": "no-store" } });
    }

    const { data: entry, error: entryError } = await db
      .from("sprint_waitlist")
      .select("consent_to_contact")
      .eq("user_id", user.id)
      .maybeSingle();

    if (entryError) return fail(500);
    if (!entry || entry.consent_to_contact !== true) return fail(404);

    const { data: claims, error: claimError } = await db.rpc("claim_sprint_notification");
    if (claimError) {
      console.error("Sprint notification claim failed", claimError.code);
      return fail(503);
    }

    const claim = Array.isArray(claims) ? claims[0] : null;
    if (!claim) {
      return NextResponse.json(
        { ok: false, alreadySentOrPending: true },
        { status: 409, headers: { "Cache-Control": "no-store" } },
      );
    }

    const email = escapeHtml(user.email || "Not available");
    const role = escapeHtml(claim.role || "Not specified");
    const problem = escapeHtml(claim.problem_interest || "Not specified");

    const sent = await sendBrevoTransactionalEmail({
      to: destination,
      subject: "New Precedent Sprint expression of interest",
      htmlContent: `<h2>New Sprint expression of interest</h2><p><b>Email:</b> ${email}</p><p><b>Role:</b> ${role}</p><p><b>Problem:</b> ${problem}</p><p>This person consented to be contacted about the Precedent Sprint. This is an expression of interest, not an application or confirmed place.</p>`,
    });

    if (!sent) {
      // Do not release a failed claim: it expires automatically after five
      // minutes, preventing callers from repeatedly resetting it to spam email.
      return fail(502);
    }

    const { data: completed, error: completionError } = await db.rpc("complete_sprint_notification");
    if (completionError || completed !== true) {
      console.error("Sprint notification completion failed", completionError?.code || "claim_not_found");
    }

    return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Sprint notification failed", error instanceof Error ? error.name : "unknown");
    return fail(503);
  }
}
