import SiteNav from "@/components/site-nav";

export const metadata = {
  title: "Privacy Notice | Precedent",
  description: "How Precedent collects, uses and protects personal information.",
  alternates: { canonical: "/privacy" },
  robots: { index: false, follow: true },
  openGraph: { type: "website", title: "Privacy Notice | Precedent", description: "How Precedent collects, uses and protects personal information.", images: [{ url: "/opengraph-image" }] },
  twitter: { card: "summary_large_image", title: "Privacy Notice | Precedent", description: "How Precedent collects, uses and protects personal information.", images: ["/opengraph-image"] },
};

const contact = <a href="mailto:babash919@gmail.com">babash919@gmail.com</a>;

export default function Privacy() {
  return (
    <main className="public-page">
      <SiteNav />
      <p className="public-kicker">PRIVACY NOTICE · VERSION 1.0</p>
      <h1>Your information and privacy</h1>
      <p className="public-lede">This notice explains how Precedent handles personal information when you browse the site, use an account, publish content or contact us.</p>
      <p><strong>Effective date:</strong> 31 December 2026</p>

      <h2>1. Who is responsible</h2>
      <p>Precedent is operated by Bashir Bajwa. For the purposes of applicable UK data-protection law, Bashir Bajwa is the data controller for personal information processed through Precedent. You can contact the operator about privacy matters at {contact}. No home address is published as a public contact route.</p>

      <h2>2. Information we collect</h2>
      <p>Depending on how you use Precedent, information may include:</p>
      <ul>
        <li><strong>Account and sign-in information:</strong> your email address, authentication identifiers, sign-in/session records and account metadata, including the 18+ and Terms/Privacy acknowledgements where account registration is enabled.</li>
        <li><strong>Profile information:</strong> details you choose to provide, such as display name, username, biography, headline, skills and interests. Profile visibility is controlled by the available profile settings.</li>
        <li><strong>Problems, projects and contributions:</strong> content and information you submit, including project descriptions, examples, comments, interest registrations, licence choices and related timestamps.</li>
        <li><strong>Private workspace information:</strong> CaseChronicle matter and chronology entries, and Studio project files and version history saved to your account.</li>
        <li><strong>Reports and support messages:</strong> information you provide when reporting content or contacting the operator.</li>
        <li><strong>Technical information:</strong> information processed by the hosting, authentication, database and security services to operate the site, such as request, diagnostic and session data. The exact provider-side log fields and retention periods depend on provider configuration.</li>
        <li><strong>Optional AI requests:</strong> if you choose to use an AI feature, the prompt and project-file context you select, your chosen provider/model and the API key you supply for that request.</li>
      </ul>
      <p>Do not submit privileged, confidential, client-identifiable, special-category or other sensitive case information. Use synthetic data. Precedent is not designed to receive real client or matter files.</p>

      <h2>3. How we use information</h2>
      <p>Information is used to provide and maintain accounts, authenticate users, save and display projects, operate private workspaces, record problem or Sprint interest, respond to reports and enquiries, protect the service, prevent misuse and meet legal obligations. Optional AI information is used to carry out the generation request you expressly initiate.</p>

      <h2>4. Lawful bases</h2>
      <p>Where UK GDPR applies, the relevant lawful basis depends on the activity. This may include taking steps at your request or performing the service you ask to use (contract); legitimate interests in operating, securing and moderating the platform (balanced against your rights); consent for optional communications or other activities where consent is requested; and compliance with legal obligations. Where we rely on consent, you can withdraw it at any time. Withdrawing consent does not affect processing that took place before withdrawal.</p>

      <h2>5. Public content and private workspaces</h2>
      <p>Problems and projects published as public content can be viewed by visitors and may be copied, indexed or shared by others. Do not publish information you expect to remain confidential. You retain ownership of content you create, subject to the permissions described in the Terms of Use.</p>
      <p>CaseChronicle matters and saved Studio projects are intended to be private to the account that owns them and are protected by application/database access controls. No online service can guarantee absolute security. Do not use these tools to store privileged or client-identifiable material.</p>

      <h2>6. Service providers and sharing</h2>
      <p>We do not sell personal information. Information may be processed by service providers where necessary to operate Precedent, including:</p>
      <ul>
        <li><strong>Railway:</strong> application hosting and associated infrastructure.</li>
        <li><strong>Supabase:</strong> authentication, database, storage and related infrastructure.</li>
        <li><strong>Google Fonts:</strong> font stylesheets and font assets are currently requested by visitors’ browsers from Google Fonts domains.</li>
        <li><strong>Your selected AI provider:</strong> when you choose to use the optional AI builder or Studio AI feature, the prompt and selected project context are sent to the external provider you select, using the API key you supply. Supported providers may include OpenAI, Anthropic, Google Gemini and OpenRouter. Their own terms and privacy practices also apply.</li>
        <li><strong>Brevo:</strong> newsletter processing is not currently enabled on the public site. If it is enabled, the relevant email address will be sent only after the user actively opts in; newsletter subscription will use a confirmation step.</li>
      </ul>
      <p>Providers may use their own subprocessors. Their processing locations, logs, backup arrangements and retention settings can vary and are governed by the relevant provider configuration and contractual terms. We may also disclose information where required by law or where reasonably necessary to protect users, the service or legal rights.</p>

      <h2>7. International processing</h2>
      <p>Precedent’s infrastructure may process information in the United Kingdom, the European Economic Area and other locations used by the service providers or an AI provider you select. The location and safeguards for an optional AI request depend on the provider and account settings you choose. Where applicable data-protection law requires safeguards for an international transfer, the relevant provider arrangements and safeguards must apply. Contact us if you would like further information about a particular processing activity.</p>

      <h2>8. How long information is kept</h2>
      <p>Information is kept only for as long as it is reasonably needed for the purpose for which it was collected, including providing the service, maintaining security, resolving reports and meeting legal obligations. The period depends on the type of information and whether an account or item remains active. Public content may remain visible until it is removed or the service no longer needs it. Provider logs and backups may persist for periods controlled by the relevant provider. A hide or moderation action does not necessarily erase the underlying database record, provider logs, backups or copies already made by third parties.</p>
      <p>There is not currently a published fixed deletion timetable for every category of data. You can request access, correction or deletion using the contact details below; requests will be assessed under applicable law and any legitimate retention requirements.</p>

      <h2>9. Security</h2>
      <p>Precedent uses authentication controls and database access policies, including owner-scoped access for private CaseChronicle and Studio records. Access is limited through the application and its connected services. No method of transmission or storage is completely secure, and the service has not undergone independent penetration testing. You should use a secure email account, keep sign-in links private and avoid uploading sensitive case material.</p>

      <h2>10. Cookies and local storage</h2>
      <p>Supabase authentication uses browser storage/cookies as needed to maintain sign-in sessions. Precedent also stores your selected colour theme in browser local storage. Studio may store unsaved project work locally in your browser. The application source inspected does not include a separate third-party analytics SDK. Hosting and infrastructure providers may still create operational logs or use their own technical storage.</p>

      <h2>11. Your data-protection rights</h2>
      <p>Depending on the circumstances and applicable law, you may have the right to request access to your personal information, correct inaccurate information, request erasure, restrict or object to processing, request data portability, and withdraw consent where processing relies on consent. To exercise a right, email {contact}. We may need to verify your identity before responding. Some rights are subject to legal conditions and exceptions.</p>
      <p>You can also complain to the UK Information Commissioner’s Office (ICO) at <a href="https://ico.org.uk/make-a-complaint/" target="_blank" rel="noopener noreferrer">ico.org.uk/make-a-complaint</a>.</p>

      <h2>12. Children and age restrictions</h2>
      <p>Precedent accounts and community participation are intended for people aged 18 or over. New account registration is currently disabled. If registration is enabled in the future, the service requires an 18+ self-declaration; this is not independent identity or age verification. Public pages may be viewable without an account. If you believe a person under 18 has provided personal information to Precedent, contact {contact} so the matter can be reviewed.</p>

      <h2>13. External websites</h2>
      <p>Precedent may link to external websites and services. We do not control their content or privacy practices. Review the privacy information provided by those services before sharing information with them.</p>

      <h2>14. Changes to this notice</h2>
      <p>We may update this notice to reflect changes to Precedent, its providers or applicable law. The current version and effective date will be shown on this page. Material changes will be highlighted where reasonably practicable.</p>

      <h2>15. Contact</h2>
      <p>For privacy questions, data-rights requests or concerns about information handled by Precedent, contact Bashir Bajwa at {contact}.</p>
      <p><strong>Precedent · Privacy Notice · Version 1.0 · Effective 31 December 2026</strong></p>
    </main>
  );
}
