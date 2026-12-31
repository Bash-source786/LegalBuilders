"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import {Menu,X} from "lucide-react";
import {createSupabaseBrowserClient} from "@/lib/supabase";
import ThemeToggle from "@/components/theme-toggle";

const FOUNDER_ID="f8417f12-db07-4ede-b028-e28c35c0c446";
const registrationEnabled=process.env.NEXT_PUBLIC_REGISTRATION_ENABLED==="true";

const navigationGroups=[
 {label:"Learn",links:[["Guides","/guides"],["Glossary","/glossary"],["Templates","/templates"]]},
 {label:"Build",links:[["Problems","/problems"],["Projects","/projects"],["Builder","/build"],["Studio","/studio"],["CaseChronicle","/casechronicle"]]},
 {label:"Community",links:[["Societies","/societies"],["Mentors","/mentors"],["Sprint","/sprint"],["About","/about"]]},
] as const;

export default function SiteNav(){
 const [userId,setUserId]=useState<string|null>(null);
 const [menuOpen,setMenuOpen]=useState(false);
 useEffect(()=>{
  const db=createSupabaseBrowserClient();if(!db)return;
  let active=true;
  void db.auth.getUser().then(({data})=>{if(active)setUserId(data.user?.id??null)}).catch(()=>{if(active)setUserId(null)});
  const {data:{subscription}}=db.auth.onAuthStateChange((_e,s)=>setUserId(s?.user?.id??null));
  return()=>{active=false;subscription.unsubscribe()};
 },[]);
 useEffect(()=>{
  if(!menuOpen)return;
  const closeOnEscape=(event:KeyboardEvent)=>{if(event.key==="Escape")setMenuOpen(false)};
  window.addEventListener("keydown",closeOnEscape);
  return()=>window.removeEventListener("keydown",closeOnEscape);
 },[menuOpen]);
 const signedIn=Boolean(userId);
 const canPost=signedIn||registrationEnabled;
 const close=()=>setMenuOpen(false);
 return <header className="site-nav">
  <Link className="site-nav-brand" href="/" onClick={close}><img src="/precedent-logo.svg" alt="Precedent" width="150" height="42"/></Link>
  <nav id="precedent-site-nav-links" className={menuOpen?"is-open":""} aria-label="Main navigation">
   {navigationGroups.map(group=><div className="site-nav-group" key={group.label}>
    <span>{group.label}</span>
    {group.links.map(([label,href])=><Link href={href} key={href} onClick={close}>{label}</Link>)}
   </div>)}
   <Link href="/search" onClick={close}>Search</Link>
   {userId===FOUNDER_ID&&<Link href="/moderation" onClick={close}>Moderation</Link>}
  </nav>
  <ThemeToggle/>
  {signedIn&&<Link className="site-nav-profile" href="/profile" onClick={close}>Profile</Link>}
  <Link className="site-nav-cta" href={canPost?"/problems/new":"/guides/write-a-problem-brief"} onClick={close}>{canPost?"Post a problem":"How to write a brief"}</Link>
  <Link className="site-nav-account" href={signedIn?"/studio":"/login"} onClick={close}>{signedIn?"Your workspace":registrationEnabled?"Sign in":"Sign in — existing users"}</Link>
  <button type="button" className="site-nav-menu" onClick={()=>setMenuOpen(v=>!v)} aria-label={menuOpen?"Close navigation":"Open navigation"} aria-expanded={menuOpen} aria-controls="precedent-site-nav-links">{menuOpen?<X size={18}/>:<Menu size={18}/>}</button>
 </header>;
}
