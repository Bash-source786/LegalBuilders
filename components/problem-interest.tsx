"use client";
import {useCallback,useEffect,useState} from "react";
import {createSupabaseBrowserClient} from "@/lib/supabase";
type InterestType="have_problem"|"will_build";
type Counts={have_problem:number;will_build:number};
const registrationEnabled=process.env.NEXT_PUBLIC_REGISTRATION_ENABLED==="true";
export default function ProblemInterest({problemKey}:{problemKey:string}){
 const [counts,setCounts]=useState<Counts|null>(null);
 const [busy,setBusy]=useState<InterestType|null>(null);
 const [notice,setNotice]=useState("");
 const loadCounts=useCallback(async()=>{
  const db=createSupabaseBrowserClient();if(!db)return;
  const {data,error}=await db.from("problem_interest_counts").select("interest_type,interest_count").eq("problem_key",problemKey);
  if(error){console.error("Problem interest counts unavailable",error.code);return}
  const next:Counts={have_problem:0,will_build:0};
  for(const row of (data||[]) as Array<{interest_type:InterestType;interest_count:number}>){next[row.interest_type]=Number(row.interest_count)||0}
  setCounts(next);
 },[problemKey]);
 const registerInterest=useCallback(async(type:InterestType)=>{
  const db=createSupabaseBrowserClient();
  if(!db){setNotice("Interest registration is temporarily unavailable.");return}
  setBusy(type);setNotice("");
  try{
   const {data:{user},error:authError}=await db.auth.getUser();
   if(authError||!user){
    const next=window.location.pathname+"?interest="+type;
    window.location.assign("/login?next="+encodeURIComponent(next));
    return;
   }
   const {error}=await db.from("problem_interests").insert({problem_key:problemKey,interest_type:type,user_id:user.id});
   if(error?.code==="23505")setNotice("You have already registered this interest.");
   else if(error)throw error;
   else setNotice(type==="have_problem"?"Thanks. Your interest as a problem-owner has been recorded.":"Thanks. Your interest as a builder has been recorded.");
   await loadCounts();
  }catch{setNotice("We could not save your interest. Please try again.")}finally{setBusy(null)}
 },[loadCounts,problemKey]);
 useEffect(()=>{
  void loadCounts();
  const pending=new URLSearchParams(window.location.search).get("interest");
  if(pending==="have_problem"||pending==="will_build"){
   window.history.replaceState(null,"",window.location.pathname);
   void registerInterest(pending);
  }
 },[loadCounts,registerInterest]);
 return <section id="problem-help" className="public-panel" aria-label="Ways to help with this problem">
  <h2>How can I help?</h2>
  <p>You can contribute in several ways: explain how the workflow works in practice, validate whether the problem is real, offer legal or operational expertise, test a prototype, give design or coding help, or mentor a team. You do not need to do all of these.</p>
  <p>Choose the closest match below to register your interest. {registrationEnabled?"New members can create an account.":"New account registration is paused; existing members can still sign in and register interest."}</p>
  <div className="public-actions">
   <button type="button" className="public-button" disabled={busy!==null} onClick={()=>registerInterest("have_problem")}>{busy==="have_problem"?"Saving…":"I have this problem"}{counts&&counts.have_problem>0?" · "+counts.have_problem+" have this problem":""}</button>
   <button type="button" className="public-button secondary" disabled={busy!==null} onClick={()=>registerInterest("will_build")}>{busy==="will_build"?"Saving…":"I'll build this"}{counts&&counts.will_build>0?" · "+counts.will_build+" want to build":""}</button>
  </div>
  {counts&&counts.have_problem===0&&<p className="public-meta">Be the first to register as someone with this problem.</p>}{counts&&counts.will_build===0&&<p className="public-meta">Be the first to register as a builder.</p>}
  {notice&&<p className="public-status" role="status" aria-live="polite">{notice}</p>}
 </section>;
}
