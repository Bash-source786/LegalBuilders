import Link from "next/link";
import {createSupabaseServerClient} from "@/lib/supabase-server";
import {seedProblems,workedExamples} from "@/lib/seed-content";
import SiteNav from "@/components/site-nav";
import "../public.css";

export const dynamic="force-dynamic";
export const metadata={title:"Search | Precedent",description:"Search legal problems and worked examples on Precedent."};

const tokens=(value:string)=>value.toLocaleLowerCase("en-GB").match(/[\p{L}\p{N}]+/gu)||[];
const matches=(queryTokens:string[],...values:unknown[])=>{
 const haystack=new Set(tokens(values.map(value=>String(value??"")).join(" ")));
 return queryTokens.every(token=>haystack.has(token));
};

export default async function SearchPage({searchParams}:{searchParams:Promise<{[key:string]:string|string[]|undefined}>}){
 const params=await searchParams;
 const q=(typeof params.q==="string"?params.q:"").trim().slice(0,120);
 const queryTokens=tokens(q);
 const problems=seedProblems.filter(p=>queryTokens.length>0&&matches(queryTokens,p.title,p.area,p.who,p.definitionOfDone,p.workaround,p.never));
 const examples=workedExamples.filter(p=>queryTokens.length>0&&matches(queryTokens,p.title,p.what,p.problemId,p.dataUsed,p.failureModes));
 let memberProblems:any[]=[];
 let projects:any[]=[];
 if(queryTokens.length){
  try{
   const db=await createSupabaseServerClient();
   const [d,r]=await Promise.all([
    db.from("discussions").select("id,title,body,created_at").eq("category","Problem brief").is("repository_id",null).limit(100),
    db.from("repositories").select("id,slug,name,description,legal_area").eq("visibility","public").limit(50)
   ]);
   if(d.error)console.error("Search problem briefs failed",d.error.code);
   else memberProblems=(d.data||[]).filter(x=>matches(queryTokens,x.title,x.body)).slice(0,20);
   if(r.error)console.error("Search projects failed",r.error.code);
   else projects=(r.data||[]).filter(x=>matches(queryTokens,x.name,x.slug,x.description,x.legal_area));
  }catch{console.error("Precedent search unavailable");}
 }
 const total=problems.length+examples.length+memberProblems.length+projects.length;
 return <main className="public-page">
  <SiteNav/>
  <p className="public-kicker">SEARCH PRECEDENT</p>
  <h1>Find a problem or project.</h1>
  <form action="/search" className="public-form">
   <label className="public-field">Search<input name="q" defaultValue={q} placeholder="Try clinic, deposit, NDA or chronology"/></label>
   <button className="public-button">Search</button>
  </form>
  {!q?<p className="public-lede">Search founding problem briefs, worked examples and public projects. Search matches complete words, so “NDA” will not match an unrelated word such as “bundle”.</p>:<><p className="public-lede">Results for <b>“{q}”</b></p>{total===0&&<section className="public-warning">No matching results. Try “clinic”, “deposit”, “NDA” or browse all <Link className="public-link" href="/problems">founding seed briefs</Link>.</section>}
   {problems.length>0&&<><h2>Founding problem briefs</h2><div className="public-grid">{problems.map(p=><article className="public-card" key={p.id}><span className="public-meta">SEED BRIEF · {p.area}</span><h2>{p.title}</h2><p>{p.who}</p><Link href={"/problems/"+p.id}>Read brief →</Link></article>)}</div></>}
   {memberProblems.length>0&&<><h2>Community problems</h2><div className="public-grid">{memberProblems.map(p=><article className="public-card" key={p.id}><span className="public-meta">COMMUNITY PROBLEM</span><h2>{p.title}</h2><p>{String(p.body).slice(0,180)}</p><Link href={"/problems/"+p.id}>Open problem →</Link></article>)}</div></>}
   {examples.length>0&&<><h2>Worked examples</h2><div className="public-grid">{examples.map(p=><article className="public-card" key={p.slug}><span className="public-meta">WORKED EXAMPLE · SYNTHETIC</span><h2>{p.title}</h2><p>{p.what}</p><Link href={"/projects/"+p.slug}>Open example →</Link></article>)}</div></>}
   {projects.length>0&&<><h2>Public projects</h2><div className="public-grid">{projects.map(p=><article className="public-card" key={p.id}><span className="public-meta">PUBLIC PROJECT · {p.legal_area}</span><h2>{p.name||p.slug}</h2><p>{p.description}</p><Link href={"/project/"+p.id}>Open project →</Link></article>)}</div></>}
  </>}
 </main>;
}
