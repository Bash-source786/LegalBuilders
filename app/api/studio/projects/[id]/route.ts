import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const fail=(message:string,status:number)=>NextResponse.json({error:message},{status,headers:{"Cache-Control":"no-store"}});
function validFiles(files:unknown){if(!Array.isArray(files)||files.length>100)return false;let bytes=0;for(const f of files){if(!f||typeof f.path!=="string"||typeof f.content!=="string"||f.path.length>180||f.content.length>100000||f.path.startsWith("/")||/^[a-zA-Z]:/.test(f.path)||f.path.includes("\\")||f.path.split("/").some((x:string)=>!x||x==="."||x===".."))return false;bytes+=f.path.length+f.content.length;if(bytes>450000)return false;}return true;}
export async function GET(_req:NextRequest,{params}:{params:Promise<{id:string}>}){
 try{const {id}=await params;const s=await createSupabaseServerClient();const {data:{user}}=await s.auth.getUser();if(!user)return fail("Sign in to access saved projects.",401);
 const {data,error}=await s.from("studio_projects").select("id,name,description,files,created_at,updated_at").eq("id",id).single();if(error||!data)return fail("Project not found.",404);return NextResponse.json({project:data},{headers:{"Cache-Control":"private, no-store"}});
 }catch{return fail("Could not load project.",500);}
}
export async function PATCH(req:NextRequest,{params}:{params:Promise<{id:string}>}){
 try{const {id}=await params;const s=await createSupabaseServerClient();const {data:{user}}=await s.auth.getUser();if(!user)return fail("Sign in to save projects.",401);
 const b=await req.json();const patch:any={};if(typeof b.name==="string"&&b.name.trim()&&b.name.length<=100)patch.name=b.name.trim();if(typeof b.description==="string")patch.description=b.description.slice(0,2000);if(b.files!==undefined){if(!validFiles(b.files))return fail("File set is invalid or too large.",400);patch.files=b.files;}if(!Object.keys(patch).length)return fail("No valid changes supplied.",400);
 const {data,error}=await s.from("studio_projects").update(patch).eq("id",id).select("id,name,description,updated_at").single();if(error||!data)return fail("Could not save project. Check that you own it.",404);
 let historySaved=true;
 if(Array.isArray(b.files)){
  const {error:historyError}=await s.from("studio_project_versions").insert({project_id:id,owner_id:user.id,name:data.name,files:b.files});
  if(historyError){historySaved=false;console.error("Studio history snapshot failed",historyError.code);}
 }
 return NextResponse.json({project:data,historySaved},{headers:{"Cache-Control":"private, no-store"}});
 }catch{return fail("Invalid project update.",400);}
}
export async function DELETE(_req:NextRequest,{params}:{params:Promise<{id:string}>}){
 try{const {id}=await params;const s=await createSupabaseServerClient();const {data:{user}}=await s.auth.getUser();if(!user)return fail("Sign in to delete projects.",401);
 const {error}=await s.from("studio_projects").delete().eq("id",id);if(error)return fail("Could not delete project.",500);return NextResponse.json({ok:true});
 }catch{return fail("Could not delete project.",500);}
}
