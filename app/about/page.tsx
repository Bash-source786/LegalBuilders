import Link from "next/link";
import SiteNav from "@/components/site-nav";

export const metadata={
  title:"About Precedent | Precedent",
  description:"Why Precedent exists, who it is for and the problem-first approach behind the project.",
  alternates:{canonical:"/about"},
  openGraph:{type:"website",title:"About Precedent | Precedent",description:"A problem-first legal-building community for people improving legal work.",images:[{url:"/opengraph-image"}]},
  twitter:{card:"summary_large_image",title:"About Precedent | Precedent",description:"A problem-first legal-building community for people improving legal work.",images:["/opengraph-image"]}
};

export default function About(){
  return <main className="public-page">
    <SiteNav/>
    <p className="public-kicker">ABOUT PRECEDENT</p>
    <h1>Law has enough opinions. It needs builders.</h1>
    <p className="public-lede">Precedent is a problem-first legal-building community for law students, SQE candidates, trainees, paralegals, clinic volunteers and builders who want to make legal work clearer and more useful. Practitioners and organisations can contribute problems, expertise and review.</p>

    <section className="public-panel">
      <h2>Why it exists</h2>
      <p>Useful ideas often stay as conversations because the person who understands a legal workflow cannot easily find collaborators or a practical route to test a first version. Precedent gives those problems a place to be described in plain English, matched with people who can help and developed into documented prototypes.</p>
      <p><b>Problem → People → Progress.</b></p>
    </section>

    <h2>Who it is for</h2>
    <p>It is built first for people early in their legal or building careers: law students, SQE candidates, trainees, paralegals, clinic volunteers, legal technologists, developers and designers. Practitioners, clinics, charities and firms are welcome as problem-owners, reviewers and mentors.</p>

    <h2>How it works</h2>
    <p>Post a problem in plain English. Find people who want to help. Build and test a small tool using synthetic data. Share what worked, what failed and what a human must check. You do not need to know how to code to take part.</p>

    <h2>Founder</h2>
    <p>I'm Bashir, the founder of Precedent. I hope to become a lawyer, and I'm interested in the systems people have to navigate, especially legal processes that can be difficult to understand at stressful moments. Precedent is my way of exploring how careful, human-reviewed technology and collaboration can make those systems clearer and more useful.</p>
    <p>I also build BasePay, a separate financial-literacy project that helps young people understand how money works through private, game-like learning. The projects work in different areas, but share a design principle: explain complicated things in plain English, protect the people using them and be honest about limitations.</p>
    <p>Precedent's public starting library includes twelve founding legal problem briefs and five worked examples built with synthetic data. These are starting points for the community, not commissioned projects or proof of validated demand. Practitioners and problem-owners are invited to challenge, improve and adopt them.</p>

    <section className="public-warning">
      <b>Responsible use.</b> Precedent is not a law firm or source of legal advice. Prototypes are early-stage work, not production-ready legal tools. Use synthetic data only, verify legal sources and outputs, and keep an appropriate human in control.
    </section>

    <p><a className="public-link" href="https://uk.linkedin.com/in/bashirbajwa" target="_blank" rel="noopener noreferrer">Connect with the founder on LinkedIn ↗</a></p>
    <p>For general enquiries, use the <Link className="public-link" href="/contact">Contact page</Link>. Do not send confidential, privileged or client-identifiable information.</p>
    <div className="public-actions">
      <Link className="public-button" href="/problems">Explore problems</Link>
      <Link className="public-button secondary" href="/responsible-building">Read our standards</Link>
    </div>
  </main>;
}
