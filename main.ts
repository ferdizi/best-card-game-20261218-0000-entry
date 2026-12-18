// Entry point for the Moonpetal Duel make.fun submission.
// Copies the static game and its screenshots beside this file into the output
// directory, then writes the dossier the scorer re-derives from those files.
// Node standard library only; running it twice produces identical bytes.

import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function copyEntryTree(): void {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(here, 'game'), join(outputDir, 'game'), { recursive: true });
  cpSync(join(here, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

function writeDossier(): void {
  const dossier = buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  });
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`dossier.json: ${Buffer.byteLength(dossier)} bytes`);
}

try {
  copyEntryTree();
  writeDossier();
  console.log(`Moonpetal Duel entry written to ${outputDir}`);
} catch (error) {
  console.error('Failed to build the Moonpetal Duel entry:', error);
  process.exitCode = 1;
}
