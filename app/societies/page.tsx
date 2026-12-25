import Link from "next/link";
import SiteNav from "@/components/site-nav";
import ShareActions from "@/components/share-actions";

export const metadata={title:"For law societies | Precedent",description:"A practical 45-minute legal technology build-night format for law societies and student groups.",alternates:{canonical:"/societies"},openGraph:{type:"website",title:"For law societies | Precedent",description:"A practical 45-minute legal technology build-night format for law societies and student groups.",images:[{url:"/opengraph-image"}]},twitter:{card:"summary_large_image",title:"For law societies | Precedent",description:"A practical 45-minute legal technology build-night format for law societies and student groups.",images:["/opengraph-image"]}};

export default function SocietiesPage() {
  return <main className="public-page">
    <SiteNav />
    <p className="public-kicker">FOR STUDENT SOCIETIES</p>
    <h1>A build night with something to show for it.</h1>
    <p className="public-lede">A practical, 45-minute session where members bring a legal workflow problem, pair up with builders and leave with a clearer brief and a next step. No sales pitch and no coding experience required.</p>
    <section className="public-panel">
      <p className="public-kicker">THE 45-MINUTE FORMAT</p>
      <div className="public-detail"><b>10 minutes</b><span>A short prototype demonstration, including what failed and what still needs a human check.</span></div>
      <div className="public-detail"><b>15 minutes</b><span>Members describe workflow frustrations in plain English and turn them into problem briefs.</span></div>
      <div className="public-detail"><b>15 minutes</b><span>Law students and builders pair up to scope a small, testable prototype.</span></div>
      <div className="public-detail"><b>5 minutes</b><span>Agree next steps, owners and what evidence would show that a prototype is useful.</span></div>
    </section>
    <h2>What your committee gets</h2>
    <ul><li>A careers-relevant event about legal technology and responsible building.</li><li>A simple session plan that can be adapted to your society.</li><li>A written recap and links to the problem briefs, subject to participant permission.</li></ul>
    <h2>What members leave with</h2>
    <ul><li>A problem statement in plain English.</li><li>A collaborator or a useful next conversation.</li><li>A practical definition of done and a route to keep building.</li></ul>
    <section className="public-warning"><b>Safety and scope.</b> Precedent uses synthetic examples only. No client, confidential, privileged or identifiable matter information should be shared. The community is intended for adults aged 18+. A named adult moderator and safeguarding arrangements must be confirmed before any public recruitment or event is arranged. A build night is educational, not legal advice.</section>
    <h2>Interested in hosting one?</h2>
    <p>Send the society name, the type of members you represent and a couple of possible dates through the contact page. Nothing is booked until details are agreed directly.</p>
    <div className="public-actions"><Link className="public-button" href="/contact">Discuss a build night</Link><a className="public-button secondary" href="/launch-assets/society-build-night-one-pager.md" download>Download the one-page proposal</a><Link className="public-button secondary" href="/templates">View the templates</Link><Link className="public-button secondary" href="/responsible-building">Responsible Building</Link></div>
    <ShareActions />
  </main>;
}
