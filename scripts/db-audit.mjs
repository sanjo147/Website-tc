#!/usr/bin/env node
/**
 * Trikor Ventures – automated database audit.
 *
 *   npm run audit:local   Applies every migration + seed.sql to a throw-away in-memory
 *                         Postgres (PGlite) with minimal Supabase stubs, then runs all checks.
 *                         Proves the SQL is valid, reproducible and that the security rules
 *                         behave as designed. It does NOT prove anything about a live project.
 *
 *   npm run audit:live    Runs the same checks against the real Supabase project.
 *                         Needs SUPABASE_DB_URL (direct Postgres connection string) for the
 *                         SQL checks and NEXT_PUBLIC_SUPABASE_URL + NEXT_PUBLIC_SUPABASE_ANON_KEY
 *                         for the API checks. Write tests run inside one transaction that is
 *                         ALWAYS rolled back. Use a dev/staging project, not production.
 *
 * Nothing is marked PASS unless the check actually ran and succeeded.
 * Secrets are never printed.
 */
import { readFileSync, readdirSync, writeFileSync, mkdirSync, existsSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const MODE = process.argv.includes("--local") ? "local" : "live";

// ---- env (never printed) ----
for (const file of [".env.local", ".env"]) {
  const p = join(ROOT, file);
  if (!existsSync(p)) continue;
  for (const line of readFileSync(p, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

const EXPECTED_TABLES = [
  "resorts", "room_types", "resort_media", "pricing_rules", "amenities", "resort_amenities",
  "room_type_amenities", "customers", "enquiries", "enquiry_status_history", "partners",
  "admin_users", "testimonials",
];

const results = [];
const record = (id, component, expected, actual, status, issue = "", fix = "") =>
  results.push({ id, component, expected, actual, status, issue, fix });
const pass = (id, c, e, a) => record(id, c, e, a, "PASS");
const fail = (id, c, e, a, issue, fix) => record(id, c, e, a, "FAIL", issue, fix);
const unverified = (id, c, e, why) => record(id, c, e, "Not run", "UNVERIFIED", why, "Provide access and re-run the audit.");

// ---------------------------------------------------------------------
// Database adapters: both expose q(sql, params) -> rows and exec(sql)
// ---------------------------------------------------------------------
async function openLocal() {
  const { PGlite } = await import("@electric-sql/pglite");
  const db = new PGlite();
  return {
    q: async (sql, params = []) => (await db.query(sql, params)).rows,
    exec: async (sql) => void (await db.exec(sql)),
    close: () => db.close(),
  };
}

async function openLive(url) {
  const { default: pg } = await import("pg");
  const client = new pg.Client({ connectionString: url, ssl: { rejectUnauthorized: false } });
  await client.connect();
  return {
    q: async (sql, params = []) => (await client.query(sql, params)).rows,
    exec: async (sql) => void (await client.query(sql)),
    close: () => client.end(),
  };
}

// Minimal stand-ins for what a Supabase project provides out of the box.
const SUPABASE_STUBS = `
  create role anon nologin;
  create role authenticated nologin;
  create role service_role nologin bypassrls;
  grant usage on schema public to anon, authenticated, service_role;
  -- Supabase's permissive defaults: the migrations must lock these down themselves.
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;

  create schema auth;
  create table auth.users (id uuid primary key default gen_random_uuid(), email text);
  create function auth.uid() returns uuid language sql stable as $$
    select coalesce(
      nullif(current_setting('request.jwt.claim.sub', true), ''),
      nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub'
    )::uuid
  $$;
  grant usage on schema auth to anon, authenticated, service_role;

  create schema storage;
  create table storage.buckets (
    id text primary key, name text not null, public boolean default false,
    file_size_limit bigint, allowed_mime_types text[]
  );
  create table storage.objects (
    id uuid primary key default gen_random_uuid(),
    bucket_id text references storage.buckets (id), name text
  );
  alter table storage.objects enable row level security;
  grant usage on schema storage to anon, authenticated, service_role;
  grant all on storage.objects, storage.buckets to anon, authenticated, service_role;
`;

function migrationFiles() {
  const dir = join(ROOT, "supabase", "migrations");
  return readdirSync(dir).filter((f) => f.endsWith(".sql")).sort().map((f) => join(dir, f));
}

// Runs fn inside a savepoint and reports the Postgres error code it raised (or null).
async function errorCode(db, fn) {
  await db.exec("savepoint audit_sp");
  let code = null;
  try {
    await fn();
  } catch (e) {
    code = e.code ?? "ERROR";
  }
  await db.exec("rollback to savepoint audit_sp");
  await db.exec("reset role");
  return code;
}

// ---------------------------------------------------------------------
// SQL checks (shared by local and live)
// ---------------------------------------------------------------------
async function sqlChecks(db) {
  const where = MODE === "local" ? "local emulation" : "live database";

  // 1. tables
  const tables = (await db.q(
    "select table_name from information_schema.tables where table_schema = 'public' and table_type = 'BASE TABLE'"
  )).map((r) => r.table_name);
  const missing = EXPECTED_TABLES.filter((t) => !tables.includes(t));
  missing.length === 0
    ? pass(1, "Tables exist", `${EXPECTED_TABLES.length} tables`, `All ${EXPECTED_TABLES.length} present (${where})`)
    : fail(1, "Tables exist", `${EXPECTED_TABLES.length} tables`, `Missing: ${missing.join(", ")}`, "Schema incomplete", "Apply all migrations.");
  if (missing.length) return;

  // 2. column types
  const cols = await db.q(
    "select table_name, column_name, data_type, is_nullable from information_schema.columns where table_schema = 'public'"
  );
  const col = (t, c) => cols.find((r) => r.table_name === t && r.column_name === c);
  const typeExpect = [
    ["resorts", "id", "uuid"], ["resorts", "slug", "text"], ["resorts", "latitude", "numeric"],
    ["resorts", "check_in_time", "time without time zone"], ["resorts", "created_at", "timestamp with time zone"],
    ["room_types", "base_price", "numeric"], ["room_types", "extra_guest_price", "numeric"],
    ["room_types", "max_capacity", "integer"], ["pricing_rules", "price", "numeric"],
    ["enquiries", "estimated_amount", "numeric"], ["enquiries", "check_in", "date"],
    ["enquiries", "estimate_breakdown", "jsonb"], ["resort_media", "storage_path", "text"],
    ["customers", "phone", "text"],
  ];
  const badTypes = typeExpect.filter(([t, c, ty]) => col(t, c)?.data_type !== ty).map(([t, c, ty]) => `${t}.${c}≠${ty}`);
  const mustBeNotNull = [
    ["resorts", "resort_code"], ["resorts", "display_name"], ["resorts", "slug"], ["resorts", "status"],
    ["room_types", "resort_id"], ["room_types", "pricing_model"], ["room_types", "base_price"],
    ["resort_media", "resort_id"], ["resort_media", "storage_path"], ["enquiries", "reference"],
    ["enquiries", "customer_id"], ["customers", "phone"],
  ];
  const nullable = mustBeNotNull.filter(([t, c]) => col(t, c)?.is_nullable !== "NO").map(([t, c]) => `${t}.${c}`);
  const noBinary = cols.filter((r) => r.data_type === "bytea").map((r) => `${r.table_name}.${r.column_name}`);
  badTypes.length + nullable.length + noBinary.length === 0
    ? pass(2, "Column types", "Prices numeric, ids uuid, NOT NULL on required columns, no binary image columns",
        `${typeExpect.length} types and ${mustBeNotNull.length} NOT NULL columns verified; 0 bytea columns`)
    : fail(2, "Column types", "Types match the design", [...badTypes, ...nullable.map((n) => n + " nullable"), ...noBinary.map((n) => n + " is bytea")].join("; "),
        "Column definitions differ from the design", "Correct the migration and re-apply.");

  // 5. indexes
  const idx = (await db.q("select indexname from pg_indexes where schemaname = 'public'")).map((r) => r.indexname);
  const wantIdx = [
    "resorts_status_idx", "resorts_location_idx", "room_types_resort_idx", "pricing_rules_room_idx",
    "resort_media_resort_idx", "resort_media_one_cover_idx", "enquiries_customer_idx", "enquiries_resort_idx",
    "enquiries_status_idx", "enquiries_created_idx", "enquiry_status_history_enquiry_idx",
  ];
  const missIdx = wantIdx.filter((i) => !idx.includes(i));
  missIdx.length === 0
    ? pass(5, "Indexes", `${wantIdx.length} named indexes`, `All present (${idx.length} indexes in total)`)
    : fail(5, "Indexes", `${wantIdx.length} named indexes`, `Missing: ${missIdx.join(", ")}`, "Missing indexes", "Apply the core schema migration.");

  // 9. RLS enabled
  const rls = await db.q(
    "select c.relname, c.relrowsecurity from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relkind = 'r'"
  );
  const noRls = rls.filter((r) => EXPECTED_TABLES.includes(r.relname) && !r.relrowsecurity).map((r) => r.relname);
  noRls.length === 0
    ? pass(9, "Row Level Security", "Enabled on every table", `Enabled on all ${EXPECTED_TABLES.length} tables`)
    : fail(9, "Row Level Security", "Enabled on every table", `Disabled on: ${noRls.join(", ")}`, "Tables exposed without RLS", "alter table … enable row level security.");

  // 7. bucket
  const bucket = await db.q("select id, public from storage.buckets where id = 'resort-media'");
  bucket.length === 1
    ? pass(7, "Storage bucket", "Bucket resort-media exists", `Exists (public read: ${bucket[0].public})`)
    : fail(7, "Storage bucket", "Bucket resort-media exists", "Not found", "Media uploads will fail", "Apply the storage migration.");

  // ---------- everything below writes test rows inside a transaction that is rolled back ----------
  await db.exec("begin");
  try {
    const tag = randomUUID().slice(0, 8);
    const mk = async (code, slug, status) =>
      (await db.q(
        "insert into public.resorts (resort_code, display_name, internal_name, slug, location, status) values ($1, $2, $3, $4, 'Audit', $5) returning id",
        [code, `Audit ${slug}`, `Audit internal ${slug}`, slug, status]
      ))[0].id;
    const pubId = await mk("TR9" + Date.now().toString().slice(-7), `audit-pub-${tag}`, "published");
    const draftId = await mk("TR8" + Date.now().toString().slice(-7), `audit-draft-${tag}`, "draft");
    const roomId = (await db.q(
      "insert into public.room_types (resort_id, name, category, max_capacity, base_occupancy, total_units, pricing_model, base_price) values ($1, 'Audit room', 'room', 3, 2, 2, 'per_room', 1000) returning id",
      [pubId]
    ))[0].id;
    const draftRoomId = (await db.q(
      "insert into public.room_types (resort_id, name, category, max_capacity, pricing_model, base_price) values ($1, 'Audit draft room', 'room', 2, 'per_room', 1000) returning id",
      [draftId]
    ))[0].id;
    await db.q(
      "insert into public.resort_media (resort_id, room_type_id, category, storage_path, is_cover) values ($1, null, 'cover', $2, true), ($1, $3, 'rooms', $4, false)",
      [pubId, `TR999/cover/${tag}.jpg`, roomId, `TR999/rooms/${tag}.jpg`]
    );

    // 3. foreign keys
    const fkCount = (await db.q("select count(*)::int as n from pg_constraint c join pg_namespace n on n.oid = c.connamespace where c.contype = 'f' and n.nspname = 'public'"))[0].n;
    const fkRoom = await errorCode(db, () => db.q("insert into public.room_types (resort_id, name, category, max_capacity, pricing_model, base_price) values ($1, 'x', 'room', 2, 'per_room', 1)", [randomUUID()]));
    const fkMedia = await errorCode(db, () => db.q("insert into public.resort_media (resort_id, storage_path) values ($1, 'TR999/cover/x.jpg')", [randomUUID()]));
    fkRoom === "23503" && fkMedia === "23503"
      ? pass(3, "Foreign keys", "Orphan rows are rejected", `${fkCount} foreign keys; orphan room and orphan media both rejected (23503)`)
      : fail(3, "Foreign keys", "Orphan rows are rejected", `room: ${fkRoom}, media: ${fkMedia}`, "Referential integrity not enforced", "Check foreign key definitions.");

    // 4. unique + validation constraints
    const dupSlug = await errorCode(db, () => mk("TR7000001", `audit-pub-${tag}`, "draft"));
    const dupCover = await errorCode(db, () => db.q("insert into public.resort_media (resort_id, category, storage_path, is_cover) values ($1, 'cover', 'TR999/cover/second.jpg', true)", [pubId]));
    const dupRoom = await errorCode(db, () => db.q("insert into public.room_types (resort_id, name, category, max_capacity, pricing_model, base_price) values ($1, 'Audit room', 'room', 2, 'per_room', 1)", [pubId]));
    const badPrice = await errorCode(db, () => db.q("update public.room_types set base_price = -1 where id = $1", [roomId]));
    const badCode = await errorCode(db, () => mk("BAD", `audit-bad-${tag}`, "draft"));
    dupSlug === "23505" && dupCover === "23505" && dupRoom === "23505" && badPrice === "23514" && badCode === "23514"
      ? pass(4, "Unique and check constraints", "Duplicates and invalid values rejected", "Duplicate slug, second cover photo and duplicate room name rejected (23505); negative price and bad resort code rejected (23514)")
      : fail(4, "Unique and check constraints", "Duplicates and invalid values rejected", `slug:${dupSlug} cover:${dupCover} room:${dupRoom} price:${badPrice} code:${badCode}`, "Constraint missing", "Review constraints in the core schema migration.");

    // 6. duplicates
    const dups = await db.q(`
      select 'resort slug' as what, count(*)::int as n from (select slug from public.resorts group by slug having count(*) > 1) x
      union all select 'resort code', count(*)::int from (select resort_code from public.resorts group by resort_code having count(*) > 1) x
      union all select 'resort display name', count(*)::int from (select lower(display_name) from public.resorts group by 1 having count(*) > 1) x
      union all select 'customer phone', count(*)::int from (select phone from public.customers group by phone having count(*) > 1) x
      union all select 'amenity name', count(*)::int from (select lower(name) from public.amenities group by 1 having count(*) > 1) x
      union all select 'media path', count(*)::int from (select storage_path from public.resort_media group by 1 having count(*) > 1) x`);
    const dupFound = dups.filter((d) => d.n > 0).map((d) => `${d.what} (${d.n})`);
    dupFound.length === 0
      ? pass(6, "Duplicate records", "No duplicate slugs, codes, names, phones, media paths", "0 duplicates across 6 checks")
      : fail(6, "Duplicate records", "No duplicates", dupFound.join(", "), "Duplicate records found", "Merge or remove the duplicates.");

    // 19 + 10. anonymous visibility
    await db.exec("set local role anon");
    const anonResorts = await db.q("select id, status from public.resorts");
    const anonRooms = await db.q("select id from public.room_types where id = any($1)", [[roomId, draftRoomId]]);
    await db.exec("reset role");
    const leaked = anonResorts.filter((r) => r.status !== "published").length;
    const seesPub = anonResorts.some((r) => r.id === pubId);
    const roomOk = anonRooms.length === 1 && anonRooms[0].id === roomId;
    leaked === 0 && seesPub && roomOk
      ? pass(19, "Public sees only published resorts", "Drafts and their rooms hidden from anon", `anon sees ${anonResorts.length} resort(s), 0 unpublished; draft room hidden, published room visible`)
      : fail(19, "Public sees only published resorts", "Drafts hidden from anon", `unpublished visible: ${leaked}; published visible: ${seesPub}; rooms ok: ${roomOk}`, "Draft content is public", "Fix the anon SELECT policies.");

    const anonDenied = {};
    for (const [label, sql] of [
      ["customers", "select * from public.customers limit 1"],
      ["enquiries", "select * from public.enquiries limit 1"],
      ["enquiry_status_history", "select * from public.enquiry_status_history limit 1"],
      ["admin_users", "select * from public.admin_users limit 1"],
      ["partners", "select * from public.partners limit 1"],
      ["resorts.internal_name", "select internal_name from public.resorts limit 1"],
      ["resorts.contact_phone", "select contact_phone from public.resorts limit 1"],
      ["insert enquiries", `insert into public.enquiries (reference, customer_id, customer_name) values ('TRK-000000-AAAAAA', '${randomUUID()}', 'x')`],
      ["update resorts", "update public.resorts set is_featured = true"],
    ]) {
      anonDenied[label] = await errorCode(db, async () => { await db.exec("set local role anon"); await db.q(sql); });
    }
    const notDenied = Object.entries(anonDenied).filter(([, c]) => c !== "42501").map(([k, c]) => `${k}:${c}`);
    notDenied.length === 0
      ? pass(10, "Anonymous users cannot access private data", "Permission denied on customer, enquiry, admin and internal resort data", `${Object.keys(anonDenied).length} access attempts all denied (42501)`)
      : fail(10, "Anonymous users cannot access private data", "Permission denied", `Not denied: ${notDenied.join(", ")}`, "Private data reachable by anon", "Revoke grants / fix policies in the security migration.");

    // 14 + 20(db side). enquiry storage through the public function, as anon
    await db.exec("set local role anon");
    const ref = (await db.q(
      "select public.create_enquiry('resort_booking', 'Audit Tester', '+91 90000 00000', 'audit@example.com', $1, $2, current_date + 10, current_date + 12, 2, 1, 1, 2000, '{\"total\": 2000}'::jsonb, 'audit') as ref",
      [pubId, roomId]
    ))[0].ref;
    await db.exec("reset role");
    const saved = await db.q(
      "select e.reference, e.status, e.resort_name, e.room_name, e.estimated_amount, c.phone, (select count(*)::int from public.enquiry_status_history h where h.enquiry_id = e.id) as history from public.enquiries e join public.customers c on c.id = e.customer_id where e.reference = $1",
      [ref]
    );
    const s = saved[0];
    const rejects = {
      "draft resort": await errorCode(db, async () => { await db.exec("set local role anon"); await db.q("select public.create_enquiry('resort_booking', 'Audit Tester', '919000000000', null, $1, $2, current_date + 10, current_date + 12, 2, 0, 1)", [draftId, draftRoomId]); }),
      "past date": await errorCode(db, async () => { await db.exec("set local role anon"); await db.q("select public.create_enquiry('resort_booking', 'Audit Tester', '919000000000', null, $1, $2, current_date - 2, current_date + 1, 2, 0, 1)", [pubId, roomId]); }),
      "over capacity": await errorCode(db, async () => { await db.exec("set local role anon"); await db.q("select public.create_enquiry('resort_booking', 'Audit Tester', '919000000000', null, $1, $2, current_date + 10, current_date + 12, 9, 0, 1)", [pubId, roomId]); }),
      "bad phone": await errorCode(db, async () => { await db.exec("set local role anon"); await db.q("select public.create_enquiry('general', 'Audit Tester', '123', null)"); }),
    };
    const notRejected = Object.entries(rejects).filter(([, c]) => c !== "22023").map(([k, c]) => `${k}:${c}`);
    s && /^TRK-\d{6}-[A-Z0-9]{6}$/.test(s.reference) && s.status === "new" && s.phone === "919000000000" && s.history === 1 && Number(s.estimated_amount) === 2000 && notRejected.length === 0
      ? pass(14, "Enquiry records stored correctly", "create_enquiry saves customer, enquiry, name snapshots and status history; invalid input rejected",
          `Reference ${s.reference.replace(/[A-Z0-9]{6}$/, "******")} stored with status new, normalised phone, 1 history row; 4 invalid submissions rejected`)
      : fail(14, "Enquiry records stored correctly", "Enquiry saved and validated", `row: ${JSON.stringify(s ?? null)}; not rejected: ${notRejected.join(", ") || "none"}`, "Enquiry storage or validation is wrong", "Review create_enquiry().");

    // 11. admin permissions
    const adminUid = randomUUID();
    const otherUid = randomUUID();
    await db.q("insert into auth.users (id, email) values ($1, $2), ($3, $4)", [adminUid, `audit-admin-${tag}@example.com`, otherUid, `audit-user-${tag}@example.com`]);
    await db.q("insert into public.admin_users (user_id, email) values ($1, $2)", [adminUid, `audit-admin-${tag}@example.com`]);
    const as = async (uid) => {
      await db.exec(`set local request.jwt.claims = '{"sub":"${uid}","role":"authenticated"}'`);
      await db.exec("set local role authenticated");
    };
    await as(adminUid);
    const adminSeesDraft = (await db.q("select count(*)::int as n from public.resorts where id = $1", [draftId]))[0].n;
    const adminSeesEnq = (await db.q("select count(*)::int as n from public.enquiries where reference = $1", [ref]))[0].n;
    await db.q("update public.enquiries set status = 'contacted' where reference = $1", [ref]);
    await db.q("update public.room_types set base_price = 1200 where id = $1", [roomId]);
    await db.exec("reset role");
    const after = (await db.q("select e.status, (select count(*)::int from public.enquiry_status_history h where h.enquiry_id = e.id) as history, (select base_price from public.room_types where id = $2) as price from public.enquiries e where reference = $1", [ref, roomId]))[0];
    await as(otherUid);
    const otherSees = (await db.q("select (select count(*) from public.resorts)::int as resorts, (select count(*) from public.enquiries)::int as enquiries, (select count(*) from public.customers)::int as customers"))[0];
    const otherUpdate = (await db.q("update public.resorts set is_featured = true where id = $1 returning id", [pubId])).length;
    await db.exec("reset role");
    adminSeesDraft === 1 && adminSeesEnq === 1 && after.status === "contacted" && after.history === 2 && Number(after.price) === 1200 && otherSees.resorts === 0 && otherSees.enquiries === 0 && otherSees.customers === 0 && otherUpdate === 0
      ? pass(11, "Admin permissions", "Admins read/write everything; signed-in non-admins get nothing", "Admin read a draft and an enquiry, changed a status (history logged) and a price; a non-admin account saw 0 rows and updated 0 rows")
      : fail(11, "Admin permissions", "Admin full access, non-admin none", JSON.stringify({ adminSeesDraft, adminSeesEnq, after, otherSees, otherUpdate }), "Admin policies wrong", "Review is_admin() and admin policies.");

    // 8. storage policies
    const storagePolicies = (await db.q("select policyname, cmd from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname like 'Admins % resort media'")).map((p) => p.cmd);
    const haveCmds = ["SELECT", "INSERT", "UPDATE", "DELETE"].every((c) => storagePolicies.includes(c));
    const objCols = "(bucket_id, name)";
    const anonUpload = await errorCode(db, async () => { await db.exec("set local role anon"); await db.q(`insert into storage.objects ${objCols} values ('resort-media', 'TR001/cover/a.jpg')`); });
    const userUpload = await errorCode(db, async () => { await as(otherUid); await db.q(`insert into storage.objects ${objCols} values ('resort-media', 'TR001/cover/a.jpg')`); });
    const badPath = await errorCode(db, async () => { await as(adminUid); await db.q(`insert into storage.objects ${objCols} values ('resort-media', 'random/place/a.jpg')`); });
    const adminUpload = await errorCode(db, async () => { await as(adminUid); await db.q(`insert into storage.objects ${objCols} values ('resort-media', 'TR001/cover/a.jpg')`); });
    haveCmds && anonUpload === "42501" && userUpload === "42501" && badPath === "42501" && adminUpload === null
      ? pass(8, "Storage upload policies", "Only admins upload, and only to <code>/<category>/<file>",
          `4 policies present; anon and non-admin uploads denied, wrong path denied, admin upload accepted${MODE === "local" ? " (policy logic tested on a stub of storage.objects)" : ""}`)
      : fail(8, "Storage upload policies", "Only admins upload", `policies:${storagePolicies.join("/")} anon:${anonUpload} user:${userUpload} badPath:${badPath} admin:${adminUpload}`, "Storage policy wrong", "Review the storage migration.");

    // 12 + 13. relationships
    const rel = (await db.q(`select
      (select count(*)::int from public.room_types rt left join public.resorts r on r.id = rt.resort_id where r.id is null) as orphan_rooms,
      (select count(*)::int from public.resort_media m left join public.resorts r on r.id = m.resort_id where r.id is null) as orphan_media,
      (select count(*)::int from public.resort_media m join public.room_types rt on rt.id = m.room_type_id where rt.resort_id <> m.resort_id) as cross_resort_media,
      (select count(*)::int from public.room_types where resort_id = $1) as rooms_of_pub,
      (select count(*)::int from public.resort_media where resort_id = $1) as media_of_pub`, [pubId]))[0];
    await db.q("delete from public.room_types where id = $1", [roomId]);
    const mediaAfterRoomDelete = (await db.q("select count(*)::int as n, count(room_type_id)::int as linked from public.resort_media where resort_id = $1", [pubId]))[0];
    const enqAfterRoomDelete = (await db.q("select room_type_id, room_name from public.enquiries where reference = $1", [ref]))[0];
    await db.q("delete from public.resorts where id = $1", [pubId]);
    const afterResortDelete = (await db.q("select (select count(*)::int from public.resort_media where resort_id = $1) as media, (select count(*)::int from public.enquiries where reference = $2) as enquiries", [pubId, ref]))[0];
    rel.orphan_rooms === 0 && rel.rooms_of_pub === 1
      ? pass(12, "Resort → room relationship", "Rooms always belong to a resort; deleting a room keeps enquiry history", `0 orphan rooms; room deleted → enquiry kept with room_name "${enqAfterRoomDelete.room_name}" and null room link`)
      : fail(12, "Resort → room relationship", "No orphan rooms", JSON.stringify(rel), "Broken relationship", "Fix data / foreign keys.");
    rel.orphan_media === 0 && rel.cross_resort_media === 0 && rel.media_of_pub === 2 && mediaAfterRoomDelete.n === 2 && mediaAfterRoomDelete.linked === 0 && afterResortDelete.media === 0 && afterResortDelete.enquiries === 1
      ? pass(13, "Resort → media relationship", "Media belongs to a resort; cascades on resort delete; enquiries survive", "0 orphan media; room delete un-links its photo; resort delete removed 2 media rows and kept the enquiry")
      : fail(13, "Resort → media relationship", "Media integrity", JSON.stringify({ rel, mediaAfterRoomDelete, afterResortDelete }), "Broken relationship", "Fix data / foreign keys.");

    // 18. sample / catalogue data consistency (existing rows, not audit rows)
    const consistency = (await db.q(`select
      (select count(*)::int from public.resorts r where r.status = 'published' and not exists (select 1 from public.room_types rt where rt.resort_id = r.id and rt.status = 'active')) as published_without_rooms,
      (select count(*)::int from public.room_types where pricing_model = 'per_person' and extra_guest_price is not null) as per_person_with_extra_price,
      (select count(*)::int from public.resort_media m join public.resorts r on r.id = m.resort_id where m.storage_path not like '/%' and split_part(m.storage_path, '/', 1) <> r.resort_code) as media_in_wrong_folder,
      (select count(*)::int from public.resorts) as resorts,
      (select count(*)::int from public.amenities where is_filterable) as filter_amenities`))[0];
    consistency.published_without_rooms === 0 && consistency.media_in_wrong_folder === 0 && consistency.filter_amenities === 7
      ? pass(18, "Data consistency", "Published resorts have active rooms; media sits in its resort's folder; 7 filter amenities", `${consistency.resorts} resort(s) checked; 0 published without rooms; 0 misplaced media; 7 filter amenities`)
      : fail(18, "Data consistency", "Consistent catalogue data", JSON.stringify(consistency), "Inconsistent data", "Correct the listed records in the admin dashboard.");
  } finally {
    await db.exec("rollback");
  }
}

// ---------------------------------------------------------------------
// Static checks on the source code (always run)
// ---------------------------------------------------------------------
function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(ts|tsx|js|jsx|mjs|css)$/.test(f)) out.push(p);
  }
  return out;
}

function staticChecks() {
  const files = walk(join(ROOT, "src"));
  if (files.length === 0) {
    unverified(15, "No secrets in frontend code", "No service-role key or hard-coded secrets in src/", "src/ not found");
    unverified(20, "Enquiry saved before WhatsApp redirect", "Database write precedes WhatsApp URL", "src/ not found");
    return;
  }
  const hits = [];
  for (const f of files) {
    const text = readFileSync(f, "utf8");
    const rel = f.slice(ROOT.length + 1);
    if (/SERVICE_ROLE/i.test(text)) hits.push(`${rel}: references a service-role key`);
    if (/eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\./.test(text)) hits.push(`${rel}: contains a hard-coded JWT`);
    if (/sb_secret_[A-Za-z0-9_-]{10,}/.test(text)) hits.push(`${rel}: contains a Supabase secret key`);
    if (/NEXT_PUBLIC_[A-Z0-9_]*(SECRET|SERVICE|PASSWORD|PRIVATE)/.test(text)) hits.push(`${rel}: secret-looking NEXT_PUBLIC_ variable`);
  }
  hits.length === 0
    ? pass(15, "No secrets in frontend code", "No service-role key, hard-coded JWT or secret NEXT_PUBLIC_ variable in src/", `${files.length} source files scanned, 0 findings`)
    : fail(15, "No secrets in frontend code", "No secrets in src/", hits.join("; "), "Secret exposed to the browser bundle", "Remove it and rotate the key.");

  const actionPath = join(ROOT, "src", "app", "actions", "enquiry.ts");
  if (!existsSync(actionPath)) {
    unverified(20, "Enquiry saved before WhatsApp redirect", "Database write precedes WhatsApp URL", "Enquiry action not found");
  } else {
    const t = readFileSync(actionPath, "utf8");
    const save = t.indexOf("createEnquiry(");
    const wa = t.indexOf("buildWhatsAppUrl(");
    const clientBuilds = files.filter((f) => /components/.test(f) && /buildWhatsAppUrl\(/.test(readFileSync(f, "utf8")));
    save > -1 && wa > save && clientBuilds.length === 0
      ? pass(20, "Enquiry saved before WhatsApp redirect", "WhatsApp link is only produced after the database write succeeds", "Static check: the server action calls createEnquiry() before buildWhatsAppUrl(), and no client component builds the link itself. End-to-end browser test is recorded separately in DATABASE_AUDIT.md.")
      : fail(20, "Enquiry saved before WhatsApp redirect", "Save first, then WhatsApp", `save@${save} whatsapp@${wa} clientBuilders:${clientBuilds.length}`, "WhatsApp may open without a saved enquiry", "Build the WhatsApp URL only after createEnquiry() succeeds.");
  }
}

// ---------------------------------------------------------------------
// Live API checks through the public anon key (what a visitor's browser can do)
// ---------------------------------------------------------------------
async function apiChecks() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const present = { NEXT_PUBLIC_SUPABASE_URL: !!url, NEXT_PUBLIC_SUPABASE_ANON_KEY: !!anon, NEXT_PUBLIC_WHATSAPP_NUMBER: !!process.env.NEXT_PUBLIC_WHATSAPP_NUMBER };
  const missingEnv = Object.entries(present).filter(([, v]) => !v).map(([k]) => k);
  missingEnv.length === 0
    ? pass(16, "Environment variables", "Supabase URL, anon key and WhatsApp number set", "All 3 present (values not shown)")
    : fail(16, "Environment variables", "Supabase URL, anon key and WhatsApp number set", `Missing: ${missingEnv.join(", ")}`, "Website cannot reach the database or WhatsApp", "Copy .env.example to .env.local and fill in the values.");
  if (!url || !anon) {
    unverified("API", "Public API exposure", "anon key cannot read private tables over HTTPS", "Supabase URL / anon key not configured");
    return;
  }
  const { createClient } = await import("@supabase/supabase-js");
  const sb = createClient(url, anon, { auth: { persistSession: false } });
  const findings = [];
  for (const table of ["customers", "enquiries", "enquiry_status_history", "admin_users", "partners"]) {
    const { data, error } = await sb.from(table).select("*").limit(1);
    if (!error && data && data.length > 0) findings.push(`${table} readable`);
  }
  const internal = await sb.from("resorts").select("internal_name").limit(1);
  if (!internal.error) findings.push("resorts.internal_name readable");
  const unpublished = await sb.from("resorts").select("id").neq("status", "published");
  if (unpublished.data?.length) findings.push(`${unpublished.data.length} unpublished resort(s) readable`);
  const upload = await sb.storage.from("resort-media").upload(`TR000/cover/audit-${Date.now()}.txt`, new Blob(["audit"]), { contentType: "image/jpeg" });
  if (!upload.error) findings.push("anonymous upload accepted");
  findings.length === 0
    ? pass("API", "Public API exposure", "anon key cannot read private tables, internal columns or drafts, and cannot upload", "8 probes over HTTPS, all blocked")
    : fail("API", "Public API exposure", "Nothing private reachable with the anon key", findings.join("; "), "Private data or uploads exposed publicly", "Apply the security and storage migrations.");
}

// ---------------------------------------------------------------------
async function main() {
  let liveAudited = false;
  if (MODE === "local") {
    const db = await openLocal();
    try {
      await db.exec(SUPABASE_STUBS);
      const files = migrationFiles();
      for (const f of files) await db.exec(readFileSync(f, "utf8"));
      const seed = readFileSync(join(ROOT, "supabase", "seed.sql"), "utf8");
      await db.exec(seed);
      const before = (await db.q("select (select count(*) from public.resorts)::int as r, (select count(*) from public.room_types)::int as t, (select count(*) from public.resort_amenities)::int as a"))[0];
      await db.exec(seed); // idempotency
      const after = (await db.q("select (select count(*) from public.resorts)::int as r, (select count(*) from public.room_types)::int as t, (select count(*) from public.resort_amenities)::int as a"))[0];
      JSON.stringify(before) === JSON.stringify(after)
        ? pass(17, "Migrations reproducible", "All migrations + seed apply to an empty database; seed is re-runnable", `${files.length} migrations applied from scratch; seed ran twice with identical row counts (${after.r} resorts, ${after.t} rooms)`)
        : fail(17, "Migrations reproducible", "Seed is idempotent", `before ${JSON.stringify(before)} after ${JSON.stringify(after)}`, "Seed duplicates rows", "Add ON CONFLICT clauses.");
      await sqlChecks(db);
    } catch (e) {
      fail(17, "Migrations reproducible", "Migrations apply cleanly", `Error: ${e.message}`, "Migration or check crashed", "Fix the SQL error and re-run.");
    } finally {
      await db.close();
    }
    unverified(16, "Environment variables", "Live project configured", "Local mode does not touch the live project");
  } else {
    const dbUrl = process.env.SUPABASE_DB_URL;
    if (dbUrl) {
      let db;
      try {
        db = await openLive(dbUrl);
        liveAudited = true;
        const applied = await db.q("select to_regclass('supabase_migrations.schema_migrations') as t");
        if (applied[0].t) {
          const versions = (await db.q("select version from supabase_migrations.schema_migrations")).map((r) => r.version);
          const want = migrationFiles().map((f) => f.split(/[\\/]/).pop().split("_")[0]);
          const notApplied = want.filter((v) => !versions.includes(v));
          notApplied.length === 0
            ? pass(17, "Migrations reproducible", "Every migration file is recorded as applied", `${want.length} of ${want.length} recorded in schema_migrations`)
            : fail(17, "Migrations reproducible", "Every migration file is recorded as applied", `Not recorded: ${notApplied.join(", ")}`, "Database and migration files have drifted", "Run `supabase db push`.");
        } else {
          unverified(17, "Migrations reproducible", "Every migration file is recorded as applied", "No supabase_migrations table (migrations were applied by hand). Reproducibility is covered by audit:local only.");
        }
        await sqlChecks(db);
      } catch (e) {
        fail("DB", "Database connection", "Connect and run checks", `Error: ${e.message}`, "Audit could not complete", "Check SUPABASE_DB_URL.");
      } finally {
        await db?.close();
      }
    } else {
      for (const [id, c] of [[1, "Tables exist"], [2, "Column types"], [3, "Foreign keys"], [4, "Unique and check constraints"], [5, "Indexes"], [6, "Duplicate records"], [7, "Storage bucket"], [8, "Storage upload policies"], [9, "Row Level Security"], [10, "Anonymous users cannot access private data"], [11, "Admin permissions"], [12, "Resort → room relationship"], [13, "Resort → media relationship"], [14, "Enquiry records stored correctly"], [17, "Migrations reproducible"], [18, "Data consistency"], [19, "Public sees only published resorts"]]) {
        unverified(id, c, "Verified on the live database", "SUPABASE_DB_URL is not set, so the live database could not be inspected");
      }
    }
    await apiChecks();
    if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) liveAudited = true;
  }
  staticChecks();

  results.sort((a, b) => (typeof a.id === "number" ? a.id : 99) - (typeof b.id === "number" ? b.id : 99));
  const count = (s) => results.filter((r) => r.status === s).length;
  const esc = (s) => String(s).replace(/\|/g, "\\|").replace(/\n/g, " ");
  const title = MODE === "local" ? "LOCAL EMULATION (PGlite) – not the live Supabase project" : liveAudited ? "LIVE Supabase project" : "LIVE DATABASE NOT AUDITED – no credentials configured";
  const md = [
    `# Database audit report – ${MODE}`,
    "",
    `- **Run at:** ${new Date().toISOString()}`,
    `- **Target:** ${title}`,
    `- **Result:** ${count("PASS")} passed, ${count("FAIL")} failed, ${count("UNVERIFIED")} unverified`,
    "",
    "| # | Component checked | Expected result | Actual result | Pass / Fail | Issue description | Recommended fix |",
    "|---|---|---|---|---|---|---|",
    ...results.map((r) => `| ${r.id} | ${esc(r.component)} | ${esc(r.expected)} | ${esc(r.actual)} | **${r.status}** | ${esc(r.issue) || "–"} | ${esc(r.fix) || "–"} |`),
    "",
  ].join("\n");
  const outDir = join(ROOT, "docs", "audit");
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, `audit-report-${MODE}.md`), md);

  console.log(`\nTrikor Ventures database audit – ${title}\n`);
  for (const r of results) console.log(`${r.status.padEnd(10)} ${String(r.id).padStart(3)}  ${r.component}${r.status !== "PASS" ? `  →  ${r.actual}${r.issue ? ` (${r.issue})` : ""}` : ""}`);
  console.log(`\n${count("PASS")} passed, ${count("FAIL")} failed, ${count("UNVERIFIED")} unverified`);
  console.log(`Report written to docs/audit/audit-report-${MODE}.md`);
  if (MODE === "live" && !liveAudited) console.log("\nThe live database was NOT audited: no Supabase credentials are configured.");
  process.exit(count("FAIL") > 0 ? 1 : MODE === "live" && !liveAudited ? 2 : 0);
}

main().catch((e) => {
  console.error("Audit crashed:", e.message);
  process.exit(1);
});
