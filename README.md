# Precedent

Precedent is an independent legal-building community: a place to find legal problems worth solving, meet collaborators, publish law-related projects and develop practical legal technology.

It is designed for legal practitioners, students and researchers, legal technologists, designers, developers, clinics, charities, firms and people who understand a legal workflow that could work better.

## Product areas

- **Problems:** browse twelve founding legal problem briefs, publish a community problem, and register whether you have a problem or want to build. Founding briefs are starting points, not commissioned work or evidence of verified demand.
- **Projects:** browse five worked examples built with synthetic data, discover public member projects and publish a project linked to a legal problem.
- **Community:** an honest founding-cohort page for early-career legal people and builders. Discussion and member-directory features are not currently presented as live activity.
- **Guides and Demo archive:** three practical field guides and a clearly labelled synthetic CaseChronicle founding walkthrough. No live Demo Friday session or date is claimed until one has actually happened.
- **Studio:** create and manage project files, edit code, preview supported static web projects, import/export text files and save projects to an account.
- **AI builder:** generate a first legal-technology prototype using a supported external AI provider. The user supplies their own provider API key and model ID. Provider charges may apply; Precedent does not supply or pay for model usage.
- **CaseChronicle:** a private, single-account chronology workspace with source references, verification status and CSV export. It does not ingest documents or support shared matter access.

## Account and access

- New-account registration is closed by default in both Railway (`NEXT_PUBLIC_REGISTRATION_ENABLED=false`) and Supabase (`public.platform_settings.registration_enabled=false`). A database trigger blocks direct Supabase Auth sign-up calls as well as the UI. Keep both gates closed until safeguarding arrangements and all operational launch checks have been confirmed. The Terms of Use and Privacy Notice are published at /terms and /privacy; registration remains closed independently of publication.
- If registration is later approved, accounts remain restricted to adults aged 18 or over; Supabase enforces age/terms metadata and the database registration gate. New profiles default to private, and members can opt in to public visibility. The age check is a self-attestation, not identity verification.
- Existing members can sign in using passwordless email links through Supabase Auth; public problems, projects and guides remain browseable without an account.
- Browsing public problems and projects does not require an account.
- An account is required to publish, contribute and save private Studio projects.
- Public projects and community posts are public. Private CaseChronicle matters and saved Studio projects are protected by owner-scoped database policies. CaseChronicle's matter and event tables also enforce RLS, and the latest migration forces RLS and binds event updates to the authenticated creator and matter owner.

## Legal-domain scope and safeguards

Precedent is deliberately focused on law and the legal world: legal practice, legal technology, legal research, legal education, legal operations, legal design and access to justice. The AI generation instructions are scoped to this area; generated output still requires human review. The AI builder and Studio require an explicit acknowledgement before sending prompts or selected project files to the user's chosen external AI provider; changing the submitted context resets that acknowledgement.

Use synthetic data by default. Never submit privileged, confidential, client-identifiable or other sensitive case material to public pages or the AI builder. Generated content and prototypes are educational starting points, not legal advice. Verify every legal authority, calculation, source and output with a qualified human before relying on it.

## Important current limitations

- CaseChronicle is single-owner only. Shared matter access, document ingestion and automated extraction are not implemented.
- Studio provides a browser editor and supported static preview. It does not run arbitrary Node.js, Python or server-side projects.
- AI-generated files must be reviewed before use. The AI builder requires a user's own provider key and may incur third-party charges.
- Founding briefs and worked examples are synthetic and have not been independently validated by clinics, firms or problem owners.
- The Sprint has no confirmed dates or open applications. The authenticated Sprint interest list is live; new entries can trigger a founder email alert when the Brevo sender and notification variables are configured.
- The Community and Sprint pages include a separate, explicit newsletter opt-in. Newsletter enrollment uses Brevo double opt-in; the connected account has an active sender and an existing but inactive confirmation template, while the dedicated list and Railway API variables remain to be configured and verified. The public form stays disabled until the end-to-end confirmation, unsubscribe and export checks pass. This is not a formal Sprint application or confirmed place.
- Public profiles now have a member-controlled visibility switch; profile visibility defaults to public and can be changed at /profile.
- Email integration setup and verification steps are documented in `docs/integrations/brevo.md`. The Terms of Use and Privacy Notice are published as version 1.0, effective 31 December 2026. Registration remains closed pending safeguarding and operational launch checks; publication of legal notices does not itself enable registration.
- The service has not undergone independent penetration testing, a formal accessibility audit or a complete real-device/browser certification. Automated CI checks dependency installation, audit, TypeScript and production build.

## Technology

- Next.js, React, TypeScript and Lucide icons.
- Supabase Auth and Postgres with row-level security.
- Railway production hosting.
- GitHub Actions CI.

## Local development

Requires Node.js 22 LTS.

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Required environment variables:
- `NEXT_PUBLIC_REGISTRATION_ENABLED=false` in Railway and `public.platform_settings.registration_enabled=false` in Supabase (keep both closed until the documented legal and safeguarding launch gates are approved; never enable only one gate).
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

Never expose a Supabase service-role or secret key in browser code.

## Database changes

Database migrations are tracked in `supabase/migrations`. The directory preserves the exact 37 timestamped migrations applied to the production Supabase project. Local and production migration histories are aligned, with no pending migrations.

## Review and release documents

- `PRECEDENT-DATA-MAP.md` — factual data and processor map for solicitor review.
- `NEWSLETTER-SETUP.md` — free newsletter provider recommendation and acceptance tests.
- `PRECEDENT-REVIEW-REGRESSION-CHECKLIST.md` — logged-out, signed-in, phone, accessibility and launch-gate regression checks.
- `SOCIETY-BUILD-NIGHT-ONE-PAGER.md` and `FOUR-WEEK-CONTENT-PLAN.md` — founding-phase outreach and content planning.
