// Turns the Drupal table exports in data/ into one catalog.json for the app, and
// copies the files it refers to from library/ into the app. The rest stay out of it.
import { constants, copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const LIBRARY = new URL('library/', root);
const BUNDLED = new URL('public/assets/data/imgs/', root); // generated, not in git
const OUT = new URL('public/assets/data/catalog.json', root);

const EXCLUDED_CATEGORIES = ['24']; // Warewash/laundry
const HOME_PHOTOS = ['us.jpg', 'wosb.jpg']; // used by categories.html
const LINE_PDF_OVERRIDES = { 13: 'hercules.pdf', 724: null }; // ORS Nasco only has a website

const table = (name) =>
  JSON.parse(readFileSync(new URL(`data/${name}.json`, root), 'utf8')).find((e) => e.type === 'table').data;

const onDisk = new Set(readdirSync(LIBRARY));
const byLowerCase = new Map([...onDisk].map((f) => [f.toLowerCase(), f]));
const files = new Map(table('file_managed').map((f) => [f.fid, f]));
const problems = [];
let newest = 0; // latest change to anything the app shows

// `uri` is where Drupal really stored the file. `filename` is only the name it was
// uploaded with, and can point at an older revision, so it is just a fallback.
function findFile(fid, usedBy) {
  const record = files.get(fid);
  if (!record) {
    problems.push(`${usedBy}: file id ${fid} is not in file_managed`);
    return null;
  }
  newest = Math.max(newest, record.timestamp);
  const web = record.uri.replace('public://', '');
  const stored = web.split('/').pop();
  const file =
    [stored, record.filename].find((n) => onDisk.has(n)) ??
    // iOS and Android are case-sensitive, so use the exact name on disk
    [stored, record.filename].map((n) => byLowerCase.get(n.toLowerCase())).find(Boolean);
  if (!file) {
    problems.push(`${usedBy}: "${stored}" is not in the library`);
    return null;
  }
  return { file, web };
}

function rowsByEntity(name) {
  const map = new Map();
  for (const row of table(name)) {
    if (row.deleted !== '0') continue;
    map.set(row.entity_id, [...(map.get(row.entity_id) ?? []), row]);
  }
  for (const rows of map.values()) rows.sort((a, b) => a.delta - b.delta);
  return map;
}

function fileField(name, column) {
  const rows = rowsByEntity(name);
  return (id, usedBy) => (rows.get(id) ?? []).map((r) => findFile(r[column], usedBy)).filter(Boolean);
}

// Product codes only exist as file name prefixes: "0138 DE-SCALE CI.pdf" is 0138, and
// safety sheets add a revision ("013801_052516 ..."), so only the first 4 digits count.
function productCodes(docs) {
  const codes = docs.map(({ file }) => {
    const code = file.match(/^(?:Share\.|G\w+\.)?([A-Z]{0,2}\d{3,8})(?!\d)/i)?.[1].toUpperCase();
    return code && /^\d+$/.test(code) ? code.slice(0, 4) : code;
  });
  return [...new Set(codes.filter(Boolean))].sort();
}

const byTitle = (a, b) => a.title.localeCompare(b.title, 'en', { sensitivity: 'base', numeric: true });
function published(type) {
  const nodes = table('node').filter((n) => n.type === type && n.status === '1');
  for (const n of nodes) newest = Math.max(newest, n.changed);
  return nodes;
}

const images = fileField('field_data_field_product_image', 'field_product_image_fid');
const safety = fileField('field_data_field_safety_data_sheet_sds_', 'field_safety_data_sheet_sds__fid');
const labels = fileField('field_data_field_product_label', 'field_product_label_fid');
const specs = fileField('field_data_field_attached_files', 'field_attached_files_fid');
const bodies = rowsByEntity('field_data_body');

const products = published('products')
  .map((n) => ({
    id: n.nid,
    title: n.title.trim(),
    body: bodies.get(n.nid)?.[0].body_value ?? '',
    image: images(n.nid, n.title)[0]?.file ?? null,
    safety: safety(n.nid, n.title),
    labels: labels(n.nid, n.title),
    specs: specs(n.nid, n.title),
  }))
  .map((p) => ({ ...p, codes: productCodes([...p.safety, ...p.labels, ...p.specs]) }))
  .sort(byTitle);

const lineImages = fileField('field_data_field_image', 'field_image_fid');
const links = rowsByEntity('field_data_field_link');
const lines = published('product_lines')
  .filter((n) => links.has(n.nid))
  .map((n) => {
    let pdf = links.get(n.nid)[0].field_link_url.split('/').pop();
    if (n.nid in LINE_PDF_OVERRIDES) pdf = LINE_PDF_OVERRIDES[n.nid];
    if (pdf && !onDisk.has(pdf)) {
      problems.push(`${n.title}: "${pdf}" is not in the library`);
      pdf = null;
    }
    return { id: n.nid, title: n.title.trim(), image: lineImages(n.nid, n.title)[0]?.file ?? null, pdf };
  })
  .sort(byTitle);

const categoryImages = fileField('field_data_field_category_image', 'field_category_image_fid');
const mappings = table('field_data_field_product_category');
const categories = table('taxonomy_term_data')
  .filter((c) => c.vid === '2' && !EXCLUDED_CATEGORIES.includes(c.tid))
  .map((c) => {
    const ids = new Set(mappings.filter((m) => m.field_product_category_tid === c.tid).map((m) => m.entity_id));
    return {
      id: c.tid,
      name: c.name,
      image: categoryImages(c.tid, c.name)[0]?.file ?? null,
      products: products.filter((p) => ids.has(p.id)).map((p) => p.id),
    };
  });

const updated = new Date(newest * 1000).toISOString().slice(0, 10);
writeFileSync(OUT, JSON.stringify({ updated, categories, products, lines }));
console.log(`catalog.json: ${products.length} products, ${categories.length} categories, ${lines.length} product lines, content updated ${updated}`);
for (const p of problems) console.warn(`  missing - ${p}`);

const used = new Set(HOME_PHOTOS);
for (const p of products) for (const f of [p.image, ...[...p.safety, ...p.labels, ...p.specs].map((d) => d.file)]) used.add(f);
for (const c of categories) used.add(c.image);
for (const l of lines) used.add(l.image).add(l.pdf);
used.delete(null);

const at = (folder, file) => new URL(encodeURIComponent(file), folder);
mkdirSync(BUNDLED, { recursive: true });
const bundled = new Set(readdirSync(BUNDLED));
for (const file of bundled) if (!used.has(file)) rmSync(at(BUNDLED, file), { recursive: true });
let bytes = 0;
for (const file of used) {
  const source = statSync(at(LIBRARY, file));
  bytes += source.size;
  const copy = bundled.has(file) ? statSync(at(BUNDLED, file)) : null;
  if (copy?.size === source.size && copy.mtimeMs >= source.mtimeMs) continue;
  copyFileSync(at(LIBRARY, file), at(BUNDLED, file), constants.COPYFILE_FICLONE);
}
console.log(`library: ${used.size} of ${onDisk.size} files go in the app (${(bytes / 1e9).toFixed(2)} GB)`);
