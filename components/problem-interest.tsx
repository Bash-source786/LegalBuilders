"use client";
import {useCallback,useEffect,useState} from "react";
import {usePathname,useSearchParams} from "next/navigation";
import {createSupabaseBrowserClient} from "@/lib/supabase";
type InterestType="have_problem"|"will_build";
type Counts={have_problem:number;will_build:number};
export default function ProblemInterest({problemKey}:{problemKey:string}){
 const pathname=usePathname();
 const searchParams=useSearchParams();
 const [counts,setCounts]=useState<Counts>({have_problem:0,will_build:0});
 const [busy,setBusy]=useState<InterestType|null>(null);
 const [notice,setNotice]=useState("");
 const loadCounts=useCallback(async()=>{
  const db=createSupabaseBrowserClient();if(!db)return;
  const {data,error}=await db.rpc("get_problem_interest_counts",{p_problem_key:problemKey});
  if(error){console.error("Problem interest counts unavailable",error.code);return}
  const next:Counts={have_problem:0,will_build:0};
  for(const row of data||[]){if(row.interest_type==="have_problem"||row.interest_type==="will_build")next[row.interest_type]=Number(row.interest_count)||0}
  setCounts(next);
 },[problemKey]);
 const registerInterest=useCallback(async(type:InterestType)=>{
  const db=createSupabaseBrowserClient();
  if(!db){setNotice("Interest registration is temporarily unavailable.");return}
  setBusy(type);setNotice("");
  try{
   const {data:{user},error:authError}=await db.auth.getUser();
   if(authError||!user){
    const next=pathname+"?interest="+type;
    window.location.assign("/login?next="+encodeURIComponent(next));
    return;
   }
   const {error}=await db.from("problem_interests").insert({problem_key:problemKey,interest_type:type,user_id:user.id});
   if(error?.code==="23505")setNotice("You have already registered this interest.");
   else if(error)throw error;
   else setNotice(type==="have_problem"?"Thanks. Your interest as a problem-owner has been recorded.":"Thanks. Your interest as a builder has been recorded.");
   await loadCounts();
  }catch{setNotice("We could not save your interest. Please try again.")}finally{setBusy(null)}
 },[loadCounts,pathname,problemKey]);
 useEffect(()=>{
  void loadCounts();
  const pending=searchParams.get("interest");
  if(pending==="have_problem"||pending==="will_build"){
   window.history.replaceState(null,"",pathname);
   void registerInterest(pending);
  }
 },[loadCounts,pathname,registerInterest,searchParams]);
 return <section className="public-panel" aria-label="Register interest in this problem">
  <h2>Help move this problem forward.</h2>
  <p>Register whether you have experienced this problem or would like to build a solution. Sign in with an email link to record your interest.</p>
  <div className="public-actions">
   <button type="button" className="public-button" disabled={busy!==null} onClick={()=>registerInterest("have_problem")}>{busy==="have_problem"?"Saving…":"I have this problem"}{counts.have_problem>0?" · "+counts.have_problem:""}</button>
   <button type="button" className="public-button secondary" disabled={busy!==null} onClick={()=>registerInterest("will_build")}>{busy==="will_build"?"Saving…":"I'll build this"}{counts.will_build>0?" · "+counts.will_build:""}</button>
  </div>
  {counts.have_problem===0&&counts.will_build===0&&<p className="public-meta">Be the first to register interest.</p>}
  {notice&&<p className="public-status" role="status" aria-live="polite">{notice}</p>}
 </section>;
}
