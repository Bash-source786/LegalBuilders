# Newsletter setup

**Provider:** Brevo. The connected Precedent account has an active Precedent sender and an existing double-opt-in confirmation template (ID 1). The template is correctly configured to use Brevo's `{{ params.DOIurl }}` confirmation link, but it is currently inactive.

**Still required before launch:**
- Create a dedicated `Precedent Newsletter` list. Do not reuse the existing default list, `Your first list` (ID 2), which already contains a contact.
- Review and activate the existing confirmation template (ID 1) after explicit approval. Do not create a duplicate.
- Generate a private Brevo API key and add it only to Railway production variables.
- Configure the newsletter list ID, template ID, API key and sender details on the `lb` service.
- Keep `NEXT_PUBLIC_NEWSLETTER_ENABLED=false` until the confirmation, unsubscribe and export checks pass end to end.

The signup feature flag remains off. See [docs/integrations/brevo.md](docs/integrations/brevo.md) for the full configuration and test procedure.

Never paste provider credentials into GitHub or ChatGPT. Add them only as Railway service variables.
