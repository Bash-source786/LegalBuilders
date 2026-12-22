import Link from "next/link";
import SiteNav from "@/components/site-nav";
import ShareActions from "@/components/share-actions";
import "../public.css";

export const metadata = {
  title: "Build log | Precedent",
  description: "A public record of Precedent changes, tests, failures and lessons as they are documented."
};

export default function BuildLogPage() {
  return <main className="public-page">
    <SiteNav />
    <p className="public-kicker">BUILD IN PUBLIC</p>
    <h1>What changed, what broke, what was learned.</h1>
    <p className="public-lede">This page is reserved for dated notes about shipped changes, tests and failures. It will only list entries once a change has been documented and checked; no activity or user numbers are inferred from commits.</p>
    <section className="public-panel">
      <p className="public-meta">PUBLIC BUILD LOG</p>
      <h2>No entries published yet.</h2>
      <p>When a build-log entry is ready, it will describe the problem, the change, how it was tested and any limitations that remain.</p>
    </section>
    <h2>What a useful entry includes</h2>
    <ul><li>The problem being addressed and who it affects.</li><li>The change that shipped and the date it became available.</li><li>The test performed, including device or browser where relevant.</li><li>What failed, what remains unverified and what comes next.</li></ul>
    <div className="public-actions"><Link className="public-button" href="/problems">Explore problem briefs</Link><Link className="public-button secondary" href="/projects">Explore projects</Link><Link className="public-button secondary" href="/contact">Send feedback</Link></div>
    <ShareActions />
  </main>;
}
