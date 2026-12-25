import Link from "next/link";
import SiteNav from "@/components/site-nav";
import SprintInterestForm from "@/components/sprint-interest-form";
import NewsletterSignup from "@/components/newsletter-signup";

export const metadata={title:"Sprint | Precedent",description:"The proposed four-week, problem-first Precedent Sprint. Dates will be published when confirmed.",alternates:{canonical:"/sprint"},openGraph:{type:"website",title:"Sprint | Precedent",description:"The proposed four-week, problem-first Precedent Sprint. Dates will be published when confirmed.",images:[{url:"/opengraph-image"}]},twitter:{card:"summary_large_image",title:"Sprint | Precedent",description:"The proposed four-week, problem-first Precedent Sprint. Dates will be published when confirmed.",images:["/opengraph-image"]}};

export default function Sprint(){
 return <main className="public-page">
  <SiteNav/>
  <p className="public-kicker">A COHORT, NOT A FORUM</p>
  <h1>The Precedent Sprint.</h1>
  <p className="public-lede">A proposed four-week, problem-first build programme. Small teams choose a seed brief, make a prototype with synthetic data, test it honestly and show what they learned.</p>
  <SprintInterestForm/>
  <NewsletterSignup/><section className="public-warning"><b>Applications are not open. No dates are confirmed.</b> The schedule below is the proposed format, not an announced event. A kickoff date, Demo Friday dates, time zone, session length, venue, cohort size and application window will be published only when they are confirmed.</section>
  <div className="public-detail"><b>Proposed cohort size</b><span>Proposed cap: 40 participants. This is a planning limit, not an open application or a confirmed place.</span></div>
  <div className="public-detail"><b>Week 0 · Recruit</b><span>Invite people through societies and clinics, match problem-owners with builders and choose briefs.</span></div>
  <div className="public-detail"><b>Week 1 · Kickoff</b><span>Proposed 45-minute session on standards, synthetic data, templates and team plans. The session time is not yet scheduled.</span></div>
  <div className="public-detail"><b>Week 2 · Build</b><span>Build week and a short demo session: five demos, three minutes each, including what broke.</span></div>
  <div className="public-detail"><b>Week 3 · Test</b><span>Test with a real user using synthetic data where a suitable tester is arranged, record failures and capture feedback.</span></div>
  <div className="public-detail"><b>Week 4 · Demo Day</b><span>Publish a gallery of problem-linked projects with data, failure modes, evaluation and human checks.</span></div>
  <h2>What participants should leave with</h2>
  <ul><li>A problem page and a documented prototype.</li><li>A clear build log and evaluation checklist.</li><li>Feedback from collaborators and, where arranged, a real user.</li><li>A portfolio page that is honest about limits and results.</li></ul>
  <h2>Who it is for</h2>
  <p>Law students, SQE candidates, trainees, paralegals, clinic volunteers and builders. You do not need to arrive with a finished product or prior coding experience.</p>
  <p>The programme is still being organised. Contact the founder if you want to express interest or discuss hosting a session; this is not an application or a confirmed place.</p>
  <h2>Working with Precedent</h2>
  <p>Societies can explore a 45-minute build night, mentors can offer a focused prototype review, and clinics can suggest a supervisor-led administrative workflow problem.</p>
  <div className="public-actions"><Link className="public-button secondary" href="/societies">For societies</Link><Link className="public-button secondary" href="/mentors">For mentors</Link><Link className="public-button secondary" href="/clinics">For clinics</Link></div>
  <div className="public-actions"><Link className="public-button" href="/contact">Contact the founder</Link><Link className="public-button secondary" href="/problems">Explore seed briefs</Link><Link className="public-button secondary" href="/templates">Use the templates</Link></div>
 </main>;
}
