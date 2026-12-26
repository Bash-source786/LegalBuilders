# Precedent — factual data and processor map

**Prepared:** 25 December 2026  
**Purpose:** factual handover for a qualified solicitor and the operator. This is not legal advice, a privacy notice, a DPIA or a substitute for checking live provider dashboards.

This map describes the repository and connected Supabase project as inspected for the December 2026 review. Items marked **verify** require confirmation in the relevant provider dashboard or by the operator before the Privacy Notice is finalised.

## 1. Operator and contact

- Public founder attribution: Bashir Bajwa.
- Public contact route: LinkedIn profile linked from the Contact page.
- Legal operator entity, registered/service address, formal privacy contact and complaints contact: **not confirmed**.
- Minimum account age when registration is open: 18+. New registration is closed by default in Railway (`NEXT_PUBLIC_REGISTRATION_ENABLED=false`) and in Supabase (`public.platform_settings.registration_enabled=false`). A BEFORE INSERT trigger on `auth.users` blocks direct Auth API sign-ups; existing members can still sign in. Keep the flag false until the legal operator, safeguarding arrangements and final Terms/Privacy notices are confirmed and reviewed.
- If registration is later enabled, the signup flow requires an 18+ and Terms/Privacy acknowledgement; the current draft version and acknowledgement timestamp are stored in Supabase Auth user metadata, and the database trigger rejects new accounts without the required metadata. The age attestation is a self-declaration, not independent identity or age verification. A separate migration now sets `profiles.is_public` to `false` for new rows; existing members’ visibility choices are preserved.

## 2. Services and processors

| Service | Observed purpose | Status / questions |
|---|---|---|
| Railway | Hosts the Next.js application. | Current deployment region is described in the existing Privacy draft as Amsterdam (AMS). **Verify** live service, region, logs, backups, retention and subprocessors in Railway. |
| Supabase | Authentication, Postgres database, row-level security and saved Studio project storage. | Connected project: Legal Builders; region observed as eu-west-2 (London). **Verify** backups, log retention, support access, subprocessors and contractual terms. |
| Supabase Auth email delivery | Sends passwordless sign-in links. | The application calls Supabase Auth OTP. The configured SMTP/email sender and delivery provider are **unknown — verify in Auth settings**. |
| User-selected AI provider | Receives the user's prompt and project-file context when they choose to use the optional AI builder or Studio AI feature. | Supported providers include OpenAI, Anthropic, Google Gemini and OpenRouter. The user supplies their own API key. Provider-side retention, training, region and contractual role depend on the selected provider and account settings; **verify**. |
| Google Fonts | Delivers web-font stylesheets and font assets imported by `app/globals.css`. | Browsers request assets from `fonts.googleapis.com` and `fonts.gstatic.com`; verify applicable terms, processing locations and disclosure, or self-host the fonts. |
| Analytics | No analytics SDK or analytics provider was identified in the application package/source inspected. | Railway/Supabase operational telemetry and provider-side analytics/logging still need checking. |

Brevo integration code is committed. The connected Brevo account has an active Precedent sender and an existing double-opt-in confirmation template (ID 1), but that template is inactive. The dedicated `Precedent Newsletter` list does not exist yet, and the Railway service does not currently have the Brevo API key or newsletter list/template/sender variables. The website signup is deliberately unavailable until the list is created, the existing template is reviewed and activated with approval, server-side variables are configured, and end-to-end confirmation/unsubscribe/export checks pass. An authenticated, consent-based Sprint interest list is implemented; a formal Sprint application form is not.

## 3. Data collected by feature

### Account creation and sign-in
- Email address supplied to Supabase Auth for passwordless sign-in.
- New-account metadata includes the 18+ confirmation, confirmation timestamp and terms version.
- Supabase maintains the authentication user, session and associated cookies.
- The current app does not expose a self-service account deletion flow in the inspected pages. **Retention and deletion process: unknown — decide and implement.**

### Profile records
- Database profile fields include username, display name, headline, biography, location, skills and interests.
- New profile rows now default to private. Members can opt in to public visibility from /profile; the RLS policy restricts private profile reads to the owner. Existing members’ visibility choices were preserved by the migration.
- The public profile page selects display name, username, headline, biography, skills and interests; the database also contains a location field, which is not selected by that page.

### Public problem submissions
- Each problem page offers “I have this problem” and “I'll build this” interest actions. A logged-out visitor is sent to the email-link sign-in flow and returned to the problem after authentication.
- Interest records store the problem key, interest type, authenticated user ID and creation time in a separate table. They do not duplicate the user's email address.
- Row-level security allows a user to read/delete only their own registrations. A separate public table exposes aggregate counts only; it contains no user IDs or email addresses. A private-schema trigger maintains those counts.
- The founder can export registrations from Supabase with an appropriately privileged account using: SELECT u.email, i.problem_key, i.interest_type, i.created_at FROM public.problem_interests i JOIN auth.users u ON u.id = i.user_id ORDER BY i.created_at DESC.
- Founder Sprint-interest email alerts are not active until Brevo credentials are configured in Railway. The server-side notification route is implemented and sends only after the authenticated user has saved a consented interest entry.
- The form collects title, who has the problem, an optional problem-owner/practitioner reviewer description, frequency (which may be marked unverified), current workaround, synthetic example input, expected example output, optional sample notes, desired outcome, acceptance tests, definition of done and prohibited outcomes.
- The safety confirmation is appended to the published discussion body.
- Publishing requires an authenticated account. The resulting problem brief is stored in the public discussions table and is publicly readable.
- The form warns that posts publish immediately and must not contain client-identifiable, confidential or privileged information.
- First-post human approval is **not implemented**; the current model is immediate publication plus a separate report/takedown process. Decide whether to introduce first-post review before public launch.

### Public project publishing
- The project form collects project name, description, legal area, project type, selected originating brief, demo description, data description, failure modes, evaluation, human-check description and licence.
- The project is stored in the public repositories table with public visibility and is publicly readable.
- Synthetic-data and legal-safety confirmations are included in the publishing flow.

### Sprint interest list
- Signed-in users aged 18+ can register an interest in the proposed Sprint. The form shows the account name and confirmed Supabase Auth email, asks for role and a problem of interest, and requires explicit consent to be contacted about the Sprint.
- The table stores user ID, role, selected problem, a consent flag and created/updated timestamps; it does not duplicate the name or email. The founder can export the list by joining the table to profiles and auth.users in Supabase with: SELECT p.display_name, u.email, w.role, w.problem_interest, w.consent_to_contact, w.created_at FROM public.sprint_waitlist w JOIN auth.users u ON u.id = w.user_id JOIN public.profiles p ON p.id = w.user_id ORDER BY w.created_at DESC.
- Users can update or withdraw their own entry. RLS prevents one user from reading another user's entry.
- The Sprint-interest notification route is implemented but inactive until Brevo sender/API settings and the founder notification address are configured. The interest list is not a newsletter subscription and is not an application or confirmed place.

### Community discussions and contributions
- The database contains discussions and contributions tables. Authenticated users can create their own discussions and contributions subject to row-level policies.
- The Community page has been changed to a founding-cohort information page and no longer queries or displays empty discussions, contributions or member lists.
- Historical/community records, if any, remain in the database and their access policies remain active.

### CaseChronicle
- Private matter records include title, reference, jurisdiction, matter type and notes.
- Chronology events include event date, title, detail, source reference, page reference and verification status.
- Case matter and event tables have row-level security policies that restrict reads and writes to the authenticated matter owner. The 26 December 2026 hardening migration also forces RLS on both tables and requires event updates to retain the authenticated creator identity as well as the matter-owner check.
- The public CaseChronicle demo is static synthetic data and does not read private matter records.
- The current public demo has filtering and CSV export. It is not an ingestion or automated evidence-extraction service.

### Studio
- Saved Studio projects include project name, description and JSON file contents; version history stores snapshots of project files. API requests enforce same-origin JSON, streamed body limits and owner-scoped access. File validation rejects unsafe paths, case-insensitive duplicates and likely credentials; limits are 100 files, 100 KB per file and 450 KB per project. Accounts are capped at 20 projects and 20 restore points per project.
- Server routes require an authenticated user and rely on owner-scoped database policies.
- Unsaved Studio work is also stored in browser local storage under precedent-studio-v1; the selected theme is stored under precedent-theme.
- The Studio preview is sandboxed. It supports static previews and does not run arbitrary server-side projects. AI-generated files are parsed and validated server-side before the client accepts them; the client applies the same validation before local backup or cloud save.

### Moderation reports
- Reports collect reporter account ID, content type, content ID/path, reason and optional description.
- Reports are private to designated moderators under row-level security; authenticated users may submit reports for themselves.
- Studio mutations and Sprint notification claims are protected by same-origin checks and bounded request bodies. Sprint email delivery uses an idempotent database-backed claim/complete flow.
- Moderators can review, update and hide/restore reported content.

### Optional AI builder / Studio AI
- The user enters their own provider API key and model ID.
- Before generation, the Builder and Studio require an explicit acknowledgement that the prompt and selected project-file context will be sent to the chosen external AI provider. Changing the provider, model, prompt or project files resets this acknowledgement; the API route also rejects requests without the consent flag.
- The browser sends the key, prompt and selected project-file context to the Precedent Next.js API route. The route forwards the key in the provider-specific authentication header and sends the prompt/files to the chosen provider.
- The inspected route does not write the key to the Precedent database or local storage. The key is held in the request flow and is not deliberately persisted by the application.
- Hosting/provider infrastructure logs, request tracing and third-party provider retention are **not verified**. Do not promise that no infrastructure or provider logs exist.
- Users are warned not to submit confidential, privileged or client-identifiable material.

## 4. Database access controls observed

- Row-level security is enabled on the inspected public application tables.
- Private CaseChronicle matter and event rows are owner-scoped.
- Studio projects and version history are owner-scoped.
- Moderation reports are readable/updatable only by the designated moderator function; users can submit reports for themselves.
- Public problems and public repositories are intentionally readable without an account.
- Profile rows have an is_public flag, defaulting to true. The select policy allows public reads only while is_public is true, and always permits the owner to read their own row. Members can change the setting at /profile.
- Discussion rows without a repository are publicly readable; authenticated users can create their own posts.
- Comments inherit parent-object visibility. A production migration applied on 24 December 2026 also prevents non-moderators from reading or adding comments on discussions marked `Moderated hidden`; moderators retain read access for review.
- These observations are a point-in-time schema/policy inspection, not an independent penetration test. A further live SQL review confirmed RLS is enabled on the inspected public application tables; owner-scoped policies were observed for private CaseChronicle and Studio records, Sprint-interest rows, problem-interest rows and profile visibility. Security-definer helper functions in the private schema use an empty search_path and are not executable by anon; the public trigger functions inspected are not executable by anon or authenticated roles. This does not establish that every application route is free of authorization defects.

## 5. Cookies, browser storage and telemetry

- Supabase Auth maintains browser session state through the Supabase client/SSR cookie integration.
- The colour theme is stored in local storage as precedent-theme.
- Unsaved Studio project name/files are stored in local storage as precedent-studio-v1.
- The global stylesheet imports Google Fonts, causing visitors' browsers to request font CSS/assets from `fonts.googleapis.com` and `fonts.gstatic.com`; this exposes normal request metadata such as IP address and browser information to Google. **Verify** the applicable terms, locations and disclosure, or self-host the fonts.
- No analytics SDK was found in the inspected package manifest or source. **Verify** hosting logs, database logs, error monitoring, email provider telemetry and third-party AI provider telemetry.
- No cookie banner or consent-management platform was identified in the inspected application.

## 6. Retention, deletion and unresolved decisions

The following are not established by the code and must not be guessed in the final Privacy Notice:

1. Legal operator entity, service address and monitored privacy/complaints contact.
2. Retention periods for accounts, profiles, public posts, projects, private matter records, moderation reports, logs, backups and email delivery records.
3. Account deletion and content deletion process, including backups and any retained moderation records.
4. Hosting/database/email/AI provider contractual roles, subprocessors, data locations and transfer safeguards.
5. Provider-side API key/prompt logging, retention and training settings for each supported AI provider.
6. Profile visibility choice and how a member changes it.
7. Moderation model: immediate publication versus first-post approval, reporting and takedown handling.
8. IP/licensing defaults for user-posted problems and projects.
9. Whether the planned waitlist, Sprint application and newsletter will be implemented; if so, the provider, data collected, lawful basis, double opt-in, unsubscribe, export and retention.
10. Whether any analytics or tracking will be introduced.

## 7. Current launch blockers

- Terms of Use and Privacy Notice remain marked as drafts and have not been legally reviewed.
- The legal operator and formal contact details are incomplete.
- No functioning newsletter subscription or formal Sprint application is present. Per-problem interest registration and the consent-based Sprint interest list are implemented; automatic founder email alerts are not configured.
- No Sprint dates, venue, cohort size or application window have been confirmed.
- No custom domain or old-domain redirect has been supplied/configured in this code change.
- Profile visibility control is implemented with an additive migration and owner-aware RLS policy; confirm the public/private toggle in a signed-in browser test.
- Supabase's current Security Advisor reports `auth_leaked_password_protection` as disabled. The current application uses passwordless email magic links only; it does not offer password creation or password sign-in. The connected Supabase organisation is on the Free tier, and Supabase documents leaked-password protection as a Pro-plan-and-above Auth feature. The warning remains visible in the project advisor, but it does not describe an active password-based login path in this application. Reassess before introducing password authentication or changing plans. Reference: https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection.
- Independent penetration testing, accessibility certification and a complete real-device/mobile-data test have not been completed.

**Do not remove the draft banners or claim these items are complete until the operator has made the decisions, the relevant provider settings have been checked and a qualified solicitor has reviewed the final documents.**
