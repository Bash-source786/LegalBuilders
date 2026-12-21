import Link from "next/link";
import SiteNav from "@/components/site-nav";
import "../../public.css";
export const metadata={title:"Newsletter confirmed | Precedent",description:"Your Precedent newsletter subscription has been confirmed."};
export default function NewsletterConfirmed(){return <main className="public-page"><SiteNav/><p className="public-kicker">SUBSCRIPTION CONFIRMED</p><h1>You’re on the list.</h1><p className="public-lede">Your email subscription has been confirmed. Look out for the Precedent note: 3 problems, 2 tools, 1 lesson. You can unsubscribe from any newsletter email.</p><div className="public-actions"><Link className="public-button" href="/community">Back to the community</Link><Link className="public-button secondary" href="/">Home</Link></div></main>}
