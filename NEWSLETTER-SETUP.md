# Newsletter setup

**Provider:** Brevo. The Precedent sender is active in the connected account; the application code includes a server-side double-opt-in integration.

**Still required before launch:**
- Create a dedicated `Precedent Newsletter` list. Do not reuse the existing default list because it already contains a contact.
- Create and activate the double-opt-in confirmation template using `{{ params.DOIurl }}`.
- Generate a private Brevo API key.
- Add the list ID, template ID, API key and sender configuration to Railway production variables.
- Complete the end-to-end confirmation, unsubscribe and export checks.

The signup feature flag remains off until setup is complete. See [docs/integrations/brevo.md](docs/integrations/brevo.md) for the full configuration and test procedure.

Never paste provider credentials into GitHub or ChatGPT. Add them only as Railway service variables.
