"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import {Menu,X} from "lucide-react";
import {createSupabaseBrowserClient} from "@/lib/supabase";
import ThemeToggle from "@/components/theme-toggle";
const FOUNDER_ID="f8417f12-db07-4ede-b028-e28c35c0c446";
const registrationEnabled=process.env.NEXT_PUBLIC_REGISTRATION_ENABLED==="true";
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
  <nav id="precedent-site-nav-links" className={menuOpen?"is-open":""} aria-label="Main navigation" onClick={close}>
   <div className="site-nav-group"><span>Explore</span><Link href="/problems">Problems</Link><Link href="/projects">Projects</Link><Link href="/guides">Guides</Link><Link href="/societies">Societies</Link></div>
   <div className="site-nav-group"><span>Participate</span><Link href="/mentors">Mentors</Link><Link href="/sprint">Sprint</Link><Link href="/about">About</Link></div>
   {userId===FOUNDER_ID&&<Link href="/moderation">Moderation</Link>}
  </nav>
  <Link className="site-nav-search" href="/search" onClick={close}>Search</Link>
  <ThemeToggle/>
  {signedIn&&<Link className="site-nav-profile" href="/profile" onClick={close}>Profile</Link>}
  <Link className="site-nav-cta" href={canPost?"/problems/new":"/guides/write-a-problem-brief"} onClick={close}>{canPost?"Post a problem":"How to write a brief"}</Link>
  <Link className="site-nav-account" href={signedIn?"/studio":"/login"} onClick={close}>{signedIn?"Your workspace":registrationEnabled?"Sign in":"Sign in — existing users"}</Link>
  <button type="button" className="site-nav-menu" onClick={()=>setMenuOpen(v=>!v)} aria-label={menuOpen?"Close navigation":"Open navigation"} aria-expanded={menuOpen} aria-controls="precedent-site-nav-links">{menuOpen?<X size={18}/>:<Menu size={18}/>}</button>
 </header>;
}
