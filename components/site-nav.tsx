"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import {Menu,X} from "lucide-react";
import {createSupabaseBrowserClient} from "@/lib/supabase";
import ThemeToggle from "@/components/theme-toggle";
const FOUNDER_ID="f8417f12-db07-4ede-b028-e28c35c0c446";
export default function SiteNav(){
 const [userId,setUserId]=useState<string|null>(null);
 const [menuOpen,setMenuOpen]=useState(false);
 useEffect(()=>{
  const db=createSupabaseBrowserClient();if(!db)return;
  void db.auth.getUser().then(({data})=>setUserId(data.user?.id??null));
  const {data:{subscription}}=db.auth.onAuthStateChange((_e,s)=>setUserId(s?.user?.id??null));
  return()=>subscription.unsubscribe();
 },[]);
 useEffect(()=>{
  if(!menuOpen)return;
  const close=(event:KeyboardEvent)=>{if(event.key==="Escape")setMenuOpen(false)};
  window.addEventListener("keydown",close);
  return()=>window.removeEventListener("keydown",close);
 },[menuOpen]);
 const signedIn=Boolean(userId);
 return <header className="site-nav">
  <Link className="site-nav-brand" href="/" onClick={()=>setMenuOpen(false)}><img src="/precedent-logo.svg" alt="Precedent" width="150" height="42"/></Link>
  <nav id="precedent-site-nav-links" className={menuOpen?"is-open":""} aria-label="Main navigation" onClick={()=>setMenuOpen(false)}>
   <Link href="/problems">Problems</Link><Link href="/projects">Projects</Link><Link href="/sprint">Sprint</Link><Link href="/community">Community</Link><Link href="/about">About</Link><Link href="/guides">Guides</Link>{userId===FOUNDER_ID&&<Link href="/moderation">Moderation</Link>}
  </nav>
  <Link className="site-nav-search" href="/search">Search</Link>
  <ThemeToggle/>
  {signedIn&&<Link className="site-nav-profile" href="/profile">Profile</Link>}
  <Link className="site-nav-cta" href="/problems/new">Post a problem</Link>
  <button type="button" className="site-nav-menu" onClick={()=>setMenuOpen(v=>!v)} aria-label={menuOpen?"Close navigation":"Open navigation"} aria-expanded={menuOpen} aria-controls="precedent-site-nav-links">{menuOpen?<X size={18}/>:<Menu size={18}/>}</button>
  <Link className="site-nav-account" href={signedIn?"/studio":"/login"}>{signedIn?"Your workspace":"Sign in"}</Link>
 </header>
}
