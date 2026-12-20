"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import {createSupabaseBrowserClient} from "@/lib/supabase";
import ThemeToggle from "@/components/theme-toggle";
const FOUNDER_ID="f8417f12-db07-4ede-b028-e28c35c0c446";
export default function SiteNav(){
 const [userId,setUserId]=useState<string|null>(null);
 useEffect(()=>{
  const db=createSupabaseBrowserClient();if(!db)return;
  void db.auth.getUser().then(({data})=>setUserId(data.user?.id??null));
  const {data:{subscription}}=db.auth.onAuthStateChange((_e,s)=>setUserId(s?.user?.id??null));
  return()=>subscription.unsubscribe();
 },[]);
 const signedIn=Boolean(userId);
 return <header className="site-nav"><Link className="site-nav-brand" href="/"><img src="/precedent-lockup.webp" alt="Precedent" width="150" height="42"/></Link><nav aria-label="Main navigation"><Link href="/problems">Problems</Link><Link href="/projects">Projects</Link><Link href="/sprint">Sprint</Link><Link href="/templates">Templates</Link><Link href="/about">About</Link>{userId===FOUNDER_ID&&<Link href="/moderation">Moderation</Link>}</nav><ThemeToggle/><Link className="site-nav-account" href={signedIn?"/studio":"/login"}>{signedIn?"Your workspace":"Sign in"}</Link></header>
}
