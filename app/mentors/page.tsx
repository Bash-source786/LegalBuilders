import Link from "next/link";
import SiteNav from "@/components/site-nav";
import ShareActions from "@/components/share-actions";

export const metadata={title:"For mentors and reviewers | Precedent",description:"A small, clearly scoped way to review a legal technology prototype or give feedback at a Precedent demo session.",alternates:{canonical:"/mentors"},openGraph:{type:"website",title:"For mentors and reviewers | Precedent",description:"A small, clearly scoped way to review a legal technology prototype or give feedback at a Precedent demo session.",images:[{url:"/opengraph-image"}]},twitter:{card:"summary_large_image",title:"For mentors and reviewers | Precedent",description:"A small, clearly scoped way to review a legal technology prototype or give feedback at a Precedent demo session.",images:["/opengraph-image"]}};

export default function MentorsPage() {
  return <main className="public-page">
    <SiteNav />
    <p className="public-kicker">FOR MENTORS AND REVIEWERS</p>
    <h1>One useful review. No ongoing commitment.</h1>
    <p className="public-lede">Precedent is looking to make prototype feedback specific and practical. A reviewer can help a team understand whether a tool solves the stated problem, where it fails and what a human must check.</p>
    <section className="public-grid">
      <article className="public-card"><span className="public-meta">OPTION 01</span><h2>Review a brief</h2><p>Read a short problem statement and comment on its scope, assumptions, missing context and definition of done.</p></article>
      <article className="public-card"><span className="public-meta">OPTION 02</span><h2>Review a prototype</h2><p>Spend around 30 minutes looking at a demonstration, its synthetic test cases, failure modes and human checks.</p></article>
      <article className="public-card"><span className="public-meta">OPTION 03</span><h2>Give Demo Day feedback</h2><p>If a Demo Day is scheduled, offer a short review of a team's presentation and evidence. Dates and reviewers will only be announced once confirmed.</p></article>
    </section>
    <h2>What reviewers are not being asked to do</h2>
    <ul><li>Provide legal advice to members or members of the public.</li><li>Review real client files or confidential matter material.</li><li>Endorse a prototype, guarantee its accuracy or take responsibility for its use.</li><li>Commit to an ongoing mentoring relationship.</li></ul>
    <section className="public-warning"><b>Safeguarding and confidentiality.</b> The community is intended for adults aged 18+. No private conversations with unknown adults or unmoderated one-to-one calls are part of this invitation. Any review must use synthetic data only. A named adult moderator and safeguarding arrangements must be confirmed before public recruitment or events.</section>
    <h2>Offer a short review</h2>
    <p>Use the contact page to describe your relevant experience and whether you would prefer to review a brief, prototype or scheduled demo. No role, date or partnership is confirmed until agreed.</p>
    <div className="public-actions"><Link className="public-button" href="/contact">Get in touch</Link><Link className="public-button secondary" href="/projects">Explore worked examples</Link></div>
    <ShareActions />
  </main>;
}
