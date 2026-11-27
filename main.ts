// Gobble Getaway, an entry for make.fun's turkey-run-game-01 (Node 22, standard library only).
// The game is game/: static files a desktop browser plays offline. This program hands it in:
// it copies game/ and screenshots/ to the output directory and writes dossier.json there with
// the vendored make.fun library, inside the scorer's limits.
//
// Local run: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it:   node serve.ts   then open http://localhost:8080

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const LIMITS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const entryDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
cpSync(join(entryDir, 'game'), join(outputDir, 'game'), { recursive: true });
// The screenshots sit in the repository as base64 text (the upload path only carried text), so each is
// decoded back to its JPEG bytes here; a file already holding raw PNG/JPEG bytes is copied as it is.
const shotsDir = join(entryDir, 'screenshots');
if (existsSync(shotsDir)) {
  for (const name of readdirSync(shotsDir).sort()) {
    if (name.startsWith('.')) continue;
    const raw = readFileSync(join(shotsDir, name));
    const isImage = (raw[0] === 0xff && raw[1] === 0xd8) || (raw[0] === 0x89 && raw[1] === 0x50);
    const bytes = isImage ? raw : Buffer.from(raw.toString('latin1').replace(/\s+/g, ''), 'base64');
    writeFileSync(join(outputDir, 'screenshots', name), bytes);
  }
}

writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, LIMITS));
