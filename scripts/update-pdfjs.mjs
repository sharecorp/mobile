// Installs a pdf.js release as the app's PDF viewer:
//   1. download and unzip pdfjs-<version>-legacy-dist.zip from github.com/mozilla/pdf.js/releases
//   2. node scripts/update-pdfjs.mjs <unzipped folder>
import { cpSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const from = process.argv[2];
if (!from) throw new Error('Usage: node scripts/update-pdfjs.mjs <unzipped pdfjs legacy-dist folder>');
const out = fileURLToPath(new URL('../public/assets/pdfjs/', import.meta.url));

// Left out: source maps, the debugger, the sample PDF, and the sandbox for scripts inside PDFs.
const SKIP = /\.map$|debugger\.|tracemonkey|pdf\.sandbox|quickjs/;
// .mjs becomes .js, because iOS does not know .mjs is JavaScript and refuses to run it.
const MODULES = ['build/pdf', 'build/pdf.worker', 'build/pdf.renderer', 'web/viewer'];

rmSync(out, { recursive: true, force: true });
cpSync(from, out, { recursive: true, filter: (path) => !SKIP.test(path) && !path.endsWith('.mjs') });
for (const name of MODULES) {
  const code = readFileSync(join(from, `${name}.mjs`), 'utf8')
    .replace(/(build\/|\.\/)(pdf(?:\.\w+)?)\.mjs/g, '$1$2.js')
    .replace(/\n\/\/# sourceMappingURL=.*/, '');
  writeFileSync(join(out, `${name}.js`), code);
}

function edit(file, changes) {
  let text = readFileSync(join(out, file), 'utf8');
  for (const [find, replace] of changes) {
    if (!find.test(text)) throw new Error(`${file} has changed, cannot find ${find}`);
    text = text.replace(find, replace);
  }
  writeFileSync(join(out, file), text);
}

edit('web/viewer.html', [
  [/pdf\.mjs/, 'pdf.js'],
  [/viewer\.mjs/, 'viewer.js'],
  // the app's own address on iOS, which 'self' may not cover
  [/(script|worker|style|img|font)-src 'self'/g, "$1-src 'self' capacitor://localhost"],
  [/connect-src \*/, 'connect-src * capacitor://localhost'],
]);
const option = (name, from, to) => [new RegExp(`(\\["${name}", \\{\\s*value: )${from}`), `$1${to}`];
edit('web/viewer.js', [
  option('annotationEditorMode', '0', '-1'), // drawing tools off, the app could not save the result
  option('enableScripting', 'true', 'false'), // never run scripts inside PDFs
  option('defaultUrl', '"[^"]*"', '""'),
]);
console.log(`Installed pdf.js ${readFileSync(join(out, 'build/pdf.js'), 'utf8').match(/pdfjsVersion = (\S+)/)?.[1]}`);
