import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const fail=(message:string,status:number)=>NextResponse.json({error:message},{status,headers:{"Cache-Control":"no-store"}});
function validFiles(files:unknown) {
 if(!Array.isArray(files)||files.length>100)return false;
 let bytes=0;
 for(const f of files){if(!f||typeof f.path!=="string"||typeof f.content!=="string"||f.path.length>180||f.content.length>100000||f.path.startsWith("/")||/^[a-zA-Z]:/.test(f.path)||f.path.includes("\\\\")||f.path.split("/").some((x:string)=>!x||x==="."||x===".."))return false;bytes+=f.path.length+f.content.length;if(bytes>450000)return false;}
 return true;
}
export async function GET(){
 try{const s=await createSupabaseServerClient();const {data:{user}}=await s.auth.getUser();if(!user)return fail("Sign in to access your saved projects.",401);
 const {data,error}=await s.from("studio_projects").select("id,name,description,created_at,updated_at").order("updated_at",{ascending:false}).limit(50);
 if(error)return fail("Could not load projects.",500);return NextResponse.json({projects:data},{headers:{"Cache-Control":"private, no-store"}});
 }catch{return fail("Studio storage is not configured.",503);}
}
export async function POST(req:NextRequest){
 try{const s=await createSupabaseServerClient();const {data:{user}}=await s.auth.getUser();if(!user)return fail("Sign in to save projects.",401);
 const b=await req.json();if(typeof b.name!=="string"||!b.name.trim()||b.name.length>100||!validFiles(b.files))return fail("Project name or file set is invalid (maximum 100 files / 450 KB).",400);
 const {data,error}=await s.from("studio_projects").insert({owner_id:user.id,name:b.name.trim(),description:typeof b.description==="string"?b.description.slice(0,2000):"",files:b.files}).select("id,name,description,created_at,updated_at").single();
 if(error)return fail("Could not create project.",500);return NextResponse.json({project:data},{status:201,headers:{"Cache-Control":"private, no-store"}});
 }catch{return fail("Invalid project request.",400);}
}
