import Link from "next/link";
import SiteNav from "@/components/site-nav";
import ShareActions from "@/components/share-actions";

export const metadata={
  title:"Safeguarding and moderation | Precedent",
  description:"Precedent's current limited-preview safeguarding status, reporting route and requirements before public recruitment or events.",
  alternates:{canonical:"/safeguarding"},
  openGraph:{type:"website",title:"Safeguarding and moderation | Precedent",description:"Precedent's current limited-preview safeguarding status, reporting route and requirements before public recruitment or events.",images:[{url:"/opengraph-image"}]},
  twitter:{card:"summary_large_image",title:"Safeguarding and moderation | Precedent",description:"Precedent's current limited-preview safeguarding status, reporting route and requirements before public recruitment or events.",images:["/opengraph-image"]}
};

export default function Safeguarding(){
  return <main className="public-page">
    <SiteNav/>
    <p className="public-kicker">SAFETY AND ACCOUNTABILITY</p>
    <h1>Safeguarding and moderation.</h1>
    <p className="public-lede">Precedent is a limited public preview. Account registration is open to adults aged 18 and over. Wider recruitment, events and public applications remain on hold until the operating, data-protection and safeguarding arrangements are confirmed.</p>

    <section className="public-warning">
      <b>Current status: limited preview.</b> Account registration is open to adults aged 18 and over only. No Sprint dates, public events or open applications are confirmed. A named adult safeguarding lead and the legal operating arrangements have not yet been confirmed publicly. Precedent will not present those arrangements as complete until they have been agreed and reviewed.
    </section>

    <h2>Who the platform is intended for</h2>
    <p>Precedent is intended for adults aged 18 and over, and account creation requires an 18+ declaration. Under-18s cannot create accounts. Wider recruitment, events and public applications remain paused while the legal operator, data controller, adult safeguarding lead and final legal notices are confirmed. Public problems, guides and synthetic worked examples can be browsed without an account.</p>

    <h2>What must never be shared</h2>
    <ul>
      <li>Real client names, contact details, case references or identifiable facts.</li>
      <li>Client files, privileged advice, confidential documents or live matter material.</li>
      <li>Passwords, API keys, identity documents or private account information.</li>
      <li>Information that would put another person at risk if it became public.</li>
    </ul>
    <p>Use synthetic data only. Public problem posts are visible without signing in and are not pre-approved before publication.</p>

    <h2>How to report content</h2>
    <p>Use the <b>Report this problem</b> or <b>Report this project</b> control on the relevant page. Reports are stored privately for moderation review. During this limited preview, the current platform administrator reviews the queue; there is no dedicated adult safeguarding lead, guaranteed response time or emergency response service.</p>
    <p>Do not repeat confidential or identifying information in a report. If you cannot sign in, use the <Link className="public-link" href="/contact">Contact page</Link> and send only the page URL and a short description. The current public contact route is LinkedIn; do not send sensitive information there.</p>

    <h2>Contact and boundaries</h2>
    <ul>
      <li>Do not use private messages with unknown adults or unmoderated one-to-one calls as a route into Precedent.</li>
      <li>Keep project communication on the published platform or official contact route.</li>
      <li>Do not treat Precedent as a place to seek legal advice, crisis support or urgent safeguarding help.</li>
      <li>For immediate danger, contact the appropriate emergency service or safeguarding authority directly.</li>
    </ul>

    <h2>Before wider recruitment and events</h2>
    <p>Before wider recruitment, events or public applications begin, Precedent must confirm and publish a responsible adult operator and data controller, a named adult safeguarding lead, a monitored contact email, an under-18 handling process, moderation response expectations and the approved Terms and Privacy wording. These details will be added only after they are genuinely agreed.</p>

    <div className="public-actions">
      <Link className="public-button" href="/code-of-conduct">Read the Code of Conduct</Link>
      <Link className="public-button secondary" href="/privacy">Read the Privacy Notice draft</Link>
      <Link className="public-button secondary" href="/contact">Contact Precedent</Link>
    </div>
    <ShareActions/>
  </main>;
}
