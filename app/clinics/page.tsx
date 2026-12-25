import Link from "next/link";
import SiteNav from "@/components/site-nav";
import ShareActions from "@/components/share-actions";

export const metadata={title:"For legal clinics | Precedent",description:"A supervisor-led way for legal clinics to describe an administrative workflow problem for a synthetic-data prototype.",alternates:{canonical:"/clinics"},openGraph:{type:"website",title:"For legal clinics | Precedent",description:"A supervisor-led way for legal clinics to describe an administrative workflow problem for a synthetic-data prototype.",images:[{url:"/opengraph-image"}]},twitter:{card:"summary_large_image",title:"For legal clinics | Precedent",description:"A supervisor-led way for legal clinics to describe an administrative workflow problem for a synthetic-data prototype.",images:["/opengraph-image"]}};

export default function ClinicsPage() {
  return <main className="public-page">
    <SiteNav />
    <p className="public-kicker">FOR LEGAL CLINICS</p>
    <h1>Start with the admin task volunteers hate.</h1>
    <p className="public-lede">Precedent explores whether small, carefully tested prototypes can make legal workflows clearer. The starting point is a problem described by a clinic team, not an AI tool looking for a use.</p>
    <h2>A supervisor-led process</h2>
    <ol><li>A clinic supervisor identifies one administrative workflow problem.</li><li>The problem is rewritten in plain English with a clear boundary and definition of done.</li><li>A builder creates a prototype using fictional, synthetic examples only.</li><li>The supervisor reviews the demonstration and can accept, amend or reject the proposed workflow.</li><li>Failures, limitations and required human checks are recorded alongside the demo.</li></ol>
    <section className="public-warning"><b>No client data, ever.</b> Do not send case files, client names, contact details, privileged material, real intake forms or identifiable case summaries. Any example used in a public brief or prototype must be synthetic. Precedent does not provide legal advice and does not replace clinic supervision.</section>
    <h2>What a clinic can contribute</h2>
    <ul><li>A description of a repetitive administrative task.</li><li>A supervisor or authorised reviewer to assess the proposed workflow.</li><li>Acceptance criteria that describe what a useful outcome would look like.</li></ul>
    <h2>What Precedent can explore</h2>
    <p>A documented prototype, synthetic test examples, a record of known failure modes and a clear human-review step. No deployment into a clinic's live systems is implied or offered.</p>
    <p>Use the contact page to ask a question. Please share only a general description of the workflow, never a real matter or client detail.</p>
    <div className="public-actions"><Link className="public-button" href="/contact">Discuss a workflow problem</Link><Link className="public-button secondary" href="/problems/clinic-intake-triage">View the synthetic intake brief</Link></div>
    <ShareActions />
  </main>;
}
