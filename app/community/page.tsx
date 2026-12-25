import Link from "next/link";
import SiteNav from "@/components/site-nav";
import {seedProblems,workedExamples} from "@/lib/seed-content";
import SprintInterestForm from "@/components/sprint-interest-form";
import NewsletterSignup from "@/components/newsletter-signup";

export const metadata={title:"Founding cohort | Precedent",description:"Explore the proposed Precedent founding cohort. Applications are not open and dates are not confirmed.",alternates:{canonical:"/community"},openGraph:{type:"website",title:"Founding cohort | Precedent",description:"Explore the proposed Precedent founding cohort. Applications are not open and dates are not confirmed.",images:[{url:"/opengraph-image"}]},twitter:{card:"summary_large_image",title:"Founding cohort | Precedent",description:"Explore the proposed Precedent founding cohort. Applications are not open and dates are not confirmed.",images:["/opengraph-image"]}};

export default function CommunityPage(){const registrationEnabled=process.env.NEXT_PUBLIC_REGISTRATION_ENABLED==="true";
 return <main className="public-page">
  <SiteNav/>
  <p className="public-kicker">PRECEDENT / FOUNDING COHORT</p>
  <h1>The founding cohort.</h1>
  <p className="public-lede">A place for law students, SQE candidates, trainees, paralegals, clinic volunteers and builders who want to turn legal workflow problems into practical, carefully tested prototypes.</p>
  <section className="public-warning"><b>Founding plan, not a live community directory.</b> The first cohort is being shaped now. Applications are not open and no dates or cohort places have been confirmed. The examples below are founding seed content, not live client requests or proof of demand.</section>
  <h2>What the cohort will do</h2>
  <div className="public-grid">
   <article className="public-card"><span className="public-meta">01 / FIND THE PROBLEM</span><h2>Start with a real frustration.</h2><p>Describe a legal task in plain English. No coding experience, AI account or API key is needed to post or read problems.</p></article>
   <article className="public-card"><span className="public-meta">02 / BUILD WITH CARE</span><h2>Make a first prototype.</h2><p>Pair legal understanding with building, design, research and testing. Use synthetic data and keep a human responsible for every important check.</p></article>
   <article className="public-card"><span className="public-meta">03 / SHOW THE WORK</span><h2>Explain what happened.</h2><p>Share a problem page, a documented prototype and a portfolio-ready account of what worked, what failed and what still needs human review.</p></article>
  </div>
  <h2>Proposed cohort size</h2><p>The proposed founding cohort is capped at 40 participants. This is a planning limit, not an open application or a confirmed place.</p>
  <h2>The proposed four-week Sprint</h2>
  <p>The Sprint is planned around a kickoff, focused build weeks, testing and short Demo Friday sessions. The format is still a proposal; the <Link className="public-link" href="/sprint">Sprint page</Link> will be updated when real dates and practical arrangements are confirmed.</p>
  <h2>Founding seed briefs</h2>
  <p>These twelve briefs give the room somewhere honest to start. Each is labelled as a seed example and is open for a real problem-owner to adopt and correct.</p>
  <div className="public-grid">{seedProblems.map((p,i)=><article className="public-card" key={p.id}><span className="public-meta">SEED BRIEF {String(i+1).padStart(2,"0")} · {p.area.toUpperCase()}</span><h2>{p.title}</h2><p>{p.who}</p><Link href={"/problems/"+p.id}>Read the problem →</Link></article>)}</div>
  <h2>Five worked examples</h2>
  <div className="public-grid">{workedExamples.map(p=><article className="public-card" key={p.slug}><span className="public-meta">WORKED EXAMPLE · SYNTHETIC DATA</span><h2>{p.title}</h2><p>{p.what}</p><Link href={"/projects/"+p.slug}>Open example →</Link></article>)}</div>
  <h2>Practical guides</h2><p>Start with <Link className="public-link" href="/guides">the Precedent field guides</Link> on responsible building, writing testable briefs and checking AI-generated legal claims.</p><h2>Interested in taking part?</h2>
  <p>Register your interest in the founding cohort below. The same form is available on the <Link className="public-link" href="/sprint">Sprint page</Link>. This is an expression of interest only, not an application or confirmed place; dates and places are not confirmed. {registrationEnabled?"New members can create an account to register interest.":"New account registration is paused; only existing 18+ members can register interest."} Do not include confidential, privileged or client-identifiable information.</p>
  <SprintInterestForm returnTo="/community"/>
  <NewsletterSignup/>
  <div className="public-actions"><Link className="public-button" href="/contact">Contact the founder</Link><Link className="public-button secondary" href={registrationEnabled?"/problems/new":"/guides/write-a-problem-brief"}>{registrationEnabled?"Post a problem":"Prepare a problem brief"}</Link><Link className="public-button secondary" href="/sprint">Read the Sprint plan</Link></div>
 </main>;
}
