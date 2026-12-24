// Ce qui ferait perdre des données ou poserait un problème : sauvegarde, majorité, accord PDF, XP, traductions.
import './charger.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const { buildBackup, parseBackup, mergeProgress } = await import('@/lib/backup');
const { DEFAULT_LOOK } = await import('@/lib/avatar');
const { xpOf } = await import('@/lib/xp');
const { rankFor } = await import('@/lib/ranks');
const { drawQuiz, nextTier, passMark, QUIZ_LENGTH, TIERS, tierUnlockReason } = await import('@/lib/tiers');
const { agreementHtml } = await import('@/lib/agreementPdf');
const { isSensitive } = await import('@/content/collabModel');
const { frContent } = await import('@/content/locales/fr');
const { enContent } = await import('@/content/locales/en');
const { frCollab } = await import('@/content/locales/fr/collab');
const { enCollab } = await import('@/content/locales/en/collab');
const { fr } = await import('@/i18n/fr');
const { en } = await import('@/i18n/en');

const vide = (plus = {}) => ({
  sheets: {}, challenges: {}, sos: {}, counters: {}, achievements: {}, credited: {}, quizPassed: {}, quests: {},
  look: DEFAULT_LOOK,
  identity: { firstName: '', lastName: '', nickname: '', display: 'nickname' },
  profile: { role: null, adult: null },
  moodboard: { styles: [], accepts: [], refuses: [], notes: '' },
  ...plus,
});
const J1 = '2026-12-01T10:00:00.000Z';
const J2 = '2026-12-20T10:00:00.000Z';

/* ----- Sauvegarde ----- */
test('sauvegarde : exporter puis restaurer sur un téléphone neuf rend toute la progression', () => {
  const plein = vide({
    sheets: { iso: J1 }, challenges: { flou: J2 }, sos: { 'floue/bouge': J1 }, counters: { homeTaps: 4 }, achievements: { curieux: J1 },
    credited: { 'sheet:iso': J1 }, quests: { moodboard: J1 }, quizPassed: { fondamental: { date: J1, score: 13, total: 15 } },
    identity: { firstName: 'Léa', lastName: 'É', nickname: 'L', display: 'firstName' }, profile: { role: 'both', adult: true, adultDeclaredAt: J1 },
    moodboard: { styles: ['studio'], accepts: ['habille'], refuses: ['nu'], notes: 'à voir' },
  });
  const lu = parseBackup(JSON.stringify(buildBackup(plein, [])));
  assert.ok(lu.ok);
  const { readingMode, ...rendu } = mergeProgress(vide(), lu.backup.progress);
  assert.equal(readingMode, undefined);
  assert.deepEqual(rendu, plein);
});

test('sauvegarde : la fusion ne perd rien et garde la date la plus ancienne', () => {
  const m = mergeProgress(vide({ sheets: { a: J2, b: J1 }, counters: { homeTaps: 9 } }), { sheets: { a: J1, c: J2 }, counters: { homeTaps: 3 } });
  assert.deepEqual(m.sheets, { a: J1, b: J1, c: J2 });
  assert.equal(m.counters.homeTaps, 9);
});

test('sauvegarde : un fichier étranger, illisible ou trop récent est refusé', () => {
  assert.equal(parseBackup('pas du json').error, 'notJson');
  for (const f of ['null', '[]', '"x"', '{}', '{"app":"autre","format":1,"progress":{}}', '{"app":"declic","format":1,"progress":[]}']) assert.equal(parseBackup(f).error, 'notDeclic', f);
  assert.equal(parseBackup('{"app":"declic","format":99,"progress":{}}').error, 'tooNew');
});

test('sauvegarde : un fichier abîmé ne casse pas la progression du téléphone', () => {
  const ici = vide({ sheets: { a: J1 } });
  const abime = { sheets: null, challenges: 'x', sos: [1], counters: null, quizPassed: null, achievements: { k: 12 }, look: null, identity: null, profile: null, moodboard: {}, quests: null, credited: undefined };
  assert.deepEqual(mergeProgress(ici, abime), { ...ici, readingMode: undefined });
});

/* ----- Majorité ----- */
test('majorité : restaurer un fichier ne lève jamais une déclaration de minorité', () => {
  for (const role of [null, 'modele']) {
    const m = mergeProgress(vide({ profile: { role, adult: false } }), { profile: { role: 'both', adult: true, adultDeclaredAt: J1 } });
    assert.equal(m.profile.adult, false, String(role));
  }
});

test('majorité : seule la valeur « true » exacte vaut déclaration', () => {
  for (const adult of ['true', 1, {}, 'oui']) assert.notEqual(mergeProgress(vide(), { profile: { role: 'both', adult } }).profile.adult, true);
});

test('majorité : lingerie, implicite et nu sont toujours traités comme sensibles', () => {
  for (const projectType of ['lingerie', 'nu']) assert.ok(isSensitive({ projectType, allowed: [] }));
  for (const a of ['lingerie', 'implicite', 'nu']) assert.ok(isSensitive({ projectType: 'portrait', allowed: ['habille', a] }));
  assert.ok(!isSensitive({ projectType: 'portrait', allowed: ['habille', 'stylisme', 'maillot'] }));
});

/* ----- Accord PDF ----- */
const accord = (plus = {}) => ({
  id: 'A1', createdAt: J1, projectType: 'portrait', projectOther: '', date: J2, place: 'Studio', photographer: 'Paul & Fils', model: 'Zoé',
  allowed: ['habille'], forbidden: 'rien d’autre', deliveryCount: 10, deliveryDays: 15, diffusion: ['book'], credit: true, durationYears: 2, signatures: {}, ...plus,
});
const signe = (name, d = 'M1 2L3 4') => ({ name, paths: [d], at: J2, adultDeclared: true });

for (const [langue, L] of [['fr', frCollab], ['en', enCollab]]) {
  test(`accord PDF (${langue}) : noms, signatures et mentions présents`, () => {
    const h = agreementHtml(accord({ signatures: { photographer: signe('Paul & Fils'), model: signe('Zoé') } }), (d) => d.slice(0, 10), L);
    for (const x of [`lang="${L.pdf.lang}"`, 'Paul &amp; Fils', 'Zoé', 'd="M1 2L3 4"']) assert.ok(h.includes(x), x);
    assert.ok(!h.includes('class="empty"') && !/undefined|NaN|\[object/.test(h));
  });
  test(`accord PDF (${langue}) : une signature absente se voit`, () => {
    assert.equal(agreementHtml(accord({ signatures: { model: signe('Zoé') } }), (d) => d, L).split('class="empty"').length - 1, 1);
  });
}

test('accord PDF : le texte saisi ne peut pas injecter de code', () => {
  const x = '<script>alert(1)</script>';
  const h = agreementHtml(accord({ photographer: x, model: x, place: x, forbidden: x, projectType: 'autre', projectOther: x, signatures: { model: signe(x, '"/><script>') } }), (d) => d, frCollab);
  assert.ok(!h.includes('<script'));
});

/* ----- XP, rangs, tests ----- */
test('XP : une fiche lue et créditée ne compte qu’une fois', () => {
  assert.equal(xpOf(vide({ sheets: { a: J1 }, credited: { 'sheet:a': J1, 'challenge:b': J1 }, sos: { x: J1 } })), 10 + 20 + 15);
});

test('rangs : les seuils tombent juste', () => {
  assert.deepEqual([0, 99, 100, 299, 300, 599, 600, 5000].map((x) => rankFor(x).rank), ['C', 'C', 'B', 'B', 'A', 'A', 'S', 'S']);
});

test('niveaux : Avancé et Expert sont fermés au départ', () => {
  const i = { rankIndex: 0, sheetsRead: {}, quizPassed: {}, sheets: frContent.sheets };
  assert.deepEqual(TIERS.map((n) => tierUnlockReason(n, i)), ['start', null, null]);
});

test('quiz : assez de questions pour chaque test, et la bonne réponse suit le mélange', () => {
  assert.equal(passMark(), 12);
  for (const pack of [frContent, enContent]) for (const n of TIERS.filter(nextTier)) {
    const q = drawQuiz(pack.quiz, n);
    assert.equal(q.length, QUIZ_LENGTH, n);
    for (const x of q) assert.equal(x.order[x.correct], x.answer);
  }
});

/* ----- Français et anglais ----- */
const forme = (v) => (Array.isArray(v) ? v.map(forme) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, forme(v[k])])) : typeof v);

test('langues : l’interface a les mêmes textes en français et en anglais', () => assert.deepEqual(forme(en), forme(fr)));

test('langues : mêmes fiches, défis, quiz et problèmes, dans le même ordre', () => {
  const cle = (l) => l.map((x) => [x.id, x.tier, x.section, x.answer].join('|'));
  for (const k of Object.keys(frContent)) if (Array.isArray(frContent[k])) assert.deepEqual(cle(enContent[k]), cle(frContent[k]), k);
  for (const k of ['faq', 'charter', 'legalDocs', 'lightQuiz']) assert.equal(enCollab[k].length, frCollab[k].length, k);
  assert.deepEqual(enCollab.lightQuiz.map((q) => q.answer), frCollab.lightQuiz.map((q) => q.answer));
});
