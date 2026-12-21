# Newsletter setup

The previous MailerLite recommendation has been superseded by the Brevo integration.

**Provider selected:** Brevo Free, pending account ownership, sender verification and configuration. Current provider documentation lists 300 email sends per day and up to 100,000 stored contacts on Free; campaign and transactional sends share the daily allowance. These are provider limits, not a Precedent guarantee.

The application now includes:
- Separate newsletter signup on the Community and Sprint pages.
- Explicit consent independent from Sprint interest.
- Server-side Brevo double-opt-in enrollment.
- A confirmation landing page.
- Authenticated founder notification for new Sprint-interest registrations.

**Not yet active:** no Brevo account, list ID, DOI template ID, verified sender or API key has been connected. The signup route returns a setup message until the required Railway variables are configured. Founder notifications likewise remain inactive until the sender and founder inbox are configured.

Follow the full implementation guide at [docs/integrations/brevo.md](docs/integrations/brevo.md). Do not paste provider credentials into GitHub or ChatGPT. Add them only as Railway service variables. Complete the documented end-to-end tests before announcing the newsletter.
