import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://alexandremarce3-lgtm.github.io/declic/';
const lire = (f) => readFileSync(join(RACINE, f), 'utf8');

test('pages du site et README : aucun lien interne cassé', () => {
  const casses = [];
  for (const page of ['index.html', 'essai/index.html', 'appli/index.html', 'README.md', 'README.fr.md']) {
    const s = lire(page);
    const liens = [...s.matchAll(/(?:\b(?:src|href|poster)=\\?["']|\]\()([^"'\\)\s]+)/g)].map((m) => m[1]);
    assert.ok(liens.length > 0, page);
    for (const brut of liens) {
      const l = brut.replace(SITE, '/declic/');
      if (/^(https?:|mailto:|tel:|sms:|data:|\.\.\/\.\.\/releases)/.test(l) || l.includes('${')) continue;
      const [chemin, ancre] = l.split('#');
      const p = decodeURIComponent(chemin.split('?')[0]);
      const cible = !p ? page : p.startsWith('/declic/') ? p.slice(8) || '.' : normalize(join(dirname(page), p));
      if (!existsSync(join(RACINE, cible))) casses.push(`${page} -> ${brut}`);
      else if (!p && ancre && page.endsWith('.html') && !s.includes(`id="${ancre}"`)) casses.push(`${page} -> ${brut}`);
    }
  }
  assert.deepEqual(casses, []);
});

test('mode hors-ligne : sw.js liste exactement les fichiers de appli/', () => {
  const liste = JSON.parse(/F=(\[.*?\]);/s.exec(lire('appli/sw.js'))[1].replace(/, "/g, ',"')).sort();
  const reels = readdirSync(join(RACINE, 'appli'), { recursive: true, withFileTypes: true })
    .filter((f) => f.isFile() && !['sw.js', 'metadata.json'].includes(f.name))
    .map((f) => '/declic/appli/' + join(f.parentPath, f.name).slice(join(RACINE, 'appli').length + 1).replaceAll('\\', '/')).sort();
  assert.deepEqual(liste, reels);
});

test('aucun chemin propre à un ordinateur dans le code', () => {
  const trouves = [];
  for (const d of ['src', 'scripts', 'essai', 'docs']) {
    for (const f of readdirSync(join(RACINE, d), { recursive: true, withFileTypes: true })) {
      if (!f.isFile() || !/\.(tsx?|mjs|js|json|html|md)$/.test(f.name)) continue;
      const p = join(f.parentPath, f.name);
      if (/[A-Z]:\\+Users|\/Users\/|\/home\/|file:\/\/|localhost|127\.0\.0\.1/.test(readFileSync(p, 'utf8'))) trouves.push(p);
    }
  }
  assert.deepEqual(trouves, []);
});
