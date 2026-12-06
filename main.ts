// SALT & BRASS: The Bell-Diver's Ledger — make.fun program/v1 entrypoint (Node 22 stdlib only).
// Copies the offline static game/ directory and real browser screenshots/ into /output
// (or MAKEFUN_OUTPUT_DIR locally), then builds deterministic /output/dossier.json via
// the unchanged vendored makefun-game.ts library.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const ROOT_DIR = fileURLToPath(new URL('.', import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const SCORER_CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function packagePointAndClickEntry(srcDir: string, outDir: string): void {
  mkdirSync(outDir, { recursive: true });
  cpSync(join(srcDir, 'game'), join(outDir, 'game'), { recursive: true });

  const shotsDest = join(outDir, 'screenshots');
  mkdirSync(shotsDest, { recursive: true });
  const shotsSrc = join(srcDir, 'screenshots');
  if (existsSync(shotsSrc)) {
    cpSync(shotsSrc, shotsDest, { recursive: true });
  }

  const dossierBytes = buildDossier(outDir, SCORER_CAPS);
  writeFileSync(join(outDir, 'dossier.json'), dossierBytes);
}

try {
  packagePointAndClickEntry(ROOT_DIR, OUTPUT_DIR);
} catch (error) {
  if (error instanceof DossierError) {
    const limitNote = error.limit ? ` [cap: ${error.limit}]` : '';
    console.error(`SALT & BRASS dossier packaging refused${limitNote}: ${error.message}`);
    process.exitCode = 1;
  } else {
    throw error;
  }
}
