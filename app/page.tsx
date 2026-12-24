import HomeClient from "./home-client";
import Link from "next/link";
import {seedProblems,workedExamples} from "@/lib/seed-content";

export const metadata = {
  title: "Precedent — A place to build what law needs next",
  description: "A problem-first legal-building community. Explore legal problems, practical guides and worked examples, or contribute a carefully tested project.",
  alternates: { canonical: "/" },
};

export default function Home() {
  return <>
    <section className="home-server-intro" aria-labelledby="home-server-title">
      <div>
        <p className="public-kicker">PROBLEM → PEOPLE → PROGRESS</p>
        <h1 id="home-server-title">Law has enough opinions. It needs builders.</h1>
        <p>Precedent is a community for people who want to improve legal work. Start with a practical problem, learn how to write a useful brief, explore worked examples, or build a prototype with appropriate human checks.</p>
        <nav aria-label="Explore Precedent">
          <Link href="/problems">Explore problems</Link>
          <Link href="/problems/new">Post a problem</Link>
          <Link href="/projects">Worked examples</Link>
          <Link href="/guides">Practical guides</Link>
        </nav>
      </div>
      <div>
        <h2>Start exploring</h2>
        <ul>
          {seedProblems.slice(0,3).map(problem=><li key={problem.id}><Link href={"/problems/"+problem.id}>{problem.title}</Link> <span>— founding seed brief, seeking validation</span></li>)}
          {workedExamples.slice(0,2).map(project=><li key={project.slug}><Link href={"/projects/"+project.slug}>{project.title}</Link> <span>— worked example using synthetic data</span></li>)}
        </ul>
      </div>
    </section>
    <HomeClient />
  </>;
}
