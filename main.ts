// Emberfall Court entry program (Node 22, standard library only).
// Copies the static game and its screenshots into the output directory and
// writes dossier.json with the vendored make.fun library, so the judge reads
// exactly the game that ships in game/index.html.
// Local run: MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyIntoOutput(folder: string): void {
  const source = join(repoRoot, folder);
  if (!existsSync(source)) throw new Error(`missing ${folder}/ beside main.ts`);
  cpSync(source, join(outputDir, folder), { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
copyIntoOutput('game');
copyIntoOutput('screenshots');

// The scorer's caps: dossier text, screenshot count/size, and game tree size.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log('Emberfall Court dossier written to', join(outputDir, 'dossier.json'));
} catch (err) {
  if (err instanceof DossierError) {
    console.error('dossier refused:', err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
