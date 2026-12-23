"""Construit la version web de Déclic (dossier appli/) : installable et utilisable hors-ligne.
Usage, depuis la racine du projet : `npm run build:web` (Python 3 et Pillow nécessaires).
GitHub Pages sert ensuite le dossier à l'adresse /declic/appli/."""
import hashlib, json, os, shutil, subprocess
from PIL import Image
R, B = 'appli', '/declic/appli/'
# L'adresse de base ne concerne que cet export : app.json est remis en état ensuite
source = open('app.json', encoding='utf-8').read()
config = json.loads(source)
config['expo']['experiments']['baseUrl'] = B.rstrip('/')
shutil.rmtree(R, ignore_errors=True)
try:
    open('app.json', 'w', encoding='utf-8').write(json.dumps(config, ensure_ascii=False))
    subprocess.run(['npx', 'expo', 'export', '-p', 'web', '--output-dir', R], check=True)
finally:
    open('app.json', 'w', encoding='utf-8').write(source)
for n in (192, 512):
    Image.open('assets/icon.png').convert('RGB').resize((n, n), Image.LANCZOS).save(f'{R}/icon-{n}.png')
shutil.copy('assets/apple-touch-icon.png', f'{R}/apple-touch-icon.png')
json.dump({'name': 'Déclic', 'short_name': 'Déclic', 'description': 'Apprendre la photographie, simplement.', 'lang': 'fr',
  'id': B, 'start_url': B, 'scope': B, 'display': 'standalone', 'orientation': 'portrait', 'background_color': '#0A0C10', 'theme_color': '#0A0C10',
  'icons': [{'src': f'icon-{n}.png', 'sizes': f'{n}x{n}', 'type': 'image/png', 'purpose': p} for n in (192, 512) for p in ('any', 'maskable')]},
  open(f'{R}/manifest.webmanifest', 'w'), ensure_ascii=False, indent=1)
h = open(f'{R}/index.html').read()
if 'manifest.webmanifest' not in h:
    h = h.replace('<html lang="en">', '<html lang="fr">').replace('</head>', f'''<link rel="manifest" href="{B}manifest.webmanifest"><link rel="apple-touch-icon" href="{B}apple-touch-icon.png"><meta name="theme-color" content="#0A0C10"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Déclic">
</head>''')
    h = h.replace('</body>', open('scripts/pwa-install.html', encoding='utf-8').read().replace('__BASE__', B) + '</body>')
    open(f'{R}/index.html', 'w').write(h)
files, d = [], hashlib.sha256()
for root, _, fs in os.walk(R):
    for f in sorted(fs):
        p = os.path.join(root, f)
        if f in ('sw.js', 'metadata.json'): continue
        files.append(B + os.path.relpath(p, R).replace(os.sep, '/')); d.update(open(p, 'rb').read())
files.sort()
open(f'{R}/sw.js', 'w').write(f'''const C='declic-{d.hexdigest()[:10]}',B='{B}',F={json.dumps(files, ensure_ascii=False)};
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('declic-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith(B))return;
if(e.request.mode==='navigate')return e.respondWith(caches.match(B+'index.html').then(r=>r||fetch(e.request)));
e.respondWith(caches.match(e.request,{{ignoreSearch:true}}).then(r=>r||fetch(e.request)))}});
''')
print(len(files), 'fichiers')
