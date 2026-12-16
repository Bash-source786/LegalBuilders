import { NextRequest,NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
export const runtime="nodejs";export const dynamic="force-dynamic";
export async function GET(_req:NextRequest,{params}:{params:Promise<{id:string}>}){
 const {id}=await params;const s=await createSupabaseServerClient();const {data:{user}}=await s.auth.getUser();if(!user)return NextResponse.json({error:"Sign in required."},{status:401});
 const {data,error}=await s.from("studio_project_versions").select("id,name,created_at").eq("project_id",id).order("created_at",{ascending:false}).limit(20);
 if(error)return NextResponse.json({error:"Could not load history."},{status:500});return NextResponse.json({versions:data},{headers:{"Cache-Control":"private, no-store"}});
}
export async function POST(req:NextRequest,{params}:{params:Promise<{id:string}>}){
 const {id}=await params;const s=await createSupabaseServerClient();const {data:{user}}=await s.auth.getUser();if(!user)return NextResponse.json({error:"Sign in required."},{status:401});
 const b=await req.json();if(typeof b.versionId!=="string")return NextResponse.json({error:"Version required."},{status:400});
 const {data:version}=await s.from("studio_project_versions").select("files").eq("id",b.versionId).eq("project_id",id).single();if(!version)return NextResponse.json({error:"Version not found."},{status:404});
 const {error}=await s.from("studio_projects").update({files:version.files}).eq("id",id);if(error)return NextResponse.json({error:"Could not restore version."},{status:500});
 return NextResponse.json({files:version.files});
}
