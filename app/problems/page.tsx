import Link from "next/link";
import type {Metadata} from "next";
import {seedProblems} from "@/lib/seed-content";
import {createSupabaseServerClient} from "@/lib/supabase-server";
import SiteNav from "@/components/site-nav";
export const metadata:Metadata={title:"Problems | Precedent",description:"Explore legal-work problems and founding briefs seeking real-world validation.",alternates:{canonical:"/problems"},openGraph:{type:"website",title:"Problems | Precedent",description:"Explore legal-work problems and founding briefs seeking real-world validation.",images:[{url:"/opengraph-image"}]},twitter:{card:"summary_large_image",title:"Problems | Precedent",description:"Explore legal-work problems and founding briefs seeking real-world validation.",images:["/opengraph-image"]}};
export const dynamic="force-dynamic";
type Filter="all"|"seed"|"community";
export default async function Problems({searchParams}:{searchParams:Promise<{type?:string}>}){
 const params=await searchParams;
 const filter:Filter=params.type==="seed"||params.type==="community"?params.type:"all";
 let posted:any[]=[];
 try{const db=await createSupabaseServerClient();const {data,error}=await db.from("discussions").select("id,title,body,created_at").eq("category","Problem brief").is("repository_id",null).order("created_at",{ascending:false}).limit(30);if(error)console.error("Problem list failed",error.code);else posted=data||[]}catch{console.error("Problem list unavailable")}
 const showSeeds=filter!=="community",showCommunity=filter!=="seed";const registrationEnabled=process.env.NEXT_PUBLIC_REGISTRATION_ENABLED==="true";
 const siteUrl=(process.env.PRECEDENT_SITE_URL||"https://precedent.up.railway.app").replace(/\/$/,"");const structuredData={"@context":"https://schema.org","@type":"CollectionPage",name:"Problems | Precedent",description:"Legal-work problems and founding briefs seeking real-world validation.",url:siteUrl+"/problems",mainEntity:{"@type":"ItemList",itemListElement:seedProblems.map((problem,index)=>({"@type":"ListItem",position:index+1,name:problem.title,url:siteUrl+"/problems/"+problem.id}))}};
 return <main className="public-page"><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(structuredData).replace(/</g,"\\u003c")}}/><SiteNav/>
  <p className="public-kicker">PROBLEM → PEOPLE → PROGRESS</p><h1>Problems worth working on.</h1>
  <p className="public-lede">A starting point for legal practitioners, clinics, charities, small firms, students, designers and builders. You do not need a technical solution to contribute.</p>
  <section className="public-warning"><b>Transparency matters.</b> Founding seed briefs are proposals using invented examples. They are not commissioned work, verified demand or live client matters. Community submissions are public posts and are not independently verified by Precedent.</section>
  <section className="public-panel" aria-labelledby="posting-guide"><h2 id="posting-guide">Thinking of posting a problem?</h2><div className="public-grid">
   <div><b>Who should submit?</b><p>People who experience a recurring legal-work difficulty, or practitioners and organisations authorised to describe it safely.</p></div>
   <div><b>What makes a good brief?</b><p>Explain who is affected, the current workaround, how often it happens, a synthetic example, acceptance tests and what a safe tool must never do.</p></div>
   <div><b>How long does it take?</b><p>Allow around 10–15 minutes for a useful first brief. You can leave optional details blank. {registrationEnabled?"New members can create an account to publish.":"New account registration is paused; existing members can still publish."}</p></div>
   <div><b>Who can see it?</b><p>Published submissions are public and visible without signing in. Never include client names, case references, personal data, privileged advice or confidential information.</p></div>
   <div><b>What happens next?</b><p>Your post appears in the community list. Other members can express interest and discuss building a prototype. Publication does not mean verification or endorsement.</p></div>
   <div><b>Can a post be removed?</b><p>Use the Contact page to request review or removal. Do not post information that would cause harm if it remained public.</p></div>
  </div><p className="public-meta">Read the <Link className="public-link" href="/privacy">Privacy Notice</Link> and <Link className="public-link" href="/terms">Terms</Link> before publishing. Both currently require final operator/legal review.</p></section>
  <div className="public-actions"><Link className="public-button" href={registrationEnabled?"/problems/new":"/guides/write-a-problem-brief"}>{registrationEnabled?"Post a problem":"Prepare a problem brief"}</Link><Link className="public-button secondary" href="/projects">See worked examples</Link><Link className="public-button secondary" href="/guides/write-a-problem-brief">How to write a brief</Link></div>
  <nav className="problem-filters" aria-label="Filter problem listings">
   <Link aria-current={filter==="all"?"page":undefined} href="/problems">All problems</Link><Link aria-current={filter==="seed"?"page":undefined} href="/problems?type=seed">Founding seed briefs</Link><Link aria-current={filter==="community"?"page":undefined} href="/problems?type=community">Community submissions</Link>
  </nav>
  {showSeeds&&<><h2>Founding seed briefs</h2><p className="public-meta">STATUS: SEEKING VALIDATION · All examples are synthetic.</p><div className="public-grid">{seedProblems.map((p,i)=><article className="public-card" key={p.id}><span className="problem-status status-seeking">SEEKING VALIDATION</span>{" "}<span className="public-meta">SEED BRIEF {String(i+1).padStart(2,"0")} · {p.area.toUpperCase()}</span><h3>{p.title}</h3><p>{p.who} {p.frequency}</p><Link href={"/problems/"+p.id}>Read brief and definition of done →</Link></article>)}</div></>}
  {showCommunity&&<><h2>Community submissions</h2><p className="public-meta">STATUS: NOT INDEPENDENTLY VERIFIED · Public member-submitted posts.</p>{posted.length?<div className="public-grid">{posted.map(p=><article className="public-card" key={p.id}><span className="problem-status status-unverified">NOT INDEPENDENTLY VERIFIED</span><span className="public-meta">COMMUNITY SUBMISSION · {new Date(p.created_at).toLocaleDateString("en-GB")}</span><h3>{p.title}</h3><p>{String(p.body).slice(0,200)}</p><Link href={"/problems/"+p.id}>Read problem →</Link></article>)}</div>:<section className="public-panel"><b>No community submissions yet.</b><p>Have a recurring problem you are authorised to describe? Prepare a short brief using synthetic examples only. New account registration is currently paused, so only existing members can publish.</p><Link className="public-link" href={registrationEnabled?"/problems/new":"/guides/write-a-problem-brief"}>{registrationEnabled?"Be the first to post →":"Prepare a problem brief →"}</Link></section>}</>}
 </main>
}
