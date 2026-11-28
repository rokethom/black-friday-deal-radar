// Deal Radar's hand-in program (Node 22, standard library only).
//
// The site is the app/ directory beside this file: plain ES modules and one stylesheet that a
// browser opens straight from index.html, with the deals baked into app/data.js, so the site
// never calls the network to show them. This program packages it for the judge: it copies
// app/ and screenshots/ into the output directory and writes dossier.json beside them — the
// summary that lists the site's files, the bytes the first load fetches, and the screenshots.
//
//   MAKEFUN_OUTPUT_DIR=out node --experimental-strip-types main.ts
//
// Inside the grader's container MAKEFUN_OUTPUT_DIR is unset and /output is the destination.

import { copyFile, mkdir, readdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-frontend.ts';

const ROOT = dirname(fileURLToPath(import.meta.url));
const DEST = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** The scorer's own ceilings, from its gate: past any of these the entry is refused. */
const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

const IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg']);

/** Copy one directory tree across, refusing anything that is not a plain file. */
async function mirror(from: string, to: string): Promise<number> {
  await mkdir(to, { recursive: true });
  let copied = 0;
  for (const entry of await readdir(from, { withFileTypes: true })) {
    const source = join(from, entry.name);
    const target = join(to, entry.name);
    if (entry.isDirectory()) {
      copied += await mirror(source, target);
    } else if (entry.isFile()) {
      await copyFile(source, target);
      copied += 1;
    } else {
      throw new Error(`${entry.name} is neither a file nor a directory; the hand-in takes plain files only`);
    }
  }
  return copied;
}

/** The screenshots the dossier reads by name: the first alphabetically is the cover. */
async function onlyImages(dir: string): Promise<void> {
  if (!existsSync(dir)) return;
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    if (!entry.isFile() || !IMAGE_EXTENSIONS.has(extname(entry.name).toLowerCase())) {
      throw new Error(`screenshots/${entry.name}: the folder holds images only, so keep this beside it`);
    }
  }
}

const appTarget = join(DEST, 'app');
const shotsTarget = join(DEST, 'screenshots');
const shotSource = join(ROOT, 'screenshots');

const appFiles = await mirror(join(ROOT, 'app'), appTarget);
if (existsSync(shotSource)) {
  await mirror(shotSource, shotsTarget);
  await onlyImages(shotsTarget);
}

if (!existsSync(join(appTarget, 'index.html'))) {
  throw new Error('app/index.html is missing: that is the page a browser opens, at app/ root');
}

// The dossier is written last and must match the scorer's own copy byte for byte.
try {
  const dossier = buildDossier(DEST, CAPS);
  await writeFile(join(DEST, 'dossier.json'), dossier);
  console.log(`dossier.json written: ${appFiles} files under app/, ${dossier.byteLength} dossier bytes`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`no dossier.json: the scorer would refuse this entry — ${err.message}`);
  process.exitCode = 1;
}
