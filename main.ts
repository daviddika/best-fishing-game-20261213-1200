// Brineledger: Seven Waters — hand-in program.
// Copies game/ and screenshots/ from this repository to the output directory
// (/output in the grader, MAKEFUN_OUTPUT_DIR elsewhere) and writes
// dossier.json with the kit's buildDossier. Deterministic: sorted paths,
// fresh file writes, no clock, no randomness, no network.
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoDir = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function copyTree(fromDir: string, toDir: string): number {
  let files = 0;
  const entries = readdirSync(fromDir, { withFileTypes: true })
    .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  mkdirSync(toDir, { recursive: true });
  for (const entry of entries) {
    const from = join(fromDir, entry.name);
    const to = join(toDir, entry.name);
    if (entry.isDirectory()) {
      files += copyTree(from, to);
    } else if (entry.isFile()) {
      // Write fresh bytes rather than copying the file, so a read-only
      // repository file never makes a read-only output file.
      writeFileSync(to, readFileSync(from));
      files++;
    }
  }
  return files;
}

const gameFiles = copyTree(join(repoDir, 'game'), join(outDir, 'game'));
const shots = copyTree(join(repoDir, 'screenshots'), join(outDir, 'screenshots'));

const dossier = buildDossier(repoDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);

const gameBytes = statSync(join(repoDir, 'game', 'index.html')).size;
console.log(`brineledger: ${gameFiles} game files (index ${gameBytes} B), ${shots} screenshots, dossier ${dossier.length} B -> ${outDir}`);
