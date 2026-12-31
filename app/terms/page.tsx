import SiteNav from "@/components/site-nav";

export const metadata = {
  title: "Terms of Use | Precedent",
  description: "The terms governing access to and use of Precedent.",
  alternates: { canonical: "/terms" },
  robots: { index: false, follow: true },
  openGraph: { type: "website", title: "Terms of Use | Precedent", description: "The terms governing access to and use of Precedent.", images: [{ url: "/opengraph-image" }] },
  twitter: { card: "summary_large_image", title: "Terms of Use | Precedent", description: "The terms governing access to and use of Precedent.", images: ["/opengraph-image"] },
};

const contact = <a href="mailto:babash919@gmail.com">babash919@gmail.com</a>;

export default function Terms() {
  return (
    <main className="public-page">
      <SiteNav />
      <p className="public-kicker">TERMS OF USE · VERSION 1.0</p>
      <h1>Using Precedent</h1>
      <p className="public-lede">These terms explain the rules for accessing and using Precedent, its community features, projects and tools.</p>
      <p><strong>Effective date:</strong> 31 December 2026</p>

      <h2>1. Who operates Precedent</h2>
      <p>Precedent is operated by Bashir Bajwa (“we”, “us” or “the operator”). For questions about these terms, contact {contact}.</p>

      <h2>2. Agreement and eligibility</h2>
      <p>By accessing or using Precedent, you agree to these terms. If you do not agree, do not use the service. Accounts and community participation are intended for people aged 18 or over. New account registration is currently disabled. If registration is enabled, you must truthfully confirm that you are at least 18. Public pages may be browsed without an account.</p>

      <h2>3. What Precedent provides</h2>
      <p>Precedent is an independent legal-building platform where people can explore legal-work problems, share projects, collaborate on prototypes and access educational resources. It is not a law firm, solicitor, barrister, legal adviser, recruitment agency, regulated legal service or provider of professional legal services. Precedent does not create a solicitor-client or other professional relationship.</p>

      <h2>4. No legal advice</h2>
      <p>All guides, examples, discussions, projects, prototypes and generated outputs are provided for general information, education and experimentation. They are not legal advice and must not be relied on as a substitute for advice from a qualified professional who understands the relevant facts and jurisdiction. Laws and procedures change. You are responsible for independently checking legislation, case law, citations, calculations, deadlines and outputs before relying on them.</p>

      <h2>5. Your account and security</h2>
      <p>You must provide accurate information, keep access to your sign-in email secure and not share authentication links or access credentials. You are responsible for activity carried out through your account, except where applicable law provides otherwise. Tell us promptly at {contact} if you suspect unauthorised access.</p>

      <h2>6. Your content and intellectual property</h2>
      <p>You retain ownership of the content and intellectual property rights that you create and submit, subject to rights belonging to other people. You confirm that you have the rights and permissions needed to submit it.</p>
      <p>When you submit or publish content, you grant the operator a non-exclusive, worldwide, royalty-free licence to host, store, reproduce, display and make that content available to the extent reasonably necessary to operate, secure, promote and improve the service. This licence ends when the content is deleted from the service, except to the extent copies remain in backups, logs, legal records or third-party caches, or continued retention is otherwise permitted or required by law.</p>
      <p>Unless a project expressly states a licence, you do not grant other users permission to reuse its code or materials. Users must respect the licence shown on each project and obtain permission where required.</p>

      <h2>7. Public and private information</h2>
      <p>Content submitted to public problem, project or community areas may be visible to anyone and may be indexed, copied or shared outside Precedent. Do not publish anything you need to keep confidential. Private CaseChronicle matters and saved Studio projects are intended to be accessible only to the account that owns them, subject to the service’s technical operation and these terms.</p>

      <h2>8. Synthetic data and prohibited material</h2>
      <p>Use synthetic or properly anonymised examples. You must not upload or publish privileged, confidential, client-identifiable, special-category or otherwise sensitive personal information; confidential employer or third-party material; information you are not authorised to share; unlawful content; or material that infringes another person’s rights.</p>

      <h2>9. Acceptable use</h2>
      <p>You must not harass, threaten, discriminate against, impersonate or dox anyone; publish spam, scams or unsolicited promotions; attempt to access another user’s account or private workspace; interfere with the service; introduce malware; scrape or harvest personal information without permission; or use Precedent in a way that breaches law or these terms.</p>

      <h2>10. Optional AI features and external providers</h2>
      <p>Some builder and Studio features can send prompts and selected project context to an external AI provider chosen by you. You must review the information before sending it and must not submit confidential, privileged or client-identifiable material. You supply your own provider API key and are responsible for the provider account, model choice, applicable provider terms and any charges. Precedent does not supply or pay for your model usage. AI-generated output may be inaccurate, incomplete, biased, insecure or unsuitable; review and test it before use.</p>

      <h2>11. Moderation and reports</h2>
      <p>We may review, restrict, hide or remove content, limit features or suspend access where we reasonably consider it necessary to protect users, comply with law, investigate a report or enforce these terms. We may preserve relevant information where necessary for security, legal or safeguarding reasons. You can report a concern through the reporting features available on the site or contact {contact}. We do not guarantee a particular response time or outcome.</p>

      <h2>12. Third-party services and links</h2>
      <p>Precedent may rely on third-party hosting, authentication, database, email, font and AI services, and may link to external websites. Those services are subject to their own terms and privacy practices. We are not responsible for third-party services that we do not control.</p>

      <h2>13. Availability and changes</h2>
      <p>We may update, suspend or discontinue parts of Precedent, and the service may occasionally be unavailable for maintenance, technical issues or circumstances outside our control. We do not promise uninterrupted access, permanent storage or that every feature will remain available.</p>

      <h2>14. Liability</h2>
      <p>Nothing in these terms excludes or limits liability where it would be unlawful to do so, including liability for death or personal injury caused by negligence, fraud or fraudulent misrepresentation, or any statutory rights that cannot legally be excluded or limited.</p>
      <p>To the fullest extent permitted by law, Precedent is provided without a promise that user content, prototypes or generated outputs are accurate, complete, secure or fit for a particular purpose. We are not responsible for decisions you make in reliance on educational material, user submissions or generated output. Nothing in this section removes rights or remedies that you have under applicable law.</p>

      <h2>15. Suspension and termination</h2>
      <p>You may stop using Precedent at any time. Contact {contact} to request account or content removal. We may restrict or end access where reasonably necessary to enforce these terms, protect the service or comply with law. Some information may need to be retained for legal, security, backup or dispute-resolution purposes.</p>

      <h2>16. Changes to these terms</h2>
      <p>We may update these terms as the service changes or where required by law. The current version and effective date will be shown on this page. Where a change materially affects users, we will take reasonable steps to bring it to their attention. Continued use after the effective date of updated terms means you accept the updated terms, to the extent permitted by law.</p>

      <h2>17. Governing law</h2>
      <p>These terms and any dispute or claim arising from them are governed by the law of England and Wales, subject to any mandatory consumer protections or other rights that apply in your place of residence. The courts of England and Wales will have jurisdiction, subject to any mandatory rules that provide otherwise.</p>

      <h2>18. Contact</h2>
      <p>Questions, complaints or requests relating to these terms can be sent to Bashir Bajwa at {contact}.</p>
      <p><strong>Precedent · Terms of Use · Version 1.0 · Effective 31 December 2026</strong></p>
    </main>
  );
}
