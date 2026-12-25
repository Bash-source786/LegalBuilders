import Link from "next/link";
import SiteNav from "@/components/site-nav";
import ShareActions from "@/components/share-actions";

export const metadata={
  title:"CaseChronicle founding walkthrough | Precedent",
  description:"A fictional source-conflict walkthrough showing how a chronology can preserve disagreement for human review.",
  alternates:{canonical:"/demos/casechronicle"},
  openGraph:{type:"article",title:"CaseChronicle founding walkthrough | Precedent",description:"A fictional source-conflict walkthrough showing how a chronology can preserve disagreement for human review.",images:[{url:"/opengraph-image"}]},
  twitter:{card:"summary_large_image",title:"CaseChronicle founding walkthrough | Precedent",description:"A fictional source-conflict walkthrough showing how a chronology can preserve disagreement for human review.",images:["/opengraph-image"]}
};

export default function CaseChronicleWalkthrough(){
  return <main className="public-page">
    <SiteNav/>
    <Link className="public-back" href="/demos">← Demo archive</Link>
    <p className="public-kicker">FOUNDING WALKTHROUGH · CASECHRONICLE</p>
    <h1>When two sources disagree on a date.</h1>
    <p className="public-lede">CaseChronicle is a private chronology workspace. This fictional walkthrough shows why a useful chronology should preserve source references and uncertainty instead of quietly choosing one version.</p>
    <section className="public-warning"><b>Illustrative only.</b> This is a written synthetic walkthrough, not a live Demo Friday session, independent user test or claim of accuracy. Every date and document description below is invented.</section>

    <h2>The fictional problem</h2>
    <p>A person is preparing a chronology of a fictional tenancy matter. Two synthetic notes describe the same inspection but give different dates.</p>
    <div className="public-grid">
      <article className="public-card">
        <span className="public-meta">SOURCE A · FICTIONAL EMAIL</span>
        <h3>6 February 2025</h3>
        <p>Synthetic note C records the inspection as having taken place on 6 February 2025.</p>
        <p className="public-meta">Reference: Synthetic note C</p>
      </article>
      <article className="public-card">
        <span className="public-meta">SOURCE B · FICTIONAL ATTENDANCE NOTE</span>
        <h3>7 February 2025</h3>
        <p>Synthetic note D records what appears to be the same inspection as having taken place on 7 February 2025.</p>
        <p className="public-meta">Reference: Synthetic note D</p>
      </article>
    </div>

    <h2>What should happen</h2>
    <ol>
      <li>Keep both entries and their source references visible.</li>
      <li>Mark the disputed event as disputed rather than selecting a date automatically.</li>
      <li>Ask a human reviewer to open both sources and decide whether the records describe the same event.</li>
      <li>If the conflict cannot be resolved, preserve the uncertainty in the chronology and export.</li>
    </ol>
    <section className="public-panel">
      <h2>What the current prototype supports</h2>
      <ul>
        <li>A separate private chronology workspace for signed-in members; the public demo itself is read-only.</li>
        <li>Manually entered dated events with source and page references.</li>
        <li>Unverified, verified and disputed event statuses.</li>
        <li>CSV export for a human to review.</li>
      </ul>
      <p><b>What it does not do:</b> ingest documents, extract dates automatically, detect contradictions, verify evidence or give legal advice. A person must enter and check every event.</p>
    </section>
    <h2>What still needs testing</h2>
    <p>The public interactive demo at /casechronicle shows the same fictional conflict, a missing source and a CSV export. The written walkthrough is not evidence of independent testing. A reviewer should check that both entries remain distinct, that disputed status is visible in the timeline and that the export preserves both source references and statuses.</p>
    <p className="public-meta">Next Demo Friday: not yet scheduled. A live session will be listed only after a date is confirmed and the demo has actually taken place.</p>
    <div className="public-actions">
      <Link className="public-button" href="/projects/casechronicle">Open the CaseChronicle worked example</Link>
      <Link className="public-button secondary" href="/casechronicle">Read about CaseChronicle</Link>
    </div>
    <ShareActions/>
  </main>;
}
