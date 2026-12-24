/**
 * Construit la version web de Déclic (dossier appli/) : installable et utilisable hors-ligne.
 * Usage : `npm run build:web`. Rien à installer en dehors de `npm ci`.
 * GitHub Pages sert ensuite le dossier à l'adresse /declic/appli/.
 * Icônes : assets/pwa/ (assets/icon.png réduite en 192 et 512). À refaire si l'icône change.
 */
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

process.chdir(join(dirname(fileURLToPath(import.meta.url)), '..'));
const R = 'appli', B = '/declic/appli/';
const lire = (f) => readFileSync(f, 'utf8');

// L'adresse de base ne concerne que cet export : app.json est remis en état ensuite
const source = readFileSync('app.json');
const config = JSON.parse(source);
config.expo.experiments.baseUrl = B.slice(0, -1);
rmSync(R, { recursive: true, force: true });
// --clear : sans lui, le cache d'Expo peut ressortir l'ancien numéro de version
let statut;
try {
  writeFileSync('app.json', JSON.stringify(config));
  const expo = createRequire(import.meta.url).resolve('expo/bin/cli');
  statut = spawnSync(process.execPath, [expo, 'export', '-p', 'web', '--output-dir', R, '--clear'], { stdio: 'inherit' }).status;
} finally {
  writeFileSync('app.json', source);
}
if (statut !== 0) process.exit(statut ?? 1);

for (const n of [192, 512]) copyFileSync(`assets/pwa/icon-${n}.png`, `${R}/icon-${n}.png`);
copyFileSync('assets/apple-touch-icon.png', `${R}/apple-touch-icon.png`);

writeFileSync(`${R}/manifest.webmanifest`, JSON.stringify({
  name: 'Déclic', short_name: 'Déclic', description: 'Apprendre la photographie, simplement.', lang: 'fr',
  id: B, start_url: B, scope: B, display: 'standalone', orientation: 'portrait', background_color: '#0A0C10', theme_color: '#0A0C10',
  icons: [192, 512].flatMap((n) => ['any', 'maskable'].map((purpose) => ({ src: `icon-${n}.png`, sizes: `${n}x${n}`, type: 'image/png', purpose }))),
}, null, 1));

let h = lire(`${R}/index.html`);
if (!h.includes('manifest.webmanifest')) {
  const tete = `<link rel="manifest" href="${B}manifest.webmanifest"><link rel="apple-touch-icon" href="${B}apple-touch-icon.png"><meta name="theme-color" content="#0A0C10"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Déclic">\n</head>`;
  h = h.replace('<html lang="en">', '<html lang="fr">').replace('</head>', () => tete);
  h = h.replace('</body>', () => lire('scripts/pwa-install.html').replaceAll('__BASE__', B) + '</body>');
  writeFileSync(`${R}/index.html`, h);
}

// Liste des fichiers gardés hors-ligne ; l'empreinte change dès qu'un contenu change
const fichiers = readdirSync(R, { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile() && !['sw.js', 'metadata.json'].includes(f.name))
  .map((f) => relative(R, join(f.parentPath, f.name)).split(sep).join('/'))
  .sort();
const empreinte = createHash('sha256');
for (const f of fichiers) empreinte.update(readFileSync(join(R, f)));
writeFileSync(`${R}/sw.js`, `const C='declic-${empreinte.digest('hex').slice(0, 10)}',B='${B}',F=${JSON.stringify(fichiers.map((f) => B + f))};
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('declic-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith(B))return;
if(e.request.mode==='navigate')return e.respondWith(caches.match(B+'index.html').then(r=>r||fetch(e.request)));
e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});
`);
console.log(fichiers.length, 'fichiers');
