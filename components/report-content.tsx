"use client";
import {useState} from "react";
import Link from "next/link";
import {createSupabaseBrowserClient} from "@/lib/supabase";
import "./report-content.css";

type Props={contentType:"problem"|"project";contentId?:string|null;contentPath:string};
const reasons=[
  ["confidential_information","Confidential or privileged information"],
  ["personal_information","Personal or identifying information"],
  ["harassment_or_abuse","Harassment or abusive content"],
  ["spam_or_promotion","Spam or unwanted promotion"],
  ["misleading_or_unsafe","Misleading or potentially unsafe content"],
  ["copyright_or_ownership","Copyright or ownership concern"],
  ["other","Something else"],
] as const;

export default function ReportContent({contentType,contentId=null,contentPath}:Props){
  const [open,setOpen]=useState(false),[reason,setReason]=useState("confidential_information"),[description,setDescription]=useState(""),[busy,setBusy]=useState(false),[message,setMessage]=useState("");
  async function submit(e:React.FormEvent){
    e.preventDefault();
    const db=createSupabaseBrowserClient();
    if(!db){setMessage("Reporting is temporarily unavailable. Please try again later.");return}
    setBusy(true);setMessage("");
    const {data:{user},error:authError}=await db.auth.getUser();
    if(authError||!user){setMessage("Sign in before submitting a report.");setBusy(false);return}
    const {error}=await db.from("moderation_reports").insert({
      reporter_id:user.id,content_type:contentType,content_id:contentId,content_path:contentPath,
      reason,description:description.trim()
    });
    if(error){
      console.error("Moderation report submission failed",error.code);
      setMessage(error.code==="23505"?"You have already reported this content.":"We could not submit the report. Please try again.");
      setBusy(false);return;
    }
    setMessage("Report submitted privately to the Precedent moderation team.");
    setDescription("");setBusy(false);setOpen(false);
  }
  return <section className="report-content">
    <button type="button" className="report-content-trigger" onClick={()=>{setOpen(v=>!v);setMessage("")}}>Report this {contentType}</button>
    {open&&<form className="report-content-panel" onSubmit={submit}>
      <strong>Report content privately</strong>
      <p>Do not include client names, case references, documents or other sensitive information in this report. Only designated moderators can read it.</p>
      <label>Reason<select value={reason} onChange={e=>setReason(e.target.value)}>{reasons.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
      <label>Additional context (optional)<textarea value={description} onChange={e=>setDescription(e.target.value)} maxLength={1200} placeholder="Describe the concern without repeating sensitive information."/></label>
      <div className="report-content-actions"><button type="submit" disabled={busy}>{busy?"Submitting…":"Submit report"}</button><button type="button" className="secondary" onClick={()=>setOpen(false)}>Cancel</button></div>
      {message&&<p role="status" className="report-content-message">{message} {message.startsWith("Sign in")&&<Link href={"/login?next="+encodeURIComponent(contentPath)}>Sign in</Link>}</p>}
    </form>}
    {!open&&message&&<p role="status" className="report-content-message">{message}</p>}
  </section>
}
