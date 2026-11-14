# Trikor Ventures – Database Audit Log

Independent audit of the database, backend, storage and frontend integrations.
A check is marked **PASSED** only after it has actually run and succeeded. Anything not run is **UNVERIFIED**.

## Standing rules
- Tests run against a separate development/staging environment only. No destructive tests on production data.
- Row Level Security is never disabled to make a query work.
- Supabase service-role keys never appear in browser code.

## Audit checklist (run at every major milestone)
1. Inspect the current database schema
2. Compare it against the documented architecture
3. Verify migrations
4. Check foreign keys and relationships
5. Test real database reads and writes
6. Verify storage uploads and access policies
7. Inspect Row Level Security policies
8. Check for publicly exposed sensitive data
9. Verify frontend queries use the correct tables and columns
10. Test the full resort → room → enquiry relationship

---

## Issue registers

### Critical issues
- None recorded yet. No database exists to audit.

### Security vulnerabilities
- None recorded yet.

### Data integrity issues
- None recorded yet.

### Performance issues
- None recorded yet.

### Missing features
- No database schema, migrations, backend or frontend code in the repository yet.
- No documented architecture to compare against.
- No development/staging Supabase project configured for audit tests.

### Recommended improvements
- Keep schema changes as versioned migrations (e.g. `supabase/migrations/`) from the start.
- Write a short architecture document (tables, relationships, who may read and write each one) before building the schema, so audits have something to compare against.
- Provide a separate dev/staging Supabase project and an anon key for audit scripts.

---

## Audit #0 – Baseline

| Field | Result |
|---|---|
| **Audit date** | 2026-11-14 |
| **Environment** | Local folder `E:\tricore-website`. No database connection available. |
| **Tables inspected** | None. No schema or database found. |
| **Tests performed** | Listed the project directory. It is empty: no code, migrations, config or env files. |
| **Passed checks** | None. |
| **Failed checks** | None. |
| **Unverified checks** | All 10 checklist items. There is nothing to run them against. |
| **Fixes implemented** | None. Created this audit log. |
| **Remaining risks** | Everything is unverified until a schema and a dev/staging database exist. |

**Status: NOT PASSED. Nothing could be verified.**

### Needed before Audit #1
- Project source code (frontend and backend) in this folder, or its path.
- Supabase migrations or a schema dump.
- Connection details for a **dev/staging** project (URL + anon key; a service-role key only in a local, git-ignored `.env`, never in browser code).
- The intended architecture for resorts, rooms, enquiries and storage buckets.
