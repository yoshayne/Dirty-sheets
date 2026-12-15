// Splits the combined casting-sides PDF into one PDF per character.
//
//   npm run split-sides
//
// Source (NOT publicly served):  source-assets/sleeping-in-dirty-sheets-casting-sides.pdf
// Output (publicly served):      public/audition-sides/<character>-audition-sides.pdf
//
// Page numbers come from data/characters.json ("sourcePages"), so that file is
// the single place to change if the source PDF is ever re-ordered.
// Pages are copied as-is, so the original formatting and layout are preserved.

import { readFile, writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { PDFDocument } from "pdf-lib";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourcePath = path.join(root, "source-assets", "sleeping-in-dirty-sheets-casting-sides.pdf");
const outDir = path.join(root, "public", "audition-sides");
const characters = JSON.parse(await readFile(path.join(root, "data", "characters.json"), "utf8"));

const source = await PDFDocument.load(await readFile(sourcePath));
const total = source.getPageCount();
await mkdir(outDir, { recursive: true });

for (const c of characters) {
  const [first, last] = c.sourcePages;
  if (first < 1 || last > total || first > last) {
    throw new Error(`${c.name}: page range ${first}-${last} is outside the source PDF (${total} pages)`);
  }
  const doc = await PDFDocument.create();
  const indices = [];
  for (let p = first; p <= last; p++) indices.push(p - 1);
  const pages = await doc.copyPages(source, indices);
  pages.forEach((page) => doc.addPage(page));

  doc.setTitle(`Sleeping in Dirty Sheets — Audition Sides — ${c.name}`);
  doc.setAuthor("Larry Everett");
  doc.setSubject(`Audition sides for ${c.name} (${c.role})`);
  doc.setCreator("Sleeping in Dirty Sheets casting");
  doc.setProducer("pdf-lib");

  const outPath = path.join(outDir, c.sidesFile);
  await writeFile(outPath, await doc.save());
  console.log(`✔ ${c.name.padEnd(8)} pages ${first}-${last}  →  public/audition-sides/${c.sidesFile}`);
}
