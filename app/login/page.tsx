"use client";
import {useState} from "react";
import Link from "next/link";
import {Mail,ShieldCheck} from "lucide-react";
import SiteNav from "@/components/site-nav";
import {createSupabaseBrowserClient} from "@/lib/supabase";
import {safeInternalRedirect} from "@/lib/safe-redirect";

const registrationEnabled=process.env.NEXT_PUBLIC_REGISTRATION_ENABLED==="true";

export default function LoginPage(){
 const [email,setEmail]=useState("");
 const [sent,setSent]=useState(false);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 const [adult,setAdult]=useState(false);
 const [mode,setMode]=useState<"signin"|"signup">("signin");

 async function submit(e:React.FormEvent){
  e.preventDefault();
  if(busy)return;
  setBusy(true);
  setError("");
  if(mode==="signup"&&!registrationEnabled){
   setError("New account registration is currently paused.");
   setBusy(false);
   return;
  }
  if(mode==="signup"&&!adult){
   setError("New accounts are for adults aged 18 and over.");
   setBusy(false);
   return;
  }
  const supabase=createSupabaseBrowserClient();
  if(!supabase){
   setError("Sign-in is temporarily unavailable. Please try again later.");
   setBusy(false);
   return;
  }
  const params=new URLSearchParams(window.location.search);
  const safeNext=safeInternalRedirect(params.get("next"),window.location.origin,"/");
  try{
   const {error}=await supabase.auth.signInWithOtp({
    email:email.trim(),
    options:{
     shouldCreateUser:mode==="signup",
     emailRedirectTo:window.location.origin+"/auth/callback?next="+encodeURIComponent(safeNext),
     data:mode==="signup"?{
      age_confirmed:true,
      age_confirmed_at:new Date().toISOString(),
      terms_version:"2026-12-20",
      terms_acknowledged_at:new Date().toISOString()
     }:undefined
    }
   });
   if(error){
    console.error("Magic-link request failed",error.code);
    setError(mode==="signup"?"We could not create the account. Check the email address and try again.":"We could not send a sign-in link. Check the email address and try again.");
   }else setSent(true);
  }catch{
   setError("We could not reach the sign-in service. Check your connection and try again.");
  }finally{
   setBusy(false);
  }
 }

 return <main className="law-login">
  <SiteNav/>
  <section className="law-login-card">
   <img src="/precedent-mark.svg" width="104" height="110" alt="Precedent emblem" style={{objectFit:"contain"}}/>
   <p className="law-login-kicker">YOUR WORKSPACE</p>
   <h1>{mode==="signup"?"Create your account":"Sign in to Precedent"}</h1>
   <p className="law-login-copy">Use one secure email link to access your existing account. Public problems, worked examples and practical guides can be explored without signing in. Precedent is an early-stage legal-building platform: use synthetic data only and never submit confidential, privileged or client-identifiable material.</p>
   {sent?<div className="law-login-success"><Mail size={20}/><strong>Check your inbox</strong><span>We sent a link to {email}. Open it on this device to continue.</span></div>:<form onSubmit={submit}>
    <label htmlFor="law-email">Email address</label>
    <input id="law-email" type="email" required autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/>
    {mode==="signup"&&<><label style={{display:"flex",gap:9,alignItems:"flex-start",fontSize:12,lineHeight:1.5,marginTop:14}}><input type="checkbox" checked={adult} onChange={e=>setAdult(e.target.checked)} required style={{marginTop:2}}/>I confirm that I am 18 or older and have read the <Link href="/terms">Terms</Link> and <Link href="/privacy">Privacy Notice</Link>.</label><p className="law-login-copy">Please read the current Terms and Privacy Notice before creating an account. New account registration remains paused until the service's legal and safeguarding launch checks are complete. Precedent is an early-stage legal-building platform: use synthetic data only and never submit confidential, privileged or client-identifiable material.</p><p className="law-login-copy">Your profile starts private. You can choose to make it public later from Profile. Public problems and projects remain visible independently of your profile setting.</p></>}
    {error&&<p className="law-login-error" role="alert">{error}</p>}
    <button disabled={busy||mode==="signup"&&!adult}>{busy?"Sending link…":mode==="signup"?"Create account with email":"Email me a sign-in link"}</button>
   </form>}
   <div className="law-login-secure"><ShieldCheck size={14}/> Password-free access. Account registration is restricted to adults aged 18 and over.</div>
   {!registrationEnabled&&<div className="law-login-secure" role="status">New account registration is currently paused. Existing members can still sign in, and public pages remain open to browse.</div>}
   {registrationEnabled&&<div className="law-login-secure">{mode==="signin"?"Need an account?":"Already have an account?"}<button type="button" onClick={()=>{setMode(mode==="signin"?"signup":"signin");setError("");setSent(false)}} style={{border:0,background:"none",color:"var(--green)",textDecoration:"underline",marginLeft:5}}>{mode==="signin"?"Create an account":"Sign in"}</button></div>}
  </section>
 </main>;
}
