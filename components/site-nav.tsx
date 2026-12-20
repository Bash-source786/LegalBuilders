"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import {createSupabaseBrowserClient} from "@/lib/supabase";
import ThemeToggle from "@/components/theme-toggle";
export default function SiteNav(){const [signedIn,setSignedIn]=useState(false);useEffect(()=>{const db=createSupabaseBrowserClient();if(!db)return;void db.auth.getUser().then(({data})=>setSignedIn(Boolean(data.user)));const {data:{subscription}}=db.auth.onAuthStateChange((_e,s)=>setSignedIn(Boolean(s?.user)));return()=>subscription.unsubscribe()},[]);return <header className="site-nav"><Link className="site-nav-brand" href="/"><img src="/precedent-lockup.webp" alt="Precedent" width="150" height="42"/></Link><nav aria-label="Main navigation"><Link href="/problems">Problems</Link><Link href="/projects">Projects</Link><Link href="/sprint">Sprint</Link><Link href="/templates">Templates</Link><Link href="/about">About</Link></nav><ThemeToggle/><Link className="site-nav-account" href={signedIn?"/studio":"/login"}>{signedIn?"Your workspace":"Sign in"}</Link></header>}
