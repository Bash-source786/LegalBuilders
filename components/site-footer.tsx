"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
import NewsletterSignup from "@/components/newsletter-signup";
export default function SiteFooter(){
 const pathname=usePathname();
 const newsletterAlreadyOnPage=pathname==="/"||pathname==="/sprint"||pathname==="/community";
 return <footer className="site-footer">
  {!newsletterAlreadyOnPage&&<div className="site-footer-newsletter"><NewsletterSignup/></div>}
  <div className="site-footer-inner">
   <div><Link href="/" className="site-footer-brand">PRECEDENT</Link><p>Law has enough opinions. It needs builders.</p><small>Built in public. Judged by usefulness.</small></div>
   <nav aria-label="Footer"><Link href="/about">About</Link><Link href="/guides">Guides</Link><Link href="/glossary">Glossary</Link><Link href="/templates">Templates</Link><Link href="/build-log">Build log</Link><Link href="/societies">For societies</Link><Link href="/mentors">For mentors</Link><Link href="/clinics">For clinics</Link><Link href="/demos">Demo archive</Link><Link href="/responsible-building">Responsible Building</Link><Link href="/safeguarding">Safeguarding and moderation</Link><Link href="/code-of-conduct">Code of Conduct</Link><Link href="/terms">Terms</Link><Link href="/privacy">Privacy</Link><Link href="/contact">Contact</Link></nav>
   <div className="site-footer-founder"><span>FOUNDER</span><b>Bashir Bajwa</b><a href="https://uk.linkedin.com/in/bashirbajwa" target="_blank" rel="noopener noreferrer">Connect on LinkedIn ↗</a></div>
  </div>
  <div className="site-footer-bottom"><span>© {new Date().getFullYear()} Precedent</span><span>Independent legal-building community. Prototypes require human review.</span></div>
 </footer>;
}