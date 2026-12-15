"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase";
import type { User } from "@supabase/supabase-js";
import {
  Activity, ArrowRight, Bell, BookOpen, Bookmark, ChevronDown, CircleHelp,
  Code2, Compass, FileText, Filter, GitBranch, GitPullRequest, Globe2, Hash,
  LayoutDashboard, Lightbulb, LogIn, Menu, MessageSquare, Plus, Search,
  ShieldCheck, Star, Users, X
} from "lucide-react";
import "./workspace.css";

type Repo = {
  id: string; owner: string; name: string; description: string; area: string;
  kind: string; stars: number; forks: number; updated: string; tags: string[];
  jurisdiction: string; visibility: "public" | "members" | "private";
};
type DbRepo = {
  id: string; owner_id: string; slug: string; name: string; description: string;
  legal_area: string; project_type: string; visibility: "public" | "members" | "private";
  created_at: string; updated_at: string;
  profiles?: { username?: string; display_name?: string } | null;
};
const seed: Repo[] = [
  {id:"demo-1",owner:"legalbuilders",name:"open-client-intake",description:"An open framework for designing clearer, more accessible client onboarding journeys.",area:"Legal operations",kind:"Toolkit",stars:128,forks:34,updated:"2 hours ago",tags:["Access to justice","Client experience","Templates"],jurisdiction:"England & Wales",visibility:"public"},
  {id:"demo-2",owner:"civic-law-lab",name:"plain-language-clauses",description:"A research-led collection of examples for making common legal clauses easier to understand.",area:"Legal research",kind:"Resource library",stars:96,forks:21,updated:"Yesterday",tags:["Plain English","Contracts","Research"],jurisdiction:"England & Wales",visibility:"public"},
  {id:"demo-3",owner:"futurebrief",name:"legal-ai-evaluation-kit",description:"Shared evaluation prompts and test cases for assessing legal AI tools responsibly.",area:"Legal technology",kind:"Research",stars:84,forks:18,updated:"3 days ago",tags:["AI","Evaluation","Responsible tech"],jurisdiction:"International",visibility:"public"},
  {id:"demo-4",owner:"access-to-law",name:"housing-rights-explainer",description:"A collaborative, plain-language guide to common housing processes and signposting.",area:"Access to justice",kind:"Public resource",stars:73,forks:27,updated:"4 days ago",tags:["Housing","Public legal education"],jurisdiction:"England & Wales",visibility:"public"},
  {id:"demo-5",owner:"contract-designers",name:"visual-contract-patterns",description:"Patterns exploring how visual design can make agreements more usable.",area:"Legal design",kind:"Design system",stars:61,forks:12,updated:"1 week ago",tags:["Legal design","UX","Contracts"],jurisdiction:"International",visibility:"public"},
  {id:"demo-6",owner:"law-student-lab",name:"first-seat-playbook",description:"A peer-built collection of practical resources for navigating early legal careers.",area:"Legal education",kind:"Playbook",stars:42,forks:9,updated:"1 week ago",tags:["Early careers","Learning"],jurisdiction:"England & Wales",visibility:"public"}
];
const areas=["All areas","Legal technology","Legal operations","Legal research","Legal design","Access to justice","Legal education"];
const nav=[["Explore",Compass],["Repositories",BookOpen],["Issues",Hash],["Pull requests",GitPullRequest],["Discussions",MessageSquare],["Members",Users],["Saved",Bookmark]] as const;
function relativeDate(value:string) {
  const days=Math.max(0,Math.floor((Date.now()-new Date(value).getTime())/86400000));
  return days===0?"Today":days===1?"Yesterday":days<7?`${days} days ago`:`${Math.floor(days/7)} weeks ago`;
}
function mapRepo(r:DbRepo):Repo {
  return {id:r.id,owner:r.profiles?.username||"member",name:r.slug,description:r.description,
    area:r.legal_area,kind:r.project_type,stars:0,forks:0,updated:relativeDate(r.updated_at),
    tags:[],jurisdiction:"Not specified",visibility:r.visibility};
}
export default function Home(){
 const supabase=useMemo(()=>createSupabaseBrowserClient(),[]);
 const [view,setView]=useState("Explore"),[query,setQuery]=useState(""),[area,setArea]=useState("All areas");
 const [repos,setRepos]=useState<Repo[]>(seed),[saved,setSaved]=useState<string[]>([]),[starred,setStarred]=useState<string[]>([]);
 const [selected,setSelected]=useState<Repo|null>(null),[create,setCreate]=useState(false),[mobile,setMobile]=useState(false);
 const [name,setName]=useState(""),[desc,setDesc]=useState(""),[legalArea,setLegalArea]=useState("Legal technology"),[kind,setKind]=useState("Project");
 const [visibility,setVisibility]=useState<"public"|"members"|"private">("public");
 const [toast,setToast]=useState(""),[user,setUser]=useState<User|null>(null),[authOpen,setAuthOpen]=useState(false);
 const [authMode,setAuthMode]=useState<"signin"|"signup">("signin"),[email,setEmail]=useState(""),[password,setPassword]=useState("");
 const [authBusy,setAuthBusy]=useState(false),[dataReady,setDataReady]=useState(false),[loading,setLoading]=useState(false);
 const notify=(s:string)=>setToast(s);
 useEffect(()=>{if(!toast)return;const timer=window.setTimeout(()=>setToast(""),3000);return()=>window.clearTimeout(timer)},[toast]);
 useEffect(()=>{
   if(!supabase){setDataReady(true);return}
   let active=true;
   supabase.auth.getUser().then(({data})=>{if(active)setUser(data.user)});
   const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,session)=>{setUser(session?.user??null)});
   const load=async()=>{
     setLoading(true);
     const {data,error}=await supabase.from("repositories").select("id,owner_id,slug,name,description,legal_area,project_type,visibility,created_at,updated_at,profiles!repositories_owner_id_fkey(username,display_name)").order("updated_at",{ascending:false}).limit(100);
     if(active){
       if(!error&&data){
         const rows=data as unknown as DbRepo[];
         const ids=rows.map(row=>row.id);
         let starRows:{repository_id:string;user_id:string}[]=[];
         let bookmarkRows:{repository_id:string}[]=[];
         if(ids.length){
           const {data:stars}=await supabase.from("repository_stars").select("repository_id,user_id").in("repository_id",ids);
           starRows=(stars||[]) as {repository_id:string;user_id:string}[];
         }
         if(user?.id){
           const {data:bookmarks}=await supabase.from("repository_bookmarks").select("repository_id").eq("user_id",user.id);
           bookmarkRows=(bookmarks||[]) as {repository_id:string}[];
         }
         const counts=new Map<string,number>();
         starRows.forEach(row=>counts.set(row.repository_id,(counts.get(row.repository_id)||0)+1));
         setRepos(rows.map(row=>({...mapRepo(row),stars:counts.get(row.id)||0})));
         setStarred(user?.id?starRows.filter(row=>row.user_id===user.id).map(row=>row.repository_id):[]);
         setSaved(bookmarkRows.map(row=>row.repository_id));
       }
       else notify("Couldn't load live repositories. Refresh to try again.");
       setLoading(false);setDataReady(true);
     }
   };
   void load();
   return()=>{active=false;subscription.unsubscribe()};
 },[supabase,user?.id]);
 const filtered=useMemo(()=>repos.filter(r=>(view!=="Saved"||saved.includes(r.id))&&(area==="All areas"||r.area===area)&&(`${r.name} ${r.owner} ${r.description} ${r.area} ${r.tags.join(" ")}`.toLowerCase().includes(query.toLowerCase()))),[repos,view,saved,area,query]);
 const toggleSave=async(id:string)=>{
   if(!user||!supabase){setAuthOpen(true);notify("Sign in to save repositories");return}
   const wasSaved=saved.includes(id);
   setSaved(v=>wasSaved?v.filter(x=>x!==id):[...v,id]);
   const result=wasSaved
     ?await supabase.from("repository_bookmarks").delete().eq("repository_id",id).eq("user_id",user.id)
     :await supabase.from("repository_bookmarks").insert({repository_id:id,user_id:user.id});
   if(result.error){setSaved(v=>wasSaved?[...v,id]:v.filter(x=>x!==id));notify(result.error.message)}
 };
 const toggleStar=async(id:string)=>{
   if(!user||!supabase){setAuthOpen(true);notify("Sign in to star repositories");return}
   const wasStarred=starred.includes(id);
   setStarred(v=>wasStarred?v.filter(x=>x!==id):[...v,id]);
   let error: {message:string}|null=null;
   if(wasStarred){const result=await supabase.from("repository_stars").delete().eq("repository_id",id).eq("user_id",user.id);error=result.error}
   else{const result=await supabase.from("repository_stars").insert({repository_id:id,user_id:user.id});error=result.error}
   if(error){setStarred(v=>wasStarred?[...v,id]:v.filter(x=>x!==id));notify(error.message)}
 };
 const createRepo=async()=>{
   const slug=name.toLowerCase().trim().replace(/[^a-z0-9-]+/g,"-").replace(/^-|-$/g,"").slice(0,80);
   if(!slug||!desc.trim())return;
   if(!user||!supabase){setAuthOpen(true);notify("Sign in to create a repository");return}
   const {data,error}=await supabase.from("repositories").insert({
     owner_id:user.id,slug,name:slug,description:desc.trim(),legal_area:legalArea,
     project_type:kind,visibility
   }).select("id,owner_id,slug,name,description,legal_area,project_type,visibility,created_at,updated_at,profiles!repositories_owner_id_fkey(username,display_name)").single();
   if(error){notify(error.message);return}
   const repo=mapRepo(data as unknown as DbRepo);
   setRepos(v=>[repo,...v]);setCreate(false);setName("");setDesc("");setSelected(repo);setView("Repositories");notify("Repository created");
 };
 const authenticate=async(e:FormEvent)=>{
   e.preventDefault();if(!supabase){notify("Add the Supabase environment variables to enable accounts");return}
   setAuthBusy(true);
   const result=authMode==="signup"
     ?await supabase.auth.signUp({email,password,options:{emailRedirectTo:window.location.origin}})
     :await supabase.auth.signInWithPassword({email,password});
   setAuthBusy(false);
   if(result.error){notify(result.error.message);return}
   if(authMode==="signup"&&!result.data.session){notify("Check your email to confirm your account.");setAuthOpen(false);return}
   setUser(result.data.user);setAuthOpen(false);setPassword("");notify(authMode==="signup"?"Welcome to Legal Builders":"You're signed in");
 };
 const signOut=async()=>{if(supabase)await supabase.auth.signOut();setUser(null);notify("Signed out")};
 return <div className="shell">
  <header className="topbar">
   <button className="mobile icon" onClick={()=>setMobile(!mobile)} aria-label="Menu"><Menu/></button>
   <button className="brand" onClick={()=>{setSelected(null);setView("Explore")}}><span className="mark">LB</span><span>legal<span className="light">builders</span></span></button>
   <div className="search"><Search size={16}/><input value={query} onChange={e=>{setQuery(e.target.value);setSelected(null)}} placeholder="Search repositories, people and discussions…"/></div>
   <button className="icon" onClick={()=>notify("You're all caught up")} aria-label="Notifications"><Bell/></button>
   {user?<button className="avatar" onClick={()=>void signOut()} aria-label="Sign out">{(user.email||"U").slice(0,1).toUpperCase()}</button>:<button className="signin-top" onClick={()=>setAuthOpen(true)}><LogIn size={14}/> Sign in</button>}
  </header>
  <div className="layout">
   <aside className={mobile?"sidebar open":"sidebar"}>
    <div className="workspace"><span className="mark small">LB</span><span><b>Legal Builders</b><small>Community workspace</small></span><ChevronDown size={15}/></div>
    <p className="label">WORKSPACE</p><nav>{nav.map(([label,Icon])=><button key={label} className={view===label&&!selected?"nav active":"nav"} onClick={()=>{setView(label);setSelected(null);setMobile(false)}}><Icon size={17}/>{label}</button>)}</nav>
    <p className="label spaced">YOUR SPACE</p>
    <button className="nav" onClick={()=>user?notify("Your profile is coming soon"):setAuthOpen(true)}><LayoutDashboard size={17}/>Your dashboard</button>
    <button className="nav" onClick={()=>notify("Settings are coming soon")}><ShieldCheck size={17}/>Settings</button>
    <div className="side-bottom"><div className="help"><CircleHelp size={17}/><span><b>New to Legal Builders?</b><small>Read the community guide</small></span><ArrowRight size={15}/></div><small className="version">Independent. Collaborative. Built together.</small></div>
   </aside>
   <main className="main">
    <div className="crumb"><span>Legal Builders</span><span>/</span><b>{selected?selected.name:view}</b></div>
    {selected?<><div className="repo-head"><div><div className="eyebrow"><BookOpen size={15}/> REPOSITORY</div><h1>{selected.owner} <span>/</span> {selected.name}</h1><p>{selected.description}</p><div className="meta"><span><Globe2 size={14}/>{selected.jurisdiction}</span><span><Code2 size={14}/>{selected.area}</span><span><Activity size={14}/>Updated {selected.updated}</span></div></div><button className="outline" onClick={()=>toggleSave(selected.id)}><Bookmark size={15}/>{saved.includes(selected.id)?"Saved":"Save"}</button></div>
     <div className="tabs"><button className="tab active"><BookOpen size={15}/> Overview</button><button className="tab" onClick={()=>notify("Issue tracking is the next feature to build")}><Hash size={15}/> Issues</button><button className="tab" onClick={()=>notify("Contribution reviews are the next feature to build")}><GitPullRequest size={15}/> Contributions</button><button className="tab" onClick={()=>notify("Activity history is the next feature to build")}><Activity size={15}/> Activity</button></div>
     <section className="readme"><div className="readme-title"><FileText size={16}/> README.md <span>•</span> {selected.kind}</div><h2>{selected.name.replaceAll("-"," ")}</h2><p>{selected.description}</p><p>This repository is a shared workspace for legal professionals, researchers, students and builders. Contributors should explain their sources, jurisdiction and review status.</p><div className="callout"><ShieldCheck size={18}/><span><b>Confidentiality first</b><br/>Never upload client-identifying, privileged, confidential or otherwise restricted information. Public repositories are visible to everyone.</span></div><h3>Project topics</h3><div className="tags">{selected.tags.map(t=><span key={t}>{t}</span>)}</div><p><b>Visibility:</b> {selected.visibility}</p></section>
    </>:<>
     <div className="welcome"><div><div className="eyebrow"><span className="pulse"/> THE OPEN WORKSPACE FOR LAW</div><h1>Build what law<br/>needs next.</h1><p>A place for legal minds, makers and curious people to build useful things together. Discover projects, share knowledge and contribute to the future of law.</p><div className="welcome-actions"><button className="primary" onClick={()=>user?setCreate(true):setAuthOpen(true)}><Plus size={16}/> Start a repository</button><button className="text-button" onClick={()=>setView("Repositories")}>Explore projects <ArrowRight size={16}/></button></div></div><div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="hero-core"><GitBranch size={40}/><span>BUILD<br/>TOGETHER</span></div><div className="float-card fc-one"><GitPullRequest size={16}/><span>Open contribution</span><b>+ 04</b></div><div className="float-card fc-two"><Activity size={16}/><span>Project updated</span><b>just now</b></div></div></div>
     <div className="stats"><div><b>{repos.length.toString().padStart(2,"0")}</b><span>Projects to explore</span></div><div><b>07</b><span>Legal disciplines</span></div><div><b>∞</b><span>Ways to contribute</span></div><div><b>01</b><span>Shared mission</span></div></div>
     <div className="section-head"><div><div className="eyebrow">COMMUNITY WORK</div><h2>{view==="Saved"?"Your saved projects":"Explore repositories"}</h2><p>Practical projects, research and resources built in the open.</p></div><button className="outline" onClick={()=>user?setCreate(true):setAuthOpen(true)}><Plus size={15}/> New repository</button></div>
     <div className="filters"><div className="filter-title"><Filter size={15}/> Filter by area</div><div className="chips">{areas.map(a=><button key={a} className={area===a?"chip selected":"chip"} onClick={()=>setArea(a)}>{a}</button>)}</div><button className="sort" onClick={()=>setArea("All areas")}>Reset</button></div>
     <div className="repo-list">{filtered.map(r=><article className="repo" key={r.id}><div className="repo-icon"><BookOpen size={19}/></div><div className="repo-content"><button className="repo-name" onClick={()=>setSelected(r)}>{r.owner} <span>/</span> {r.name}</button><p>{r.description}</p><div className="repo-meta"><span className="area-dot"/>{r.area}<span>·</span><span>{r.kind}</span><span>·</span><span>{r.jurisdiction}</span>{r.tags.slice(0,2).map(t=><span className="tag" key={t}>{t}</span>)}</div></div><div className="repo-actions"><button className={starred.includes(r.id)?"mini active":"mini"} onClick={()=>void toggleStar(r.id)}><Star size={14}/>{r.stars+(starred.includes(r.id)?1:0)}</button><button className="mini" onClick={()=>toggleSave(r.id)} aria-label="Save repository"><Bookmark size={14}/></button><small>{r.updated}</small></div></article>)}{filtered.length===0&&<div className="empty">No projects match that search. Try another term or area.</div>}</div>
     <div className="bottom-note"><Lightbulb size={17}/><span><b>Have an idea worth building?</b> Start a repository and invite others to shape it with you.</span><button onClick={()=>user?setCreate(true):setAuthOpen(true)}>Create a project <ArrowRight size={15}/></button></div>
     {!dataReady&&<p className="loading-note">Connecting to the Legal Builders workspace…</p>}
     {loading&&<p className="loading-note">Refreshing repositories…</p>}
    </>}
   </main>
  </div>
  {create&&<div className="modal-backdrop" onClick={()=>setCreate(false)}><form className="modal" onSubmit={e=>{e.preventDefault();void createRepo()}} onClick={e=>e.stopPropagation()}><div className="modal-head"><div><span className="eyebrow">NEW PROJECT</span><h2>Create a repository</h2></div><button type="button" className="icon" onClick={()=>setCreate(false)} aria-label="Close"><X/></button></div><p>Give your idea a home. You can add contributors and resources as it grows.</p><label>Repository name<input value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. open-legal-toolkit" required maxLength={80}/></label><label>Short description<textarea value={desc} onChange={e=>setDesc(e.target.value)} placeholder="What are you building, researching or sharing?" required maxLength={500}/></label><div className="form-grid"><label>Legal area<select value={legalArea} onChange={e=>setLegalArea(e.target.value)}>{areas.slice(1).map(a=><option key={a}>{a}</option>)}</select></label><label>Project type<select value={kind} onChange={e=>setKind(e.target.value)}>{["Project","Toolkit","Research","Resource library","Playbook","Template","Design system"].map(x=><option key={x}>{x}</option>)}</select></label></div><label>Visibility<select value={visibility} onChange={e=>setVisibility(e.target.value as typeof visibility)}><option value="public">Public — visible to everyone</option><option value="members">Members — repository members only</option><option value="private">Private — owner and invited members</option></select></label><div className="modal-foot"><span>Never upload privileged or confidential client material.</span><button className="primary" type="submit" disabled={!name.trim()||!desc.trim()}><Plus size={15}/> Create repository</button></div></form></div>}
  {authOpen&&<div className="modal-backdrop" onClick={()=>setAuthOpen(false)}><form className="modal auth-modal" onSubmit={authenticate} onClick={e=>e.stopPropagation()}><div className="modal-head"><div><span className="eyebrow">LEGAL BUILDERS ACCOUNT</span><h2>{authMode==="signin"?"Welcome back":"Join Legal Builders"}</h2></div><button type="button" className="icon" onClick={()=>setAuthOpen(false)} aria-label="Close"><X/></button></div><p>{authMode==="signin"?"Sign in to create repositories, collaborate and save your work.":"Create an account to build and collaborate with the community."}</p><label>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" required/></label><label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 8 characters" minLength={8} autoComplete={authMode==="signin"?"current-password":"new-password"} required/></label><button className="primary auth-submit" type="submit" disabled={authBusy}>{authBusy?"Please wait":authMode==="signin"?"Sign in":"Create account"}</button><p className="auth-switch">{authMode==="signin"?"New to Legal Builders?":"Already have an account?"} <button type="button" onClick={()=>setAuthMode(authMode==="signin"?"signup":"signin")}>{authMode==="signin"?"Create an account":"Sign in"}</button></p></form></div>}
  {toast&&<div className="toast">{toast}</div>}
 </div>;
}
