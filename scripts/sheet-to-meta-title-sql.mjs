#!/usr/bin/env node
/**
 * Build one SQL file that updates project meta titles (and optionally meta
 * descriptions) from a Google Sheet or a local CSV.
 *
 *   node scripts/sheet-to-meta-title-sql.mjs "<google sheet link>" [out.sql]
 *   node scripts/sheet-to-meta-title-sql.mjs ./file.csv [out.sql]
 *
 * The sheet must be viewable by anyone with the link. The header row can be
 * anywhere in the first 20 rows. Recognised columns (case-insensitive):
 *   slug / URL:        "Slug", "Page URL", "URL", ...  (full links are fine)
 *   new title:         "New Meta Title ..." (preferred) or "Meta Title"
 *   new description:   "New Meta Description ..." or "Meta Description" (optional)
 * The old "Title" column is ignored. Empty cells leave that field unchanged.
 *
 * Output: an SQL file with one transaction. Run it with
 *   mysql -h HOST -u USER -p DB_NAME < out.sql
 */
import fs from "node:fs";

const [input, outArg] = process.argv.slice(2);
if (!input) {
  console.error('Usage: node scripts/sheet-to-meta-title-sql.mjs "<sheet link or file.csv>" [out.sql]');
  process.exit(1);
}
const MAX_TITLE = 255;

async function readInput(src) {
  if (!/^https?:\/\//i.test(src)) return fs.readFileSync(src, "utf8");
  const id = src.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/)?.[1];
  if (!id) throw new Error("Could not find the sheet ID in that link");
  const gid = src.match(/[#&?]gid=(\d+)/)?.[1];
  const url = `https://docs.google.com/spreadsheets/d/${id}/export?format=csv${gid ? `&gid=${gid}` : ""}`;
  const res = await fetch(url, { redirect: "follow" });
  const type = res.headers.get("content-type") || "";
  if (!res.ok || type.includes("text/html")) {
    throw new Error('Could not read the sheet. Share it as "Anyone with the link can view".');
  }
  return res.text();
}

function parseCsv(text) {
  const rows = [];
  let row = [], field = "", q = false;
  const s = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) {
      if (c === '"') {
        if (s[i + 1] === '"') { field += '"'; i++; } else q = false;
      } else field += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && s[i + 1] === "\n") i++;
      row.push(field); field = ""; rows.push(row); row = [];
    } else field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows;
}

const norm = (h) => String(h ?? "").trim().toLowerCase().replace(/[_-]+/g, " ").replace(/\s+/g, " ");
const SLUG = ["slug", "slug url", "slugurl", "page url", "url", "property url", "project url", "link"];
function findCol(header, exact = [], prefixes = []) {
  const h = header.map(norm);
  for (const p of prefixes) { const i = h.findIndex((x) => x.startsWith(p)); if (i >= 0) return i; }
  for (const e of exact) { const i = h.indexOf(e); if (i >= 0) return i; }
  return -1;
}

const decode = (v) =>
  String(v ?? "")
    .replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\u00A0/g, " ")
    .replace(/\s+/g, " ").trim();

function slugOf(v) {
  let s = String(v ?? "").trim().split(/[?#]/)[0].replace(/\/+$/, "");
  s = s.slice(s.lastIndexOf("/") + 1);
  return decodeURIComponent(s).trim().toLowerCase();
}

const sql = (v) => "'" + String(v).replace(/\\/g, "\\\\").replace(/'/g, "''") + "'";

const table = parseCsv(await readInput(input));
const headerIdx = table.slice(0, 20).findIndex((r) => findCol(r, SLUG) >= 0);
if (headerIdx < 0) throw new Error('No header row with a "Slug" / "Page URL" column in the first 20 rows');
const header = table[headerIdx];
const cSlug = findCol(header, SLUG);
const cTitle = findCol(header, ["meta title", "metatitle"], ["new meta title"]);
const cDesc = findCol(header, ["meta description", "metadescription"], ["new meta description"]);
if (cTitle < 0 && cDesc < 0) throw new Error('No "New Meta Title" / "Meta Description" column found');

const seen = new Set();
const updates = [];
const skipped = [];
for (let r = headerIdx + 1; r < table.length; r++) {
  const line = table[r];
  const rowNo = r + 1;
  const slug = slugOf(line[cSlug]);
  const title = cTitle >= 0 ? decode(line[cTitle]) : "";
  const desc = cDesc >= 0 ? decode(line[cDesc]) : "";
  if (!slug && !title && !desc) continue;
  if (!slug) { skipped.push([rowNo, "", "no slug/URL"]); continue; }
  if (!/^[a-z0-9][a-z0-9-]*$/.test(slug)) { skipped.push([rowNo, slug, "not a property page slug"]); continue; }
  if (seen.has(slug)) { skipped.push([rowNo, slug, "duplicate, first row kept"]); continue; }
  if (!title && !desc) { skipped.push([rowNo, slug, "no new title/description"]); continue; }
  if (title.length > MAX_TITLE) { skipped.push([rowNo, slug, `title over ${MAX_TITLE} chars`]); continue; }
  seen.add(slug);
  updates.push({ slug, title, desc });
}

const out = outArg || `meta-title-update-${new Date().toISOString().slice(0, 10)}.sql`;
const lines = [
  `-- Generated by scripts/sheet-to-meta-title-sql.mjs on ${new Date().toISOString()}`,
  `-- Source: ${input}`,
  `-- ${updates.length} rows to apply, ${skipped.length} skipped.`,
  "-- Slugs that are not projects (listing pages etc.) simply match 0 rows.",
  "",
  "-- Backup of the current values, so the change can be undone:",
  "CREATE TABLE IF NOT EXISTS projects_meta_backup_" + new Date().toISOString().slice(0, 10).replace(/-/g, "") +
    " AS SELECT id, slugurl, meta_title, meta_description, NOW() AS backed_up_at FROM projects;",
  "",
  "START TRANSACTION;",
];
for (const u of updates) {
  const sets = [];
  if (u.title) sets.push(`meta_title = ${sql(u.title)}`);
  if (u.desc) sets.push(`meta_description = ${sql(u.desc)}`);
  // Touching updated_at also drops the old "| Price List & Brochure..." suffix the
  // site adds to project titles last saved before 7 May 2026.
  sets.push("updated_at = NOW()");
  lines.push(`UPDATE projects SET ${sets.join(", ")} WHERE slugurl = ${sql(u.slug)};`);
}
lines.push("COMMIT;", "");
fs.writeFileSync(out, lines.join("\n"));

console.log(`Header row: ${headerIdx + 1}  slug="${header[cSlug]}"  title="${header[cTitle] ?? "-"}"  description="${header[cDesc] ?? "-"}"`);
console.log(`Updates: ${updates.length}   Skipped: ${skipped.length}`);
for (const [n, s, why] of skipped.slice(0, 30)) console.log(`  row ${n}: ${s || "(empty)"} -> ${why}`);
if (skipped.length > 30) console.log(`  ... and ${skipped.length - 30} more`);
console.log(`Wrote ${out}`);
