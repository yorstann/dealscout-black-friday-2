// DealScout 2 — Black Friday 2026 deal finder.
// Build script: stages app/ and screenshots/ into the grader output
// directory, writes the site dossier, and logs the result.
// Usage: deno run --allow-read --allow-write --allow-env main.ts
// The grader runs it as: deno run --allow-read --allow-write --allow-env
// main.ts /output <mode> <seed>

import { join } from "jsr:@std/path";
import { copy } from "jsr:@std/fs";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const outDir = Deno.args[0];
const mode = Deno.args[1] ?? "development";
const seed = Deno.args[2] ?? "";
console.log(`DealScout 2 build: mode=${mode} seed=${seed}`);

const appDir = join(outDir, "app");
await Deno.mkdir(appDir, { recursive: true });
await copy(join(".", "app"), appDir, { overwrite: true });

const shotsDir = join(outDir, "screenshots");
await Deno.mkdir(shotsDir, { recursive: true });
await copy(join(".", "screenshots"), shotsDir, { overwrite: true });

const dossier = await buildDossier(appDir, shotsDir);
if (!dossier || dossier.length === 0) {
  throw new Error("DealScout 2 dossier came out empty — refusing to write it.");
}
await Deno.writeTextFile(join(outDir, "dossier.txt"), dossier);
console.log(`DealScout 2 dossier written: ${dossier.length} bytes.`);
