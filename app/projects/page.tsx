import Link from "next/link";
import {workedExamples} from "@/lib/seed-content";
import "../public.css";
import SiteNav from "@/components/site-nav";
export const metadata={title:"Projects and tools | Precedent",description:"Worked examples showing how problems can become practical prototypes."};
export default function Projects(){return <main className="public-page"><SiteNav/><p className="public-kicker">PROBLEM → PEOPLE → PROGRESS</p><h1>Projects built from problems.</h1><p className="public-lede">These are founding worked examples using synthetic data. Each shows a problem, a proposed tool, the data used, known failure modes and the human check. They are not commissioned by clinics or firms.</p><section className="public-grid">{workedExamples.map(p=><article className="public-card" key={p.slug}><span className="public-meta">WORKED EXAMPLE · SYNTHETIC DATA</span><h2>{p.title}</h2><p>{p.what}</p><Link href={"/projects/"+p.slug}>Open example →</Link></article>)}</section></main>}
