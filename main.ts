// Lanternfall hand-in: copy the playable game and its screenshots to the
// output directory, then write the dossier the judge reads.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || "/output");

function requireDirectory(path: string, label: string): void {
  if (!existsSync(path)) {
    throw new Error(`Lanternfall hand-in is missing its ${label} directory: ${path}`);
  }
}

function copyTree(source: string, destination: string): number {
  cpSync(source, destination, { recursive: true, force: true });
  return readdirSync(destination, { recursive: true }).length;
}

function main(): void {
  const gameDir = join(repoRoot, "game");
  const screenshotsDir = join(repoRoot, "screenshots");
  requireDirectory(gameDir, "game");
  requireDirectory(screenshotsDir, "screenshots");
  if (!existsSync(join(gameDir, "index.html"))) {
    throw new Error("Lanternfall hand-in is missing game/index.html");
  }

  mkdirSync(outputDir, { recursive: true });
  for (const name of ["game", "screenshots", "dossier.json"]) {
    rmSync(join(outputDir, name), { recursive: true, force: true });
  }

  const gameEntries = copyTree(gameDir, join(outputDir, "game"));
  const screenshotEntries = copyTree(screenshotsDir, join(outputDir, "screenshots"));

  const dossier = buildDossier(repoRoot, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 48 * 1024 * 1024,
    game_path_max_bytes: 1000,
  });
  writeFileSync(join(outputDir, "dossier.json"), dossier);

  console.log(
    `Lanternfall handed in: ${gameEntries} game entries, ` +
    `${screenshotEntries} screenshots, dossier ${dossier.byteLength} bytes -> ${outputDir}`,
  );
}

main();
