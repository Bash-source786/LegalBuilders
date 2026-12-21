import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { isJsonRequest, isSameOriginRequest } from "@/lib/request-security";
import { readJsonBody, RequestBodyTooLargeError, validateStudioFiles } from "@/lib/studio-files";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const fail = (message: string, status: number) =>
  NextResponse.json({ error: message }, { status, headers: { "Cache-Control": "no-store" } });

export async function GET() {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return fail("Sign in to access your saved projects.", 401);

    const { data, error } = await supabase
      .from("studio_projects")
      .select("id,name,description,created_at,updated_at")
      .order("updated_at", { ascending: false })
      .limit(20);

    if (error) return fail("Could not load projects.", 500);
    return NextResponse.json({ projects: data }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return fail("Studio storage is not configured.", 503);
  }
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return fail("Request origin could not be verified.", 403);
  if (!isJsonRequest(request)) return fail("Send a JSON request.", 415);
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return fail("Sign in to save projects.", 401);

    const body = await readJsonBody(request, 600_000) as any;
    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body) ||
      typeof body.name !== "string" ||
      !body.name.trim() ||
      body.name.length > 100
    ) return fail("Project name is invalid.", 400);

    const files = validateStudioFiles(body.files);
    if (!files) return fail("Project files are invalid or too large (maximum 100 files / 450 KB).", 400);

    const { count, error: countError } = await supabase
      .from("studio_projects")
      .select("id", { count: "exact", head: true });
    if (countError) return fail("Could not check your project storage limit.", 500);
    if ((count || 0) >= 20) return fail("You can save up to 20 cloud projects. Export or delete an older project to continue.", 409);

    const { data, error } = await supabase
      .from("studio_projects")
      .insert({
        owner_id: user.id,
        name: body.name.trim(),
        description: typeof body.description === "string" ? body.description.slice(0, 2_000) : "",
        files,
      })
      .select("id,name,description,created_at,updated_at")
      .single();

    if (error?.code === "P0001") return fail("You can save up to 20 cloud projects. Export or delete an older project to continue.", 409);
    if (error) return fail("Could not create project.", 500);
    return NextResponse.json({ project: data }, { status: 201, headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    if (error instanceof RequestBodyTooLargeError) {
      return fail("Project request is too large.", 413);
    }
    return fail("Invalid project request.", 400);
  }
}
