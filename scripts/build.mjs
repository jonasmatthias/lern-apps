// Baut site/ nach dist/: erzeugt sw.js (mit Precache-Liste und Inhalts-Hash) und version.json.
// Keine Abhängigkeiten, nur Node >= 18.
import { cpSync, rmSync, readdirSync, statSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { createHash } from 'node:crypto';

const SRC = 'site', OUT = 'dist';
rmSync(OUT, { recursive: true, force: true });
cpSync(SRC, OUT, { recursive: true });

const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir).sort()) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p); else files.push(p);
  }
})(OUT);

const rel = (p) => relative(OUT, p).split(sep).join('/');
const skip = new Set(['sw.js', 'version.json']);
const hash = createHash('sha256');
const precache = ['./'];
for (const f of files) {
  const r = rel(f);
  if (skip.has(r)) continue;
  hash.update(r); hash.update(readFileSync(f));
  precache.push('./' + r);
}
const version = hash.digest('hex').slice(0, 10);

const swPath = join(OUT, 'sw.js');
const sw = readFileSync(swPath, 'utf8')
  .replace('__VERSION__', version)
  .replace('__PRECACHE__', JSON.stringify(precache, null, 2));
if (/__(VERSION|PRECACHE)__/.test(sw)) throw new Error('sw.js: Platzhalter nicht ersetzt');
writeFileSync(swPath, sw);
writeFileSync(join(OUT, 'version.json'), JSON.stringify({ version, files: precache.length }) + '\n');
console.log(`Build ok: Version ${version}, ${precache.length} Dateien im Offline-Cache`);
