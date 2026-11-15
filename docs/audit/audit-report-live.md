# Database audit report – live

- **Run at:** 2026-11-14T17:27:27.838Z
- **Target:** LIVE Supabase project
- **Result:** 4 passed, 0 failed, 17 unverified

| # | Component checked | Expected result | Actual result | Pass / Fail | Issue description | Recommended fix |
|---|---|---|---|---|---|---|
| 1 | Tables exist | Verified on the live database | Not run | **UNVERIFIED** | SUPABASE_DB_URL is not set, so the live database could not be inspected | Provide access and re-run the audit. |
| 2 | Column types | Verified on the live database | Not run | **UNVERIFIED** | SUPABASE_DB_URL is not set, so the live database could not be inspected | Provide access and re-run the audit. |
| 3 | Foreign keys | Verified on the live database | Not run | **UNVERIFIED** | SUPABASE_DB_URL is not set, so the live database could not be inspected | Provide access and re-run the audit. |
| 4 | Unique and check constraints | Verified on the live database | Not run | **UNVERIFIED** | SUPABASE_DB_URL is not set, so the live database could not be inspected | Provide access and re-run the audit. |
| 5 | Indexes | Verified on the live database | Not run | **UNVERIFIED** | SUPABASE_DB_URL is not set, so the live database could not be inspected | Provide access and re-run the audit. |
| 6 | Duplicate records | Verified on the live database | Not run | **UNVERIFIED** | SUPABASE_DB_URL is not set, so the live database could not be inspected | Provide access and re-run the audit. |
| 7 | Storage bucket | Verified on the live database | Not run | **UNVERIFIED** | SUPABASE_DB_URL is not set, so the live database could not be inspected | Provide access and re-run the audit. |
| 8 | Storage upload policies | Verified on the live database | Not run | **UNVERIFIED** | SUPABASE_DB_URL is not set, so the live database could not be inspected | Provide access and re-run the audit. |
| 9 | Row Level Security | Verified on the live database | Not run | **UNVERIFIED** | SUPABASE_DB_URL is not set, so the live database could not be inspected | Provide access and re-run the audit. |
| 10 | Anonymous users cannot access private data | Verified on the live database | Not run | **UNVERIFIED** | SUPABASE_DB_URL is not set, so the live database could not be inspected | Provide access and re-run the audit. |
| 11 | Admin permissions | Verified on the live database | Not run | **UNVERIFIED** | SUPABASE_DB_URL is not set, so the live database could not be inspected | Provide access and re-run the audit. |
| 12 | Resort → room relationship | Verified on the live database | Not run | **UNVERIFIED** | SUPABASE_DB_URL is not set, so the live database could not be inspected | Provide access and re-run the audit. |
| 13 | Resort → media relationship | Verified on the live database | Not run | **UNVERIFIED** | SUPABASE_DB_URL is not set, so the live database could not be inspected | Provide access and re-run the audit. |
| 14 | Enquiry records stored correctly | Verified on the live database | Not run | **UNVERIFIED** | SUPABASE_DB_URL is not set, so the live database could not be inspected | Provide access and re-run the audit. |
| 15 | No secrets in frontend code | No service-role key, hard-coded JWT or secret NEXT_PUBLIC_ variable in src/ | 80 source files scanned, 0 findings | **PASS** | – | – |
| 16 | Environment variables | Supabase URL, anon key and WhatsApp number set | All 3 present (values not shown) | **PASS** | – | – |
| 17 | Migrations reproducible | Verified on the live database | Not run | **UNVERIFIED** | SUPABASE_DB_URL is not set, so the live database could not be inspected | Provide access and re-run the audit. |
| 18 | Data consistency | Verified on the live database | Not run | **UNVERIFIED** | SUPABASE_DB_URL is not set, so the live database could not be inspected | Provide access and re-run the audit. |
| 19 | Public sees only published resorts | Verified on the live database | Not run | **UNVERIFIED** | SUPABASE_DB_URL is not set, so the live database could not be inspected | Provide access and re-run the audit. |
| 20 | Enquiry saved before WhatsApp redirect | WhatsApp link is only produced after the database write succeeds | Static check: the server action calls createEnquiry() before buildWhatsAppUrl(), and no client component builds the link itself. End-to-end browser test is recorded separately in DATABASE_AUDIT.md. | **PASS** | – | – |
| API | Public API exposure | anon key cannot read private tables, internal columns or drafts, and cannot upload | 8 probes over HTTPS, all blocked | **PASS** | – | – |
