// Runs after every build: removes library files the app does not use from the finished
// app in www/. That about halves its size. The project's own files are not touched.
import { readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const data = fileURLToPath(new URL('../www/assets/data/', import.meta.url));
const { products, categories, lines } = JSON.parse(readFileSync(join(data, 'catalog.json'), 'utf8'));

const used = new Set(['us.jpg', 'wosb.jpg']); // home screen photos, see categories.html
for (const p of products) {
  used.add(p.image);
  for (const doc of [...p.safety, ...p.labels, ...p.specs]) used.add(doc.file);
}
for (const c of categories) used.add(c.image);
for (const l of lines) used.add(l.image).add(l.pdf);
used.delete(null);

let kept = 0;
let removed = 0;
let bytes = 0;
for (const file of readdirSync(join(data, 'imgs'))) {
  const path = join(data, 'imgs', file);
  if (used.has(file)) {
    kept++;
    bytes += statSync(path).size;
  } else {
    rmSync(path, { recursive: true });
    removed++;
  }
}
if (kept !== used.size) throw new Error(`${used.size - kept} files the app needs are not in the build`);
console.log(`library: ${kept} files in the app (${(bytes / 1e9).toFixed(2)} GB), ${removed} unused ones left out`);
