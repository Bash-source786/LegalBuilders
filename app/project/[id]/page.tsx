import {permanentRedirect} from "next/navigation";
import {createSupabaseServerClient} from "@/lib/supabase-server";
import ProjectClient from "./project-client";

export default async function ProjectPage({params}:{params:Promise<{id:string}>}){
  const {id}=await params;
  try{
    const db=await createSupabaseServerClient();
    const {data,error}=await db.from("repositories").select("slug")
      .eq("id",id).eq("visibility","public").maybeSingle();
    if(!error&&data?.slug==="casechronicle"){
      permanentRedirect("/projects/casechronicle");
    }
  }catch(error){
    // The client view retains its own safe unavailable/error state if the
    // public project lookup cannot be completed.
    if(error&&typeof error==="object"&&"digest" in error)throw error;
    console.error("Legacy project lookup unavailable");
  }
  return <ProjectClient id={id}/>;
}
