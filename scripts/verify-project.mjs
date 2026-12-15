// Project checks:  npm run verify
// - all seven audition PDFs exist, open, and have the expected 2 pages
// - each character points to its own PDF
// - no Google Drive links anywhere in the project
// - no old casting email addresses remain
import { readFile, readdir, stat } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { PDFDocument } from "pdf-lib";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OFFICIAL = "sleepingindirtysheets26@gmail.com";
const characters = JSON.parse(await readFile(path.join(root, "data/characters.json"), "utf8"));
let failures = 0;
const fail = (m) => { failures++; console.error("✘ " + m); };
const pass = (m) => console.log("✔ " + m);

// 1. PDFs
const expectedFiles = ["smitty", "tara", "keithy", "keisha", "lisa", "james", "cynthia"].map((n) => `${n}-audition-sides.pdf`);
if (characters.length !== 7) fail(`Expected 7 characters, found ${characters.length}`);
for (const file of expectedFiles) {
  const c = characters.find((x) => x.sidesFile === file);
  if (!c) { fail(`No character points to ${file}`); continue; }
  const p = path.join(root, "public/audition-sides", file);
  try {
    const bytes = await readFile(p);
    const doc = await PDFDocument.load(bytes);
    const pages = doc.getPageCount();
    if (pages !== 2) fail(`${file} has ${pages} pages (expected 2)`);
    if (!(doc.getTitle() || "").includes(c.name)) fail(`${file} title does not mention ${c.name}`);
    pass(`${c.name.padEnd(8)} → /audition-sides/${file} (${pages} pages, ${(bytes.length / 1024).toFixed(0)} KB, opens OK)`);
    if (!c.downloadName.startsWith(c.name)) fail(`${c.name}: download name should start with the character name`);
  } catch (e) {
    fail(`${file} missing or unreadable: ${e.message}`);
  }
}
const ids = new Set(characters.map((c) => c.sidesFile));
if (ids.size !== characters.length) fail("Two characters point to the same PDF");

// 2 + 3. Text scan of project files
const SKIP = new Set(["node_modules", ".next", ".git", "source-assets", "public"]);
const TEXT_EXT = new Set([".ts", ".tsx", ".js", ".mjs", ".json", ".md", ".css", ".html", ".example", ""]);
async function walk(dir, out = []) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name) || e.name === "package-lock.json") continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) await walk(full, out);
    else if (TEXT_EXT.has(path.extname(e.name)) || e.name.startsWith(".env")) out.push(full);
  }
  return out;
}
const files = await walk(root);
const emailRe = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const allowedEmails = new Set([OFFICIAL, "noreply@anthropic.com", "onboarding@resend.dev", "casting@yourdomain.com"]);
let driveHits = 0;
for (const f of files) {
  if ((await stat(f)).size > 2_000_000) continue;
  const rel = path.relative(root, f);
  const body = await readFile(f, "utf8");
  if (rel === "scripts/verify-project.mjs") continue;
  if (/drive\.google\.com|docs\.google\.com|google\s*drive/i.test(body)) { driveHits++; fail(`Google Drive reference in ${rel}`); }
  for (const m of body.match(emailRe) || []) {
    if (!allowedEmails.has(m.toLowerCase()) && !/@(example|types|next)\b/.test(m)) fail(`Unexpected email address "${m}" in ${rel}`);
  }
}
if (!driveHits) pass("No Google Drive links in the project");

const site = await readFile(path.join(root, "lib/site.ts"), "utf8");
if (site.includes(`castingEmail: "${OFFICIAL}"`)) pass(`Casting email is ${OFFICIAL}`);
else fail("lib/site.ts castingEmail is not the official address");

console.log(failures ? `\n${failures} problem(s) found.` : "\nAll checks passed.");
process.exit(failures ? 1 : 0);
