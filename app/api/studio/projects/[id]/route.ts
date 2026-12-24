import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { isJsonRequest, isSameOriginRequest } from "@/lib/request-security";
import { readJsonBody, RequestBodyTooLargeError, validateStudioFiles } from "@/lib/studio-files";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const fail = (message: string, status: number) =>
  NextResponse.json({ error: message }, { status, headers: { "Cache-Control": "no-store" } });

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const supabase = await createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return fail("Sign in to access saved projects.", 401);

    const { data, error } = await supabase
      .from("studio_projects")
      .select("id,name,description,files,created_at,updated_at")
      .eq("id", id)
      .single();

    if (error?.code === "PGRST116" || !data) return fail("Project not found.", 404);
    if (error) return fail("Could not load project.", 500);
    return NextResponse.json({ project: data }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return fail("Could not load project.", 500);
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isSameOriginRequest(request)) return fail("Request origin could not be verified.", 403);
  if (!isJsonRequest(request)) return fail("Send a JSON request.", 415);
  try {
    const { id } = await params;
    const supabase = await createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return fail("Sign in to save projects.", 401);

    const body = await readJsonBody(request, 600_000) as any;
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return fail("Invalid project update.", 400);
    }

    const patch: Record<string, unknown> = {};
    if (typeof body.name === "string" && body.name.trim() && body.name.length <= 100) {
      patch.name = body.name.trim();
    }
    if (typeof body.description === "string") patch.description = body.description.slice(0, 2_000);

    let files: ReturnType<typeof validateStudioFiles> = null;
    if (body.files !== undefined) {
      files = validateStudioFiles(body.files);
      if (!files) return fail("Project files are invalid or too large.", 400);
      patch.files = files;
    }
    if (!Object.keys(patch).length) return fail("No valid changes supplied.", 400);

    const { data, error } = await supabase
      .from("studio_projects")
      .update(patch)
      .eq("id", id)
      .select("id,name,description,updated_at")
      .single();

    if (error?.code === "PGRST116" || !data) return fail("Project not found or you do not own it.", 404);
    if (error) return fail("Could not save project.", 500);

    let historySaved = true;
    if (files) {
      const { error: historyError } = await supabase
        .from("studio_project_versions")
        .insert({ project_id: id, owner_id: user.id, name: data.name, files });

      if (historyError) {
        historySaved = false;
        console.error("Studio history snapshot failed", historyError.code);
      }
    }

    return NextResponse.json(
      { project: data, historySaved },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    if (error instanceof RequestBodyTooLargeError) return fail("Project request is too large.", 413);
    return fail("Invalid project update.", 400);
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isSameOriginRequest(request)) return fail("Request origin could not be verified.", 403);
  try {
    const { id } = await params;
    const supabase = await createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return fail("Sign in to delete projects.", 401);

    const { data, error } = await supabase
      .from("studio_projects")
      .delete()
      .eq("id", id)
      .select("id")
      .maybeSingle();
    if (error) return fail("Could not delete project.", 500);
    if (!data) return fail("Project not found or you do not own it.", 404);
    return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return fail("Could not delete project.", 500);
  }
}
