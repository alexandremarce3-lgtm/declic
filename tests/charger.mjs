// Permet à « node --test » de lire le TypeScript de l'app, sans dépendance de plus :
// Node retire les types, ce fichier résout les alias « @/ » et les imports sans extension.
import { registerHooks, stripTypeScriptTypes } from 'node:module';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

const src = fileURLToPath(new URL('../src/', import.meta.url));
const fichier = (base) => [base, `${base}.ts`, `${base}/index.ts`].find((p) => existsSync(p) && statSync(p).isFile());

registerHooks({
  resolve(spec, ctx, next) {
    let base = null;
    if (spec.startsWith('@/')) base = src + spec.slice(2);
    else if (spec.startsWith('.') && ctx.parentURL?.startsWith('file:')) base = fileURLToPath(new URL(spec, ctx.parentURL));
    const trouve = base && fichier(base);
    return trouve ? { url: pathToFileURL(trouve).href, shortCircuit: true } : next(spec, ctx);
  },
  load(url, ctx, next) {
    if (!url.startsWith('file:') || !url.endsWith('.ts')) return next(url, ctx);
    return { format: 'module', source: stripTypeScriptTypes(readFileSync(fileURLToPath(url), 'utf8')), shortCircuit: true };
  },
});
