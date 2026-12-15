# Legal Builders

An independent collaboration platform for legal professionals, students, researchers, legal technologists and people building useful things for the legal sector.

## Product principles
- Repositories can contain research, practical resources, templates, prototypes and collaborative projects — not just code.
- Public legal information should identify its jurisdiction, sources, author and review status.
- Legal Builders is a collaboration platform, not a legal advice service.
- Never upload client-identifying, privileged, confidential or restricted information.

## Current implementation
- Responsive workspace and repository discovery UI.
- Supabase email/password sign-up, sign-in and sign-out.
- Supabase-backed repository creation and listing.
- Public, members-only and private repository visibility enforced by database row-level security.
- Persistent repository stars for signed-in users.
- Local saved-project state (not yet synchronised across devices).
- Database foundation for profiles, memberships, issues, contributions, discussions and comments.

The issue, review, discussion, member-management and moderation interfaces are not complete yet. The example repository cards shown before the live database finishes loading are illustrative demo content, not real community submissions.

## Local setup
Requires Node.js 20.9+.

```bash
npm install
cp .env.example .env.local
```

Set these values in `.env.local`:

- `NEXT_PUBLIC_SUPABASE_URL`: the Legal Builders project URL.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: the project's publishable key. Never use a service-role or secret key in a browser application.

Then run:

```bash
npm run dev
```

Open http://localhost:3000.

## Supabase configuration
The dedicated Supabase project is in the London region. Its schema is managed by the SQL migrations in `supabase/migrations`.

In Supabase Authentication → URL Configuration:
- Set the Site URL to the final Legal Builders website origin.
- Add the local development origin and the production origin to the allowed Redirect URLs (for example, `http://localhost:3000/**` and `https://your-domain.example/**`).

Email/password authentication is enabled in the application. Hosted Supabase projects normally require email confirmation; configure the confirmation email and sender before inviting real users.

## Deployment
The app is configured for static output and can be hosted on Cloudflare Pages or another static host. Build command: `npm run build`. Output directory: `out`. Add the two public Supabase environment variables to the hosting project. Do not add service-role keys.

## Safety and governance
Public repositories are public. Do not treat private visibility as a substitute for legal privilege, data-protection controls or organisational approval. Do not upload client data. Before public launch, complete independent security testing, moderation procedures, content licensing terms, privacy notices, terms of use and legal/compliance review.
