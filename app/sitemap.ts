import type {MetadataRoute} from "next";
import {seedProblems,workedExamples} from "@/lib/seed-content";
import {createSupabaseServerClient} from "@/lib/supabase-server";

export default async function sitemap():Promise<MetadataRoute.Sitemap>{
  const base=(process.env.PRECEDENT_SITE_URL||"https://precedent.up.railway.app").replace(/\/$/,"");
  const paths=[
    "","/about","/problems","/projects","/sprint","/community","/guides",
    "/guides/responsible-vibecoding","/guides/write-a-problem-brief",
    "/guides/spot-the-hallucination","/glossary","/build-log","/societies",
    "/mentors","/clinics","/demos","/templates","/responsible-building",
    "/code-of-conduct","/contact","/safeguarding","/casechronicle","/demos/casechronicle"
  ];

  // Do not stamp static pages with the current crawl time. That falsely signals
  // that every page changed on every request and wastes crawler attention.
  const entries:MetadataRoute.Sitemap=[
    ...paths.map(path=>({url:base+path})),
    ...seedProblems.map(problem=>({url:base+"/problems/"+problem.id})),
    ...workedExamples.map(project=>({url:base+"/projects/"+project.slug}))
  ];

  try{
    const db=await createSupabaseServerClient();
    const [repositories,discussions]=await Promise.all([
      db.from("repositories").select("id,slug,updated_at").eq("visibility","public").limit(500),
      db.from("discussions").select("id,created_at").eq("category","Problem brief").is("repository_id",null).limit(500)
    ]);

    if(!repositories.error){
      entries.push(...(repositories.data||[])
        // CaseChronicle's founding worked example has a canonical /projects URL.
        // Never advertise its legacy UUID route as a second indexable page.
        .filter(project=>project.slug!=="casechronicle")
        .map(project=>({url:base+"/project/"+project.id,lastModified:new Date(project.updated_at)})));
    }
    if(!discussions.error){
      entries.push(...(discussions.data||[]).map(problem=>({
        url:base+"/problems/"+problem.id,
        lastModified:new Date(problem.created_at)
      })));
    }
  }catch{
    console.error("Dynamic sitemap entries unavailable");
  }

  return entries;
}
