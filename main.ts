// DealScout 2 — Black Friday 2026 deal finder, handed in for
// black-friday-deal-finder-01 (Node 22, standard library only). The site
// lives in this directory's app/ folder: plain static files, eighty deals
// baked into its own modules, nothing it runs, styles or shows loaded over
// the network. Each deal links out to its store, and the comparison page
// prices the same product across stores side by side.
//
// This program hands the site in: it empties the output directory (its
// contents only — never the directory itself, because in the grader
// /output is a mount and deleting it throws EBUSY), copies app/ and
// screenshots/ beside this file into /output, and writes
// /output/dossier.json with the vendored make.fun library, which the
// scorer rebuilds byte for byte. Leave vendor/makefun-frontend.ts alone.
//
// The grader runs it as: node main.ts, with MAKEFUN_OUTPUT_DIR set to the
// output directory. Locally: MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.argv[2] ?? process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The caps the bounty gives buildDossier from its gate.json: the dossier
// text holds at most 160 KiB, at most 4 screenshots of 256 KiB each, the
// app at most 993 files and 16 MiB.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function mustExist(path, label) {
  if (!existsSync(path)) throw new Error(`DealScout 2 is missing ${label}: ${path}`);
}

// Empty a directory's contents without removing the directory itself.
function emptyDir(dir) {
  mkdirSync(dir, { recursive: true });
  for (const name of readdirSync(dir)) {
    rmSync(join(dir, name), { recursive: true, force: true });
  }
}

function fileCount(dir) {
  let total = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    total += entry.isDirectory() ? fileCount(join(dir, entry.name)) : 1;
  }
  return total;
}

mustExist(join(repoRoot, "app"), "app/");
mustExist(join(repoRoot, "screenshots"), "screenshots/");

emptyDir(outDir);
cpSync(join(repoRoot, "app"), join(outDir, "app"), { recursive: true });
cpSync(join(repoRoot, "screenshots"), join(outDir, "screenshots"), { recursive: true });

const dossier = buildDossier(outDir, CAPS);
if (!dossier || dossier.length === 0) {
  throw new Error("DealScout 2 dossier came out empty — refusing to write it.");
}
// The scorer rebuilds this file byte for byte from the same inputs, so the
// build is only trustworthy when two runs agree: check the hash after.
writeFileSync(join(outDir, "dossier.json"), dossier);

const appFiles = fileCount(join(outDir, "app"));
const shotFiles = readdirSync(join(outDir, "screenshots")).length;
console.log(`DealScout 2 handed in to ${outDir}: ${appFiles} app files, ${shotFiles} screenshots, dossier ${dossier.length} bytes`);
