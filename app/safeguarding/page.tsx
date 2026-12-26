import Link from "next/link";
import SiteNav from "@/components/site-nav";
import ShareActions from "@/components/share-actions";

export const metadata={
  title:"Safeguarding and moderation | Precedent",
  description:"Precedent's limited public-preview safeguarding status, reporting route and current account-registration restrictions.",
  alternates:{canonical:"/safeguarding"},
  openGraph:{type:"website",title:"Safeguarding and moderation | Precedent",description:"Precedent's limited public-preview safeguarding status, reporting route and current account-registration restrictions.",images:[{url:"/opengraph-image"}]},
  twitter:{card:"summary_large_image",title:"Safeguarding and moderation | Precedent",description:"Precedent's limited public-preview safeguarding status, reporting route and current account-registration restrictions.",images:["/opengraph-image"]}
};

export default function Safeguarding(){
  return <main className="public-page">
    <SiteNav/>
    <p className="public-kicker">SAFETY AND ACCOUNTABILITY</p>
    <h1>Safeguarding and moderation.</h1>
    <p className="public-lede">Precedent is a limited public preview. Public pages can be browsed without an account, but new account registration is currently paused. Wider recruitment, events and public applications are also on hold until the operating, data-protection and safeguarding arrangements are confirmed.</p>

    <section className="public-warning">
      <b>Current status: public preview, registration paused.</b> Existing members can sign in. New accounts cannot currently be created. No Sprint dates, public events or open applications are confirmed. A named adult safeguarding lead, legal operating entity and formal privacy contact have not yet been confirmed publicly. Precedent will not present those arrangements as complete until they have genuinely been agreed and checked.
    </section>

    <h2>Who the platform is intended for</h2>
    <p>Precedent is designed for adults aged 18 and over. If registration reopens, account creation will remain restricted to adults aged 18 and over and will require an age declaration. That declaration is not independent age verification. Under-18s must not create accounts. Public problems, guides and synthetic worked examples can be browsed without signing in.</p>

    <h2>What must never be shared</h2>
    <ul>
      <li>Real client names, contact details, case references or identifiable facts.</li>
      <li>Client files, privileged advice, confidential documents or live matter material.</li>
      <li>Passwords, API keys, identity documents or private account information.</li>
      <li>Information that would put another person at risk if it became public.</li>
    </ul>
    <p>Use synthetic data only. Public problem posts are visible without signing in and are not pre-approved before publication.</p>

    <h2>How to report content</h2>
    <p>Where available, use the <b>Report this problem</b> or <b>Report this project</b> control on the relevant page. Reports are stored privately for moderation review. During this limited preview, the current platform administrator reviews the queue; there is no dedicated adult safeguarding lead, guaranteed response time or emergency response service.</p>
    <p>Do not repeat confidential or identifying information in a report. If you cannot use an in-product report control, use the <Link className="public-link" href="/contact">Contact page</Link> and send only the page URL and a short description. The current public contact route is LinkedIn; do not send sensitive information there.</p>

    <h2>Contact and boundaries</h2>
    <ul>
      <li>Do not use private messages with unknown adults or unmoderated one-to-one calls as a route into Precedent.</li>
      <li>Keep project communication on the published platform or official contact route.</li>
      <li>Do not treat Precedent as a place to seek legal advice, crisis support or urgent safeguarding help.</li>
      <li>For immediate danger, contact the appropriate emergency service or safeguarding authority directly.</li>
    </ul>

    <h2>Before registration, recruitment or events reopen</h2>
    <p>Precedent must confirm and publish a legally responsible adult operator and data controller, a named adult safeguarding lead, a monitored privacy and complaints contact, an under-18 handling process, moderation response expectations and final Terms and Privacy wording. Provider contracts, data locations, retention and deletion arrangements must also be checked. These details will be published only after they are genuinely agreed and verified.</p>

    <div className="public-actions">
      <Link className="public-button" href="/code-of-conduct">Read the Code of Conduct</Link>
      <Link className="public-button secondary" href="/privacy">Read the Privacy Notice draft</Link>
      <Link className="public-button secondary" href="/contact">Contact Precedent</Link>
    </div>
    <ShareActions/>
  </main>;
}
