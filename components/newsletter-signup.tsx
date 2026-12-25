"use client";
import {useState} from "react";
import Link from "next/link";
export default function NewsletterSignup(){
 const [email,setEmail]=useState("");const [consent,setConsent]=useState(false);const [busy,setBusy]=useState(false);const [message,setMessage]=useState("");const [complete,setComplete]=useState(false);
 async function submit(event:React.FormEvent<HTMLFormElement>){
  event.preventDefault();if(busy||complete)return;setBusy(true);setMessage("");
  try{const form=new FormData(event.currentTarget);const response=await fetch("/api/newsletter/subscribe",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({email,consent,company:String(form.get("company")||"")})});const result=await response.json() as {ok?:boolean;message?:string};setMessage(result.message||"We could not process your request.");if(response.ok&&result.ok){setComplete(true);setEmail("");setConsent(false)}}catch{setMessage("Newsletter sign-up is temporarily unavailable. Please try again later.")}finally{setBusy(false)}
 }
 if(process.env.NEXT_PUBLIC_NEWSLETTER_ENABLED!=="true")return <section className="public-panel newsletter-panel" aria-labelledby="newsletter-title"><p className="public-kicker">THE PRECEDENT NEWSLETTER</p><h2 id="newsletter-title">A useful note, once a week.</h2><p>Sunday: 3 problems, 2 tools, 1 lesson. No hype, unsubscribe any time.</p><p className="public-status">Newsletter subscriptions are temporarily paused while we finish the secure confirmation setup. The first issue will be announced here.</p></section>;
 return <section className="public-panel newsletter-panel" aria-labelledby="newsletter-title"><p className="public-kicker">THE PRECEDENT NEWSLETTER</p><h2 id="newsletter-title">A useful note, once a week.</h2><p>Sunday: 3 problems, 2 tools, 1 lesson. No hype, unsubscribe any time.</p>
 {complete?<p className="public-status" role="status" aria-live="polite">{message}</p>:<form className="public-form newsletter-form" onSubmit={submit}>
 <label className="public-field">Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email" maxLength={254} required placeholder="you@example.com"/></label>
 <div className="newsletter-honeypot" aria-hidden="true"><label>Leave this field empty<input name="company" tabIndex={-1} autoComplete="off"/></label></div>
 <label className="public-checkbox"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)} required/>I agree to receive the weekly Precedent newsletter by email. I can unsubscribe at any time. This is separate from Sprint interest registration.</label>
 <p className="public-meta">We use your email only to manage this newsletter subscription. Read the <Link className="public-link" href="/privacy">Privacy Notice draft</Link>.</p>
 <button className="public-button" type="submit" disabled={busy||!consent}>{busy?"Submitting…":"Subscribe"}</button>{message&&<p className="public-status" role="status" aria-live="polite">{message}</p>}
 </form>}</section>
}
