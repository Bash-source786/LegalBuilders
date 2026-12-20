# Precedent — product scope

Precedent is an independent, law-only building community. It helps people across the legal world move from a real problem to a documented project, prototype and human-reviewed outcome.

## Who it serves

Lawyers, trainees, paralegals, law students, researchers, legal technologists, developers, designers, clinics, charities, firms and people responsible for legal processes.

## Core workflows

1. **Discover:** browse legal problem briefs, worked examples and public projects.
2. **Describe:** publish a problem in plain English, with its users, frequency, current workaround, synthetic sample, definition of done and non-negotiable safeguards.
3. **Collaborate:** discuss problems, discover members and propose contributions to public projects.
4. **Build:** create a legal technology prototype with the AI builder or work directly in Studio.
5. **Document:** publish the data used, known failure modes, evaluation, human checks and reuse licence.
6. **Learn:** use templates, worked examples and the proposed Precedent Sprint format.

## Legal scope

Every project must directly serve at least one of:
- Legal technology and legal practice.
- Legal research and legal education.
- Legal operations and legal design.
- Access to justice.

The platform is not a generic startup incubator, social network, jobs board, recruitment service, vendor marketplace or source of legal advice.

## Current implementation

- Public problem directory with twelve clearly labelled founding seed briefs.
- Public project directory with five worked examples using synthetic data.
- Member project publishing, project pages and public search.
- Community discussions, contributions and member discovery.
- Member profiles and founder moderation tools.
- Passwordless Supabase authentication; new accounts are 18+ only.
- Private Studio project storage, file editing, static preview, import and export.
- AI-assisted legal project generation through user-supplied provider credentials.
- CaseChronicle private chronology workspace with CSV export.
- Responsible Building, Code of Conduct, About, Contact, Terms and Privacy pages.
- Railway deployment and GitHub Actions checks.

## Explicit limitations

- CaseChronicle is single-owner; no shared matters or document ingestion.
- Studio previews supported static web files; it does not execute arbitrary backend projects.
- AI output is a draft and must be reviewed; the user pays any external provider charges.
- Seed briefs and worked examples are synthetic and not proof of commissioned demand.
- Terms and Privacy remain pre-launch drafts pending operator details and qualified review.
- No independent penetration test, formal accessibility audit or full real-device certification has been completed.

## Safety and governance

Never publish client-identifiable, privileged, confidential or sensitive material. Use synthetic data by default. Private records must remain protected by database row-level security, not just interface controls. Legal outputs must be labelled educational and not legal advice, with human verification required.
