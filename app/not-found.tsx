import Link from "next/link";
import "./public.css";
export default function NotFound(){return <main className="public-page"><p className="public-kicker">PRECEDENT</p><h1>We couldn't find that page.</h1><p className="public-lede">The link may have moved, or the page may no longer be available.</p><div className="public-actions"><Link className="public-button" href="/">Return home</Link><Link className="public-button secondary" href="/problems">Browse problems</Link></div></main>}
