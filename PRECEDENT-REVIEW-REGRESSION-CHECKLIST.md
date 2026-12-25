# Precedent review and release regression checklist

Run after every production deployment. Record pass/fail and the tested device/browser; do not mark a test passed because the page merely loads.

## Automated checks

- [ ] Confirm the latest GitHub Actions CI run passes dependency installation, npm audit, TypeScript, production build, mobile navigation, request-security, Studio file-validation, public-table privilege, Sprint notification, social-preview metadata, profile-aware authorship links and Guides navigation.
- [x] Local migration history matches all 33 timestamped migrations applied to the production Supabase project, with no missing or extra applied versions.
- [x] Applied the Sprint notification claims, least-privilege grants and Studio project-limit migrations to production; verified all 33 migration versions are present.
- [ ] Complete signed-in regression journeys for Sprint notification handling, profile privacy and the 20-project Studio limit.
- [ ] Supabase Security Advisor reviewed; every warning has an owner and disposition.
- [ ] No service-role key, AI provider key or other secret is committed to the repository or exposed in client bundles.

## Logged-out desktop checks

- [ ] Open the homepage. The first and strongest action is Explore problems while registration is paused; signed-in members can still post.
- [ ] Confirm new-account registration is paused by default: the login page has no create-account control, explains why registration is closed and still allows existing members to sign in.
- [ ] Confirm public problems, projects and guides remain fully browseable without an account.
- [ ] Browse problems without signing in; confirm the twelve founding briefs are labelled as seed content.
- [ ] Open a seed brief. Confirm the AI builder is secondary and explicitly optional.
- [ ] Click I have this problem and I'll build this while logged out. Confirm the email-link sign-in route returns to the same brief and records the chosen interest after authentication.
- [ ] Confirm public interest counts show real positive totals only; no zero counters or names/emails appear.
- [ ] Open the Community page. Confirm it is a founding-cohort information page, not empty discussions/members tabs.
- [ ] Open the Sprint page. Confirm dates, venue and applications are explicitly unconfirmed, while the interest list is available.
- [ ] Open the Builder. Confirm the no-API-key escape hatch points to the public problem directory and brief-writing guide.
- [ ] Open CaseChronicle from its project page, then use the return link to reach the originating problem.
- [ ] Search for NDA. Confirm results match the whole word and do not match unrelated substrings such as bundle.
- [ ] Open a made-up URL. Confirm the 404 page offers search and the brief-writing guide while registration is paused.
- [ ] Open Terms and Privacy. Confirm draft notices remain visible until solicitor review.

## Signed-in checks

- [ ] Verify an existing account can still request a passwordless sign-in link and the magic-link callback returns to the requested page.
- [ ] Do not test or enable new registration while `NEXT_PUBLIC_REGISTRATION_ENABLED=false`.
- [ ] After the legal operator and safeguarding arrangements are confirmed and final Terms/Privacy are approved by a qualified solicitor, update the displayed documents and version, enable registration deliberately, and require fresh explicit acceptance before opening it.
- [ ] Verify the configured email sender and Supabase redirect allowlist using a real test inbox before launch.
- [ ] Check that the profile settings link appears in the navigation.
- [ ] Confirm new profiles default to private and members must opt in to public visibility; existing members' choices remain unchanged.
- [ ] Switch profile visibility to private. Confirm the public profile route is unavailable to another signed-out browser while the owner can still view their own profile.
- [ ] Switch the profile back to public and confirm the public profile route works.
- [ ] Register Sprint interest with name, confirmed email, role, problem choice and explicit consent. Confirm the entry is saved; because Brevo is not configured, the UI must clearly report that the founder email alert was not sent.
- [ ] Update the Sprint interest entry, then withdraw it. Confirm the row is removed and the UI reports the change.
- [ ] Confirm one user cannot read, update or delete another user's interest entry.
- [ ] Create, save, reload, export and restore a Studio project; test 20-project/20-version limits, 100-file/100 KB per-file/450 KB total bounds, case-insensitive duplicate paths and secret-file rejection; repeat with browser storage blocked.
- [ ] Create a CaseChronicle matter and event; confirm a second account cannot read or modify either.
- [ ] Confirm a user's problem-interest registrations are private to that user; only aggregate counts are public.

## Problem and project content checks

- [ ] Open each of the three flagship briefs: clinic intake triage, tenancy deposit evidence checker and SQE hallucination trainer.
- [ ] Open the new-problem form. Confirm it asks for an optional reviewer, allows frequency to be marked unverified, separates synthetic input from expected output and requires acceptance tests.
- [ ] Download each CSV. Confirm it parses as a table and contains fictional data only.
- [ ] Confirm reviewer and frequency fields say unverified/seeking a reviewer until a real owner supplies details.
- [ ] Confirm every prototype/demo labels synthetic data, failure modes and human checks.
- [ ] Confirm no client-identifiable, confidential or privileged material appears in seed content or demos.

## Phone and accessibility checks

- [ ] Test at 390px viewport width on a real iPhone and a real Android device if available.
- [ ] Test on mobile data, not only Wi-Fi.
- [ ] No horizontal overflow, clipped text, overlapping controls or layout flicker.
- [ ] All interactive controls have at least 44px touch targets.
- [ ] Body text is at least 14px where it carries essential content.
- [ ] Keyboard-only navigation has a visible focus indicator.
- [ ] Form labels, validation messages and status updates are announced clearly.
- [ ] Check contrast in both light and dark modes.
- [ ] Confirm reduced-motion preference is respected.
- [ ] Confirm interior navigation exposes Problems, Projects, Guides, Societies, Mentors, Sprint, About and Search; signed-in members also see Profile.
- [ ] On `/problems`, open the public-page navigation at 360px and 390px, verify all seven primary destinations and Search, then close with Escape.
- [ ] Hide a discussion that has comments; verify ordinary signed-in users cannot read or add comments to it, while moderators can still review it.

## External launch gates

- [ ] Configure the custom domain, HTTPS, canonical redirects and old Railway subdomain path preservation.
- [ ] If newsletter is part of launch, configure and test provider, double opt-in, confirmation, receipt, one-click unsubscribe and export. Until then keep subscriptions disabled and show the honest paused-state message.
- [ ] Configure the sender domain and lawful postal address before newsletter sending.
- [ ] Reassess Supabase's leaked-password-protection warning. Current authentication is passwordless; enable the feature before introducing password authentication, or when the plan supports it.
- [ ] Choose release mode: unrestricted public registration only after legal review and explicit acceptance; otherwise disable new signups for a limited preview.
- [ ] Confirm operator entity, service address, monitored privacy contact, processors, data locations, retention/deletion, IP/licensing and moderation policy.
- [ ] Disclose Google Fonts requests in the Privacy Notice or self-host the fonts.
- [ ] Obtain qualified solicitor review of Terms and Privacy before removing draft notices.
- [ ] Publish real Sprint dates, time zone, session duration, venue and cohort cap only after confirmed.
- [ ] Confirm the first Demo Friday date before advertising it.

## Additional preview and launch-gate checks (25 December 2026)

- [ ] The homepage and every interior page use the same primary destinations: Problems, Projects, Guides, Societies, Mentors, Sprint, About and Search.
- [ ] New registration remains disabled in Railway, in the build and in the Supabase `auth.users` BEFORE INSERT trigger; direct Auth API sign-ups are rejected. The homepage, standalone login, Sprint interest form and problem-interest controls all explain the limitation.
- [ ] The public safeguarding page is linked from the footer and sitemap; it does not imply that an adult safeguarding lead or legal operator has been appointed.
- [ ] New profiles default to private in Supabase; existing members’ visibility choices remain unchanged.
- [ ] The society one-pager download is clearly labelled as a proposal, not a confirmed partnership or event.
- [ ] The CaseChronicle founding walkthrough uses the same synthetic conflict as the interactive demo and is not described as a live Demo Friday session or user test.
- [ ] All three guides show Precedent attribution, a truthful update date and route-specific social metadata.
- [ ] The tenancy-deposit brief does not claim a law-checked date until a qualified England and Wales reviewer has completed that review.
- [ ] Mobile browser tests cover 360px and 390px layouts, thirteen public routes, including the builder, templates, founding cohort, safeguarding, founder, problems and projects, image alt attributes, horizontal overflow, 44px primary tap targets and closed-registration messaging.
- [ ] The newsletter placeholder is absent; the honest paused state is shown while Brevo setup and end-to-end verification remain incomplete.
- [ ] Do not publish the founder's age, school, location or an unapproved photograph.
- [ ] Do not publish a Sprint date, Demo Friday date, partner name, mentor, testimonial or community "first" until it is genuinely confirmed.
