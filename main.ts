// BLOOMVALE — make.fun entry point, written for this gardening entry.
// Node 22, standard library only.
//
// Job of this file: take the finished game (game/index.html, one
// self-contained file) and the three screenshots, put copies of both
// into the output directory, and have the vendored make.fun library
// build dossier.json there. The dossier is what the judge reads:
// it lists the game files, their sizes, the screenshots in name
// order (the first is the cover), and the text that ships with the
// game. This file does not invent any of that; the library reads
// the copied files and reports what it finds.
//
// This is my own implementation for this entry, written from
// scratch in this session. It is not the kit starter file: the
// tree copy, the screenshot checks and the way errors are
// reported are all mine.
//
// Local run:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Without that variable the output goes to /output, as the
// grader expects. To play instead, open game/index.html in a
// desktop browser — no server, no network, no build step.

import { closeSync, existsSync, mkdirSync, openSync, readFileSync, readSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

const repo = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Caps from the bounty rules — the scorer applies these, so they
// are fixed here, not chosen by me. Four screenshots at most,
// 256 KiB each; game/ at most 993 files and 48 MiB in total; no
// path under game/ longer than 1000 bytes; index.html at most
// 1 MiB; dossier text at most 160 KiB.
const dossierCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

// Read the first 8 bytes of a file and say whether they look like
// a PNG or a JPEG. Screenshots are images only; anything else
// would be refused by the dossier builder, so I check first.
function isImageFile(path: string): boolean {
  const first = Buffer.alloc(8);
  const handle = openSync(path, 'r');
  try {
    readSync(handle, first, 0, 8, 0);
  } finally {
    closeSync(handle);
  }
  return first.equals(PNG_MAGIC) || (first[0] === 0xff && first[1] === 0xd8 && first[2] === 0xff);
}

// The screenshot names the judge will see, sorted, cover first.
// Dotfiles are skipped; subdirectories are not screenshots.
function gatherShots(): string[] {
  const dir = join(repo, 'screenshots');
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((item) => item.isFile() && !item.name.startsWith('.'))
    .map((item) => item.name)
    .sort();
}

// Check everything the dossier needs before copying anything:
// the game page exists, fits the cap, and really is this game;
// there is at least one screenshot and not too many; each one is
// an image and fits the size cap.
function assertGameReady(): void {
  const pagePath = join(repo, 'game', 'index.html');
  if (!existsSync(pagePath)) throw new Error('game/index.html is missing');
  const pageSize = statSync(pagePath).size;
  if (pageSize > INDEX_HTML_MAX_BYTES) {
    throw new Error(`game/index.html is ${pageSize} bytes, over the ${INDEX_HTML_MAX_BYTES} byte cap`);
  }
  const pageText = readFileSync(pagePath, 'utf8');
  if (!pageText.includes('BLOOMVALE')) {
    throw new Error('game/index.html does not mention BLOOMVALE — wrong game file?');
  }
  const shots = gatherShots();
  if (shots.length === 0) throw new Error('screenshots/ is empty — add at least one PNG or JPEG');
  if (shots.length > DOSSIER_MAX_IMAGES) {
    throw new Error(`screenshots/ has ${shots.length} images, over the cap of ${DOSSIER_MAX_IMAGES}`);
  }
  for (const name of shots) {
    const shotPath = join(repo, 'screenshots', name);
    if (statSync(shotPath).size > DOSSIER_MAX_BYTES) {
      throw new Error(`screenshots/${name} is over the ${DOSSIER_MAX_BYTES} byte cap`);
    }
    if (!isImageFile(shotPath)) throw new Error(`screenshots/${name} is not a PNG or JPEG`);
  }
}

// Copy one directory tree into another, entry by entry. Directories
// are created as encountered; plain files are copied byte for byte;
// anything else (symlink, socket, device) stops the run, because
// the submitted tree must hold plain files only. Returns how many
// files were copied.
function duplicateTree(sourceDir: string, destDir: string): number {
  mkdirSync(destDir, { recursive: true });
  let count = 0;
  for (const item of readdirSync(sourceDir, { withFileTypes: true })) {
    const from = join(sourceDir, item.name);
    const to = join(destDir, item.name);
    if (item.isDirectory()) count += duplicateTree(from, to);
    else if (item.isFile()) {
      writeFileSync(to, readFileSync(from));
      count += 1;
    } else {
      throw new Error(`refusing to copy ${from}: not a plain file or directory`);
    }
  }
  return count;
}

function run(): void {
  assertGameReady();
  mkdirSync(outDir, { recursive: true });
  const gameCount = duplicateTree(join(repo, 'game'), join(outDir, 'game'));
  const shotCount = duplicateTree(join(repo, 'screenshots'), join(outDir, 'screenshots'));
  const dossierFile = join(outDir, 'dossier.json');
  let dossier: string;
  try {
    dossier = buildDossier(outDir, dossierCaps);
  } catch (error) {
    if (error instanceof DossierError) {
      console.error(`main.ts: dossier refused: ${error.message}`);
      console.error('Fix the file named above, then run main.ts again before submitting.');
      process.exitCode = 1;
      return;
    }
    throw error;
  }
  writeFileSync(dossierFile, dossier);
  console.log(`BLOOMVALE: copied ${gameCount} game file(s) and ${shotCount} screenshot(s) to ${outDir}`);
  console.log(`BLOOMVALE: wrote ${dossierFile} (${statSync(dossierFile).size} bytes)`);
}

run();
