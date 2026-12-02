# User Roles and Permissions

| | |
|---|---|
| Status | **v0.2 — revised after Phase 0 approval (2 December 2026)** |
| Date | 2 December 2026 |
| Basis | S2 §2 (six assessment roles), S1 §9 (view levels), S1 §12 (oversight/commerce separation), S3 Schedule C |
| Implemented in | `packages/authz` (matrix as code) + Keycloak realm roles + `core.user_scope` + RLS |

## 1. Role catalogue

| Code | Role | Who | Scope | Login | MFA | Release |
|---|---|---|---|---|---|---|
| `public` | Public visitor | Anyone | — | No | — | R1 |
| `respondent` | Staff respondent | Any health worker in scope | One facility link | **No login** | — | R1 |
| `enumerator` | Enumerator | Field team | Assigned facilities (ODK app user) | ODK Collect app user | Device PIN | R1 |
| `facility_focal` | Facility focal person | Named by each facility | One facility | Yes | Recommended | R1 |
| `facility_leader` | Facility leadership viewer | Executive sponsor, ED/MS, in-charge | One facility | Yes | Recommended | R1 |
| `group_viewer` | Client group viewer | e.g. KCCA health directorate, DHO | A client group's facilities | Yes | Required | R1 |
| `ncci_engagement` | NCCI engagement officer | NCCI technical team | All facilities (engagement) | Yes | **Required** | R1 |
| `ncci_analyst` | M&E analyst | Consortium M&E team | All facilities (assessment) | Yes | **Required** | R1 |
| `ncci_admin` | NCCI programme admin | NCCI M&E lead | All | Yes | **Required** | R1 |
| `oversight_viewer` | Oversight viewer | SHHMU, MoH | Approved findings, recommendations, implementation progress and aggregated outcomes for authorised institutions | Yes | Required | R5 (defined in R1, disabled — Q-06) |
| `sys_admin` | System administrator | Hosting/DevOps | Infrastructure only; break-glass for data | Yes | **Required** | R1 |
| `hub_editor`, `hub_reviewer` | Knowledge Hub editor / reviewer | Communications, technical team | Content | Yes | Required | R2 |
| `learner`, `facilitator`, `lms_admin` | Learning Academy roles | Staff, facilitators | Moodle | Yes (SSO) | Admin: required | R3 |

A user can hold several roles (e.g. a person who is both `ncci_engagement` and `ncci_analyst`). Permissions are the union, but the separation-of-duties rules in §4 still apply.

## 2. Permission matrix — Release 1

Legend: ✅ allowed · 🔸 own scope only · ❌ denied · — not applicable

| Capability | public | respondent | enumerator | facility_focal | facility_leader | group_viewer | ncci_engagement | ncci_analyst | ncci_admin | sys_admin |
|---|---|---|---|---|---|---|---|---|---|---|
| View public website | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Submit contact / interest form | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Read public form submissions | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ | ❌ |
| Answer the survey (once per round, anonymously) | — | ✅ | — | — | — | — | — | — | — | — |
| Collect assisted interviews offline | ❌ | ❌ | 🔸 | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| View or edit a submission after sending | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Enter / edit facility profile | ❌ | ❌ | ❌ | 🔸 | ❌ | ❌ | ❌ | ✅ | ✅ | ❌ |
| Manage departments and staff counts | ❌ | ❌ | ❌ | 🔸 | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ |
| Get survey link and QR posters | ❌ | ❌ | ❌ | 🔸 | 🔸 | ❌ | ❌ | ✅ | ✅ | ❌ |
| Response tracker (counts by department, no scores) | ❌ | ❌ | ❌ | 🔸 | 🔸 | 🔸 | ❌ | ✅ | ✅ | ❌ |
| Facility dashboard (suppressed aggregates) | ❌ | ❌ | ❌ | 🔸 | 🔸 | 🔸 | ❌ | ✅ | ✅ | ❌ |
| Programme view (all facilities) | ❌ | ❌ | ❌ | ❌ | ❌ | 🔸 (group) | ❌ | ✅ | ✅ | ❌ |
| Download **released** baseline report | ❌ | ❌ | ❌ | 🔸 | 🔸 | 🔸 | 🔸 (to hand over) | ✅ | ✅ | ❌ |
| Generate / review / release reports | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | Generate, Draft | Review, Release | ❌ |
| Run scoring; view quality flags | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ | ❌ |
| De-identified dataset export (CSV/XLSX + codebook) | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ | ❌ |
| Read raw answers linked to a person | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Engagement pipeline, agreements | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ | ❌ |
| Readiness assessment (enter) | ❌ | ❌ | ❌ | 🔸 (with NCCI) | ❌ | ❌ | ✅ | ❌ | ✅ | ❌ |
| Readiness assessment (view summary) | ❌ | ❌ | ❌ | 🔸 | 🔸 | 🔸 | ✅ | ✅ | ✅ | ❌ |
| Recommendation register (create/edit) | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ | ✅ | ❌ |
| Recommendation register (agree/decline at findings review) | ❌ | ❌ | ❌ | ❌ | 🔸 | ❌ | ❌ | ❌ | ✅ | ❌ |
| Action register (create/update status) | ❌ | ❌ | ❌ | 🔸 | 🔸 | ❌ | ✅ | ❌ | ✅ | ❌ |
| Recommendations and actions (view) | ❌ | ❌ | ❌ | 🔸 | 🔸 | 🔸 | ✅ | ✅ | ✅ | ❌ |
| Institutional candidate register | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ | ❌ |
| Governance gates (record) | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ (two-person) | ❌ |
| Fee schedule versions and indicative fees | ❌ | ❌ | ❌ | ❌ | 🔸 own indicative proposal only | ❌ | ✅ (view) | ❌ | ✅ (manage versions) | ❌ |
| Configure stages, packages, aggregation policies, branding | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ |
| Facilities and client groups (create/edit) | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | Create candidates | ❌ | ✅ | ❌ |
| Waves and windows (open/close) | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ |
| Publish instrument versions | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ |
| Manage users, roles, scopes | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ |
| Read audit log | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | Infra logs only |
| Infrastructure, backups, deployments | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| Break-glass data access | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | Logged, two-person approval |

## 3. Oversight viewer (R5; role defined in R1, disabled)

| Capability | Allowed |
|---|---|
| Institutional findings: approved facility-level pillar indices and trends (no department/cadre breakdowns) | ✅ only where the institution's data-sharing agreement permits |
| Recommendations and implementation progress (action completion, follow-up status) | ✅ |
| Approved aggregated outcomes (cross-institution, R5) | ✅ |
| Commercial data (fees, packages purchased, budget lines, pipeline, non-participation reasons) | ❌ — oversight privileges are never connected to procurement or training purchases (S0 §11) |
| Reports | Only versions explicitly approved for oversight sharing |

## 4. Separation-of-duties rules

1. **Oversight ≠ commerce.** A user cannot hold `oversight_viewer` together with `ncci_engagement` (S1 §12).
2. **Report release.** The user who generates a report cannot also release it, unless the admin records an exception (two-person rule).
3. **Role administration.** Only `ncci_admin` grants roles; grants to `ncci_admin` and `sys_admin` need a second admin's approval and are alerted.
4. **Break-glass.** `sys_admin` data access needs a named approver, a time limit and a post-hoc review.

## 5. Scope rules

- `facility_*` roles: exactly one `facility_id` in `core.user_scope` (a person at two facilities gets two scope rows, and a facility switcher appears).
- `group_viewer`: one `client_group_id`; covers all facilities currently in the group.
- `ncci_*`: `all_facilities = true`.
- Scope is checked on the server for every request and again by RLS on `analytics` views.

## 6. Account lifecycle

| Event | Process |
|---|---|
| Facility user created | After the agreement is signed (stage ≥ "Agreement signed"), at the focal team's request (S3 Schedule C); invitation link via email; MFA enrolment prompted. |
| Change of focal person | Facility notifies within 10 working days (S3 cl. 10); old account suspended the same day. |
| Programme year ends / termination | Facility accounts kept read-only for 90 days to download reports, then suspended. |
| Quarterly review | Admin reviews all accounts and scopes; the review is recorded in the audit log. |
