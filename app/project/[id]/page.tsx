import {permanentRedirect} from "next/navigation";
import type {Metadata} from "next";
import {createSupabaseServerClient} from "@/lib/supabase-server";
import ProjectClient from "./project-client";

export async function generateMetadata({params}:{params:Promise<{id:string}>}):Promise<Metadata>{
  const {id}=await params;
  try{
    const db=await createSupabaseServerClient();
    const {data,error}=await db.from("repositories").select("slug,name,description,visibility")
      .eq("id",id).eq("visibility","public").maybeSingle();
    if(!error&&data){
      const title=(data.name||data.slug)+" | Precedent";
      const description=data.description||"A public community project on Precedent.";
      const canonical=data.slug==="casechronicle"?"/projects/casechronicle":"/project/"+id;
      return {title,description,alternates:{canonical},openGraph:{type:"article",title,description,images:[{url:"/opengraph-image"}]},twitter:{card:"summary_large_image",title,description,images:["/opengraph-image"]}};
    }
  }catch{console.error("Project metadata unavailable")}
  return {title:"Project | Precedent",description:"A public community project on Precedent.",robots:{index:false,follow:false}};
}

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
