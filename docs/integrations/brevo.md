# Brevo email integration

Precedent uses Brevo for newsletter double-opt-in enrollment and transactional founder notifications. The Brevo account is connected and the Precedent sender is active. The application code is integrated, but newsletter signup must remain disabled until the remaining account and Railway settings are completed.

## Current account state

- A Precedent sender is active in the connected Brevo account.
- The existing default list, **Your first list** (ID 2), already contains a contact. Do not repurpose it for newsletter subscribers.
- An existing double-opt-in template is present: **Precedent Newsletter — Confirm subscription** (template ID 1). It is currently inactive, has a Precedent sender assigned, and uses `{{ params.DOIurl }}` for the confirmation link. Review and activate this existing template only after explicit approval; do not create a duplicate.
- A dedicated list named **Precedent Newsletter** does not yet exist. Create it separately from the default list.
- The deployed Railway service does not currently have the Brevo API key or newsletter list/template/sender variables. Generate a private API key in Brevo and add it only as a Railway variable. Never paste it into GitHub or ChatGPT.

## Prepare the Brevo assets

1. Create a contact list named `Precedent Newsletter` and record its numeric list ID. Do not use the existing default list.
2. Review existing template ID `1`, `Precedent Newsletter — Confirm subscription`. Its subject and dynamic `{{ params.DOIurl }}` links are already configured. Activate this existing template only after the user approves the exact change; do not create a duplicate.
3. Confirm the active Precedent sender is selected and the subject remains `Confirm your Precedent newsletter subscription`.
4. Generate a private Brevo API key with only the permissions required for contact management and transactional email. Keep it out of source control.

## Railway environment variables

Add these to Railway → Legal Builders project → `lb` service → production Variables. Never commit their values:

- `BREVO_API_KEY`: private Brevo API key.
- `BREVO_NEWSLETTER_LIST_ID`: numeric ID of the dedicated newsletter list.
- `BREVO_DOUBLE_OPTIN_TEMPLATE_ID`: numeric ID of the active DOI template.
- `BREVO_SENDER_EMAIL`: active, verified Precedent sender address.
- `BREVO_SENDER_NAME`: `Precedent`.
- `PRECEDENT_NOTIFICATION_EMAIL`: founder inbox for Sprint-interest notifications.
- `PRECEDENT_SITE_URL`: `https://precedent.up.railway.app`.
- `NEXT_PUBLIC_NEWSLETTER_ENABLED`: set to `true` only after all required values are present and the end-to-end test passes.

The newsletter feature flag is intentionally off until the dedicated list and active template exist, all server-side variables are configured, and the end-to-end confirmation/unsubscribe/export checks pass. Keep it `false` during setup. After saving variables, redeploy the service; do not enable the public form until verification is complete.

## What the integration does

- The form collects only an email address and a separate, unchecked consent checkbox.
- The browser sends the form to Precedent's server route. The Brevo API key is never sent to the browser.
- The server validates same-origin requests, content type, request size, email format and consent; a honeypot rejects simple bots without revealing its presence.
- The server calls Brevo's DOI contact endpoint. A contact is not subscribed until the person clicks the confirmation link.
- Confirmation returns to `/newsletter/confirmed`.
- The homepage, Sprint page and Community page each have an in-page signup form. The global footer provides signup on other pages.
- Newsletter consent is independent from Sprint-interest contact consent.
- Compose and send newsletter campaigns from Brevo. Use Brevo's unsubscribe mechanism in every campaign; never send newsletter messages to pending or unsubscribed contacts.
- A new authenticated Sprint-interest registration can trigger a transactional notification to `PRECEDENT_NOTIFICATION_EMAIL`. Updating an existing entry must not send another alert.

## Verification checklist

1. With the feature flag off, confirm the site shows `Newsletter subscriptions are temporarily paused while we finish the secure confirmation setup. The first issue will be announced here.` and the API refuses submissions.
2. Enable only after all account values are configured.
3. Submit a fresh test address on the homepage, `/sprint` and `/community`; also test the footer on another page.
4. Confirm the page says to check the inbox and verify the contact is not subscribed before confirmation.
5. Click the DOI link and verify the browser reaches `/newsletter/confirmed`.
6. Confirm the contact is marked subscribed in the dedicated Brevo list.
7. Send a test campaign and verify the unsubscribe link works; confirm the unsubscribed contact is excluded from subsequent campaigns.
8. Export the contact list from Brevo and verify the export is usable.
9. Register a new Sprint interest using a test Precedent account and verify the configured founder inbox receives one notification.
10. Update that same interest and verify no duplicate notification is sent.

Do not announce the newsletter until these checks pass and the privacy/data map has been updated to reflect the live processing. Check Brevo's account dashboard for current sending and storage limits before publishing; limits can change.
