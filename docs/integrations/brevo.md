# Brevo email integration

Precedent uses Brevo's API for double-opt-in newsletter enrollment and transactional founder notifications. No API key or sender credential belongs in GitHub.

## Account setup

1. An authorised adult account owner creates a Brevo account and keeps it on the Free plan unless the project owner separately approves a paid plan.
2. Complete sender verification for an email address the account owner controls.
3. Create a contact list named `Precedent Newsletter` and note its numeric list ID.
4. Create a Double Opt-in confirmation email template. The confirmation button must use Brevo's dynamic `{{ params.DOIurl }}` link. Explain that the person requested the weekly Precedent newsletter and must confirm before being subscribed.
5. Note the numeric ID of that template.
6. Create an API key with the minimum account access needed to manage contacts and send transactional emails. Keep it private.
7. Confirm that the account has permission to send campaigns and transactional email before publishing the signup form.

## Railway environment variables

Add these in Railway → Precedent service → Variables. Never commit their values:

- `BREVO_API_KEY`: private Brevo API key.
- `BREVO_NEWSLETTER_LIST_ID`: numeric ID of the newsletter list.
- `BREVO_DOUBLE_OPTIN_TEMPLATE_ID`: numeric ID of the DOI email template.
- `BREVO_SENDER_EMAIL`: verified sender email.
- `BREVO_SENDER_NAME`: optional display name; defaults to Precedent.
- `PRECEDENT_NOTIFICATION_EMAIL`: inbox that should receive Sprint-interest alerts.
- `PRECEDENT_SITE_URL`: `https://precedent.up.railway.app` until a custom domain is configured.

Set `NEXT_PUBLIC_NEWSLETTER_ENABLED=true` only after the Brevo account, list, DOI template, verified sender and API key are ready. Until then, the site shows an honest 'subscriptions will open' message instead of a broken form. After saving all variables, redeploy the service.

## What the integration does

- The newsletter form collects only an email address and a separate explicit opt-in.
- The server calls Brevo's DOI contact endpoint. A contact is not added to the subscribed list until the person clicks the confirmation link.
- Confirmation returns to `/newsletter/confirmed`.
- Compose and send campaigns from Brevo. Use Brevo's own unsubscribe mechanism in every campaign; never send newsletter messages to pending or unsubscribed contacts.
- A new authenticated Sprint-interest registration triggers a transactional notification to `PRECEDENT_NOTIFICATION_EMAIL`. Updating an existing entry does not send another alert.
- Newsletter consent is independent from Sprint contact consent.

## Verification checklist

1. Submit a fresh test address on `/community`.
2. Confirm the page says to check the inbox and verify no subscriber is added before confirmation.
3. Click the DOI link and verify the browser reaches `/newsletter/confirmed`.
4. Confirm the contact is marked subscribed in Brevo.
5. Send a test campaign to the test address and verify the unsubscribe link works.
6. Export the contact list from Brevo and verify the export is usable.
7. Register a new Sprint interest using a test Precedent account and verify the configured founder inbox receives one notification.
8. Update that same interest and verify no duplicate notification is sent.

The newsletter is not active until the required Railway variables are present and the end-to-end checks above pass. Brevo's Free plan currently has a 300-email-per-day sending limit and 100,000-contact storage limit. Campaign and transactional sends share the daily sending allowance; check the provider dashboard before larger campaigns.
