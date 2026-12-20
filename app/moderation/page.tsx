"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {createSupabaseBrowserClient} from "@/lib/supabase";
import SiteNav from "@/components/site-nav";
import "./moderation.css";

const FOUNDER_ID="f8417f12-db07-4ede-b028-e28c35c0c446";
type Report={id:string;reporter_id:string;content_type:"problem"|"project";content_id:string|null;content_path:string;reason:string;description:string;status:"open"|"in_review"|"resolved"|"dismissed";moderator_notes:string;created_at:string;updated_at:string;resolved_at:string|null};
const reasonLabels:Record<string,string>={confidential_information:"Confidential or privileged information",personal_information:"Personal or identifying information",harassment_or_abuse:"Harassment or abusive content",spam_or_promotion:"Spam or unwanted promotion",misleading_or_unsafe:"Misleading or potentially unsafe content",copyright_or_ownership:"Copyright or ownership concern",other:"Something else"};
export default function ModerationPage(){
 const [userId,setUserId]=useState<string|null>(null),[reports,setReports]=useState<Report[]>([]),[filter,setFilter]=useState("open"),[loading,setLoading]=useState(true),[error,setError]=useState(""),[saving,setSaving]=useState<string|null>(null),[notes,setNotes]=useState<Record<string,string>>({});
 const db=createSupabaseBrowserClient();
 async function load(){
  if(!db){setError("Moderation is temporarily unavailable.");setLoading(false);return}
  const {data:{user}}=await db.auth.getUser();setUserId(user?.id??null);
  if(user?.id!==FOUNDER_ID){setLoading(false);return}
  const {data,error}=await db.from("moderation_reports").select("*").order("created_at",{ascending:false}).range(0,199);
  if(error){console.error("Moderation queue load failed",error.code);setError("The private moderation queue could not be loaded.");}
  else{const rows=(data||[]) as Report[];setReports(rows);setNotes(Object.fromEntries(rows.map(r=>[r.id,r.moderator_notes||""])));}
  setLoading(false);
 }
 useEffect(()=>{void load()},[]);
 async function update(report:Report,status:Report["status"]){
  if(!db)return;setSaving(report.id);setError("");
  const resolvedAt=status==="resolved"||status==="dismissed"?new Date().toISOString():null;
  const {data,error}=await db.from("moderation_reports").update({status,moderator_notes:(notes[report.id]||"").trim(),updated_at:new Date().toISOString(),resolved_at:resolvedAt}).eq("id",report.id).select("*").single();
  if(error){console.error("Moderation report update failed",error.code);setError("The report could not be updated. Check your moderator access and try again.");}
  else setReports(rows=>rows.map(r=>r.id===report.id?data as Report:r));
  setSaving(null);
 }
 const visible=reports.filter(r=>filter==="all"||r.status===filter);
 return <main className="moderation-page"><SiteNav/><header className="moderation-header"><p className="public-kicker">PRIVATE ADMINISTRATION</p><h1>Moderation queue</h1><p>Reports are visible only to designated Precedent moderators. Review the concern, inspect the public content and record the decision.</p></header>
 {loading?<p>Loading private queue…</p>:userId!==FOUNDER_ID?<section className="moderation-empty"><h2>Access restricted</h2><p>This area is available to designated moderators only.</p><Link href="/">Return to Precedent</Link></section>:<>
 {error&&<p className="moderation-error" role="alert">{error}</p>}
 <div className="moderation-toolbar"><span>{reports.filter(r=>r.status==="open").length} open reports</span><select value={filter} onChange={e=>setFilter(e.target.value)}><option value="open">Open</option><option value="in_review">In review</option><option value="resolved">Resolved</option><option value="dismissed">Dismissed</option><option value="all">All reports</option></select></div>
 <section className="moderation-list">{visible.map(report=><article className="moderation-card" key={report.id}><div className="moderation-card-head"><div><span className="moderation-type">{report.content_type.toUpperCase()} REPORT</span><h2>{reasonLabels[report.reason]||report.reason}</h2></div><span className={"moderation-status "+report.status}>{report.status.replace("_"," ")}</span></div><p className="moderation-date">Submitted {new Date(report.created_at).toLocaleString("en-GB")} · Reporter {report.reporter_id.slice(0,8)}…</p>{report.description&&<blockquote>{report.description}</blockquote>}<p className="moderation-target"><b>Reported page:</b> <a href={report.content_path} target="_blank" rel="noreferrer">{report.content_path}</a></p><label>Moderator notes<textarea value={notes[report.id]??""} onChange={e=>setNotes(v=>({...v,[report.id]:e.target.value}))} maxLength={2000} placeholder="Record the decision and any follow-up."/></label><div className="moderation-actions"><button disabled={saving===report.id} onClick={()=>void update(report,"in_review")}>Mark in review</button><button disabled={saving===report.id} onClick={()=>void update(report,"resolved")}>Resolve</button><button disabled={saving===report.id} className="secondary" onClick={()=>void update(report,"dismissed")}>Dismiss</button><button disabled={saving===report.id} className="secondary" onClick={()=>void update(report,"open")}>Reopen</button></div></article>)}{!visible.length&&<div className="moderation-empty"><h2>No reports in this view</h2><p>New reports will appear here when submitted.</p></div>}</section>
 </>}
 </main>
}
