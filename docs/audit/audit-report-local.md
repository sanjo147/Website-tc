# Database audit report – local

- **Run at:** 2026-11-14T15:39:43.706Z
- **Target:** LOCAL EMULATION (PGlite) – not the live Supabase project
- **Result:** 18 passed, 0 failed, 2 unverified

| # | Component checked | Expected result | Actual result | Pass / Fail | Issue description | Recommended fix |
|---|---|---|---|---|---|---|
| 1 | Tables exist | 13 tables | All 13 present (local emulation) | **PASS** | – | – |
| 2 | Column types | Prices numeric, ids uuid, NOT NULL on required columns, no binary image columns | 14 types and 12 NOT NULL columns verified; 0 bytea columns | **PASS** | – | – |
| 3 | Foreign keys | Orphan rows are rejected | 16 foreign keys; orphan room and orphan media both rejected (23503) | **PASS** | – | – |
| 4 | Unique and check constraints | Duplicates and invalid values rejected | Duplicate slug, second cover photo and duplicate room name rejected (23505); negative price and bad resort code rejected (23514) | **PASS** | – | – |
| 5 | Indexes | 11 named indexes | All present (41 indexes in total) | **PASS** | – | – |
| 6 | Duplicate records | No duplicate slugs, codes, names, phones, media paths | 0 duplicates across 6 checks | **PASS** | – | – |
| 7 | Storage bucket | Bucket resort-media exists | Exists (public read: true) | **PASS** | – | – |
| 8 | Storage upload policies | Only admins upload, and only to <code>/<category>/<file> | 4 policies present; anon and non-admin uploads denied, wrong path denied, admin upload accepted (policy logic tested on a stub of storage.objects) | **PASS** | – | – |
| 9 | Row Level Security | Enabled on every table | Enabled on all 13 tables | **PASS** | – | – |
| 10 | Anonymous users cannot access private data | Permission denied on customer, enquiry, admin and internal resort data | 9 access attempts all denied (42501) | **PASS** | – | – |
| 11 | Admin permissions | Admins read/write everything; signed-in non-admins get nothing | Admin read a draft and an enquiry, changed a status (history logged) and a price; a non-admin account saw 0 rows and updated 0 rows | **PASS** | – | – |
| 12 | Resort → room relationship | Rooms always belong to a resort; deleting a room keeps enquiry history | 0 orphan rooms; room deleted → enquiry kept with room_name "Audit room" and null room link | **PASS** | – | – |
| 13 | Resort → media relationship | Media belongs to a resort; cascades on resort delete; enquiries survive | 0 orphan media; room delete un-links its photo; resort delete removed 2 media rows and kept the enquiry | **PASS** | – | – |
| 14 | Enquiry records stored correctly | create_enquiry saves customer, enquiry, name snapshots and status history; invalid input rejected | Reference TRK-261114-****** stored with status new, normalised phone, 1 history row; 4 invalid submissions rejected | **PASS** | – | – |
| 15 | No secrets in frontend code | No service-role key, hard-coded JWT or secret NEXT_PUBLIC_ variable in src/ | 3 source files scanned, 0 findings | **PASS** | – | – |
| 16 | Environment variables | Live project configured | Not run | **UNVERIFIED** | Local mode does not touch the live project | Provide access and re-run the audit. |
| 17 | Migrations reproducible | All migrations + seed apply to an empty database; seed is re-runnable | 4 migrations applied from scratch; seed ran twice with identical row counts (3 resorts, 6 rooms) | **PASS** | – | – |
| 18 | Data consistency | Published resorts have active rooms; media sits in its resort's folder; 7 filter amenities | 4 resort(s) checked; 0 published without rooms; 0 misplaced media; 7 filter amenities | **PASS** | – | – |
| 19 | Public sees only published resorts | Drafts and their rooms hidden from anon | anon sees 3 resort(s), 0 unpublished; draft room hidden, published room visible | **PASS** | – | – |
| 20 | Enquiry saved before WhatsApp redirect | Database write precedes WhatsApp URL | Not run | **UNVERIFIED** | Enquiry action not found | Provide access and re-run the audit. |
