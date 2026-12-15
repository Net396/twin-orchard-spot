// Twin Orchard hand-in builder (make.fun best-spot-the-difference-game entry).
// Running `node main.ts` gathers the playable game/ folder and the
// screenshots/ renders sitting beside this file into the output folder
// ($MAKEFUN_OUTPUT_DIR, falling back to /output), then writes a
// dossier.json describing that bundle using the vendored kit library.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const destination = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

for (const folder of ['game', 'screenshots']) {
  const source = join(repoRoot, folder);
  if (!existsSync(source)) {
    throw new Error(`expected ${folder}/ next to main.ts, but it is missing`);
  }
  mkdirSync(destination, { recursive: true });
  cpSync(source, join(destination, folder), { recursive: true });
}

const dossier = buildDossier(destination, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(destination, 'dossier.json'), dossier);
console.log(`dossier.json (${dossier.length} bytes) -> ${destination}`);
