"use client";
import {useEffect,useState} from "react";
import type {FormEvent} from "react";
import {useRouter} from "next/navigation";
import {createSupabaseBrowserClient} from "@/lib/supabase";
import {seedProblems} from "@/lib/seed-content";

type Existing={role:string;problem_interest:string;consent_to_contact:boolean};
const registrationEnabled=process.env.NEXT_PUBLIC_REGISTRATION_ENABLED==="true";
const roles=["Law student","SQE candidate","Trainee","Paralegal","Clinic volunteer","Developer or designer","Practitioner","Other"];

export default function SprintInterestForm({returnTo="/sprint"}:{returnTo?:string}){
 const router=useRouter();
 const [userId,setUserId]=useState<string|null>(null);
 const [email,setEmail]=useState("");
 const [name,setName]=useState("");
 const [role,setRole]=useState("");
 const [problem,setProblem]=useState("");
 const [consent,setConsent]=useState(false);
 const [showForm,setShowForm]=useState(false);
 const [existing,setExisting]=useState(false);
 const [loading,setLoading]=useState(true);
 const [busy,setBusy]=useState(false);
 const [notice,setNotice]=useState("");

 useEffect(()=>{
  let alive=true;
  const params=new URLSearchParams(window.location.search);
  if(params.get("waitlist")==="1"){setShowForm(true);window.history.replaceState(null,"",window.location.pathname)}
  const db=createSupabaseBrowserClient();
  if(!db){setNotice("Sprint interest registration is temporarily unavailable.");setLoading(false);return()=>{alive=false}}
  void (async()=>{
   const {data:{user},error}=await db.auth.getUser();
   if(!alive)return;
   if(error||!user){setLoading(false);return}
   const [{data:profile},{data:entry}]=await Promise.all([
    db.from("profiles").select("display_name").eq("id",user.id).maybeSingle(),
    db.from("sprint_waitlist").select("role,problem_interest,consent_to_contact").eq("user_id",user.id).maybeSingle()
   ]);
   if(!alive)return;
   setUserId(user.id);setEmail(user.email||"");
   if(profile?.display_name)setName(profile.display_name);
   if(entry){const saved=entry as Existing;setRole(saved.role);setProblem(saved.problem_interest);setConsent(saved.consent_to_contact);setExisting(true)}
   setLoading(false);
  })();
  return()=>{alive=false};
 },[]);

 function openForm(){
  if(!userId){router.push("/login?next="+encodeURIComponent(returnTo+"?waitlist=1"));return}
  setShowForm(true);
 }

 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();
  const db=createSupabaseBrowserClient();if(!db||!userId||busy)return;
  if(!name.trim()||!role||!problem||!consent){setNotice("Complete every field and confirm that Precedent may contact you about the Sprint.");return}
  setBusy(true);setNotice("");
  try{
   const {data:updatedProfile,error:profileError}=await db.from("profiles").update({display_name:name.trim()}).eq("id",userId).select("id").maybeSingle();
   if(profileError||!updatedProfile)throw profileError||new Error("Profile not found");
   const {error}=await db.from("sprint_waitlist").upsert({user_id:userId,role,problem_interest:problem,consent_to_contact:true,updated_at:new Date().toISOString()},{onConflict:"user_id"});
   if(error)throw error;
   setExisting(true);
   let notification:Response;
   try{
    notification=await fetch("/api/notifications/sprint-interest",{method:"POST"});
   }catch{
    setNotice("Your Sprint interest has been saved, but the founder alert could not be reached. Save again later to retry.");
    return;
   }
   const notificationBody=await notification.json().catch(()=>({}));
   if(notification.ok){
    setNotice("Your Sprint interest has been saved. This is not an application or a confirmed place; dates are not yet confirmed.");
   }else if(notificationBody.configured===false){
    setNotice("Your Sprint interest has been saved, but the founder email alert is not configured yet.");
   }else if(notification.status===409){
    setNotice("Your Sprint interest has been saved. The founder alert has already been sent or is currently being processed.");
   }else{
    setNotice("Your Sprint interest has been saved, but the founder alert could not be sent. Save your interest again later to retry.");
   }
  }catch{setNotice("We could not save your interest. Please try again.")}finally{setBusy(false)}
 }

 async function withdraw(){
  const db=createSupabaseBrowserClient();if(!db||!userId||busy)return;
  setBusy(true);setNotice("");
  try{
   const {error}=await db.from("sprint_waitlist").delete().eq("user_id",userId);
   if(error)throw error;
   setExisting(false);setConsent(false);setNotice("Your Sprint interest has been withdrawn.");
  }catch{setNotice("We could not withdraw your interest. Please try again.")}finally{setBusy(false)}
 }

 return <section className="public-panel" aria-labelledby="sprint-interest-title">
  <h2 id="sprint-interest-title">Interested in the first Sprint?</h2>
  <p>Register your interest while dates are being arranged. This is an interest list, not an application or a confirmed place. Sign in with your email link; the name and email below come from your account.</p>
  {!showForm&&(userId||registrationEnabled)&&<button className="public-button" type="button" onClick={openForm} disabled={loading}>{loading?"Checking sign-in…":userId?"Join the interest list":"Sign in to register interest"}</button>}{!showForm&&!loading&&!userId&&<p className="public-status" role="status">The Sprint interest form is not open to new visitors yet. Precedent is currently a read-only public preview; you can browse the briefs and guides without creating an account.</p>}
  {showForm&&!userId&&<p className="public-status" role="status">{registrationEnabled?"Sign in or create an 18+ account to register your interest.":"New account registration is paused. Sign in to an existing 18+ account to register interest."} <a className="public-link" href={"/login?next="+encodeURIComponent(returnTo+"?waitlist=1")}>Continue to sign in →</a></p>}
  {showForm&&userId&&<form className="public-form" onSubmit={submit}>
   <label className="public-field">Name<input value={name} onChange={e=>setName(e.target.value)} maxLength={80} required/></label>
   <label className="public-field">Email<input type="email" value={email} readOnly disabled/><span className="public-meta">Confirmed through your Precedent sign-in.</span></label>
   <label className="public-field">Your role<select value={role} onChange={e=>setRole(e.target.value)} required><option value="">Choose your role</option>{roles.map(value=><option key={value} value={value}>{value}</option>)}</select></label>
   <label className="public-field">Problem you are interested in<select value={problem} onChange={e=>setProblem(e.target.value)} required><option value="">Choose a problem</option>{seedProblems.map(p=><option key={p.id} value={p.id}>{p.title}</option>)}<option value="Other / not sure yet">Other / not sure yet</option></select></label>
   <label className="public-field public-consent"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)} required/>I agree that Precedent may contact me about the first Sprint. This does not subscribe me to a newsletter.</label>
   <div className="public-actions"><button className="public-button" type="submit" disabled={busy}>{busy?"Saving…":existing?"Update my interest":"Register interest"}</button>{existing&&<button className="public-button secondary" type="button" onClick={withdraw} disabled={busy}>Withdraw interest</button>}</div>
  </form>}
  {notice&&<p className="public-status" role="status" aria-live="polite">{notice}</p>}
 </section>;
}
