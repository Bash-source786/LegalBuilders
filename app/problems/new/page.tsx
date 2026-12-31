"use client";
import Link from "next/link";
import {useEffect,useRef,useState} from "react";
import {useRouter} from "next/navigation";
import {createSupabaseBrowserClient} from "@/lib/supabase";
import SiteNav from "@/components/site-nav";
type FormValues={title:string;who:string;reviewer:string;frequency:string;workaround:string;exampleInput:string;exampleOutput:string;sample:string;good:string;acceptanceTests:string;definition:string;never:string};
const registrationEnabled=process.env.NEXT_PUBLIC_REGISTRATION_ENABLED==="true";
const initial:FormValues={title:"",who:"",reviewer:"",frequency:"",workaround:"",exampleInput:"",exampleOutput:"",sample:"",good:"",acceptanceTests:"",definition:"",never:""};
export default function NewProblem(){
 const router=useRouter();
 const [form,setForm]=useState<FormValues>(initial);
 const [safe,setSafe]=useState(false),[busy,setBusy]=useState(false),[notice,setNotice]=useState("");
 const submitting=useRef(false);
 const change=(key:keyof FormValues,value:string)=>setForm(v=>({...v,[key]:value}));
 useEffect(()=>{if(!busy)return;const warn=(event:BeforeUnloadEvent)=>{event.preventDefault();event.returnValue=""};window.addEventListener("beforeunload",warn);return()=>window.removeEventListener("beforeunload",warn)},[busy]);
 async function submit(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();
  if(submitting.current||busy)return;
  const trimmed={...form,title:form.title.trim()};
  for(const [key,value] of Object.entries(trimmed)){if(key!=="reviewer"&&key!=="sample"&&!value.trim()){setNotice("Please complete every required field before publishing.");return}}
  if(trimmed.title.length<8){setNotice("Use a title of at least 8 characters.");return}
  if(!safe){setNotice("Confirm that your submission contains synthetic examples only.");return}
  const db=createSupabaseBrowserClient();
  if(!db){setNotice("Problem posting is temporarily unavailable. Please try again later.");return}
  submitting.current=true;setBusy(true);setNotice("");
  try{
   const {data:{user},error:authError}=await db.auth.getUser();
   if(authError||!user){setNotice("Sign in to publish a problem. Reading seed briefs is open to everyone.");return}
   const body=["WHO HAS THIS PROBLEM: "+trimmed.who,"PROBLEM OWNER / REVIEWER: "+(trimmed.reviewer.trim()||"Not yet identified — seeking a real problem-owner or practitioner reviewer."),"HOW OFTEN: "+trimmed.frequency,"CURRENT WORKAROUND: "+trimmed.workaround,"SYNTHETIC EXAMPLE INPUT: "+trimmed.exampleInput,"EXPECTED EXAMPLE OUTPUT: "+trimmed.exampleOutput,"ADDITIONAL SYNTHETIC SAMPLE NOTES: "+trimmed.sample,"WHAT GOOD LOOKS LIKE: "+trimmed.good,"ACCEPTANCE TESTS: "+trimmed.acceptanceTests,"DEFINITION OF DONE: "+trimmed.definition,"WHAT MUST NEVER HAPPEN: "+trimmed.never,"SAFETY: The author confirmed examples are synthetic and identifying or confidential information has been removed."].join("\n\n");
   const {data,error}=await db.from("discussions").insert({author_id:user.id,title:trimmed.title,body,category:"Problem brief",repository_id:null}).select("id").single();
   if(error){console.error("Problem submission failed",error.code);setNotice(error.code==="23505"?"This submission may already exist. Check your problem list before trying again.":"We could not publish this problem. Your draft remains on this page; please try again or contact Precedent.");return}
   setNotice("Published. Opening your public problem page…");
   router.push("/problems/"+data.id);
  }catch(error){console.error("Problem submission request failed",error instanceof Error?error.name:"unknown");setNotice("We could not reach the publishing service. Your draft remains on this page; check your connection and try again.")}
  finally{submitting.current=false;setBusy(false)}
 }
 const field=(key:keyof FormValues,label:string,placeholder:string,opts:{required?:boolean;max?:number;min?:number;area?:boolean;help?:string}={})=><label className="public-field" key={key}>{label}{opts.help&&<small>{opts.help}</small>}{opts.area?<textarea required={opts.required!==false} minLength={opts.min} maxLength={opts.max||1200} value={form[key]} onChange={e=>change(key,e.target.value)} placeholder={placeholder} aria-describedby={key+"-count"}/>:<input required={opts.required!==false} minLength={opts.min} maxLength={opts.max||300} value={form[key]} onChange={e=>change(key,e.target.value)} placeholder={placeholder} />}{opts.area&&<small id={key+"-count"}>{form[key].length}/{opts.max||1200} characters</small>}</label>;
 return <main className="public-page"><SiteNav/><Link className="public-back" href="/problems">← Back to problems</Link>
  <p className="public-kicker">POST A PROBLEM</p><h1>Start with the problem.</h1>
  <p className="public-lede">You do not need a technical idea or a finished solution. Explain the task that is difficult, who it affects and what a better outcome would look like.</p>
  {!registrationEnabled&&<section className="public-warning" role="status"><b>New account registration is paused.</b> Only existing members can publish a problem. If you already have an account, <Link className="public-link" href="/login?next=/problems/new">sign in before continuing</Link>. New visitors can prepare a brief here, but cannot submit it until registration reopens.</section>}
  <section className="public-panel"><b>Allow 10–15 minutes.</b><p>Useful submissions explain the people affected, current workaround, frequency, a made-up example, measurable acceptance tests and safety limits. Required fields are marked by the browser; optional fields are labelled.</p></section>
  <section className="public-warning public-visibility-warning"><b>Public means public.</b> Posts publish immediately and can be read by anyone, including search engines. Never include client names, case references, contact details, privileged advice, confidential documents, personal data or identifying facts. Use invented examples only. Precedent does not promise anonymity. Removal requests can be sent through the <Link className="public-link" href="/contact">Contact page</Link>, but do not rely on removal as a substitute for not sharing sensitive information.</section>
  <form className="public-form" onSubmit={submit} noValidate={false}>
   <section className="problem-form-progress" aria-live="polite"><b>Prepare your brief</b><span>{Object.entries(form).filter(([key,value])=>key!=="reviewer"&&key!=="sample"&&value.trim().length>0).length} of 10 required sections started</span><div><i style={{width:(Object.entries(form).filter(([key,value])=>key!=="reviewer"&&key!=="sample"&&value.trim().length>0).length/10*100)+"%"}}/></div><small>Your answers stay on this page until you choose to publish. Registration is currently paused for new visitors.</small></section>
   {field("title","Problem title","What is the task or problem?",{min:8,max:140})}
   {field("who","Who has this problem?","Describe the role or group, not a named person.",{area:true,min:10,max:1000})}
   {field("reviewer","Problem owner or practitioner reviewer (optional)","Role or organisation type, not a named client or confidential contact.",{required:false,max:300})}
   {field("frequency","How often does it happen?","State a known frequency, or write “not yet verified”.",{max:300})}
   {field("workaround","What is the current workaround?","What do people do now?",{area:true,min:10})}
   {field("exampleInput","Synthetic example input","Provide an invented input only. Never paste a real client document.",{area:true,min:10})}
   {field("exampleOutput","Expected example output","Describe what a safe first version should return, including uncertainty.",{area:true,min:10})}
   {field("sample","Additional synthetic sample notes (optional)","Add context that helps a builder understand the invented example.",{required:false,area:true})}
   {field("good","What would a good outcome look like?","Describe something a person could test.",{area:true,min:10})}
   {field("acceptanceTests","Acceptance tests","List concrete pass/fail tests, edge cases and what should happen when information is missing.",{area:true,min:10})}
   {field("definition","How will you know the first version is done?","List a testable definition of done.",{area:true,min:10})}
   {field("never","What must the tool never do?","List unsafe outcomes, prohibited data or decisions that must stay with a human.",{area:true,min:10})}
   <label className="public-checkbox"><input type="checkbox" checked={safe} onChange={e=>setSafe(e.target.checked)} required/><span>I confirm I am authorised to share this information, have removed all client-identifiable, confidential and privileged information, and that every example or sample dataset is synthetic.</span></label>
   <p className="public-meta">Posting requires a free account. Submissions are public immediately. No API key or technical knowledge is needed. Read the <Link className="public-link" href="/privacy">Privacy Notice</Link> and <Link className="public-link" href="/terms">Terms</Link> before publishing.</p>
   <button className="public-button" disabled={busy||!safe}>{busy?"Publishing…":"Publish public problem"}</button>
   {notice&&<p className="public-status" role="status" aria-live="polite">{notice} {notice.startsWith("Sign in")&&<Link href="/login?next=/problems/new">Sign in with an email link</Link>}{notice.startsWith("We could not publish")&&<Link className="public-link" href="/contact">Contact Precedent</Link>}</p>}
  </form>
 </main>
}
