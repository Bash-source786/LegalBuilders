import Link from "next/link";
import SiteNav from "@/components/site-nav";
import ShareActions from "@/components/share-actions";
import "../public.css";

export const metadata = {
  title: "Legal technology glossary | Precedent",
  description: "Plain-English explanations of common terms used when scoping and testing legal technology prototypes."
};

const entries = [
  ["Acceptance test","A check that a prototype must pass to show that a stated requirement has been met."],
  ["Access to justice","The practical ability to understand, use and obtain help from legal processes and services."],
  ["Audit trail","A record of what happened, when it happened and which source or person supports the record."],
  ["Baseline","A starting measurement used to compare a later result."],
  ["Data minimisation","Collecting and using only the information genuinely needed for a defined purpose."],
  ["Definition of done","A specific description of the evidence required before work can be called complete."],
  ["Evaluation","A structured assessment of whether a prototype meets its stated requirements and where it fails."],
  ["False positive","A result that incorrectly says a condition is present."],
  ["False negative","A result that misses a condition that is actually present."],
  ["Hallucination","An AI-generated statement that sounds plausible but is unsupported or invented."],
  ["Human-in-the-loop","A workflow in which a person reviews and decides what to do with a system's output."],
  ["Jurisdiction","The legal territory or system relevant to a legal question. Similar terms can have different meanings in different jurisdictions."],
  ["Legal design","Applying design methods to make legal information, services or processes easier to understand and use."],
  ["MVP","A minimum viable product: the smallest useful version that can test an important assumption."],
  ["Problem brief","A concise description of who experiences a problem, the current workaround and the outcome that would help."],
  ["Prompt injection","An attempt to make an AI system ignore its intended instructions by placing conflicting instructions in content it processes."],
  ["Prototype","An early model used to explore an idea or test a workflow; it is not automatically ready for real-world use."],
  ["Regression test","A repeatable check that confirms a change has not broken something that previously worked."],
  ["Synthetic data","Artificially created example data that does not describe a real person or real matter."],
  ["Triage","An initial sorting process used to identify what may need attention first; it is not necessarily a final decision."]
];

export default function GlossaryPage() {
  return <main className="public-page">
    <SiteNav />
    <p className="public-kicker">PLAIN ENGLISH</p>
    <h1>A small glossary for legal builders.</h1>
    <p className="public-lede">Short explanations of terms used when turning a workflow problem into a prototype. These are general descriptions, not legal definitions or advice. Meaning can depend on context and jurisdiction.</p>
    <section className="public-panel" aria-label="Glossary terms">
      {entries.map(([term,definition])=><div className="public-detail" key={term}><b>{term}</b><span>{definition}</span></div>)}
    </section>
    <h2>Put the terms into practice</h2>
    <p>Start with a clear problem, write acceptance tests and document the limits of any prototype.</p>
    <div className="public-actions"><Link className="public-button" href="/problems">Browse problem briefs</Link><Link className="public-button secondary" href="/templates">Use the templates</Link><Link className="public-button secondary" href="/guides">Read the guides</Link></div>
    <ShareActions />
  </main>;
}
