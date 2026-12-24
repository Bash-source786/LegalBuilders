import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { isJsonRequest, isSameOriginRequest } from "@/lib/request-security";
import { readJsonBody, RequestBodyTooLargeError } from "@/lib/studio-files";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const fail = (message: string, status: number) =>
  NextResponse.json({ error: message }, { status, headers: { "Cache-Control": "no-store" } });

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const s = await createSupabaseServerClient();
    const { data: { user } } = await s.auth.getUser();
    if (!user) return fail("Sign in required.", 401);

    const { data, error } = await s
      .from("studio_project_versions")
      .select("id,name,created_at")
      .eq("project_id", id)
      .order("created_at", { ascending: false })
      .limit(20);

    if (error) return fail("Could not load history.", 500);
    return NextResponse.json({ versions: data }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return fail("Could not load history.", 500);
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isSameOriginRequest(req)) return fail("Request origin could not be verified.", 403);
  if (!isJsonRequest(req)) return fail("Send a JSON request.", 415);
  try {
    const { id } = await params;
    const s = await createSupabaseServerClient();
    const { data: { user } } = await s.auth.getUser();
    if (!user) return fail("Sign in required.", 401);

    const body = await readJsonBody(req, 16_000) as any;
    if (!body || typeof body.versionId !== "string" || body.versionId.length > 80) {
      return fail("A valid version is required.", 400);
    }

    const { data: project, error: projectError } = await s
      .from("studio_projects")
      .select("id,name,files")
      .eq("id", id)
      .maybeSingle();
    if (projectError || !project) return fail("Project not found.", 404);

    const { data: version, error: versionError } = await s
      .from("studio_project_versions")
      .select("files")
      .eq("id", body.versionId)
      .eq("project_id", id)
      .maybeSingle();
    if (versionError || !version) return fail("Version not found.", 404);

    // Preserve the current working state before replacing it, so a restore can
    // itself be undone. RLS scopes both records to the signed-in owner.
    const { error: snapshotError } = await s.from("studio_project_versions").insert({
      project_id: id,
      owner_id: user.id,
      name: project.name,
      files: project.files
    });
    if (snapshotError) return fail("Could not create a restore point. No changes were made.", 500);

    const { error: updateError } = await s
      .from("studio_projects")
      .update({ files: version.files })
      .eq("id", id);
    if (updateError) return fail("Could not restore version. Your previous files are preserved in history.", 500);

    return NextResponse.json({ files: version.files }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    if (error instanceof RequestBodyTooLargeError) return fail("Version request is too large.", 413);
    return fail("Could not restore version.", 400);
  }
}
