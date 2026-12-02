# ADR-002 — ODK Central for survey collection

- **Status:** Accepted, 2 December 2026 (D-03)

## Context

The baseline survey must work offline on phones and tablets, support versioned forms, and optionally encrypt submissions on the device. Building this is the riskiest part of a custom app (S2 §8).

## Decision

Use **self-hosted ODK Central**: ODK Web Forms/Enketo for self-completion and ODK Collect for enumerators. NCCI code ingests submissions through an adapter (`SubmissionSource`) into the restricted `assess` schema, stripping every field not on an allow-list. The full design is in [ODK_INTEGRATION.md](../../architecture/ODK_INTEGRATION.md).

## Consequences

- ODK Central is a separate service to operate, patch and back up. Its own copy of submissions falls under the retention policy.
- The ODK admin UI is never publicly exposed. Respondents reach only the form-filling and submission paths (ADR-006).
- A CSV adapter supports synthetic testing without ODK.
