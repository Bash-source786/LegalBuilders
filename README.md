# Legal Builders

An open collaboration platform for lawyers, students, researchers, legal technologists and people building practical tools for the legal sector.

The product deliberately follows a repository-first interaction model: discover projects, publish useful work, and improve it with the community.

## Flagship project: CaseChronicle

CaseChronicle is a private-by-default matter chronology tool. Users can:
- Create a private matter workspace.
- Add dated events with a factual summary.
- Record a source/document and page or paragraph reference.
- Mark each entry as unverified, verified or disputed.
- Export the chronology as CSV for review and further editing.

Matter and event records are stored separately from public repositories and protected by owner-scoped row-level security. This first version is a single-owner workspace; shared matter access and document ingestion are not implemented.

CaseChronicle is an organisational aid, not legal advice or an automated assessment of evidence. Verify every entry. Do not upload privileged, confidential or client-identifying material.

## Community publishing

Anyone can create a free account and publish a public repository. There is no invitation or manual approval gate. Public repositories are visible to everyone. Public publishing requires an account to provide authorship and basic abuse accountability.

## Current implementation

- GitHub-inspired repository discovery interface.
- Open email/password registration and sign-in.
- Public repository publishing for registered members.
- CaseChronicle private matters, source-linked chronology entries, verification status and CSV export.
- Supabase row-level security for repositories, matters and chronology entries.
- Railway production hosting.

Discussion threads, contribution review, invitations, collaborative matter access, member profiles, moderation tooling and file storage are future work.

## Local development

Requires Node.js 20.9+.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Environment variables:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

Never put a Supabase service-role or secret key in a browser application.

## Authentication configuration

In Supabase Authentication → URL Configuration:
- Set the Site URL to the production Legal Builders URL.
- Add the production origin and local development origin to the allowed Redirect URLs.
- Configure the confirmation email template and sender before inviting users.

## Safety and governance

Public repositories are public. Never publish confidential client information, privileged material or personal data without a lawful basis and appropriate safeguards. Private matter data is protected by database policies, but this early product has not undergone independent penetration testing or legal/compliance review. Do not treat it as a substitute for a firm's approved case-management system.

## Hosting

Production is deployed from the `main` branch on Railway. Database schema changes are tracked under `supabase/migrations`.
