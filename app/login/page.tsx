"use client";
import {useState} from "react";
import Link from "next/link";
import {ArrowLeft,Mail,ShieldCheck} from "lucide-react";
import {useSearchParams} from "next/navigation";
import {createSupabaseBrowserClient} from "@/lib/supabase";
export default function LoginPage(){
 const params=useSearchParams();const [email,setEmail]=useState("");const [sent,setSent]=useState(false);const [busy,setBusy]=useState(false);const [error,setError]=useState("");const [adult,setAdult]=useState(false);
 async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);setError("");const supabase=createSupabaseBrowserClient();if(!supabase){setError("Sign-in is temporarily unavailable. Please try again later.");setBusy(false);return}
 const next=params.get("next")||"/";const safeNext=next.startsWith("/")&&!next.startsWith("//")?next:"/";
 const {error}=await supabase.auth.signInWithOtp({email:email.trim(),options:{emailRedirectTo:window.location.origin+"/auth/callback?next="+encodeURIComponent(safeNext)}});
 if(error){console.error("Magic-link request failed",error.code);setError("We could not send a sign-in link. Check the email address and try again.");}else setSent(true);setBusy(false);
 }
 return <main className="law-login"><Link href="/" className="law-login-back"><ArrowLeft size={15}/> Back to Precedent</Link><section className="law-login-card"><img src="/precedent-mark.svg" width="104" height="110" alt="Precedent emblem" style={{objectFit:"contain"}}/><p className="law-login-kicker">YOUR WORKSPACE</p><h1>Join or sign in to Precedent</h1><p className="law-login-copy">Use one secure email link to access your projects, post problems and work with collaborators. No password is stored.</p>{sent?<div className="law-login-success"><Mail size={20}/><strong>Check your inbox</strong><span>We sent a sign-in link to {email}. Open it on this device to continue.</span></div>:<form onSubmit={submit}><label htmlFor="law-email">Email address</label><input id="law-email" type="email" required autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/><label style={{display:"flex",gap:9,alignItems:"flex-start",fontSize:12,lineHeight:1.5,marginTop:14}}><input type="checkbox" checked={adult} onChange={e=>setAdult(e.target.checked)} required style={{marginTop:2}}/>I confirm that I am 18 or older and agree to the <Link href="/terms">Terms</Link> and <Link href="/privacy">Privacy Notice</Link>.</label>{error&&<p className="law-login-error" role="alert">{error}</p>}<button disabled={busy||!adult}>{busy?"Sending link…":"Email me a secure link"}</button></form>}<div className="law-login-secure"><ShieldCheck size={14}/> Password-free sign-in. Precedent is for adults aged 18 and over.</div></section></main>
}
