"use client";
import {useState} from "react";
import Link from "next/link";
import {ArrowLeft,Mail,ShieldCheck} from "lucide-react";
import {createSupabaseBrowserClient} from "@/lib/supabase";
export default function LoginPage(){
 const [email,setEmail]=useState("");const [sent,setSent]=useState(false);const [busy,setBusy]=useState(false);const [error,setError]=useState("");
 async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);setError("");const supabase=createSupabaseBrowserClient();if(!supabase){setError("Sign-in is not configured on this deployment.");setBusy(false);return}
 const {error}=await supabase.auth.signInWithOtp({email:email.trim(),options:{emailRedirectTo:window.location.origin+"/auth/callback?next=/studio"}});
 if(error)setError(error.message);else setSent(true);setBusy(false);
 }
 return <main className="law-login"><Link href="/" className="law-login-back"><ArrowLeft size={15}/> Back to Precedent</Link><section className="law-login-card"><img src="/precedent-mark.svg" width="104" height="110" alt="Precedent emblem" style={{objectFit:"contain"}}/><p className="law-login-kicker">YOUR WORKSPACE</p><h1>Sign in to Precedent</h1><p className="law-login-copy">Use a secure email link to access your projects and saved work on any device.</p>{sent?<div className="law-login-success"><Mail size={20}/><strong>Check your inbox</strong><span>We sent a sign-in link to {email}. You can close this page after opening it.</span></div>:<form onSubmit={submit}><label htmlFor="law-email">Email address</label><input id="law-email" type="email" required autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/>{error&&<p className="law-login-error" role="alert">{error}</p>}<button disabled={busy}>{busy?"Sending link…":"Email me a sign-in link"}</button></form>}<div className="law-login-secure"><ShieldCheck size={14}/> Password-free sign-in. Your projects stay private to your account.</div></section></main>
}
