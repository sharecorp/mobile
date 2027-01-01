// Makes the small product photos for the products list from the photos in the library.
// Uses sips, which is part of macOS.
import { execFile } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const path = (p) => fileURLToPath(new URL(`../public/assets/data/${p}`, import.meta.url));
const SIZE = '192'; // 64px on a 3x screen
const JOBS = 4;
// Print (CMYK) profiles embedded in some photos are 500 KB each, so convert to screen color
const SRGB = '/System/Library/ColorSync/Profiles/sRGB Profile.icc';

const { products } = JSON.parse(readFileSync(path('catalog.json'), 'utf8'));
const images = [...new Set(products.map((p) => p.image).filter(Boolean))];
const out = path('thumbs/');
mkdirSync(out, { recursive: true });

// Only make what is new or changed: a running `npm start` loses photos that are deleted under it
const existing = new Set(readdirSync(out));
for (const f of existing) if (!images.includes(f)) rmSync(out + f, { recursive: true });
const time = (file) => statSync(file).mtimeMs;
const todo = images.filter((f) => !existing.has(f) || time(out + f) < time(path('imgs/') + f));

await Promise.all(
  Array.from({ length: JOBS }, (_, job) => {
    const files = todo.filter((_, i) => i % JOBS === job).map((f) => path('imgs/') + f);
    const args = ['--matchTo', SRGB, '-s', 'format', 'jpeg', '-s', 'formatOptions', '75', '-Z', SIZE, ...files, '--out', out];
    return files.length ? promisify(execFile)('sips', args, { maxBuffer: 1 << 24 }) : null;
  }),
);

const made = new Set(readdirSync(out));
console.log(`thumbs: ${made.size} of ${images.length} product photos`);
for (const f of images) if (!made.has(f)) console.warn(`  no thumbnail - ${f}`);
