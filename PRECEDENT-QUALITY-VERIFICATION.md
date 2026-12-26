# Precedent quality and launch verification

This checklist accompanies the quality/accessibility upgrade. It distinguishes implemented interface changes from checks that require the deployed service, test accounts, or qualified review.

## Implemented in this upgrade

- The homepage now has a server-rendered introduction and crawlable links before the interactive workspace loads.
- Primary navigation is grouped into Learn, Explore and Build, while the primary submission action remains visible.
- The problem directory explains who should submit, what makes a useful brief, an estimated 10–15 minute completion time, public visibility, what happens after publication and how to request review/removal.
- Founding seed briefs are labelled **Seeking validation**. Community submissions are labelled **Not independently verified**. These labels deliberately do not imply that a problem has been verified, is in progress, or is complete.
- Problem listings can be filtered between all problems, seed briefs and community submissions.
- Submission forms retain inline validation, add a duplicate-click guard, announce status messages, and warn before an accidental refresh while a submission is in progress.
- Builder inputs have explicit length limits, validation feedback and accessible error announcements.
- Problem pages expose a visible verification state; the problem directory includes CollectionPage structured data.
- Submission route metadata is explicit and non-indexable; search is removed from the public sitemap.

## Verification required before launch

### Build and automated checks
- [ ] \`npm ci\`
- [ ] \`npm run lint\`
- [ ] \`npm run build\`
- [x] All repository CI scripts pass, including request-security, public-table privilege, Studio validation, Sprint notification security, and mobile navigation tests.
- [x] All 37 local migration files are applied in production; no pending migrations remain.
- [ ] Complete authenticated production regression journeys for the new Sprint notification, least-privilege and Studio limit controls.
- [ ] Review the generated sitemap and robots output on the deployed host.
- [ ] Confirm no secrets or user content are present in build logs.

### Submission workflow
- [ ] Empty fields and whitespace-only values are rejected.
- [ ] Minimum and maximum lengths work at their boundaries.
- [ ] Unicode, emoji, apostrophes, ampersands and other special characters save and render safely.
- [ ] A rapid double tap creates at most one post.
- [ ] A failed network request leaves the entered draft visible and retryable.
- [ ] Refresh/back navigation during submission warns the user.
- [ ] Test unauthenticated, expired-session and authenticated states.
- [ ] Verify database uniqueness/idempotency strategy before promising exactly-once submission. The client-side guard is not a substitute for a server-side idempotency key or database constraint.
- [ ] Test mobile Safari and Android keyboard, viewport resizing, focus and scrolling.

### Builder workflow
- [ ] External AI requests require an explicit acknowledgement that prompts and selected project files are sent to the chosen provider.
- [ ] Changing the provider, prompt, model or project files resets the acknowledgement.
- [ ] Confirm each provider's retention, training, region and contractual settings before permitting confidential legal material.
- [ ] Missing key, model ID and short brief produce clear validation.
- [ ] Oversized context files are rejected without losing the brief.
- [ ] Provider timeout, rate limit, invalid key, malformed response and quota failure are understandable.
- [ ] Confirm provider keys are not written to localStorage, sessionStorage, URLs, analytics or logs.
- [ ] Confirm only generated files are stored in the Studio browser workspace and that storage failure is handled.

### Accessibility
- [ ] VoiceOver and at least one desktop screen reader pass.
- [ ] Keyboard-only navigation reaches every control in a logical order.
- [ ] Focus is visible and not hidden behind mobile drawers or dialogs.
- [ ] Heading hierarchy, accessible names, form labels and live status announcements are correct.
- [ ] Contrast is checked in light and dark themes.
- [ ] Reduced-motion preference is respected.
- [ ] Test at 320px, 390px, 768px, 1024px and desktop widths.

### Privacy, moderation and legal review
- [ ] Keep the Privacy Notice and Terms visibly marked as drafts until the actual controller/operator, lawful bases, providers/subprocessors, transfer safeguards, retention schedule, rights/contact route and governing terms are confirmed and reviewed by a qualified UK privacy/legal professional.
- [ ] Confirm public-post retention, deletion, moderation and backup behaviour against the live database and provider configuration.
- [ ] Confirm whether public posts are indexed by search engines and explain that removal from Precedent does not guarantee immediate removal from third-party caches.
- [ ] Confirm the report/removal process is monitored and has an operational response owner.
- [ ] Do not introduce a “Validated”, “In progress” or “Complete” state until there is a defined evidence standard, authorised transition process, audit trail and accountable owner.
- [ ] Never invite users to submit real client files, privileged material or special-category personal data.

## Status definitions for a future verified workflow

- **Draft:** saved privately and not yet published.
- **Seeking validation:** public brief awaiting confirmation from a real problem-owner or authorised practitioner.
- **Validated:** a named, authorised problem-owner has confirmed the problem and scope; evidence and date are recorded.
- **In progress:** an identified builder/team has accepted the work and the scope is recorded.
- **Complete:** agreed acceptance tests have been demonstrated and reviewed by the problem-owner. Completion does not imply legal approval or production readiness.

The current application does not yet persist this full workflow as a governed status model. The visible labels in this upgrade are intentionally conservative.
