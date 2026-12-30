'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], app = $('#app'), modal = $('#modal');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
// images : regroupées dans img1.js à img17.js, transformées en adresses locales au chargement
const IMGS = {}; for (const n in window.IMG) { const b = atob(IMG[n]); IMGS[n] = URL.createObjectURL(new Blob([Uint8Array.from(b, c => c.charCodeAt(0))], { type: 'image/webp' })); } window.IMG = null;
const im = (n, x) => IMGS[n + '.' + x];
const pick = a => a[Math.floor(Math.random() * a.length)];
// ---- icônes dessinées ----
const sv = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const IC = {
  c: sv('<path d="M5 19 18 6M18 6h-5M18 6v5M4 14l6 6"/>'), d: sv('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.5"/><path d="M12 1v5M12 18v5M1 12h5M18 12h5"/>'), s: sv('<path d="M12 3 4 6v6c0 5 4 8 8 9 4-1 8-4 8-9V6z"/>'),
  espion: sv('<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.5"/>'), soin: sv('<path d="M12 4v16M4 12h16"/>'), horde: sv('<circle cx="7" cy="8" r="3"/><circle cx="17" cy="8" r="3"/><circle cx="12" cy="17" r="3"/>'),
  lien: sv('<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/>'), moral: sv('<path d="M12 20V5M5 11l7-7 7 7"/>'), explose: sv('<path d="m12 2 2.5 6L21 6l-3 6 4 4-6 .5L14 22l-3-5-6 2 2-6-5-3 6-1z"/>'), heros: sv('<path d="m4 18-1-11 5 4 4-7 4 7 5-4-1 11z"/>'), tir: sv('<path d="M4 20 19 5M19 5h-6M19 5v6M4 20v-5M4 20h5"/>'), duel: sv('<path d="M4 4l13 13M20 4 7 17M14 20l6-6M4 14l6 6M18 18l3 3M6 18l-3 3"/>'), poison: sv('<path d="M12 3s7 8 7 12a7 7 0 0 1-14 0c0-4 7-12 7-12z"/><path d="M9 15h.1M15 15h.1M11 18h2"/>'), rempart: sv('<path d="M4 21V5h3v3h3V5h4v3h3V5h3v16zM10 21v-5h4v5"/>'), appetit: sv('<path d="M7 3v7a2 2 0 0 0 4 0V3M9 12v9M17 3c-2 2-3 5-3 9h3m0-9v18"/>'), sommeil: sv('<path d="M4 6h8l-8 9h8M15 11h6l-6 7h6"/>'), copie: sv('<rect x="3" y="3" width="12" height="12" rx="2"/><path d="M9 19v0a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2"/>'), berceuse: sv('<circle cx="7" cy="18" r="3"/><circle cx="18" cy="16" r="3"/><path d="M10 18V5l11-2v13"/>'), automate: sv('<circle cx="12" cy="12" r="4"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3"/>'), tresor: sv('<path d="M6 4h12l4 6-10 11L2 10zM2 10h20M9 10l3 11 3-11"/>'), orage: sv('<path d="M13 2 5 14h6l-1 8 9-13h-6z"/>'), pillage: sv('<path d="M9 4h6l-2 4c5 2 7 6 7 9 0 3-3 4-8 4s-8-1-8-4c0-3 2-7 7-9z"/>'), vengeur: sv('<path d="M5 12a7 7 0 1 1 14 0v4l-3 1v3H8v-3l-3-1zM9 12h.1M15 12h.1"/>'),
  royal: sv('<path d="M5 20h14M6 16 4 7l5 4 3-7 3 7 5-4-2 9z"/><path d="M12 13h.1"/>'), triple: sv('<path d="M12 21V9M12 21c-5 0-7-4-7-9M12 21c5 0 7-4 7-9"/><circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="8" r="2.5"/><circle cx="19" cy="8" r="2.5"/>'),
  charme: sv('<path d="M12 21C5 15 2 12 2 8a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 4-3 7-10 13z"/>'), voix: sv('<path d="M4 9v6h4l6 5V4L8 9z"/><path d="M19 15c-2-2-3-3-3-4.5a1.6 1.6 0 0 1 3-.8 1.6 1.6 0 0 1 3 .8c0 1.5-1 2.5-3 4.5z"/>'),
  berserk: sv('<path d="M5 21c-2-6 0-9 2-13M10 21c-1-7 0-12 2-18M16 21c0-7 1-11 4-15"/>'), cri: sv('<path d="M4 9v6h4l6 5V4L8 9z"/><path d="M17 8c2 2 2 6 0 8M20 5c3 4 3 10 0 14"/>'),
  rac: sv('<path d="M12 21c0-6 1-9 5-13M12 21c0-5-2-7-5-9"/><path d="M17 8c-5 1-6-2-5-6 4 0 7 2 5 6zM7 12c1-4-1-6-5-6 0 4 2 6 5 6z"/>'), bo: sv('<path d="M6 4h12l4 6-10 11L2 10zM2 10h20"/>'),
  embuscade: sv('<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z"/><path d="M4 4l16 16"/>'), racket: sv('<path d="M4 8h13l-4-4M20 16H7l4 4"/>'), tempete: sv('<path d="M4 5h16M6 10h12M8 15h8M11 20h3"/>'),
  armure: sv('<path d="M7 3 3 6v5l3 1v9h12v-9l3-1V6l-4-3c-1 3-9 3-10 0z"/>'), forge: sv('<path d="M3 9h12c0 3 3 4 6 4-1 2-4 3-7 3v2l3 3H7l3-3v-2C6 16 4 13 3 9z"/><path d="M14 5l3-3M17 6l3-1"/>'), assemblage: sv('<circle cx="7" cy="7" r="4"/><circle cx="17" cy="7" r="4"/><circle cx="12" cy="17" r="4"/><path d="M10 9l1 4M14 9l-1 4"/>'),
  telek: sv('<circle cx="12" cy="12" r="3"/><path d="M12 2v4M9 4l3-3 3 3M12 22v-4M9 20l3 3 3-3"/><path d="M4 8c-2 3-2 5 0 8M20 8c2 3 2 5 0 8"/>'), futur: sv('<circle cx="12" cy="13" r="8"/><path d="M12 8v5l3 2M9 2h6"/>'), vision: sv('<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  teleport: sv('<path d="M12 21a9 9 0 1 1 9-9"/><path d="M12 16a4 4 0 1 1 4-4"/><path d="M17 17l4 4M21 17v4h-4"/>'), riposte: sv('<path d="M20 5v6a4 4 0 0 1-4 4H4"/><path d="M8 11l-4 4 4 4"/>'), distorsion: sv('<path d="M7 4v14M4 7l3-3 3 3M17 20V6M14 17l3 3 3-3"/>'),
  formation: sv('<path d="M12 4l3 5h-6zM6 13l3 5H3zM18 13l3 5h-6z"/>'), altitude: sv('<path d="M3 20h18M12 16V4M7 9l5-5 5 5"/>'), bourrasque: sv('<path d="M3 9h11a3 3 0 1 0-3-3M3 14h15a3 3 0 1 1-3 3M3 19h6"/>'),
  dard: sv('<path d="M4 20l9-9M11 7l6 6M14 4l6 6-3 3-6-6z"/><path d="M4 20l1-4 3 3z"/>'), gaz: sv('<path d="M7 17a4 4 0 0 1 0-8 5 5 0 0 1 10-1 4 4 0 0 1 0 9z"/><path d="M9 13h.1M14 13h.1M8 21h.1M13 21h.1"/>'), choc: sv('<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/><path d="M12 9v7M9 13h6"/>'), pics: sv('<path d="M3 20l3-10 3 10M9 20l3-14 3 14M15 20l3-10 3 10z"/>'),
  enfoui: sv('<path d="M2 9h20M12 12v8M8 16l4 4 4-4"/><path d="M5 5h.1M10 4h.1M16 5h.1"/>'), mouvant: sv('<path d="M12 12a2 2 0 1 1 2 2 5 5 0 1 1 3-6M12 12a6 6 0 0 0 9 5"/><path d="M3 20h18"/>'), seisme: sv('<path d="M2 12h4l2-6 4 13 3-9 2 4h5"/>'), fouille: sv('<path d="M14 4l6 6-3 3-6-6zM13 9L4 18l2 2 9-9"/><path d="M14 20h7"/>'),
  ponte: sv('<ellipse cx="8" cy="15" rx="4" ry="5"/><ellipse cx="16" cy="13" rx="4" ry="5"/><path d="M12 6V3M9 5l1-2M15 5l-1-2"/>'), cocon: sv('<path d="M12 2v4"/><ellipse cx="12" cy="14" rx="5" ry="8"/><path d="M7.5 11h9M7 15h10M8.5 19h7"/>'), nuee: sv('<circle cx="6" cy="8" r="2"/><circle cx="13" cy="5" r="2"/><circle cx="18" cy="11" r="2"/><circle cx="9" cy="14" r="2"/><circle cx="16" cy="18" r="2"/>'),
  ordre: sv('<path d="M5 9h4l6-4v14l-6-4H5z"/><path d="M18 9a4 4 0 0 1 0 6"/>'), rocher: sv('<path d="M3 20l4-9 5-4 6 5 3 8z"/><path d="M12 7l1 6 5-1M7 11l6 2-2 7"/>'), eboulement: sv('<path d="M3 21L14 4"/><circle cx="13" cy="13" r="3"/><circle cx="18" cy="7" r="2"/><circle cx="18" cy="18" r="2.5"/>'),
  tetegel: sv('<rect x="5" y="3" width="14" height="11" rx="1"/><path d="M13 3l-2 4 3 2-2 5M8 14v4a4 4 0 0 0 8 0v-4"/>'), ralli: sv('<circle cx="7" cy="8" r="3"/><path d="M2 20c0-4 2-6 5-6s5 2 5 6"/><path d="M14 11h7M18 8l3 3-3 3"/>'), trio: sv('<path d="M6 3c8 3 11 9 11 9s-3 6-11 9"/><path d="M6 3v18M2 12h19M18 9l3 3-3 3"/>'),
  fossile: sv('<path d="M12 12a2 2 0 1 1-2-2 4 4 0 1 1-4 4 6 6 0 1 1 7 6"/><path d="M4 4h.1M20 4h.1"/>'), fermete: sv('<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/><path d="M8 12h8"/>'), sediment: sv('<path d="M3 18h18M5 14h14M7 10h10M9 6h6"/>'),
  revanche: sv('<path d="M4 4l10 10M14 9l-5 5M4 4v5M4 4h5"/><path d="M20 12a8 8 0 0 1-13 6M7 22v-4h4"/>'), elan: sv('<path d="M3 7h9M3 12h6M3 17h9"/><path d="M12 5l8 7-8 7"/>'),
  paresse: sv('<path d="M4 7h7l-7 8h7"/><path d="M14 4h6l-6 7h6"/><path d="M3 20h18"/>'), terrier: sv('<path d="M2 20h5a5 5 0 0 1 10 0h5"/><path d="M12 11V3M9 6l3-3 3 3"/>'), voile: sv('<path d="M3 8c3-3 6 3 9 0s6 3 9 0M3 13c3-3 6 3 9 0s6 3 9 0M3 18c3-3 6 3 9 0s6 3 9 0"/>'),
  alerte: sv('<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 3 3-3M9 20l3-3 3 3"/>'), chasse: sv('<path d="M3 18c5 0 9-3 18-12M15 5l6 1-2 6"/><path d="M4 22h12M7 8h.1M11 5h.1"/>'), gel: sv('<path d="M4 8l8-4 8 4v9l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v9"/>'),
  hantise: sv('<path d="M5 21V11a7 7 0 0 1 14 0v10l-3.5-2.5L12 21l-3.5-2.5z"/><path d="M9.5 11h.1M14.5 11h.1"/>'), cortege: sv('<path d="M3 20v-7a3 3 0 0 1 6 0v7zM9 20V9a3 3 0 0 1 6 0v11zM15 20v-7a3 3 0 0 1 6 0v7z"/>'),
  appel: sv('<circle cx="9" cy="9" r="5"/><path d="M14 5a5 5 0 0 1 0 9M9 14v7M5 18h8M18 5.500a5 5 0 0 1 0 8"/>'.replaceAll('.500', '.5')),
  revenant: sv('<path d="M4 21h16M8 21v-7a4 4 0 0 1 8 0v7"/><path d="M12 8V2M9 5l3-3 3 3"/>'), offrande: sv('<path d="M12 2v9M9 8l3 3 3-3"/><path d="M4 14h16l-2 7H6z"/>'),
  evo: sv('<path d="M4 20h5v-6h6V8h5M16 4l4 4-4 4"/>')
};
// ---- sauvegarde (dans ce navigateur) ----
// Co : vrai quand on est dans l'histoire en coop, qui a sa propre partie (S.coop : cartes, decks, progression)
let Co = false; const SV = () => Co ? S.coop : S;
const KEY = 'pokegwent1'; let S = { v: 1, bl: 2, own: {}, types: [], free: [], st: {}, ex: [], decks: {}, leads: {}, wins: {}, step: 0, snd: true, mus: true, coop: { own: {}, types: [], decks: {}, leads: {}, wins: {}, step: 0, v2: 1, v3: 1, v4: 1, v5: 1, v6: 1, v7: 1, v8: 1, v9: +!BIENTOT.length } };
try { const j = JSON.parse(localStorage.getItem(KEY)); if (j && j.v === 1) S = { ...S, bl: 0, ...j }; } catch {}
// anciennes parties : les Danse-Lames en trop deviennent les nouveaux boosts, sans rien perdre
function migre(o) {
  const n = o.own?.danse || 0; if (n > 1) { o.own.danse = 1; o.own.verrou = 1; if (n > 2) o.own.main = 1; }
  for (const d of [...Object.values(o.decks || {}), ...(o.free || []).map(z => z.cards)]) { const x = d.danse || 0; if (x > 1) { d.danse = 1; d.verrou = 1; if (x > 2) d.main = 1; } }
  if (o.duel && JSON.stringify(o.duel).split('"danse"').length > 3) o.duel = null;   // duel commencé avec l'ancienne règle
  // l'histoire en coop a grandi : 13 étapes, puis 27 (v2), 29 avec Spectre (v3), 31 avec Glace (v4) 36 avec Ténèbres et Acier (v5) 37 avec Blanche et Norman (v6) 39 avec Psy (v7) 43 avec Vol, Poison et Sol (v8) et 45 avec Roche et Insecte (v9). On retrouve la même étape
  // nouveaux venus sur le chemin en solo : Blanche à la 9e place (bl 1), Norman à la 19e (bl 2)
  for (const [v, i] of [[1, 8], [2, 18]]) if ((o.bl || 0) < v) { if (o.step > i) o.step++; if (o.duel?.ctx?.foe >= i) o.duel.ctx.foe++; o.bl = v; }
  const c = o.coop; if (c && !(BIENTOT.length ? c.v8 : c.v9)) {
    const v = c.v8 ? 6 : c.v7 ? 5 : c.v6 ? 4 : c.v5 ? 3 : c.v4 ? 2 : c.v3 ? 1 : c.v2 ? 0 : -1, L = DUOS.flatMap((d, i) => (v < 0 ? d.v0 != null : (d.neuf || 0) <= v) ? i : []);
    c.step = c.step > 0 ? L[Math.min(L.length, c.step) - 1] + 1 : 0; c.v2 = c.v3 = c.v4 = c.v5 = c.v6 = c.v7 = c.v8 = 1; c.v9 = +!BIENTOT.length;
  }
  // decks enregistrés : on retire les cartes qui n'ont plus le droit d'y être, et on complète avec les meilleures cartes disponibles
  const range = (d, t, P) => { const X = Object.keys(d).filter(k => !C[k] || !inType(k, t)); if (!X.length) return; for (const k of X) delete d[k]; let n = 0; for (const k in d) if (!C[k].spe) n += d[k]; const A = autoDeck(t, P); for (const [L, K] of [[A, Object.keys(A)], [P, Object.keys(P)]]) for (const k of K) while (!C[k].spe && n < MIN_U && (d[k] || 0) < L[k]) { d[k] = (d[k] || 0) + 1; n++; } };
  for (const z of [o, c]) for (const t in z?.decks || {}) if (T[t] && z.decks[t]) range(z.decks[t], t, Object.fromEntries(Object.entries(z.own || {}).filter(([k, n]) => n && C[k] && inType(k, t))));
  for (const z of o.free || []) if (T[z.t] && z.cards) range(z.cards, z.t, pool(z.t, 3));
  return o;
}
migre(S);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
// ---- sons ----
let ac; const audio = () => ac ||= new (window.AudioContext || window.webkitAudioContext)();
// le navigateur coupe le son tant qu'on n'a rien touché : on le réveille à chaque appui
for (const t of ['pointerup', 'keydown']) addEventListener(t, () => { if (S.snd && ac && ac.state !== 'running') ac.resume().catch(() => {}); }, true);
// ---- cris : un petit fichier par Pokémon (cris/numéro.mp3), chargé une seule fois ----
const cris = new Map();
function charge(id) {
  if (!cris.has(id)) cris.set(id, fetch(`cris/${id}.mp3`).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => audio().decodeAudioData(b)).catch(() => { cris.delete(id); return null; }));
  return cris.get(id);
}
async function cri(id, vol = .55) {
  if (!S.snd || !+id) return;
  try { const b = await charge(id); if (!b || !S.snd) return; const a = audio(); if (a.state !== 'running') a.resume().catch(() => {}); const s = a.createBufferSource(), g = a.createGain(); s.buffer = b; g.gain.value = vol; s.connect(g).connect(a.destination); s.start(); FX.dernier = id; } catch {}
}
// ---- musique (mus/), en boucle : Lands d'Alex-Productions (menus), Echoes of Valor d'Alexander Nakarada (combats),
// Refusing the Ultimatum d'Arthur Vyncke (manche décisive). Début et fin de chaque boucle, en secondes (mus2.py) ----
const BOUCLE = { lands: [3, 171.2], valeur: [4, 188.45], ultimatum: [2, 93.72] };
const mus = { nom: null, src: null, g: null, jeton: 0 };
function musique(nom) {
  if (!S.mus) nom = null; if (mus.nom === nom) return; mus.nom = nom; const j = ++mus.jeton;
  if (mus.src) { const { src, g } = mus, t = audio().currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + 1.2); try { src.stop(t + 1.3); } catch {} mus.src = null; }
  if (!nom) return;
  fetch(`mus/${nom}.mp3`).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => audio().decodeAudioData(b)).then(b => {
    if (j !== mus.jeton) return; const a = audio(), s = a.createBufferSource(), g = a.createGain(), t = a.currentTime; s.buffer = b; s.loop = true; [s.loopStart, s.loopEnd] = BOUCLE[nom];
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.3, t + 1.5); s.connect(g).connect(a.destination); s.start(); Object.assign(mus, { src: s, g });
  }).catch(() => { if (j === mus.jeton) mus.nom = null; });
}
// manche décisive : à deux ou en équipes, plus qu'une Poké Ball de chaque côté ; chacun pour soi, la dernière manche
const decisive = G => G.p.length > 2 && !G.duo ? G.round >= MANCHES4 : G.p.every(p => p.gems <= 1);
const ambiance = () => { const G = (D || X)?.G; musique(!G ? 'lands' : decisive(G) ? 'ultimatum' : 'valeur'); };
// le navigateur n'autorise le son qu'après un premier appui
let touche1 = false; for (const t of ['pointerup', 'keydown']) addEventListener(t, () => { touche1 = true; if (S.mus) { const a = audio(); if (a.state !== 'running') a.resume().catch(() => {}); } setTimeout(ambiance, 60); });
document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend(); else if (touche1) ac.resume().catch(() => {}); });
function snd(k) {
  if (!S.snd) return; try { const ac = audio(), t = ac.currentTime;
    for (const [f, d, l] of { play: [[330, 0, .09]], ko: [[180, 0, .2], [110, .08, .25]], evo: [[440, 0, .1], [554, .09, .1], [740, .18, .22]], win: [[523, 0, .12], [659, .12, .12], [784, .24, .3]], lose: [[330, 0, .18], [262, .18, .35]], lead: [[262, 0, .3], [392, 0, .3], [523, .1, .35]], roc: [[95, 0, .22], [62, .09, .3], [80, .2, .2], [48, .28, .45]], glace: [[1500, 0, .09], [2100, .06, .1], [1250, .13, .16]], metal: [[880, 0, .12], [1320, .01, .22]], eau: [[420, 0, .1], [620, .07, .12]] }[k] || []) {
      const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.12, t + d); g.gain.exponentialRampToValueAtTime(.001, t + d + l); o.connect(g).connect(ac.destination); o.start(t + d); o.stop(t + d + l); }
  } catch {}
}
// ---- carte ----
// orbe de force des Légendaires et étendard des Légendaires et des dernières évolutions, selon le type
const aSuite = new Set(Object.values(C).map(c => c.evo).filter(Boolean));
document.head.insertAdjacentHTML('beforeend', `<style>${[...Object.keys(T), 'n'].map(t => `.o-${t}{--orbe:url(${im('orbe_' + t, 'webp')});--etend:url(${im('etend_' + t, 'webp')})}`).join('')}</style>`);
const src = d => im(d.spe ? d.k : d.id, 'webp');
const tyc = d => { const ty = d.t.filter(t => t !== 'n'); return `--c:var(--${ty[0] || 'n'});${ty[1] ? `--c2:var(--${ty[1]});` : ''}`; };
function card(k, o = {}) {
  const d = C[k], f = o.rg ? d.rage[o.rg - 1] : d, pw = o.pw ?? f.pow, g = o.tag || 'button';
  return `<${g} class="${['card', d.evo && !aSuite.has(k) && 'fin', d.spe && 'spe', d.hero && 'hero', 'o-' + (d.t.find(t => t !== 'n') || 'n'), o.rg && d.ab !== 'tetegel' && 'enr', o.cls].filter(Boolean).join(' ')}" style="${tyc(d)}${o.st || ''}" data-k="${k}" ${o.at || ''} aria-label="${f.nom}${o.rg && d.ab !== 'tetegel' ? ', enragé' : ''}${d.spe ? '' : ', puissance ' + pw}"><img src="${im(d.spe ? d.k : f.id, 'webp')}" alt="" draggable="false">${d.spe ? '' : `<span class="pw ${pw > f.pow ? 'up' : pw < f.pow ? 'dn' : ''}">${pw}</span>`}<span class="ics">${d.spe ? '' : `<i class="ic r">${IC[d.row]}</i>`}${d.ab ? `<i class="ic a">${IC[d.ab]}</i>` : ''}${d.evo ? `<i class="ic e">${IC.evo}</i>` : ''}</span>${o.mk || ''}${o.co ? `<span class="co" title="Porte un cœur">${IC.charme}</span>` : ''}${o.qt ? `<span class="qt">${o.qt}</span>` : ''}<span class="nm">${f.nom}</span></${g}>`;
}
// marques des passifs et des pouvoirs de leader sur une carte posée : classe d'habillage et pastilles
const marques = c => [[c.rac, 'rac', IC.rac, 'Resté de la manche d’avant'], [c.rv, 'rac', IC.revenant, 'Déjà revenu une fois'], [c.e, 'stat', '+' + c.e, 'Bonus du passif Électrik'], [c.bo, 'bou', IC.bo, 'Bouclier'], [c.ch, 'ch', IC.charme, 'Charmé'], [c.gl, 'gel', IC.gel, 'Gelé : aucun bonus'], [c.ec, 'ec', '<b>' + c.ec + '</b>', 'Cocon : cartes à jouer avant l’éclosion'], [c.do, 'do', '<b>' + c.do + '</b>', 'Doses de poison : K.O. à 3'], [c.fu, 'fu', '<b>' + c.fu + '</b>', 'Prescience : cartes à jouer avant l’attaque'], [c.ar, 'arm', '<b>' + c.ar + '</b>', 'Armure restante'], [c.ca, 'cache', IC.embuscade, 'Caché : ton adversaire ne le voit pas']].filter(m => m[0]);
// carte d'embuscade vue par l'autre camp : on ne montre que son dos
const dosHtml = (c, cls) => `<div class="card dosc ${cls}" data-u="${c.u}" aria-label="Carte cachée"></div>`;
const mkHtml = c => { const M = marques(c); return M.length ? `<span class="mk">${M.map(m => `<i class="m-${m[1]}" title="${m[3]}">${m[2]}</i>`).join('')}</span>` : ''; };
const eff = (ic, t, x) => `<div class="eff"><i class="ri ${ic.length === 1 ? 'r' : ic === 'evo' ? 'e' : 'a'}">${IC[ic]}</i><div><b>${t}.</b> ${x}</div></div>`;
function desc(k, c) {
  const d = C[k]; if (d.spe) return `<p>${d.txt}</p>`; if (k === 'larve' || k === 'rocher') return `<p>${k === 'larve' ? 'Une petite Larve. Elle disparaît quand elle est K.O. ou à la fin de la manche.' : 'Un bloc de pierre. Il disparaît quand il est K.O. Dans un deck Roche, il reste d’une manche à l’autre.'}</p>`;
  const nx = Object.values(C).filter(x => x.evo === k).map(x => x.nom);
  return eff(d.row, ROW[d.row], d.t[0] === 'n' ? 'Va dans tous les decks.' + (d.ami ? ` Idéal avec le type ${d.ami.map(t => T[t].nom).join(' ou ')}.` : '') : (d.t.length > 1 ? 'Va dans les decks ' + d.t.map(t => T[t].nom).join(d.t.length > 2 ? ', ' : ' et ') : 'Type ' + T[d.t[0]].nom) + '.' + (d.jeton ? ' Il n’est jamais dans un deck : Brindibou et Efflèche l’appellent.' : '')) + (d.ab ? eff(d.ab, AB[d.ab][0], abTxt(d)) : '') + (d.rage ? `<div class="formes">${d.rage.map((f, i) => `<figure class="${c?.rg === i + 1 ? 'on' : ''}"><img src="${im(f.id, 'webp')}" alt=""><figcaption><b>${f.pow}</b> ${f.nom}${d.rage.length > 1 ? i ? '<br>2e rage' : '<br>1re rage' : ''}</figcaption></figure>`).join('')}</div>` : '') + (d.evo ? eff('evo', 'Évolution', d.ab === 'sommeil' ? `Si ${C[d.evo].nom} est sur ton terrain, il évolue : au réveil, il vaut 12 au lieu de 8.` : C[d.evo].ab === 'espion' ? `Si ton espion ${C[d.evo].nom} est chez l’adversaire, il quitte son camp et évolue : ${d.nom} gagne +${EVO_BONUS}.` : `Si ${C[d.evo].nom} est sur ton terrain, il évolue : sa puissance s’ajoute, avec +${EVO_BONUS} en prime.`) : '') + (nx.length ? `<p>Évolue en ${nx.join(', ')}.</p>` : '') + (c?.psn ? eff('poison', 'Empoisonné', 'Il perd 1 à chaque carte adverse, jusqu’à 1.') : '') + (c?.rac ? eff('rac', 'Enraciné', 'Le passif Plante l’a gardé de la manche précédente, avec sa puissance de base.') : '') + (c?.e ? eff('orage', `Passif Électrik +${c.e}`, 'Ce bonus n’est jamais doublé, mais il peut être affaibli.') : '') + (c?.bo ? eff('bo', 'Bouclier de diamant', 'Il annule la prochaine attaque qui vise ce Pokémon, puis se brise.') : '') + (c?.ch ? eff('charme', 'Charmé', 'Il a changé de camp. Le passif Fée lui a donné +2.') : '') + (c?.co ? eff('charme', 'Sous le charme', 'Il porte déjà un cœur : au prochain, il change de camp. Le faire évoluer ou le reprendre en main efface le cœur.') : '') + (c?.gl ? eff('gel', 'Gelé', 'Il ne compte que pour sa puissance de base. Le faire évoluer le dégèle, sauf si toute la rangée est gelée.') : '') + (c?.slp ? eff('sommeil', 'Endormi', 'Sa puissance est divisée par deux.') : '');
}
const small = () => innerWidth <= 1080;
const popup = (h, cls = '') => { $('#toast').innerHTML = ''; modal.innerHTML = `<div class="box ${cls}" role="dialog" aria-modal="true">${h}</div>`; modal.querySelector('.btn')?.focus({ preventScroll: true }); };
const shut = () => { modal.innerHTML = ''; };
// fiche d'une carte en grand, avec ses effets. acts : boutons propres à l'endroit où elle est ouverte
const CROIX = sv('<path d="M5 5l14 14M19 5 5 19"/>');
const fiche = (k, acts = '', o = {}) => popup(`<button class="croix" data-x="shut" aria-label="Fermer">${CROIX}</button><div class="vue">${o.pages ? `<button class="fl" data-x="near:-1" aria-label="Carte précédente">${sv('<path d="M15 4 7 12l8 8"/>')}</button>` : ''}${card(k, { tag: 'div', pw: o.pw, rg: o.c?.rg })}${o.pages ? `<button class="fl" data-x="near:1" aria-label="Carte suivante">${sv('<path d="m9 4 8 8-8 8"/>')}</button>` : ''}</div><h3>${o.c?.rg ? C[k].rage[o.c.rg - 1].nom : C[k].nom}</h3>${o.prev || ''}<div class="txt">${desc(k, o.c)}</div>${acts ? `<div class="acts" style="width:100%">${acts}</div>` : ''}`, 'fiche' + (o.pages ? ' pages' : ''));
const toast = m => { const e = document.createElement('div'); e.textContent = m; $('#toast').append(e); setTimeout(() => e.remove(), 1700); };

// ---- accueil ----
// ---- exploits : 2 cartes offertes pour chacun ----
const st = (k, n = 1) => { S.st[k] = (S.st[k] || 0) + n; };
const EXPL = [
  { id: 'prem', nom: 'Premier duel gagné', txt: 'Gagne un duel.', img: 25, but: 1, v: () => S.st.win || 0 },
  { id: 'dix', nom: 'Champion de taverne', txt: 'Gagne 10 duels.', img: 241, but: 10, v: () => S.st.win || 0 },
  { id: 'cinq', nom: 'Légende vivante', txt: 'Gagne 50 duels.', img: 150, but: 50, v: () => S.st.win || 0 },
  { id: 'parf', nom: 'Sans une égratignure', txt: 'Gagne un duel sans perdre de manche.', img: 936, but: 1, v: () => S.st.parf || 0 },
  { id: 'evo', nom: 'Trois formes', txt: 'Fais évoluer un Pokémon jusqu’à sa dernière forme en une manche.', img: 6, but: 1, v: () => S.st.evo3 || 0 },
  { id: 'evo30', nom: 'Éleveur', txt: 'Fais évoluer 30 Pokémon.', img: 133, but: 30, v: () => S.st.evo || 0 },
  { id: 'ecra', nom: 'Raz-de-marée', txt: 'Gagne une manche avec 50 points d’avance.', img: 130, but: 1, v: () => S.st.ecra || 0 },
  { id: 'dodo', nom: 'Bon réveil', txt: 'Gagne une manche avec Ronflex réveillé.', img: 143, but: 1, v: () => S.st.dodo || 0 },
  { id: 'ko', nom: 'Chevalier noir', txt: 'Mets 50 Pokémon adverses K.O.', img: 445, but: 50, v: () => S.st.ko || 0 },
  { id: 'vol', nom: 'Bande de voleurs', txt: 'Réussis 15 pillages.', img: 20, but: 15, v: () => S.st.pil || 0 },
  { id: 'types', nom: 'Maître des types', txt: 'Gagne un duel avec chacun des 7 types.', img: 384, but: 7, v: () => (S.st.types || []).length },
  { id: 'c50', nom: 'Collectionneur', txt: 'Possède la moitié des cartes.', img: 'coffre', but: 50, v: () => Math.floor(collec()[0] / collec()[1] * 100), pc: 1 },
  { id: 'c100', nom: 'Collection complète', txt: 'Possède toutes les cartes.', img: 151, but: 100, v: () => Math.floor(collec()[0] / collec()[1] * 100), pc: 1 },
  { id: 'red', nom: 'Au sommet', txt: 'Bats Red.', img: 243, but: 1, v: () => S.step > FOES.findIndex(f => f.nom === 'Red') ? 1 : 0 },
  { id: 'rage', nom: 'Vague de colère', txt: 'Fais entrer 25 berserkers en rage.', img: 760, but: 25, v: () => S.st.rage || 0 },
  { id: 'charme', nom: 'Bourreau des cœurs', txt: 'Attire 20 Pokémon adverses dans ton camp.', img: 700, but: 20, v: () => S.st.charme || 0 },
  { id: 'duo', nom: 'Frères d’armes', txt: 'Gagne 5 combats de l’histoire en coop.', img: 'dr25', but: 5, v: () => S.st.coop || 0 },
  { id: 'ami', nom: 'Entre amis', txt: 'Gagne un duel à deux en ligne.', img: 311, but: 1, v: () => S.st.ami || 0 }
];
// vérifie les exploits ; renvoie le texte à afficher pour ceux qui viennent d'être réussis
function exploits() {
  if (Co) { Co = false; try { return exploits(); } finally { Co = true; } }   // les exploits récompensent toujours la partie solo
  const n = EXPL.filter(e => !S.ex.includes(e.id) && e.v() >= e.but); let h = '';
  for (const e of n) { S.ex.push(e.id); const g = S.types.length ? rewards(S.own, S.last || S.types[0]).slice(-2) : []; for (const k of g) addCards({ [k]: 1 }); h += `<div class="exo"><img src="${im(e.img, 'webp')}" alt=""><p><b>Exploit : ${e.nom}</b>${g.length ? `<br>Tu gagnes ${g.map(k => C[k].nom).join(' et ')}.` : ''}</p></div>`; }
  if (n.length) save(); return h;
}
// ---- profil : nom, avatar et titre, montrés aux autres joueurs ----
const AV0 = '133', TITRE0 = 'Nouveau venu';
const avatar = k => im('f' + k, 'webp') || im(k, 'webp') || im(AV0, 'webp');   // fdr0… : visages des dresseurs
const titreDe = id => EXPL.find(e => e.id === id)?.nom || TITRE0;
const monProf = () => ({ nom: (S.pseudo || '').trim() || 'Joueur', av: im(S.avatar, 'webp') ? S.avatar : AV0, ti: S.ex.includes(S.titre) ? S.titre : '' });
// profil reçu d'un autre joueur : on ne garde que ce qui existe dans le jeu
const okProf = p => ({ nom: String(p?.nom || '').trim().slice(0, 12) || 'Joueur', av: typeof p?.av === 'string' && AVATARS().some(g => g.L.some(a => a.k === p.av)) ? p.av : AV0, ti: EXPL.some(e => e.id === p?.ti) ? p.ti : '' });
// avatars : les portraits des dresseurs (images dr0, dr1…) dès qu'ils existent, puis toutes les cartes par type
let avs = null;
const AVATARS = () => avs ||= [
  { id: 'dr', nom: 'Dresseurs', L: DRS.map(f => f.nom).map((nom, i) => ({ k: 'dr' + i, nom })) },
  ...Object.keys(T).map(t => ({ id: t, nom: T[t].nom, L: [...leadsOf(t).map(k => ({ k: String(LEAD[k].id), nom: LEAD[k].nom })), ...Object.values(C).filter(d => !d.spe && d.t[0] === t).sort((a, b) => b.pow - a.pow || a.id - b.id).flatMap(d => [{ k: String(d.id), nom: d.nom }, ...(d.rage || []).map(r => ({ k: String(r.id), nom: r.nom }))])] })),
  { id: 'n', nom: 'Neutres', L: Object.values(C).filter(d => !d.spe && d.t[0] === 'n').map(d => ({ k: String(d.id), nom: d.nom })) }
].map(g => ({ ...g, L: g.L.filter(a => im(a.k, 'webp')) })).filter(g => g.L.length);
const rond = (k, c = '') => `<img class="av ${c}" src="${avatar(k)}" alt="">`;
const badge = p => `<button class="pbadge" data-go="profil" aria-label="Mon profil">${rond(p.av)}<span><b>${esc(p.nom)}</b><small>${titreDe(p.ti)}</small></span></button>`;
let Pf = {};
function profil() {
  surDeck = null; const p = monProf(), G = AVATARS(), g = G.find(x => x.id === Pf.g) || G.find(x => x.L.some(a => a.k === p.av)) || G[0], w = S.st.win || 0, n = S.st.duel || 0, fav = Object.entries(S.wins).sort((a, b) => b[1] - a[1])[0], [l, tot] = collec(); Pf.g = g.id;
  app.innerHTML = `<div class="page">${head('Mon profil', '<button class="btn red" data-go="home">Terminé</button>')}
  <section class="carteid"><div class="grandav">${rond(p.av)}</div><div><label>Ton nom<input id="pseudo" maxlength="12" autocomplete="off" placeholder="Joueur" value="${esc(S.pseudo || '')}"></label><label>Ton titre<select id="titre"><option value="">${TITRE0}</option>${EXPL.map(e => `<option value="${e.id}" ${S.ex.includes(e.id) ? '' : 'disabled'} ${e.id === p.ti ? 'selected' : ''}>${e.nom}${S.ex.includes(e.id) ? '' : ' (à débloquer)'}</option>`).join('')}</select></label></div>
  <dl><div><dt>Duels gagnés</dt><dd>${w}<small> sur ${n}</small></dd></div><div><dt>Type favori</dt><dd>${fav && fav[1] ? T[fav[0]].nom : 'Aucun'}</dd></div><div><dt>Collection</dt><dd>${l}<small> sur ${tot}</small></dd></div><div><dt>Exploits</dt><dd>${S.ex.length}<small> sur ${EXPL.length}</small></dd></div></dl></section>
  <h3 class="st3">Choisis ton avatar</h3><div class="avtabs" role="group" aria-label="Familles d’avatars">${G.map(x => `<button class="${x === g ? 'on' : ''}" style="--c:var(--${T[x.id] ? x.id : 'n'})" data-avg="${x.id}">${x.nom}</button>`).join('')}</div>
  <div class="avs">${g.L.map(a => `<button class="${a.k === p.av ? 'on' : ''}" data-av="${a.k}" aria-pressed="${a.k === p.av}">${rond(a.k)}<span>${a.nom}</span></button>`).join('')}</div>
  <p class="intro" style="margin-top:20px">Ton profil est montré aux autres dans les duels à deux et à la table à quatre. Il est gardé avec ta partie, et le code de Sauvegarde l’emporte aussi.</p></div>`;
}
function pageExploits() {
  exploits();
  app.innerHTML = `<div class="page">${head('Exploits', `<span>${S.ex.length} / ${EXPL.length}</span>`, 'adv')}<p class="intro">Chaque exploit réussi t’offre 2 cartes. Ils comptent dans tous les modes.</p><div class="exs">${EXPL.map(e => { const ok = S.ex.includes(e.id), v = Math.min(e.v(), e.but); return `<div class="exl ${ok ? 'ok' : ''}"><img src="${im(e.img, 'webp')}" alt=""><div><b>${e.nom}</b><p>${e.txt}</p>${ok ? '<strong>Réussi</strong>' : `<div class="jauge"><span></span><b>${v}${e.pc ? ' %' : ''} / ${e.but}${e.pc ? ' %' : ''}</b><i><i style="width:${v / e.but * 100}%"></i></i></div>`}</div></div>`; }).join('')}</div></div>`;
}
// ---- code de sauvegarde, pour passer d'un appareil à l'autre ----
const enCode = o => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o))));
// ne garde d'un code reçu que ce qui existe vraiment dans le jeu
function lireCode(t) {
  const j = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.replace(/\s/g, '')), c => c.charCodeAt(0)))); if (!j || j.v !== 1) throw 0; migre(j);
  const o = (a, k) => Object.hasOwn(a, k), nb = (x, m) => Math.max(0, Math.min(m, Math.floor(+x) || 0)), cartes = (d, t) => Object.fromEntries(Object.entries(d || {}).filter(([k]) => o(C, k) && (!t || inType(k, t))).map(([k, n]) => [k, nb(n, C[k].n)]).filter(e => e[1]));
  const lead = (t, l) => o(LEAD, l) && LEAD[l].t === t ? l : leadsOf(t)[0], n = {};
  const partie = (j, max) => { const types = (Array.isArray(j?.types) ? j.types : []).filter((t, i, a) => o(T, t) && a.indexOf(t) === i), own = cartes(j?.own); return { own, types, step: nb(j?.step, max), last: types.includes(j?.last) ? j.last : types[0], wins: Object.fromEntries(types.map(t => [t, nb(j.wins?.[t], 1e6)])), leads: Object.fromEntries(types.map(t => [t, lead(t, j.leads?.[t])])), decks: Object.fromEntries(types.map(t => [t, Object.fromEntries(Object.entries(cartes(j.decks?.[t], t)).map(([k, v]) => [k, Math.min(v, own[k] || 0)]).filter(e => e[1]))])) }; };
  for (const [k, v] of Object.entries(j.st || {})) if (['win', 'parf', 'evo', 'evo3', 'ecra', 'dodo', 'ko', 'pil', 'ami', 'duel', 'rage', 'charme', 'coop'].includes(k)) n[k] = nb(v, 1e6); n.types = (Array.isArray(j.st?.types) ? j.st.types : []).filter(t => o(T, t));
  return migre({ v: 1, bl: 2, ...partie(j, FOES.length), coop: { ...partie(j.coop, DUOS.length), v2: +!!j.coop?.v2, v3: +!!j.coop?.v3, v4: +!!j.coop?.v4, v5: +!!j.coop?.v5, v6: +!!j.coop?.v6, v7: +!!j.coop?.v7, v8: +!!j.coop?.v8, v9: +!!j.coop?.v9 }, pseudo: String(j.pseudo || '').trim().slice(0, 12), avatar: im(j.avatar, 'webp') ? String(j.avatar) : undefined, titre: EXPL.some(e => e.id === j.titre) ? j.titre : '', snd: j.snd !== false, mus: j.mus !== false, tuto: true, 
    free: (Array.isArray(j.free) ? j.free : []).slice(0, 60).filter(z => z && o(T, z.t)).map(z => ({ t: z.t, lead: lead(z.t, z.lead), nom: String(z.nom || 'Deck').slice(0, 24), cards: cartes(z.cards, z.t) })), st: n, ex: (Array.isArray(j.ex) ? j.ex : []).filter(e => EXPL.some(x => x.id === e)) });
}
const sauvegarde = () => { const { duel, ...o } = S; popup(`<h3>Sauvegarde</h3><p>Ta partie reste dans ce navigateur. Copie ce code pour la retrouver sur un autre appareil.</p><textarea id="sv" readonly rows="3" aria-label="Ton code">${enCode(o)}</textarea><button class="btn red" data-x="copier">Copier mon code</button><p>Tu as déjà un code ? Colle-le ici. Il remplacera la partie de cet appareil.</p><textarea id="sv2" rows="3" aria-label="Code à charger" placeholder="Colle ton code"></textarea><div class="acts"><button class="btn" data-x="charger">Charger ce code</button><button class="btn lite" data-x="shut">Fermer</button></div>`); };
const NAVI = [
  ['home', 'Accueil', sv('<path d="M3 11 12 4l9 7M6 9v11h12V9"/>')],
  ['adv', 'Aventure', sv('<path d="M6 21V4M6 5h12l-3 4 3 4H6"/>')],
  ['decks', 'Decks', sv('<rect x="3" y="6" width="11" height="15" rx="2"/><path d="M8 3h11a2 2 0 0 1 2 2v13"/>')],
  ['quick', 'Duel', sv('<path d="M4 4l13 13M20 4 7 17M14 20l6-6M4 14l6 6"/>')],
  ...(Net.ok ? [['online', 'En ligne', sv('<circle cx="8" cy="8" r="3.5"/><circle cx="17" cy="9" r="2.8"/><path d="M2 20c0-4 3-6 6-6s6 2 6 6M16 14c3 0 6 2 6 5"/>')]] : []),
  ['rules', 'Règles', sv('<path d="M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14"/>')]
];
const somme = o => Object.values(o).reduce((a, b) => a + b, 0);
const collec = () => { const tot = Object.values(C).reduce((a, c) => a + c.n, 0), l = Object.entries(SV().own).reduce((a, [k, n]) => a + (C[k] ? n : 0), 0); return [l, tot]; };
function home() {
  D = null; shut(); const f = FOES[SV().step], neuf = !SV().types.length;
  const b = (go, t, d, c = '') => `<button class="mb ${c}" data-go="${go}">${go === 'coop' ? sv('<circle cx="8" cy="7" r="3"/><circle cx="16" cy="7" r="3"/><path d="M3 20v-3a5 5 0 0 1 9-3 5 5 0 0 1 9 3v3M9 20h6"/>') : go === 'quatre' ? sv('<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>') : (NAVI.find(n => n[0] === go) || NAVI[1])[2]}<b>${t}</b><span>${d}</span></button>`;
  app.innerHTML = `<div class="home">${badge(monProf())}<h1>PokéGwent</h1><div class="hm ${S.duel ? 'six' : ''}">${S.duel ? b('resume', 'Reprendre le duel', `Contre ${esc(S.duel.G.p[1].nom)}, manche ${S.duel.G.round}`, 'or') : ''}${b('adv', neuf ? 'Commencer l’aventure' : 'Aventure', neuf ? 'Choisis ton premier deck' : f ? `Prochain duel : ${f.nom}` : 'Terminée, bravo !', S.duel ? '' : 'or')}${Net.ok ? b('coop', 'Histoire en coop', S.coop.types.length ? S.coop.step < DUOS.length ? `Étape ${S.coop.step + 1} sur ${DUOS.length}` : 'Terminée, bravo !' : 'À deux contre deux dresseurs') : ''}${b('quick', 'Duel rapide', 'Contre l’ordinateur')}${Net.ok ? b('online', 'Duel à deux', 'En ligne, avec un code') : ''}${b('quatre', 'Table à quatre', 'Chacun pour soi ou 2 contre 2')}${b('decks', 'Decks', `${SV().types.length + S.free.length} deck${SV().types.length + S.free.length > 1 ? 's' : ''}, ${collec()[0]} cartes`)}${b('rules', 'Règles', 'Capacités, types et rangées')}</div><div class="pied"><button data-go="exploits">Exploits ${S.ex.length} / ${EXPL.length}</button><button data-x="sauver">Sauvegarde</button><button data-x="mus">Musique : ${S.mus ? 'oui' : 'non'}</button></div><small>Jeu de fan non officiel.<br>Musiques : « Lands » d’Alex-Productions, « Echoes of Valor » d’Alexander Nakarada, « Refusing the Ultimatum » d’Arthur Vyncke.</small></div>`;
}
// barre de navigation (en haut sur ordinateur, en bas sur téléphone) et titre de la page
const head = (t, x = '', k = '') => `<nav class="navi" aria-label="Menu">${NAVI.map(([g, n, i]) => `<button data-go="${g}" ${g === k ? 'class="on" aria-current="page"' : ''}>${i}<span>${n}</span></button>`).join('')}</nav><div class="top"><h2>${t}</h2>${x}</div>`;
const sousAv = k => `<div class="seg large" role="group" aria-label="Aventure"><button class="${k ? '' : 'on'}" data-go="adv">Seul</button><button class="${k ? 'on' : ''}" data-go="coop">En coop</button></div>`;
const jauge = (n, tot, t) => `<div class="jauge"><span>${t}</span><b>${n} / ${tot}</b><i><i style="width:${n / tot * 100}%"></i></i></div>`;
// choix du leader : trois portraits, et le pouvoir de celui qui est choisi
const leadRow = (t, sel, at, ouvert = () => true) => `<div class="lds" style="--c:var(--${t})">${leadsOf(t).map((k, i) => { const o = ouvert(k); return `<button class="ld ${k === sel ? 'on' : ''}" ${at(k)} ${o ? '' : 'disabled'} aria-pressed="${k === sel}"><img src="${im(LEAD[k].id, 'webp')}" alt=""><b>${LEAD[k].nom}</b>${o ? '' : `<small>${Math.min(SV().wins[t] || 0, i * 3)} / ${i * 3} victoires</small>`}</button>`; }).join('')}</div><p class="ldt"><b>${LEAD[sel].pw} :</b> ${LEAD[sel].txt}</p><p class="ldt"><b>Passif ${T[t].nom} :</b> ${T[t].pas}</p>`;
const tuile = (o) => `<button class="tu ${o.on ? 'on' : ''}" style="--c:var(--${o.t || 'n'})" ${o.at}>${o.img ? `<img src="${im(o.img, 'webp')}" alt="">` : `<i class="plus">${o.ic || '+'}</i>`}<b>${esc(o.nom)}</b>${o.sous ? `<small>${o.sous}</small>` : ''}</button>`;
function addCards(o) { for (const k in o) SV().own[k] = Math.min(C[k].n, (SV().own[k] || 0) + o[k]); }
function unlock(t) {
  if (SV().types.includes(t)) return false;
  SV().types.push(t); const P = pool(t, 1); for (const k in P) SV().own[k] = Math.max(SV().own[k] || 0, P[k]);
  SV().leads[t] = leadsOf(t)[0]; SV().decks[t] = autoDeck(t, ownPool(t)); save(); return true;
}
const ownPool = t => Object.fromEntries(Object.entries(SV().own).filter(([k, n]) => n && inType(k, t)));
const cnt = D => { let u = 0, s = 0, p = 0; for (const k in D) { if (C[k].spe) s += D[k]; else u += D[k]; p += C[k].pow * D[k]; } return { u, s, p, ok: u >= MIN_U && s <= MAX_S }; };
const leadOpen = k => leadsOf(LEAD[k].t).indexOf(k) * 3 <= (SV().wins[LEAD[k].t] || 0);

function adv() {
  if (!SV().types.length) {
    app.innerHTML = `<div class="page">${head('Choisis ton premier type', sousAv(0), 'adv')}<p class="intro">Tu reçois son deck de départ. Les autres types se gagnent en battant leurs champions.</p><div class="choose">${['plante', 'feu', 'eau'].map(t => `<button class="starter" style="--c:var(--${t})" data-start="${t}"><img src="${im({ plante: 1, feu: 4, eau: 7 }[t], 'webp')}" alt=""><h3>${T[t].nom}</h3><p>${T[t].pas}</p></button>`).join('')}</div></div>`; return;
  }
  const f = FOES[SV().step], [l, tot] = collec();
  app.innerHTML = `<div class="page">${head('Aventure', sousAv(0), 'adv')}
  ${f ? `<section class="suivant" style="--c:var(--${colT(f)})"><img src="${portrait(noDr(SV().step))}" alt=""><div><p>${f.boss ? 'Prochain champion' : 'Prochain adversaire'}</p><h3>${f.nom}</h3><q>${f.dit}</q><p class="chips"><span>${nomT(f)}</span><span>Leader ${LEAD[f.lead].nom}</span><span>${['', 'Facile', 'Moyen', 'Difficile'][f.lv]}</span></p><button class="btn red" data-foe="${SV().step}">Affronter</button></div></section>` : '<section class="suivant fini"><div><h3>Tu as battu tout le monde !</h3><p>Rejoue les duels pour finir ta collection.</p></div></section>'}
  <div class="jauges">${jauge(SV().step, FOES.length, 'Dresseurs battus')}${jauge(l, tot, 'Collection')}<button class="jb" data-go="exploits">${jauge(S.ex.length, EXPL.length, 'Exploits')}</button></div>
  <h3 class="st3">Le chemin</h3><div class="path">${FOES.map((f, i) => { const l = i > SV().step; return `<button class="foe ${f.boss ? 'boss' : ''} ${l ? 'lock' : i < SV().step ? 'done' : 'now'}" style="--c:var(--${colT(f)})" ${l ? 'disabled' : ''} data-foe="${i}"><img src="${l ? im('dos', 'webp') : portrait(noDr(i))}" alt=""><i class="no">${f.boss ? IC.heros : i + 1}</i><span><b>${l ? f.boss ? 'Champion' : 'Dresseur' : f.nom}</b>${nomT(f)}</span></button>`; }).join('')}</div></div>`;
}
const noDr = i => DRS.indexOf(FOES[i]), nomT = f => f.norm ? 'Normal' : T[f.t].nom, colT = f => f.norm ? 'n' : f.t, portrait = i => im('dr' + i, 'webp') || im(DRS[i].img, 'webp');
let pre = {};
function deckPick(title, go, extra = '') {           // choix du deck avant un duel
  if (!SV().types.includes(pre.t)) pre.t = SV().last && SV().types.includes(SV().last) ? SV().last : SV().types[0];
  const c = cnt(SV().decks[pre.t]);
  popup(`${extra}<div class="tuiles">${SV().types.map(t => { const c = cnt(SV().decks[t]); return tuile({ t, on: t === pre.t, img: LEAD[SV().leads[t]].id, nom: T[t].nom, sous: c.ok ? `Puissance ${c.p}` : 'À compléter', at: `data-pt="${t}"` }); }).join('')}</div>${c.ok ? '' : `<p class="bad">Ce deck n’est pas valable : il faut au moins ${MIN_U} Pokémon et ${MAX_S} spéciales au plus.</p>`}<div class="acts"><button class="btn red" data-x="go" ${c.ok ? '' : 'disabled'}>Combattre</button><button class="btn lite" data-x="modif">Modifier ce deck</button><button class="btn lite" data-x="shut">Annuler</button></div>`, 'duelbox');
  pre.again = () => deckPick(title, go, extra); pre.go = () => { SV().last = pre.t; go({ type: pre.t, lead: SV().leads[pre.t], cards: flat(SV().decks[pre.t]), nom: 'Toi' }); };
}
const foePick = i => { const f = FOES[i]; deckPick('Avec quel deck ?', d => start([d, { type: f.t, lead: f.lead, nom: f.nom, av: im('dr' + noDr(i), 'webp') ? 'dr' + noDr(i) : String(f.img), cards: flat(deckDe(f)) }], { mode: 'adv', foe: i, lv: f.lv }), `<div class="face" style="--c:var(--${colT(f)})"><img src="${portrait(noDr(i))}" alt=""><div><h2>${f.nom}</h2><p>« ${f.dit} »</p><p class="chips"><span>${nomT(f)}</span><span>${['', 'Facile', 'Moyen', 'Difficile'][f.lv]}</span></p><p><b>${LEAD[f.lead].nom} :</b> ${LEAD[f.lead].txt}</p><p><b>Passif${f.norm ? ' ' + T[f.t].nom : ''} :</b> ${T[f.t].pas}</p></div></div><h3>Avec quel deck ?</h3>`); };

// ---- duel rapide ----
let Q = { a: 'feu', b: 'eau', la: 'hooh', lb: 'kyogre', lv: 2 };
const leadBtn = (k, on, at, lock) => `<button class="lead ${on ? 'on' : ''} ${lock ? 'lock' : ''}" style="--c:var(--${LEAD[k].t})" ${at} ${lock ? 'disabled' : ''} aria-pressed="${!!on}"><img src="${im(LEAD[k].id, 'webp')}" alt=""><span><b>${LEAD[k].nom}</b>${lock || LEAD[k].pw + ' : ' + LEAD[k].txt}</span></button>`;
// mon deck pour un duel libre : Q.d = numéro d'un deck libre, sinon deck tout prêt du type Q.a
const myFree = () => Q.d != null && S.free[Q.d] ? S.free[Q.d] : null;
const monDeck = () => myFree() || { t: Q.a, lead: Q.la, cards: autoDeck(Q.a, pool(Q.a, 3)) };
function choixDeck() {
  const z = myFree(), t = z ? z.t : Q.a;
  return `<div class="panneau"><h3>Ton deck</h3><div class="tuiles">${S.free.map((f, i) => tuile({ t: f.t, on: z === f, img: LEAD[f.lead].id, nom: f.nom, sous: freeOk(f) ? 'Deck libre' : 'À compléter', at: `data-q="d:${i}" ${freeOk(f) ? '' : 'disabled'}` })).join('')}${Object.keys(T).map(x => tuile({ t: x, on: !z && x === t, img: LEAD[leadsOf(x)[0]].id, nom: T[x].nom, sous: 'Tout prêt', at: `data-q="a:${x}"` })).join('')}${tuile({ nom: S.free.length ? 'Mes decks' : 'Créer', at: 'data-go="libres"' })}</div>${z ? `<p class="ldt"><b>${LEAD[z.lead].nom}, ${LEAD[z.lead].pw} :</b> ${LEAD[z.lead].txt}</p><p class="ldt"><b>Passif ${T[t].nom} :</b> ${T[t].pas}</p><button class="btn" data-x="edit:${Q.d}">Modifier ce deck</button>` : leadRow(t, Q.la, k => `data-q="la:${k}"`)}</div>`;
}
function quick() {
  const h = Q.b === '?';
  app.innerHTML = `<div class="page avecbarre">${head('Duel rapide', '', 'quick')}<div class="two">${choixDeck()}<div class="panneau"><h3>Ton adversaire</h3><div class="tuiles">${tuile({ on: h, ic: '?', nom: 'Hasard', sous: 'Surprise', at: 'data-q="b:?"' })}${Object.keys(T).map(x => tuile({ t: x, on: x === Q.b, img: LEAD[leadsOf(x)[0]].id, nom: T[x].nom, sous: 'Tout prêt', at: `data-q="b:${x}"` })).join('')}</div>${h ? '<p class="ldt">Le type et le leader adverses seront tirés au sort.</p>' : leadRow(Q.b, Q.lb, k => `data-q="lb:${k}"`)}</div></div>
  <div class="barre"><div class="seg" role="group" aria-label="Difficulté">${['Facile', 'Normal', 'Difficile'].map((n, i) => `<button class="${Q.lv === i + 1 ? 'on' : ''}" data-q="lv:${i + 1}">${n}</button>`).join('')}</div><button class="btn red" data-x="quick">Lancer le duel</button></div></div>`;
}
const advers = () => { const t = Q.b === '?' ? pick(Object.keys(T)) : Q.b; return full(t, Q.b === '?' ? pick(leadsOf(t)) : Q.lb, 'Adversaire'); };
const full = (t, lead, nom) => ({ type: t, lead, nom, cards: flat(autoDeck(t, pool(t, 3))) });

// ---- decks ----
// B.i : numéro du deck libre en cours d'édition, ou null pour les decks de l'aventure
const cur = () => B.i != null ? S.free[B.i] : { t: B.t, get lead() { return SV().leads[B.t]; }, set lead(v) { SV().leads[B.t] = v; }, get cards() { return SV().decks[B.t]; }, set cards(v) { SV().decks[B.t] = v; } };
const have = k => B.i != null ? C[k].n : SV().own[k] || 0;
const freeOk = z => cnt(z.cards).ok;
const toPlay = (z, nom) => ({ type: z.t, lead: z.lead, nom, cards: flat(z.cards) });
const sousmenu = k => `<div class="seg large" role="group" aria-label="Decks"><button class="${k === 'decks' ? 'on' : ''}" data-go="decks" ${S.types.length ? '' : 'disabled'}>Aventure</button><button class="${k === 'decksco' ? 'on' : ''}" data-go="decksco">Coop</button><button class="${k === 'libres' ? 'on' : ''}" data-go="libres">Decks libres</button></div>`;
function libres() {
  B.i = null;
  app.innerHTML = `<div class="page">${head('Decks', sousmenu('libres'), 'decks')}<p class="intro">Ici, toutes les cartes et tous les leaders sont débloqués. Ces decks servent au duel à deux et au duel rapide.</p><div class="frees">${S.free.map((z, i) => { const c = cnt(z.cards), tete = Object.keys(z.cards).filter(k => !C[k].spe).sort((a, b) => C[b].pow - C[a].pow).slice(0, 5); return `<article class="free" style="--c:var(--${z.t})"><div class="ent"><img src="${im(LEAD[z.lead].id, 'webp')}" alt=""><div><h3>${esc(z.nom)}</h3><p>${T[z.t].nom}, ${LEAD[z.lead].nom}</p></div></div><div class="mains">${tete.map(k => card(k, { tag: 'div' })).join('')}</div><p class="${c.ok ? '' : 'non'}">${c.ok ? `${c.u} Pokémon, ${c.s} spéciales, puissance ${c.p}` : `À compléter : ${c.u} Pokémon sur ${MIN_U}, ${c.s} spéciales`}</p><div class="acts"><button class="btn red" data-x="jouer:${i}" ${c.ok ? '' : 'disabled'}>Jouer</button><button class="btn" data-x="edit:${i}">Modifier</button><button class="btn ico" data-x="copie:${i}" aria-label="Copier ce deck" title="Copier">${IC.copie}</button><button class="btn ico" data-x="suppr:${i}" aria-label="Supprimer ce deck" title="Supprimer">${sv('<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6"/>')}</button></div></article>`; }).join('')}<button class="free nouveau" data-x="neuf"><i>+</i><b>Nouveau deck</b><span>Tu pars d’un deck complet, puis tu changes ce que tu veux.</span></button></div></div>`;
}
const neuf = () => popup(`<h3>Quel type pour ce deck ?</h3><div class="tabs" style="justify-content:center">${Object.keys(T).map(t => `<button class="tab on" style="--c:var(--${t})" data-x="cree:${t}">${T[t].nom}</button>`).join('')}</div><button class="btn lite" data-x="shut">Annuler</button>`);
let B = {};
// toutes les cartes du deck à la suite, rangée par rangée
function bande(z, c) {
  const dk = z.cards, L = Object.keys(dk), g = [...RS.map(r => [r, ROW[r], L.filter(k => C[k].row === r)]), ['spe', 'Spéciales', L.filter(k => C[k].spe)]];
  const etat = c.u < MIN_U ? `Encore ${MIN_U - c.u} Pokémon` : c.s > MAX_S ? `${c.s - MAX_S} spéciale${c.s - MAX_S > 1 ? 's' : ''} en trop` : 'Deck prêt';
  const bt = (x, n, ic, off) => `<button class="btn" data-x="${x}" ${off ? 'disabled' : ''} aria-label="${n}" title="${n}">${sv(ic)}<span>${n}</span></button>`;
  return `<div class="tete"><strong class="etat ${c.ok ? 'ok' : ''}">${etat}</strong><span class="nbs"><span><b>${c.u}</b> Pokémon</span><span><b>${c.s}</b> / ${MAX_S} spéciales</span></span><span class="pt">Puissance <b>${c.p}</b></span><span class="outils">${bt('defaire', 'Annuler', '<path d="M8 5 3 10l5 5M3 10h11a6 6 0 0 1 0 12h-3"/>', !B.undo?.length)}${bt('auto', 'Composer', '<path d="M4 20 15 9M17 3v5M14.5 5.5h5M20 11v4M18 13h4M9 3v3M7.5 4.5h3"/>')}${bt('vider', 'Vider', '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>', !L.length)}</span></div><div class="suite">${g.map(([r, n, ks]) => ks.length ? `<div class="grp"><span class="gt" title="${n}">${r === 'spe' ? IC.explose : IC[r]}<b>${ks.reduce((a, k) => a + dk[k], 0)}</b></span>${ks.sort((a, b) => C[b].pow - C[a].pow || C[a].id - C[b].id).map(k => card(k, { cls: k === B.neuve ? 'pop' : '', at: `data-rm="${k}" title="Retirer ${C[k].nom}"`, qt: dk[k] > 1 ? '×' + dk[k] : '' })).join('')}</div>` : '').join('') || '<p>Ton deck est vide. Ajoute des cartes avec le bouton +.</p>'}</div>`;
}
// ordinateur : la bande est grande en haut de page, puis se resserre sur une ligne quand on défile.
// La marge compense la différence de hauteur, pour que la page ne saute pas.
const collee = () => innerWidth > 760 && $('#seuil')?.getBoundingClientRect().bottom < 0;
function poser() {
  const b = $('#bande'); if (!b) return; b.classList.remove('mini'); b.style.marginBottom = '';
  if (collee()) {
    const H = b.offsetHeight, m = parseFloat(getComputedStyle(b).marginBottom); b.classList.add('mini');
    const z = b.querySelector('.suite'), g = z.querySelectorAll('.grp').length, n = z.querySelectorAll('.card').length;
    if (n) for (const h of [104, 92, 80]) { const w = h * .75, pas = Math.min(w + 7, (z.clientWidth - 10 - g * (w + 52)) / Math.max(1, n - g)); z.style.setProperty('--hb', h + 'px'); z.style.setProperty('--pas', pas - w + 'px'); if (pas >= 42) break; }
    b.style.marginBottom = m + H - b.offsetHeight + 'px';
  }
  document.documentElement.style.setProperty('--bh', b.offsetHeight + 'px');
}
addEventListener('scroll', () => { const b = $('#bande'); if (b && b.classList.contains('mini') !== !!collee()) poser(); }, { passive: true });
addEventListener('resize', poser);
// panneau de lecture à droite (ordinateur)
const lire = k => k ? `${card(k, { tag: 'div' })}<h3 style="margin:12px 0 4px">${C[k].nom}</h3>${desc(k)}` : bilan();
function bilan() {
  const dk = cur().cards, U = Object.keys(dk).filter(k => !C[k].spe), tot = r => U.filter(k => C[k].row === r).reduce((a, k) => [a[0] + dk[k], a[1] + dk[k] * C[k].pow], [0, 0]), max = Math.max(1, ...RS.map(r => tot(r)[1])), ab = {};
  for (const k of U) if (C[k].ab) ab[C[k].ab] = (ab[C[k].ab] || 0) + dk[k];
  return `<h3>Ton deck</h3><div class="bil">${RS.map(r => { const [n, p] = tot(r); return `<div><i class="ri r">${IC[r]}</i><span>${ROW[r]}<small>${n} carte${n > 1 ? 's' : ''}</small></span><b>${p}</b><em><i style="width:${p / max * 100}%"></i></em></div>`; }).join('')}</div><h4>Capacités</h4><div class="bab">${Object.entries(ab).sort((a, b) => b[1] - a[1]).map(([a, n]) => `<span><i class="ri a">${IC[a]}</i>${AB[a][0]}${n > 1 ? ` ×${n}` : ''}</span>`).join('') || 'Aucune pour l’instant.'}</div><p class="aide">Survole une carte pour la lire. Clique dans la collection pour l’ajouter, ou dans la bande du haut pour la retirer.</p>`;
}
const cle = () => B.i != null ? 'f' + B.i : (Co ? 'c' : '') + B.t;
function decks() {
  const libre = B.i != null; if (!libre) { if (!SV().types.length) return Co ? coop() : libres(); if (!SV().types.includes(B.t)) B.t = SV().last && SV().types.includes(SV().last) ? SV().last : SV().types[0]; }
  const z = cur(), t = z.t; if (B.cle !== cle()) { B.cle = cle(); B.undo = []; B.q = ''; B.r = ''; B.seul = B.loin = false; }
  const ordre = Object.keys(T).sort((a, b) => SV().types.includes(b) - SV().types.includes(a));
  app.innerHTML = `<div class="page edit">${libre ? head(`<label class="nomd"><input id="nomd" maxlength="24" value="${esc(z.nom)}" autocomplete="off" aria-label="Nom du deck">${sv('<path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/>')}</label>`, '<button class="btn red" data-go="libres">Terminé</button>', 'decks') : head(Co ? 'Decks coop' : 'Decks', sousmenu(Co ? 'decksco' : 'decks'), 'decks') + `<div class="tuiles types">${ordre.map(x => { const o = SV().types.includes(x); return tuile({ t: x, on: x === t, img: o ? LEAD[SV().leads[x]].id : 'dos', nom: T[x].nom, sous: o ? cnt(SV().decks[x]).ok ? 'Prêt' : 'À compléter' : 'À débloquer', at: `data-bt="${x}" ${o ? '' : 'disabled'}` }); }).join('')}</div>`}
  <details class="chef" ${B.chef ? 'open' : ''}><summary><img src="${im(LEAD[z.lead].id, 'webp')}" alt=""><span><b>${LEAD[z.lead].nom}, ${LEAD[z.lead].pw}</b><small>${LEAD[z.lead].txt}</small></span><em>Leader</em></summary>${leadRow(t, z.lead, k => `data-ld="${k}"`, k => libre || leadOpen(k))}</details>
  <div id="seuil"></div><section class="bande" id="bande" style="--c:var(--${t})" aria-label="Cartes du deck"></section>
  <div class="build"><div><div class="filtres"><div class="seg" role="group" aria-label="Famille">${[['tout', 'Tout'], ['type', T[t].nom], ['n', 'Neutres'], ['spe', 'Spéciales']].map(([a, b]) => `<button data-bf="${a}">${b}</button>`).join('')}</div><div class="seg icos" role="group" aria-label="Rangée">${RS.map(r => `<button data-br="${r}" aria-label="${ROW[r]}" title="${ROW[r]}">${IC[r]}</button>`).join('')}</div><input id="bq" type="search" placeholder="Chercher" aria-label="Chercher un nom ou un effet" autocomplete="off"></div>
  <div class="opts"><span id="nbc"></span><button data-bo="seul">Dans mon deck</button>${libre ? '' : '<button data-bo="loin">À gagner</button>'}<select id="btri" aria-label="Trier"><option value="num">Par famille</option><option value="force">Par force</option><option value="cap">Par capacité</option></select></div><div class="grid" id="grille"></div></div><div class="list" id="bi">${lire()}</div></div></div>`;
  $('#bq').value = B.q || ''; $('#btri').value = B.tri || 'num'; majBande(); majGrille();
}
function majBande() {
  const z = cur(), b = $('#bande'), x = b.querySelector('.suite')?.scrollLeft || 0; b.innerHTML = bande(z, cnt(z.cards));
  const s = b.querySelector('.suite'); s.scrollLeft = x; if (B.neuve) b.querySelector(`[data-rm="${B.neuve}"]`)?.scrollIntoView({ block: 'nearest', inline: 'center' }); B.neuve = null;
  poser(); if ($('#bi .bil')) $('#bi').innerHTML = lire();
}
const sansAcc = x => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function majGrille() {
  const z = cur(), f = B.f || 'tout', q = sansAcc((B.q || '').trim()), texte = d => sansAcc(d.nom + ' ' + (d.spe ? d.txt : d.ab ? AB[d.ab][0] : '') + ' ' + (d.row ? ROW[d.row] : ''));
  const L = Object.keys(C).filter(k => { const d = C[k]; return inType(k, z.t) && (f === 'tout' || (f === 'spe' ? d.spe : f === 'n' ? d.t.includes('n') && !d.spe : !d.t.includes('n'))) && (!B.r || d.row === B.r) && (!B.seul || z.cards[k]) && (B.i != null || B.loin || have(k)) && (!q || texte(d).includes(q)); });
  // par famille : les évolutions se suivent, dans l'ordre de la première forme
  const rac = k => { while (C[k].evo) k = C[k].evo; return k; }, grp = k => C[k].spe ? 3 : C[k].t.includes('n') ? C[k].ami?.includes(z.t) ? 1 : 2 : 0;
  L.sort((a, b) => B.tri === 'force' ? !!C[a].spe - !!C[b].spe || C[b].pow - C[a].pow || C[a].id - C[b].id : B.tri === 'cap' ? (C[a].ab ? 0 : C[a].spe ? 2 : 1) - (C[b].ab ? 0 : C[b].spe ? 2 : 1) || (C[a].ab < C[b].ab ? -1 : C[a].ab > C[b].ab ? 1 : C[b].pow - C[a].pow) : grp(a) - grp(b) || C[rac(a)].id - C[rac(b)].id || C[a].pow - C[b].pow || 0);
  // un titre à chaque changement de groupe
  const nomG = k => B.tri === 'force' ? C[k].spe ? 'Spéciales' : 'Force ' + C[k].pow : B.tri === 'cap' ? C[k].ab ? C[k].ab : C[k].spe ? 'Spéciales' : 'Sans capacité' : ['Type ' + T[z.t].nom, 'Neutres, idéals avec ' + T[z.t].nom, 'Neutres', 'Spéciales'][grp(k)];
  const nomC = d => d.spe ? d.meteo ? 'Météo' : d.boost ? 'Boost' : 'Spéciale' : d.ab ? AB[d.ab][0] : 'Sans capacité';
  let av = ''; $('#grille').innerHTML = L.map(k => { const g = nomG(k), t = g === av ? '' : `<h3 class="sep">${AB[g] ? `<i class="ri a">${IC[g]}</i><span>${AB[g][0]}<small>${AB[g][1]}</small></span>` : g}</h3>`; av = g; return t + `<div class="cel" data-c="${k}">${card(k, { at: `data-add="${k}"` })}<span class="cap ${C[k].ab || C[k].spe ? '' : 'non-cap'}">${nomC(C[k])}</span><div class="pas"><button data-x="chg:${k}:-1" aria-label="Retirer ${C[k].nom}">−</button><b></b><button data-x="chg:${k}:1" aria-label="Ajouter ${C[k].nom}">+</button></div></div>`; }).join('') || `<p class="sep">${B.seul ? 'Aucune carte de ton deck ne correspond.' : 'Aucune carte ne correspond. Change les filtres ou la recherche.'}</p>`;
  $('#nbc').textContent = `${L.length} carte${L.length > 1 ? 's' : ''}`; $$('[data-bo]').forEach(b => { b.classList.toggle('on', !!B[b.dataset.bo]); b.setAttribute('aria-pressed', !!B[b.dataset.bo]); });
  $$('[data-bf]').forEach(b => b.classList.toggle('on', b.dataset.bf === f)); $$('[data-br]').forEach(b => b.classList.toggle('on', b.dataset.br === B.r)); majNb();
}
function majNb() { const dk = cur().cards; $$('.cel').forEach(e => { const k = e.dataset.c, h = have(k), n = dk[k] || 0, [m, p] = e.querySelectorAll('.pas button'); e.classList.toggle('dans', n > 0); e.classList.toggle('loin', !h); e.querySelector('.pas b').textContent = h ? `${n} / ${h}` : 'À gagner'; m.disabled = !n; p.disabled = n >= h; }); }
const memo = () => { (B.undo ||= []).push(JSON.stringify(cur().cards)); if (B.undo.length > 60) B.undo.shift(); };
function change(k, d) {
  const dk = cur().cards, n = (dk[k] || 0) + d; if (n < 0 || n > have(k)) return;
  memo(); if (n) dk[k] = n; else delete dk[k]; if (d > 0) B.neuve = k; save(); snd('play'); majBande(); majNb();
}
function remplace(c) { memo(); cur().cards = c; save(); majBande(); majNb(); }
let ongl = 'bases';
const MECA = {
  combat: () => `<b>La rage :</b> une rangée mise en rage le reste jusqu’à la fin de la manche. Tous ses berserkers, déjà posés ou à venir, changent de forme : Riolu à ${C[447].pow} devient Lucario à ${C[447].rage[0].pow}. Férosinge peut même enrager deux fois. En Contact, un Pokémon enragé ignore la Grêle.`,
  fee: () => '<b>Le charme :</b> certaines cartes donnent un cœur à un Pokémon adverse. Au 2e cœur, il rejoint ton camp avec toute sa puissance. Pour protéger le tien, fais-le évoluer ou reprends-le avec Rappel. Les Légendaires résistent.',
  glace: () => '<b>La Grêle :</b> elle ne touche que la rangée Contact, mais des deux côtés. Tes Pokémon Glace y gagnent +2, les autres tombent à 1. Zénith fait tout disparaître : garde de quoi la relancer.',
  tenebres: () => '<b>La ruse :</b> une carte en Embuscade se pose face cachée et ne compte pas encore. L’adversaire se croit devant, il passe, et elle se retourne avec +4. Racket prend une carte de sa main contre ta plus faible, et tes espions t’en montrent une.',
  acier: () => '<b>La forteresse :</b> un bouclier annule une attaque entière, l’armure absorbe les dégâts petit à petit. Forge rapporte bien plus sur un Pokémon protégé : pose d’abord ton blindé, puis forge. Métang et Métalosse vont chercher leur pré-évolution jusque dans ton deck.',
  psy: () => '<b>L’esprit :</b> tu joues avec le temps et l’espace. La Distorsion renverse une rangée des deux côtés : joues-y tes petits Pokémon, l’adversaire regrettera ses gros. La Télékinésie arrache un Pokémon à sa rangée doublée ou l’envoie dans la météo. Une Prescience frappe plus tard, mais elle part aussi quand tu passes : elle n’est jamais perdue.',
  roche: () => '<b>Les Rochers :</b> ton premier Pokémon Roche dans une rangée y dresse un Rocher (3), et il reste jusqu’à la fin du duel. Occupe les trois rangées dès la première manche : tu commenceras les suivantes avec de l’avance. Les Fossiles reviennent une fois tout seuls, joue-les tôt.',
  insecte: () => '<b>L’essaim :</b> chaque Insecte amène sa Larve (2). Seules, elles ne valent rien ; à dix, Nuée, Appel d’Ordre et les rangées doublées les rendent énormes. Un Cocon va chercher son évolution dans le deck : laisse-le éclore. Méfie-toi de la météo et de tout ce qui frappe une rangée entière.',
  vol: () => '<b>Le ciel est libre :</b> tes Pokémon Vol vont où tu veux. Fuis la météo, ouvre une rangée vide pour gagner +2, ou empile-les là où ta rangée est doublée. Formation récompense un terrain occupé partout, Altitude protège celui qui reste seul.',
  poison: () => '<b>Les doses :</b> chaque dose retire 2 et reste sur le Pokémon. À la 3e, il est K.O., même s’il était énorme. Vise toujours le même, puis laisse la contagion finir la rangée. Un bouclier arrête une dose, et les Légendaires y sont insensibles.',
  sol: () => '<b>Sous terre :</b> un Pokémon Enfoui ne compte pas tout de suite, mais il t’attend au début de la manche suivante avec +5. Tu peux donc perdre une manche en préparant la prochaine. Pose Sables Mouvants tôt : tout ce qui arrive en face s’enlise.',
  spectre: () => '<b>La défausse :</b> elle travaille pour toi. Hantise renforce une rangée tant que la carte y repose, Cortège y compte ses semblables, et un Revenant en ressort la première fois. Dès le début du combat, change donc les cartes que tu veux y envoyer. Attention : Soin et Rayon Spectral en retirent des cartes, donc aussi leurs bonus.'
};
function rules() {
  const ex = a => Object.values(C).filter(d => d.ab === a).sort((x, y) => y.pow - x.pow).slice(0, 3);
  const P = {
    bases: () => `<div class="sheet"><div><h3>Le but</h3><p>Avoir plus de puissance que l’adversaire à la fin de la manche. Il faut gagner 2 manches. Tu commences avec 10 cartes, et tu n’en pioches presque plus ensuite : ne dépense pas tout dès la première manche !</p></div>
  <div><h3>Ton tour</h3><ol><li>Joue une carte : glisse-la sur le plateau, ou clique-la deux fois.</li><li>Ou utilise ton leader, une seule fois par duel.</li><li>Ou passe : tu ne joues plus jusqu’à la fin de la manche, et l’adversaire peut continuer.</li></ol></div>
  <div><h3>Lire une carte</h3><ul class="leg">${RS.map(r => `<li><i class="ri r">${IC[r]}</i>Icône dorée : il se pose en rangée ${ROW[r]}.</li>`).join('')}<li><i class="ri a">${IC.tir}</i>Icône claire : sa capacité.</li><li><i class="ri e">${IC.evo}</i>Icône verte : il évolue depuis un autre Pokémon.</li></ul></div>
  <div><h3>L’évolution</h3><p>Pose Salamèche, puis Reptincel : Salamèche évolue. Reptincel garde sa puissance, ajoute celle de Salamèche et gagne +${EVO_BONUS}. C’est très fort, mais tout est sur une seule carte : gare à la météo et à Explosion. Si le petit est un espion parti chez l’adversaire, comme Doudouvet, il quitte son camp et l’évolution gagne +${EVO_BONUS}.</p></div>
  <div><h3>À quatre</h3><p>Le terrain est coupé en quatre quarts, et chacun joue à son tour. Une carte d’attaque te fait choisir qui viser. La météo et Explosion touchent tout le monde.</p><p><b>Chacun pour soi :</b> 3 manches, avec 3, 2, 1 ou 0 points selon ta place. Les passifs « manche gagnée » servent au 1er, et « manche perdue » aux deux derniers.</p><p><b>2 contre 2 :</b> les alliés additionnent leur puissance, et tu peux doubler une rangée de ton allié. Il faut gagner 2 manches.</p></div>
  <div><h3>L’histoire en coop</h3><p>Avec un ami, tu affrontes les dresseurs deux par deux, en 2 contre 2. Tes cartes, tes decks et ta progression y sont séparés de l’aventure en solo. Chaque victoire vous rapporte 5 cartes chacun.</p></div>
  <div><h3>L’aventure</h3><p>Chaque victoire rapporte 5 cartes : 3 du type de ton deck et 2 autres. Battre un champion d’un nouveau type débloque son deck de départ. Trois puis six victoires avec un type débloquent ses autres leaders.</p></div></div>`,
    capa: () => `<div class="regs">${Object.keys(AB).filter(a => ex(a).length).map(a => `<article><i class="ri a">${IC[a]}</i><div><h3>${AB[a][0]}</h3><p>${AB[a][1]}</p></div><div class="ex">${ex(a).map(d => `<img src="${src(d)}" alt="${d.nom}" title="${d.nom}">`).join('')}</div></article>`).join('')}</div>`,
    types: () => `<div class="rty">${Object.keys(T).map(t => `<article style="--c:var(--${t})"><h3>${T[t].nom}</h3><p><b>Passif :</b> ${T[t].pas}</p>${MECA[t] ? `<p>${MECA[t]()}</p>` : ''}<ul>${leadsOf(t).map(k => `<li><img src="${im(LEAD[k].id, 'webp')}" alt=""><div><b>${LEAD[k].nom}, ${LEAD[k].pw}</b><br>${LEAD[k].txt}</div></li>`).join('')}</ul></article>`).join('')}</div>`,
    spe: () => `<div class="regs sp">${Object.keys(SPE).map(k => `<article><img src="${im(k, 'webp')}" alt=""><div><h3>${SPE[k].nom}</h3>${SPE[k].t ? `<small>Type ${T[SPE[k].t[0]].nom} seulement</small>` : ''}<p>${SPE[k].txt}</p></div></article>`).join('')}</div>`
  };
  app.innerHTML = `<div class="page">${head('Règles', `<div class="seg large" role="group" aria-label="Chapitres">${[['bases', 'Bases'], ['capa', 'Capacités'], ['types', 'Types'], ['spe', 'Spéciales']].map(([a, n]) => `<button class="${a === ongl ? 'on' : ''}" data-rg="${a}">${n}</button>`).join('')}</div>`, 'rules')}${P[ongl]()}</div>`;
}

// ---- duel ----
// D = {G, me (0/1), ctx, sel, log, busy}. Le joueur local est toujours affiché en bas.
let D = null, X = null, tk = 0;   // X : table à quatre (table.js)
function start(ds, ctx, seed = Math.random() * 2 ** 31 | 0, me = 0) {
  const G = E.create(ds, seed); G.p.forEach((p, i) => { p.av = ds[i].av || (i === me ? monProf().av : null); }); D = { G, me, ctx, sel: null, log: [], busy: false, mull: true, id: ++tk }; if (!ctx.net) aiMull(G, 1);
  draw(); mull();
}
function mull(s = [], last) {
  popup(`${S.tuto ? '' : `<div class="note"><strong>Ton premier duel.</strong> Le plus de puissance gagne la manche, et il faut 2 manches. Tes 10 cartes doivent durer tout le duel : si une manche est mal partie, passe et garde tes cartes pour la suite. Pose un Pokémon avant son évolution pour le renforcer.</div>`}<h3>Tu peux changer 2 cartes</h3><p>Clique celles que tu veux ${D.G.p[D.me].type === 'spectre' ? 'envoyer dans ta défausse (passif Spectre)' : 'remettre dans ton deck'}.</p><div class="grid">${D.G.p[D.me].hand.map(c => card(c.k, { cls: s.includes(c.u) ? 'sel' : '', at: `data-mu="${c.u}"` })).join('')}</div><div id="mi" style="max-width:480px;min-height:60px">${last ? `<strong>${C[last].nom}</strong>${desc(last)}` : ''}</div><button class="btn red" data-x="mull">${s.length ? `Changer ${s.length} carte${s.length > 1 ? 's' : ''}` : 'Garder ma main'}</button>`); D.ms = s;
}
function mullOk() {
  if (D.ctx.net) { D.mine = D.ms; Net.send({ t: 'mull', us: D.ms }); popup('<h3>On attend ton adversaire…</h3>'); return mullNet(); }
  E.mulligan(D.G, 0, D.ms); go1();
}
function mullNet() { if (!D.mine || !D.theirs) return; const z = [D.mine, D.theirs]; E.mulligan(D.G, 0, z[D.me]); E.mulligan(D.G, 1, z[1 - D.me]); go1(); }
function go1() { D.mull = false; S.tuto = true; shut(); draw(); say(D.G.ev); D.G.ev = []; toast(D.G.turn === D.me ? 'C’est toi qui commences' : `${D.G.p[1 - D.me].nom} commence`); keep(); next(); for (const m of D.wait || []) netAct(m); D.wait = null; }
const keep = () => { if (D.ctx.net) return; S.duel = D.G.over ? null : { G: D.G, ctx: D.ctx, log: D.log }; save(); };
function resume() { const z = S.duel; if (!z) return home(); D = { G: z.G, me: 0, ctx: z.ctx, log: z.log, sel: null, id: ++tk }; draw(); if (D.G.fin) endRound(); else next(); }
function next() { const G = D.G, id = D.id; if (G.fin) return setTimeout(() => D?.id === id && endRound(), 1100); if (G.over || G.turn === D.me || D.ctx.net) return; setTimeout(() => { if (D?.id === id && !G.fin && G.turn !== D.me) doAct(aiMove(G, D.ctx.lv)); }, 800); }
const Z = () => D || X;     // duel en cours, ou table à quatre
const nm = i => i === Z().me ? 'Tu' : Z().G.p[i].nom, vb = (i, a, b) => `${nm(i)} ${i === Z().me ? a : b}`;
// perte réelle d'un Pokémon touché. Les dégâts passent avant les boosts : doublé, il perd le double
const perte = e => e.vr == null ? ` : −${e.n}` : e.pv ? '' : e.ko ? ` : −${e.vr}` : !e.vr ? ', sans effet visible' : ` : −${e.vr}` + (e.vr > e.n && e.vr % e.n === 0 ? ` (${e.n}, ${e.vr === 2 * e.n ? 'doublé' : '×' + e.vr / e.n} par son boost)` : '');
function say(ev) {
  const moi = Z().me; for (const e of ev) { if (e.t === 'ko' && e.i !== moi) st('ko'); if (e.i === moi && e.t === 'evo') { st('evo'); if (C[e.de].evo) st('evo3'); } if (e.i === moi && e.t === 'pillage') st('pil'); if (e.i === moi && e.t === 'rage') st('rage'); if (e.i === moi && e.t === 'charme') st('charme'); }
  const out = [];
  for (const e of ev) {
    const n = e.k && C[e.k].nom, toi = Z().me;
    if (e.t === 'play' && e.i !== toi && ev.some(x => x.t === 'cache')) { out.push(`${nm(e.i)} pose une carte cachée…`); continue; }
    if (e.t === 'play') Z().log.unshift(vb(e.i, 'joues', 'joue') + ' ' + n);
    if (e.t === 'pass') out.push(e.vide ? vb(e.i, 'n’as plus de cartes', 'n’a plus de cartes') : vb(e.i, 'passes', 'passe'));
    if (e.t === 'tir') { const m = `${e.futur ? 'La prescience de ' : ''}${e.lead ? LEAD[Z().G.p[e.i].lead].pw : n} touche ${C[e.k2].nom}${perte(e)}`; e.lead ? Z().log.unshift(m) : out.push(m); }
    if (e.t === 'duel') out.push(`Duel : ${n} contre ${C[e.k2].nom} !`);
    if (e.t === 'poison') out.push(`${C[e.k2].nom} est empoisonné`);
    if (e.t === 'gel' && !e.rg) out.push(`${C[e.k2].nom} est gelé !`); else if (e.t === 'gel' && ev.find(x => x.t === 'gel') === e) out.push(`La rangée ${ROW[e.rg]} gèle !`);
    if (e.t === 'cache' && e.i === toi) out.push('Embuscade tendue : elle se retournera quand un adversaire passera');
    if (e.t === 'embuscade') { out.push(`Embuscade ! ${n} se retourne et gagne +4`); snd('lead'); }
    if (e.t === 'blinde') out.push(`Passif Acier : ${n} gagne +${e.n} et un bouclier`);
    if (e.t === 'forge') out.push(`${n} forge ${C[e.k2].nom} : +${e.n}`);
    if (e.t === 'vu' && e.i === toi) out.push(`Tu as vu dans sa main : ${n}`);
    if (e.t === 'racket') out.push(e.i === toi ? `Racket : tu prends ${C[e.k2].nom} et tu laisses ${C[e.k3].nom}` : e.o === toi ? `${n} te vole ${C[e.k2].nom} et te laisse ${C[e.k3].nom}` : `${n} rackette ${nm(e.o)}`);
    if (e.t === 'tempete') out.push(e.n ? `${n} : la tempête souffle déjà, 1 carte piochée` : `${n} soulève une Tempête de sable !`);
    if (e.t === 'cauchemar' && ev.find(x => x.t === 'cauchemar') === e) out.push(`La rangée ${ROW[e.rg]} s’endort…`);
    if (e.t === 'temps') out.push(`${e.ca ? 'La carte cachée' : n} retourne sous le deck`);
    if (e.t === 'echange') out.push(`Échange : ${C[e.k2].nom} contre ${n} !`);
    if (e.t === 'telek') { if (!e.vent) out.push(`${n} déplace ${C[e.k2].nom}${e.rg ? ' en ' + ROW[e.rg] : ''}${perte(e)}`); else if (ev.find(x => x.vent) === e) out.push(`La rangée est soufflée vers ${ROW[e.rg]} !`); }
    if (e.t === 'premo') out.push(`Passif Psy : ${n} était attendu, −5`);
    if (e.t === 'distord') out.push(`Distorsion en ${ROW[e.rg]} : les faibles deviennent forts !`);
    if (e.t === 'teleport') { out.push(`${n} se téléporte dans ${e.i === toi ? 'ta main' : 'sa main'} !`); snd('evo'); }
    if (e.t === 'rend' && e.i === toi) out.push(`${n} retourne sous ton deck`);
    if (e.t === 'dose') out.push(`${n} : ${e.n >= 3 ? '3e dose, K.O. !' : `${e.n} dose${e.n > 1 ? 's' : ''} de poison`}`);
    if (e.t === 'contagion') out.push(`Contagion en ${ROW[e.rg]} !`);
    if (e.t === 'venin') out.push(vb(e.i, 'pioches', 'pioche') + ' 1 carte (passif Poison)');
    if (e.t === 'pics') out.push(`${n} piège la rangée ${ROW[e.rg]}`);
    if (e.t === 'piege') out.push(`${n} marche sur les Pics Toxik !`);
    if (e.t === 'enfoui') out.push(`${n} se cache sous terre jusqu’à la prochaine manche`);
    if (e.t === 'mouvant') out.push(`${n} s’enlise : −${e.n}`);
    if (e.t === 'seisme') { out.push(e.k ? `${n} fait trembler la rangée ${ROW[e.rg]} !` : 'Toute la terre tremble !'); snd('ko'); }
    if (e.t === 'fouille') out.push(`${n} déterre ${C[e.k2].nom}`);
    if (e.t === 'bourrasque') out.push(`${n} chasse la météo : +${e.n}`);
    if (e.t === 'vent') out.push(`Passif Vol : ${n} gagne +2`);
    if (e.t === 'aspire') out.push(`Poison dévoré : +${e.n}`);
    if (e.t === 'jeton') out.push(e.k === 'larve' ? `${e.U.length} Larve${e.U.length > 1 ? 's éclosent' : ' éclot'} !` : 'Un Rocher se dresse');
    if (e.t === 'degel') { out.push(`La glace de ${n} se brise : ${C[e.k].rage[0].nom} !`); snd('evo'); setTimeout(cri, 900, C[e.k].rage[0].id, .4); }
    if (e.t === 'ralli') out.push(`${n} appelle ${C[e.k2].nom} !`);
    if (e.t === 'trio') { out.push('Brindibou et Efflèche appellent Archéduc !'); snd('evo'); }
    if (e.t === 'eclot') { out.push(`${n} éclot : ${C[e.k2].nom} !`); snd('evo'); }
    if (e.t === 'ordre') out.push(`${e.U.length} petit${e.U.length > 1 ? 's' : ''} Pokémon : +${e.n} chacun`);
    if (e.t === 'fermete') out.push(`Fermeté : ${n} tient bon !`);
    if (e.t === 'voile') out.push(e.n ? `${n} : le brouillard est déjà là, 1 carte piochée` : `${n} fait tomber le Brouillard !`);
    if (e.t === 'elan' || e.t === 'revanche') out.push(`${AB[e.t][0]} : ${n} gagne +${e.n}`);
    if (e.t === 'terrier') { out.push(`${n} creuse et ressort sur le terrain !`); snd('evo'); }
    if (e.t === 'alerte') out.push(e.n ? `${n} : il grêle déjà, 1 carte piochée` : `${n} déclenche la Grêle !`);
    if (e.t === 'berceuse') out.push(`${C[e.k2].nom} s’endort…`);
    if (e.t === 'pillage') out.push(`${n} pille ${C[e.k2].nom}${perte(e)}`);
    if (e.t === 'copie') out.push(`${n} imite le plus fort !`);
    if (e.t === 'rage') out.push(`${e.n > 1 ? C[e.k].rage[e.n - 2].nom : n} enrage : ${C[e.k].rage[e.n - 1].nom} !`);
    if (e.t === 'evo') { out.push(`${C[e.de].nom} évolue en ${n} !`); snd('evo'); }
    if (e.t === 'horde') out.push(`Horde : ${e.n} ${n} !`);
    if (e.t === 'espion') out.push(vb(e.i, 'pioches', 'pioche') + ' 2 cartes');
    if (e.t === 'coeur' && e.n < 2) out.push(`${e.rg ? C[e.k].rage[e.rg - 1].nom : n} porte un cœur`);
    if (e.t === 'charme') out.push(`${e.rg ? C[e.k].rage[e.rg - 1].nom : n} rejoint ${e.i === moi ? 'ton camp' : 'l’adversaire'} !`);
    if (e.t === 'soin') out.push(`${n} est ranimé`);
    if (e.t === 'revenant') { out.push(`${n} revient d’entre les morts !`); snd('evo'); }
    if (e.t === 'appel') { out.push(`Illusion : ${e.n} ${n} de plus !`); snd('evo'); }
    if (e.t === 'offrande') out.push(`Vers la défausse : ${e.L.map(k => C[k].nom).join(', ')}`);
    if (e.t === 'ko') { out.push(`${n} est K.O.`); snd('ko'); }
    if (e.t === 'statik') out.push(`${e.ch ? e.n > 5 ? 'Passif et Chargeur' : 'Chargeur' : 'Passif Électrik'} : ${n} gagne +${e.n}`);
    if (e.t === 'pare') { out.push(e.haut ? `${n} vole trop haut !` : `Le bouclier protège ${n} !`); snd('play'); }
    if (e.t === 'ascension') out.push(`Puissance doublée : +${e.n}`);
    if (e.t === 'permu') out.push(`${e.n} de bonus volés !`);
    if (e.t === 'leader') { const L = LEAD[Z().G.p[e.i].lead]; out.push(`${L.nom} : ${L.pw} !`); snd('lead'); }
  }
  for (const [i, m] of out.entries()) { if (i < 4) toast(m); Z().log.unshift(m); } Z().log.length = Math.min(Z().log.length, 40);
}
const wait = ms => new Promise(r => setTimeout(r, ms));
async function doAct(a, remote) {
  const G = D.G; if (D.busy || !E.legal(G, a)) return false;
  if (D.ctx.net && !remote) Net.send({ t: 'act', a });
  const who = G.turn, id = D.id, old = FX.snap(); E.act(G, a); D.sel = null; D.busy = true; keep();
  const cache = who !== D.me && G.ev.some(e => e.t === 'cache'), pk = cache ? null : G.ev.find(e => e.t === 'play')?.k, ran = G.ev.find(e => e.t === 'soin')?.k;
  G.ev.filter(e => e.t === 'charme').slice(0, 3).forEach((e, i) => setTimeout(cri, (a.t === 'leader' ? 2300 : FX.on && who !== D.me ? 2300 : 950) + i * 420, e.rg ? C[e.k].rage[e.rg - 1].id : C[e.k].id, .4));
  G.ev.filter(e => e.t === 'rage').slice(0, 3).forEach((e, i) => setTimeout(cri, (a.t === 'leader' ? 2000 : FX.on && who !== D.me ? 2100 : 750) + i * 420, C[e.k].rage[e.n - 1].id, .4));
  if (a.t === 'leader') setTimeout(cri, 300, LEAD[G.p[who].lead].id); else if (pk && !C[pk].spe) { cri(C[pk].id); if (ran) setTimeout(cri, FX.on && who !== D.me ? 2300 : 900, C[ran].id); } else snd('play');
  const ok = () => D?.id === id;
  if (FX.on && a.t === 'leader') await FX.splash(G.p[who]);
  else if (FX.on && a.t === 'play' && who !== D.me && !cache) await FX.reveal(G.ev.find(e => e.t === 'play').k);
  if (!ok()) return true;
  draw(); say(G.ev); if (FX.on) await FX.run(G.ev, old);
  if (!ok()) return true;
  D.busy = false; next(); flush(); return true;
}
function endRound() {
  const G = D.G; if (!G.fin) return; const ronfle = G.p[D.me].rows.c.some(c => c.k === '143'); E.endRound(G); const e = G.ev.find(e => e.t === 'round'), me = D.me, id = D.id; keep();
  const w = e.w === me, pas = e.pas.map(x => { const own = x.i === me, n = x.k && C[x.k].nom, ty = T[x.t] ? x.t : 'n'; return `<div class="pasl" style="--c:var(--${ty})"><img src="${im(x.k ? C[x.k].id : LEAD[G.p[x.i].lead].id, 'webp')}" alt=""><p>${{ plante: `Passif Plante : ${n} reste sur le terrain ${own ? 'de ton côté' : 'adverse'}.`, eau: `Passif Eau : ${own ? 'tu pioches' : 'l’adversaire pioche'} 1 carte.`, feu: `Passif Feu : ${own ? 'l’adversaire perd' : 'tu perds'} ${n}.`, tresor: `Trésor : ${own ? 'tu pioches' : 'l’adversaire pioche'} 1 carte.`, automate: `${n} revient dans ${own ? 'ta main' : 'la main adverse'}.`, appel: `Illusion : ${x.n} ${n} ${x.n > 1 ? 'arrivent' : 'arrive'} ${own ? 'de ton côté' : 'chez l’adversaire'}.`, revenant: `${n} revient d’entre les morts ${own ? 'de ton côté' : 'chez l’adversaire'}.`, roche: `Passif Roche : ${x.n > 1 ? `${x.n} Rochers restent` : 'un Rocher reste'} ${own ? 'de ton côté' : 'chez l’adversaire'}.`, fossile: `Fossile : ${n} se réveille ${own ? 'de ton côté' : 'chez l’adversaire'} !`, surgit: `Surprise : ${n} surgit de terre ${own ? 'de ton côté' : 'chez l’adversaire'} !`, sol: `Passif Sol : ${n} surgit du deck ${own ? 'de ton côté' : 'chez l’adversaire'}.`, terrier: `Terrier : ${n} ressort ${own ? 'de ton côté' : 'chez l’adversaire'}.`, combat: `Passif Combat : ${own ? 'ta' : 'la'} rangée Contact${own ? '' : ' adverse'} commence en rage.`, dragon: `Passif Dragon : ${own ? 'tu gagnes' : 'l’adversaire gagne'} l’égalité.` }[x.t].replace(/^([^:]+:)/, '<b>$1</b>')}</p></div>`; }).join('');
  if (w) { if (e.s[me] - e.s[1 - me] >= 50) st('ecra'); if (ronfle) st('dodo'); }
  snd(w ? 'win' : 'lose');
  if (G.over) return over();
  popup(`<h2>${e.w < 0 ? 'Manche nulle' : w ? 'Manche gagnée !' : 'Manche perdue'}</h2><p class="gros">${e.s[me]} à ${e.s[1 - me]}</p>${e.w < 0 ? '<p>Vous perdez chacun une Poké Ball.</p>' : ''}${pas}<button class="btn red" data-x="cont">Manche suivante</button>`);
}
// après une victoire : types débloqués, nouveau leader et 5 cartes, dans la partie en cours (solo ou coop)
function recompense(t, boss, first) {
  const V = SV(); let h = ''; V.wins[t] = (V.wins[t] || 0) + 1; const nl = leadsOf(t).find((k, i) => i && i * 3 === V.wins[t]);
  for (const b of boss) if (unlock(b)) h += `<p><strong>Type ${T[b].nom} débloqué :</strong> tu reçois son deck de départ.</p>`;
  if (nl) h += `<p><strong>Nouveau leader :</strong> ${LEAD[nl].nom}.</p>`;
  const rw = rewards(V.own, t, boss.length > 0 && first); for (const k of rw) addCards({ [k]: 1 }); save();
  const mine = rw.filter(k => C[k].t.includes(t)), autres = rw.filter(k => !C[k].t.includes(t)), lot = (n, L, z) => L.length ? `<div><p><strong>${n}</strong></p><div class="grid" style="margin-top:8px">${L.map((k, i) => `<div class="gain" style="--i:${i + z}">${card(k, { at: `data-rw="${k}"`, qt: `${V.own[k]}/${C[k].n}` })}<i></i></div>`).join('')}</div></div>` : '';
  return h + (rw.length ? `<h3>Tu gagnes ${rw.length} carte${rw.length > 1 ? 's' : ''} !</h3><div class="lots">${lot('Ton type : ' + T[t].nom, mine, 0)}${lot('En plus', autres, mine.length)}</div><div id="rwi" style="max-width:480px">Touche une carte pour lire son effet.</div>` : '<p><strong>Ta collection est complète !</strong></p>');
}
function over() {
  const G = D.G, me = D.me, w = G.over.w === me, c = D.ctx; let extra = '', acts = '<button class="btn red" data-go="home">Accueil</button>';
  st('duel'); if (w) { st('win'); if (G.p[me].gems === 2) st('parf'); if (c.net) st('ami'); const t = G.p[me].type; if (!(S.st.types ||= []).includes(t)) S.st.types.push(t); } save();
  if (c.net) { N.sc ||= [0, 0]; if (G.over.w >= 0) N.sc[w ? 0 : 1]++; extra = `<p><b>Toi ${N.sc[0]}, ton ami ${N.sc[1]}</b></p>`; acts = '<button class="btn red" data-x="re">Revanche</button><button class="btn lite" data-go="online">Changer de deck</button><button class="btn lite" data-go="home">Accueil</button>'; }
  if (c.mode === 'adv') {
    acts = `<button class="btn red" data-go="adv">Retour à l’aventure</button><button class="btn lite" data-foe="${c.foe}">${w ? 'Rejouer' : 'Réessayer'}</button>`;
    if (w) {
      const f = FOES[c.foe], first = c.foe === SV().step; if (first) SV().step++;
      extra += recompense(G.p[0].type, f.boss && !f.norm ? [f.t] : [], first);
      acts += '<button class="btn lite" data-go="decks">Mes decks</button>';
      save();
    }
  } else if (c.mode === 'quick') acts = '<button class="btn red" data-x="quick">Rejouer</button><button class="btn lite" data-go="quick">Changer de deck</button><button class="btn lite" data-go="home">Accueil</button>';
  extra = exploits() + extra;
  popup(`<h2>${G.over.w < 0 ? 'Match nul' : w ? 'Victoire !' : 'Défaite'}</h2><div class="mans">${G.hist.map((h, i) => `<div class="${h.w === me ? 'g' : h.w < 0 ? '' : 'p'}"><span>Manche ${i + 1}</span><b>${h.s[me]}</b><b>${h.s[1 - me]}</b></div>`).join('')}</div>${extra}<div class="acts">${acts}</div>`);
}

// les cartes de la main adverse qu'un espion Ténèbres a vues, tant qu'elles y sont encore
const vus = p => { const G = (D || X).G, L = p === G.p[Z().me] ? G.p.filter(q => q !== p).flatMap(q => q.hand).filter(c => (p.vu || []).includes(c.u)) : []; return L.length ? 'Vu : ' + L.map(c => C[c.k].nom).join(', ') : 'Un espion révèle 1 carte'; };
// rappel court du passif de chaque joueur, avec son état du moment
const pasEtat = p => ({ feu: ['duel', 'Manche perdue : brûle une carte'], eau: ['tresor', 'Manche gagnée : +1 carte'], plante: ['rac', '1 Pokémon reste à chaque manche'], elek: ['orage', p.charge ? `Chargeur : +5 encore ${p.charge} fois` : p.first ? 'Prochain Pokémon : +5' : '+5 déjà utilisé', !p.charge && !p.first], combat: ['berserk', 'K.O. : la rage monte'], fee: ['charme', 'Pokémon charmé : +2'], spectre: ['hantise', `Défausse : ${p.disc.filter(c => !C[c.k].spe).length} Pokémon`], tenebres: ['espion', vus(p)], psy: ['vision', p.premo ? 'Vision déjà accomplie' : 'Prochain Pokémon adverse : −5', !!p.premo], vol: ['altitude', 'Rangée au choix, +2 si vide'], poison: ['dard', p.venin ? '1 dose par Pokémon Poison' : '1 dose par Poison, 1er K.O. : +1 carte'], sol: ['enfoui', p.sous?.length ? `Sous terre : ${p.sous.length}` : 'Un Sol surgit à chaque manche'], roche: ['rocher', `Rochers : ${RS.reduce((s, r) => s + p.rows[r].filter(c => c.k === 'rocher').length, 0)}`], insecte: ['ponte', `Sur le terrain : ${RS.reduce((s, r) => s + p.rows[r].length, 0)}`], acier: ['rempart', p.first ? 'Prochain Pokémon : +3, bouclier' : 'Bouclier déjà donné', !p.first], glace: ['alerte', (D || X)?.G?.weather.c ? 'Il grêle : +2 en Contact' : 'Grêle : +2 en Contact', !(D || X)?.G?.weather.c], dragon: ['royal', 'Gagne les égalités'] })[p.type].reduce((h, x, i) => i === 0 ? `<i>${IC[x]}</i>` : i === 1 ? h + `<span>${x}</span>` : x ? h.replace('<i>', '<i class="vide">') : h, '');
// le sol peint du type de chaque joueur, sous ses trois rangées ; celui d'en face est retourné
const terrain = (t, cl = '') => `<span class="ter ${cl}" style="--t:var(--ter-${t})"></span>`;
let seen = new Set(), seenId = 0;
function draw() {
  const G = D.G, me = D.me, op = 1 - me, my = G.turn === me && !G.fin && !G.over && !D.mull, sc = [E.score(G, 0), E.score(G, 1)];
  if (seenId !== D.id) { seen = new Set(); seenId = D.id; }
  const pl = i => { const p = G.p[i], L = LEAD[p.lead], can = i === me && my && E.canLeader(G, i); return `<div class="pl ${i === me ? 'me' : ''} ${sc[i] > sc[1 - i] ? 'win' : ''}" style="--d:${T[p.type].deep}"><div class="who"><span class="qui">${p.av ? rond(p.av) : ''}${esc(p.nom)}</span><span class="gems" aria-label="${p.gems} vies">${[1, 2].map(n => `<i class="${p.gems >= n ? '' : 'no'}"></i>`).join('')}</span></div><div class="sc" aria-label="Score">${sc[i]}</div>${i === op ? `<div class="backs" aria-hidden="true">${p.hand.map(c => (G.p[me].vu || []).includes(c.u) ? `<i class="vue1" style="background-image:url(${im(C[c.k].spe ? c.k : C[c.k].id, 'webp')})" title="${C[c.k].nom}"></i>` : '<i></i>').join('')}</div>` : ''}<button class="ldr ${p.used ? 'used' : ''} ${can ? 'can' : ''}" data-lead="${i}"><img src="${im(L.id, 'webp')}" alt=""><span><b>${L.nom}</b><br>${p.used ? 'Déjà utilisé' : L.pw}</span></button><div class="pasf" style="--c:var(--${p.type})" title="${T[p.type].pas}">${pasEtat(p)}</div><div class="nb"><span>Main : ${p.hand.length}</span><span>Deck : ${p.deck.length}</span><button data-disc="${i}">Défausse : ${p.disc.length}</button>${p.sous?.length ? `<span>Sous terre : ${p.sous.length}</span>` : ''}</div><div class="st">${p.passed ? 'A passé' : G.turn === i && !D.mull && !G.fin ? i === me ? 'À toi de jouer' : 'Réfléchit…' : ''}</div></div>`; };
  const row = (i, r, n) => { const P = E.rowPow(G, i, r), p = G.p[i], w = G.weather[r]; return `<div class="row ${p.horn[r] ? 'horn' : ''} ${p.rage?.[r] ? 'rage' : ''} ${p.abri?.[r] ? 'abri' : ''} ${p.gel?.[r] ? 'gelee' : ''} ${p.inde?.[r] ? 'inde' : ''} ${G.dist?.[r] ? 'disto' : ''} ${p.pics?.[r] != null ? 'piegee' : ''} ${p.fert?.[r] ? 'fertile' : ''}" style="--c:var(--${p.type});--r:var(--r${n})" data-row="${r}" data-side="${i}"><div class="rh" title="${ROW[r]}${p.horn[r] ? ', puissance doublée' : ''}${p.rage?.[r] ? ', en rage' : ''}"><span class="ricon">${IC[r]}</span><b>${E.rowSum(G, i, r)}</b></div><div class="cards">${p.rows[r].map(c => c.ca && i !== me ? dosHtml(c, seen.has(c.u) ? '' : 'pop') : card(c.k, { pw: c.ca ? E.base(c) + c.b : P[c.u], rg: c.rg, co: c.co, mk: mkHtml(c), cls: [seen.has(c.u) ? '' : 'pop', ...marques(c).map(m => 'a-' + m[1]), c.psn ? 'psn' : '', c.slp ? 'slp' : ''].join(' '), at: `data-u="${c.u}"` })).join('')}</div>${w ? `<span class="wx ${r}"></span>` : ''}</div>`; };
  const W = Object.keys(G.weather).map(r => ({ c: 'grele', d: 'brume', s: 'sable' }[r]));
  const sx = $('.hand')?.scrollLeft || 0;
  app.innerHTML = `<div class="duel"><div class="left">${pl(op)}<div class="wea ${W.length ? '' : 'sec'}">${W.length ? W.map(k => `<img src="${im(k, 'webp')}" alt="${SPE[k].nom}" title="${SPE[k].nom}">`).join('') + (W.length === 1 ? `<span class="wn">${SPE[W[0]].nom}</span>` : '') : `Manche ${G.round}, ciel dégagé`}</div>${pl(me)}</div>
  <div class="board"><div class="rows">${['s', 'd', 'c'].map((r, n) => row(op, r, n)).join('')}${RS.map((r, n) => row(me, r, n + 3)).join('')}${terrain(G.p[op].type, 'haut')}${terrain(G.p[me].type, 'bas')}</div><span class="cadre"></span></div>
  <div class="hand">${[...G.p[me].hand].sort((a, b) => !!C[a.k].spe - !!C[b.k].spe || C[a.k].pow - C[b.k].pow || (a.k < b.k ? -1 : 1)).map(c => card(c.k, { at: `data-h="${c.u}"` })).join('')}</div>
  <div class="right"><button class="btn red" data-x="pass" ${my ? '' : 'disabled'}>Passer la manche</button><div class="info"></div><div class="log">${D.log.slice(0, 5).map(esc).join('<br>')}</div>${D.ctx.net ? '<button class="btn" data-x="emos">Réagir</button>' : ''}<div class="tools"><button class="btn" data-x="snd">Son : ${S.snd ? 'oui' : 'non'}</button><button class="btn" data-x="mus">Musique : ${S.mus ? 'oui' : 'non'}</button><button class="btn" data-x="quit">Quitter</button></div></div></div>`;
  for (const p of G.p) for (const r of RS) for (const c of p.rows[r]) seen.add(c.u);
  if (small()) $('.pl.me').insertAdjacentHTML('beforeend', `<div class="tools"><span class="st">${my ? 'À toi de jouer' : G.p[me].passed ? 'Tu as passé' : 'L’adversaire joue…'}</span><button class="btn red" data-x="pass" ${my ? '' : 'disabled'}>Passer</button><button class="btn" data-x="menu">Menu</button></div>`);
  $('.hand').scrollLeft = sx; fit(); mark(); if (touche1) ambiance();
  // les cris de la main et des leaders sont prêts à l'avance, pour partir sans retard
  if (S.snd) for (const id of [...G.p[me].hand, ...(D.ctx.net ? [] : G.p[op].hand)].map(c => C[c.k].id).concat(G.p.map(p => LEAD[p.lead].id))) if (id) charge(id);
}
// met en avant la carte choisie et les rangées où elle peut aller, sans tout redessiner
const selCard = () => mine() && D.sel != null ? D.G.p[D.me].hand.find(c => c.u === D.sel) : null;
function mark() {
  const c = selCard(), d = c && C[c.k], me = D.me;
  $$('.hand .card').forEach(e => e.classList.toggle('sel', !!c && +e.dataset.h === c.u));
  $$('.row').forEach(e => { const i = +e.dataset.side, r = e.dataset.row, ok = !!c && c.k !== 'rappel' && (d.coeur ? i !== me && E.charmables(D.G, i).some(z => z.r === r) : d.choix ? i === me && E.peutChoix(D.G, me, c.k, r) : d.boost ? i === me && r === d.boost && !D.G.p[me].horn[r] : d.meteo ? d.meteo === r : d.spe ? true : i === (d.ab === 'espion' ? 1 - me : me) && (r === d.row || E.agile(D.G.p[me], c.k))); e.classList.toggle('ok', ok); if (ok) { e.tabIndex = 0; e.setAttribute('role', 'button'); } else e.removeAttribute('tabindex'); });
  $$('.gt-p').forEach(e => e.remove());
  if (c && c.k !== 'rappel') { const vu = new Set(); $$('.row.ok').forEach(e => { if (d.meteo || d.spe && !d.boost && !d.choix) { if (vu.size) return; vu.add(1); } const p = coup(c, e.dataset.row); if (p) e.insertAdjacentHTML('beforeend', `<em class="gt-p ${gain(p) < 0 ? 'm' : ''}">${signe(gain(p))}</em>`); }); }
  info(c ? c.k : null, c);
}
function fit() { for (const z of $$('.cards,.hand')) { const k = [...z.children], n = k.length; if (n < 2 || (z.className === 'hand' && innerWidth <= 760)) continue; const w = k[0].offsetWidth, s = getComputedStyle(z), W = z.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight), g = Math.min(z.className === 'hand' ? 8 : 5, (W - n * w) / (n - 1)); k.forEach((e, i) => { if (i) e.style.marginLeft = g + 'px'; }); } }
function info(k, sel, onBoard) {
  const z = $('.right .info'); if (!z) return;
  z.innerHTML = k ? (sel ? previHtml(coup(sel)) + `<p style="font-size:15px"><b>${C[k].coeur ? 'Touche le Pokémon à charmer.' : C[k].choix ? k === 'distorsion' ? 'Choisis la rangée à renverser, des deux côtés.' : 'Choisis la rangée à mettre en rage.' : E.agile(D.G.p[D.me], k) ? 'Choisis sa rangée.' : 'Reclique la carte pour la jouer.'}</b></p>` : '') + card(k, { tag: 'div', rg: onBoard?.rg }) + desc(k, onBoard) + '' : `<p><b>Ton passif ${T[D.G.p[D.me].type].nom} :</b> ${T[D.G.p[D.me].type].pas}</p><p><b>Passif adverse ${T[D.G.p[1 - D.me].type].nom} :</b> ${T[D.G.p[1 - D.me].type].pas}</p><p>Glisse une carte sur le plateau pour la jouer, ou survole-la pour la lire.</p>`;
}
const mine = () => D && !D.mull && !D.busy && D.G.turn === D.me && !D.G.fin && !D.G.over;
// joue la carte u ; row / target viennent de l'endroit où elle est déposée
function tryPlay(u, row, target) {
  if (!mine()) return; const p = D.G.p[D.me], c = p.hand.find(c => c.u === u), d = C[c.k];
  if (!d.choix && !E.agile(p, c.k)) row = undefined;
  if (d.choix && !row) { D.sel = u; mark(); return toast(c.k === 'distorsion' ? 'Choisis la rangée à renverser' : 'Choisis la rangée à mettre en rage'); }
  if (!row && E.agile(p, c.k)) { D.sel = u; mark(); return toast('Choisis sa rangée'); }
  if (d.boost && p.horn[d.boost]) { D.sel = u; mark(); return toast(`Ta rangée ${ROW[d.boost]} est déjà doublée`); }
  if (c.k === 'rite') return p.deck.length ? rite(p, s => doAct({ t: 'play', u, target: s[0], t2: s[1] })) : toast('Ton deck est vide');
  if (c.k === 'rappel' && target == null) { const L = RS.flatMap(r => p.rows[r]).filter(o => !C[o.k].hero); return L.length ? choose('Qui reprends-tu en main ?', L, t => doAct({ t: 'play', u, row, target: t })) : toast('Aucun Pokémon à rappeler'); }
  if (d.ab === 'soin' && target == null) { const L = E.revivable(p); if (L.length > 1) return choose('Qui veux-tu ranimer ?', L, t => doAct({ t: 'play', u, row, target: t })); }
  if ((d.coeur || d.ab === 'charme') && !E.charmables(D.G, 1 - D.me).some(z => z.c.u === target)) {
    const L = E.charmables(D.G, 1 - D.me); if (!L.length && d.coeur) { D.sel = null; mark(); return toast('Aucun Pokémon à charmer'); }
    if (L.length === 1) target = L[0].c.u; else if (L.length) return choose('Qui reçoit un cœur ?', L.sort((a, b) => (b.c.co || 0) - (a.c.co || 0)).map(z => ({ ...z.c, pw: z.v })), t => doAct({ t: 'play', u, row, target: t }), 'Le cœur rose montre ceux qui en ont déjà un : ils te rejoindront.');
  }
  if (d.ab === 'vision' && target == null && p.deck.length) return choose('Quelle carte prends-tu ?', p.deck.slice(0, 3), t => doAct({ t: 'play', u, row, target: t }));
  const a = { t: 'play', u, row, target }; if (E.legal(D.G, a)) doAct(a); else { D.sel = null; mark(); toast('Impossible ici'); }
}
let chCb; function choose(t, L, cb, sous = '') { chCb = cb; popup(`<h3>${t}</h3>${sous && L.some(c => c.co) ? `<p>${sous}</p>` : ''}<div class="grid">${L.map(c => card(c.k, { rg: c.rg, pw: c.pw, co: c.co, at: `data-ch="${c.u}"` })).join('')}</div><button class="btn lite" data-x="shut">Annuler</button>`); }
// Rite Funèbre : jusqu'à 2 cartes du deck. L'ordre de pioche n'est pas montré
let R2 = null;
function rite(p, cb, s = [], last) {
  const f = c => ({ revenant: 0, terrier: 0, appel: 1, hantise: 2, cortege: 3 })[C[c.k].ab] ?? (C[c.k].spe ? 6 : C[c.k].hero ? 5 : 4), L = [...p.deck].sort((a, b) => f(a) - f(b) || C[b.k].pow - C[a.k].pow || (a.k < b.k ? -1 : 1)); R2 = { p, cb, s };
  popup(`<h3>Quelles cartes envoies-tu dans ta défausse ?</h3><p>Choisis-en jusqu’à 2. Celles qui ont un pouvoir de défausse sont en premier.</p><div class="acts"><button class="btn red" data-x="rite" ${s.length ? '' : 'disabled'}>${s.length ? `Défausser ${s.length} carte${s.length > 1 ? 's' : ''}` : 'Choisis une carte'}</button><button class="btn lite" data-x="shut">Annuler</button></div><div id="mi" style="max-width:480px;min-height:60px">${last ? `<strong>${C[last].nom}</strong>${desc(last)}` : ''}</div><div class="grid">${L.map(c => card(c.k, { cls: s.includes(c.u) ? 'sel' : '', at: `data-ri="${c.u}"` })).join('')}</div>`);
}
const nomRow = (r, l = LEAD[(D || X).G.p[(D || X).me].lead]) => l.formes?.[r] || ROW[r];
const rageLead = () => RS.filter(r => E.peutLead(D.G, D.me, r)).map(r => `<button class="btn red" data-x="lrow:${r}">${nomRow(r)} (${signe(gain(previ({ t: 'leader', row: r })))})</button>`).join('');
function useLead() { const G = D.G, L = E.leadPick(G, D.me); if (L) choose('Quel Pokémon choisis-tu ?', L, u => doAct({ t: 'leader', target: u })); else { shut(); doAct({ t: 'leader' }); } }

// fiche d'une carte de la main : lire, jouer, ou passer à la voisine
const handSorted = () => $$('.hand .card').map(e => +e.dataset.h);
// ce que donnerait un coup : on le joue sur une copie du duel
function previ(a) {
  const G = D.G, me = D.me; if (!mine() || !E.legal(G, a)) return null;
  const H = JSON.parse(JSON.stringify(G)), av = [E.score(G, me), E.score(G, 1 - me)]; H.sim = 1; E.act(H, a);
  return { moi: [av[0], E.score(H, me)], lui: [av[1], E.score(H, 1 - me)], ko: H.ev.filter(e => e.t === 'ko').map(e => C[e.k].nom + (e.i === me ? ' (à toi)' : '')) };
}
const signe = n => n > 0 ? '+' + n : n < 0 ? '−' + -n : '±0';
const gain = p => p.moi[1] - p.moi[0] - (p.lui[1] - p.lui[0]);
const previHtml = p => p ? `<div class="previ"><span>Toi <b>${p.moi[0]} → ${p.moi[1]}</b></span><span>${esc(D.G.p[1 - D.me].nom)} <b>${p.lui[0]} → ${p.lui[1]}</b></span>${p.ko.length ? `<span class="pko">K.O. : ${p.ko.join(', ')}</span>` : ''}</div>` : '';
const coup = (c, row) => c.k === 'rappel' || c.k === 'rite' || (C[c.k].choix || E.agile(D.G.p[D.me], c.k)) && !row ? null : previ({ t: 'play', u: c.u, row });
function ficheMain(u) {
  const c = D.G.p[D.me].hand.find(c => c.u === u); if (!c) return shut(); D.sel = u; mark();
  const go = !mine() ? '' : C[c.k].choix ? RS.filter(r => E.peutChoix(D.G, D.me, c.k, r)).map(r => `<button class="btn red" data-x="play:${u}:${r}">${c.k === 'distorsion' ? 'Renverser' : 'Rage en'} ${ROW[r]} (${signe(gain(coup(c, r)))})</button>`).join('') : E.agile(D.G.p[D.me], c.k) ? RS.map(r => `<button class="btn red" data-x="play:${u}:${r}">${ROW[r]} (${signe(gain(coup(c, r)))})</button>`).join('') : C[c.k].boost && D.G.p[D.me].horn[C[c.k].boost] ? `<button class="btn red" disabled>Rangée déjà doublée</button>` : `<button class="btn red" data-x="play:${u}">Jouer cette carte</button>`;
  fiche(c.k, go, { pages: handSorted().length > 1, prev: previHtml(coup(c)) });
}
// ---- duel à deux ----
let N = {}, surDeck = null;       // surDeck : page à redessiner quand on change de deck
const sousEnLigne = k => `<div class="seg large" role="group" aria-label="Mode en ligne"><button class="${k === 2 ? 'on' : ''}" data-go="online">À deux</button><button class="${k === 4 ? 'on' : ''}" data-go="quatre">À quatre</button><button data-go="coop">Histoire</button></div>`;
function online(msg = '') {
  Net.close(); N = {}; surDeck = null;
  app.innerHTML = `<div class="page">${head('Duel à deux', sousEnLigne(2), 'online')}${msg ? `<p class="bad" style="margin-bottom:14px">${esc(msg)}</p>` : ''}${badge(monProf())}<p class="intro">Toutes les cartes du jeu sont débloquées pour les deux joueurs.</p>${choixDeck()}<div class="two" style="margin-top:20px"><div class="panneau parch"><h3>Inviter un ami</h3><p>Tu obtiens un code à lui envoyer.</p><button class="btn red" data-x="host">Créer une partie</button></div><div class="panneau parch"><h3>Rejoindre</h3><p>Entre le code de ton ami.</p><div class="ligne"><input id="code" maxlength="5" autocomplete="off" aria-label="Code de la partie" placeholder="CODE"><button class="btn red" data-x="join">Rejoindre</button></div></div></div></div>`;
}
function connect(host) {
  const code = host ? Array.from({ length: 5 }, () => pick([...'ABCDEFGHJKMNPQRSTUVWXYZ23456789'])).join('') : $('#code').value.trim().toUpperCase(); if (code.length !== 5) return toast('Le code a 5 caractères');
  const z = monDeck(); N = { host, d: { type: z.t, lead: z.lead, cards: z.cards } };
  popup(host ? `<h3>Envoie ce code à ton ami</h3><p class="gros" style="letter-spacing:4px">${code}</p><p>Le duel démarre dès qu’il l’a entré. Garde cette page ouverte.</p><button class="btn lite" data-go="online">Annuler</button>` : `<h3>Connexion…</h3><button class="btn lite" data-go="online">Annuler</button>`);
  Net.open(code, host, { open: () => { if (!host) Net.send({ t: 'deck', d: N.d, p: monProf(), v: VERSION }); }, msg: netMsg, fail: m => setTimeout(() => { if (D?.G.over) { N.parti = true; const b = $('[data-x=re]'); if (b) { b.disabled = true; b.textContent = 'Ton ami est parti'; } return; } if (!D && !N.d) return; D = null; shut(); online(m); }, D ? 2500 : 0) });
}
// le deck reçu vient d'un autre joueur : on vérifie tout avant de s'en servir
// à augmenter à chaque changement de cartes ou de règles (avec ?v= dans index.html)
const VERSION = 47;
const vieux = 'Vous n’avez pas la même version du jeu. Fermez et rouvrez la page tous les deux, puis réessayez.';
// f : dresseur de l'histoire, qui peut avoir plus d'exemplaires que les joueurs
const okDeck = (d, f) => d && Object.hasOwn(T, d.type) && Object.hasOwn(LEAD, d.lead) && LEAD[d.lead].t === d.type && d.cards && typeof d.cards === 'object' && Object.entries(d.cards).every(([k, n]) => Object.hasOwn(C, k) && inType(k, d.type) && Number.isInteger(n) && n > 0 && n <= (f?.plus?.[k] ?? C[k].n)) && cnt(d.cards).ok;
function netMsg(m) {
  if ((m.t === 'deck' || m.t === 'start') && !D && m.v !== VERSION) { if (m.t === 'deck') Net.send({ t: 'vieux' }); return setTimeout(() => { N = {}; shut(); online(vieux); }, 300); }
  if (m.t === 'vieux' && !D) { shut(); return online(vieux); }
  if (m.t === 'deck' && N.host && !D && okDeck(m.d)) { N.o = m.d; N.op = okProf(m.p); const seed = Math.random() * 2 ** 31 | 0; Net.send({ t: 'start', d: N.d, p: monProf(), seed, v: VERSION }); netGo([N.d, m.d], seed, 0); }
  if (m.t === 'start' && !N.host && D?.G.over) { N.moi = N.lui = false; D = null; }
  if (m.t === 're') { N.lui = true; toast('Ton ami veut une revanche !'); revanche(); }
  if (m.t === 'emo' && D && Object.hasOwn(EMO, m.n)) emo(m.n, false);
  if (m.t === 'start' && !N.host && !D && okDeck(m.d)) { N.op = okProf(m.p); netGo([m.d, N.d], m.seed, 1); }
  if (m.t === 'mull' && D && Array.isArray(m.us)) { D.theirs = m.us; mullNet(); }
  if (m.t === 'act' && D) { if (D.mull) (D.wait ||= []).push(m); else netAct(m); }
  if (m.t === 'cont' && D) D.G.fin && endRound();
}
function revanche() {
  if (!N.moi || !N.lui || !N.host || !D?.G.over) return;
  N.moi = N.lui = false; const seed = Math.random() * 2 ** 31 | 0; Net.send({ t: 'start', d: N.d, p: monProf(), seed, v: VERSION }); D = null; netGo([N.d, N.o], seed, 0);
}
const EMO = { bien: ['Bien joué !', 311], aie: ['Aïe aïe aïe…', 54], fort: ['Trop facile !', 6], reflechi: ['Je réfléchis…', 133], ami: ['Santé !', 241], peur: ['Oh non !', 129] };
function emo(n, moi) { const [t, i] = EMO[n], e = FX.add(`<img src="${im(i, 'webp')}" alt=""><b>${t}</b>`, 'emo ' + (moi ? 'moi' : '')); setTimeout(() => e.remove(), 2600); }
const choixEmo = () => popup(`<h3>Réagir</h3><div class="emos">${Object.entries(EMO).map(([k, [t, i]]) => `<button data-x="emo:${k}"><img src="${im(i, 'webp')}" alt=""><b>${t}</b></button>`).join('')}</div><button class="btn lite" data-x="shut">Fermer</button>`);
function netGo(ds, seed, me) { start(ds.map((d, i) => ({ ...toPlay({ t: d.type, lead: d.lead, cards: d.cards }, i === me ? 'Toi' : N.op.nom), av: i === me ? monProf().av : N.op.av, ti: i === me ? '' : N.op.ti })), { mode: 'net', net: 1 }, seed, me); }
// un coup reçu pendant une animation ou avant la fin de manche attend son tour
function netAct(m) { (D.q ||= []).push(m); flush(); }
function flush() { if (!D?.q?.length || D.busy || D.G.fin || D.mull) return; const m = D.q.shift(); if (D.G.turn !== D.me) doAct(m.a, true); }

// ---- événements ----
const GO = { home, adv, exploits: pageExploits, quick, libres, decks: () => { B.i = null; decks(); }, rules, resume, online, profil, quatre: () => quatre(), coop: () => coop(), decksco: () => { B.i = null; decks(); } };
addEventListener('click', e => {
  const b = e.target.closest('button,[data-row].ok,[data-u]'); if (!b || b.disabled) return; const d = b.dataset;
  if (d.go) { if (X) quitter4(); surDeck = null; if (D?.ctx.net) Net.close(); if (d.go !== 'resume') { shut(); D = null; } $('#toast').innerHTML = ''; Co = ['coop', 'decksco'].includes(d.go); GO[d.go](); if (d.go !== 'decks') scrollTo(0, 0); return; }
  if (d.start) { unlock(d.start); Co ? coop() : adv(); return; }
  if (d.foe) { D = null; adv(); return foePick(+d.foe); }
  if (d.pt) { pre.t = d.pt; return pre.again(); }
  if (d.q) { const [k, v] = d.q.split(':'); if (k === 'lv') Q.lv = +v; else if (k === 'd') Q.d = +v; else { if (k === 'a') Q.d = null; Q[k] = v; if (k.length === 1 && v !== '?') Q['l' + k] = leadsOf(v)[0]; } return surDeck ? surDeck() : $('#code') ? online() : quick(); }
  if (d.avg) { Pf.g = d.avg; const y = scrollY; profil(); return scrollTo(0, y); }
  if (d.av) { S.avatar = d.av; save(); snd('play'); const y = scrollY, x = $('.avtabs').scrollLeft; profil(); $('.avtabs').scrollLeft = x; return scrollTo(0, y); }
  if (d.rg) { ongl = d.rg; rules(); return scrollTo(0, 0); } if (d.bo) { B[d.bo] = !B[d.bo]; return majGrille(); }
  if (d.bt) { B.t = d.bt; return decks(); } if (d.bf) { B.f = d.bf; return majGrille(); } if (d.br) { B.r = B.r === d.br ? '' : d.br; if (B.f === 'spe') B.f = 'tout'; return majGrille(); } if (d.ld) { cur().lead = d.ld; save(); return decks(); }
  if ((d.add || d.rm) && $('#grille')) {
    const k = d.add || d.rm; if (!small()) { $('#bi').innerHTML = lire(k); return change(k, d.add ? 1 : -1); }
    const h = have(k), n = cur().cards[k] || 0;          // au doigt : on lit la carte, puis on ajoute ou on retire
    return fiche(k, h ? `<p style="flex-basis:100%">${n} dans le deck${B.i != null ? '' : `, ${h} possédé${h > 1 ? 's' : ''}`}, ${C[k].n} au maximum</p><button class="btn red" data-x="dk:${k}:1" ${n < h ? '' : 'disabled'}>Ajouter</button><button class="btn" data-x="dk:${k}:-1" ${n ? '' : 'disabled'}>Retirer</button>` : '<p style="flex-basis:100%">Pas encore dans ta collection.</p>');
  }
  if (d.rw) { $$('[data-rw]').forEach(x => x.classList.toggle('sel', x === b)); $('#rwi').innerHTML = `<strong>${C[d.rw].nom}</strong>${desc(d.rw)}`; return; }
  if (d.ri && R2) { const u = +d.ri, s = R2.s, y = modal.scrollTop, z = modal.firstElementChild?.scrollTop || 0; rite(R2.p, R2.cb, s.includes(u) ? s.filter(x => x !== u) : s.length < 2 ? [...s, u] : s, d.k); modal.scrollTop = y; if (modal.firstElementChild) modal.firstElementChild.scrollTop = z; return; }
  if (d.x === 'rite' && R2) { const { cb, s } = R2; R2 = null; shut(); return cb(s); }
  if (d.mu) { const u = +d.mu, s = D.ms; return mull(s.includes(u) ? s.filter(x => x !== u) : s.length < 2 ? [...s, u] : s, d.k); }
  if (d.ch) { shut(); return chCb(+d.ch); }
  if (d.disc) { const L = D.G.p[d.disc].disc; return popup(`<h3>Défausse</h3><div class="grid">${L.map(c => card(c.k, { tag: 'div', st: '--h:120px' })).join('') || 'Vide pour l’instant.'}</div><button class="btn lite" data-x="shut">Fermer</button>`); }
  if (d.lead) { const i = +d.lead, L = LEAD[D.G.p[i].lead], ok = i === D.me && mine() && E.canLeader(D.G, i); return popup(`<img src="${im(L.id, 'webp')}" alt="" class="gleader" data-id="${L.id}"><h2>${L.nom}</h2><p><strong>${L.pw} :</strong> ${L.txt} Utilisable une fois par duel, à la place d’une carte.</p>${ok && !L.rang && !E.leadPick(D.G, i) ? previHtml(previ({ t: 'leader' })) : ''}<div class="acts">${ok ? L.rang ? rageLead() : '<button class="btn red" data-x="lead">Utiliser</button>' : ''}<button class="btn lite" data-x="shut">Fermer</button></div><p><strong>Passif ${T[D.G.p[i].type].nom} :</strong> ${T[D.G.p[i].type].pas}</p><div class="pasf" style="--c:var(--${D.G.p[i].type})">${pasEtat(D.G.p[i])}</div>`); }
  if (d.h) { if (small() && D && !D.mull) ficheMain(+d.h); return; }                                   // main : gérée par le glisser ci-dessous
  if (b.closest('.board') && D) { const sel = D.sel, r = b.closest('.row'); if (sel != null) { const k = D.G.p[D.me].hand.find(c => c.u === sel)?.k; if (r.classList.contains('ok')) return tryPlay(sel, r.dataset.row, C[k].coeur && d.u ? +d.u : undefined); } if (d.u) { const i = +r.dataset.side, c = D.G.p[i].rows[r.dataset.row].find(c => c.u === +d.u); if (c.ca && i !== D.me) return toast('Carte cachée : elle se retournera quand tu passeras'); if (small()) fiche(d.k, '', { c, pw: E.rowPow(D.G, i, r.dataset.row)[c.u] }); else info(d.k, null, c); } return; }
  if (d.x?.includes(':')) {
    const [a, x, y] = d.x.split(':');
    if (a === 'emo') { shut(); const n = Date.now(); if (n - (N.te || 0) < 1500 || !Net.send) return; N.te = n; Net.send({ t: 'emo', n: x }); return emo(x, true); }
    if (a === 'lrow') { shut(); return doAct({ t: 'leader', row: x }); }
    if (a === 'play') { shut(); return tryPlay(+x, y); }
    if (a === 'near') { const h = handSorted(), i = h.indexOf(D.sel); return ficheMain(h[(i + +x + h.length) % h.length]); }
    if (a === 'cree') { S.free.push({ t: x, lead: leadsOf(x)[0], nom: `Deck ${T[x].nom}`, cards: autoDeck(x, pool(x, 3)) }); B.i = S.free.length - 1; save(); shut(); return decks(); }
    if (a === 'jouer') { Q.d = +x; quick(); return scrollTo(0, 0); }
    if (a === 'edit') { B.i = +x; B.f = 'type'; decks(); return scrollTo(0, 0); }
    if (a === 'copie') { S.free.splice(+x + 1, 0, { ...S.free[x], cards: { ...S.free[x].cards }, nom: (S.free[x].nom + ' bis').slice(0, 24) }); Q.d = null; save(); return libres(); }
    if (a === 'suppr') return popup(`<h3>Supprimer « ${esc(S.free[x].nom)} » ?</h3><div class="acts"><button class="btn red" data-x="efface:${x}">Supprimer</button><button class="btn lite" data-x="shut">Annuler</button></div>`);
    if (a === 'efface') { S.free.splice(+x, 1); Q.d = null; save(); shut(); return libres(); }
    if (a === 'dk') { shut(); return change(x, +y); }
    if (a === 'chg') return change(x, +y);
  }
  if (d.x) ({ emos: choixEmo, re: () => { N.moi = true; Net.send?.({ t: 're' }); b.disabled = true; b.textContent = 'On attend ton ami…'; revanche(); }, sauver: sauvegarde,
    copier: () => { const t = $('#sv'); t.select(); (navigator.clipboard?.writeText(t.value) || Promise.reject()).then(() => toast('Code copié'), () => toast('Sélectionne le code et copie-le à la main')); },
    charger: () => { try { const n = lireCode($('#sv2').value); if (!n.types.length && !n.free.length) throw 0; S = n; save(); home(); toast('Partie chargée'); } catch { toast('Ce code n’est pas valable'); } },
    menu: () => popup(`<h3>Menu</h3><p><b>Ton passif ${T[D.G.p[D.me].type].nom} :</b> ${T[D.G.p[D.me].type].pas}</p><p><b>Passif adverse ${T[D.G.p[1 - D.me].type].nom} :</b> ${T[D.G.p[1 - D.me].type].pas}</p><div class="acts">${D.ctx.net ? '<button class="btn" data-x="emos">Réagir</button>' : ''}<button class="btn" data-x="snd">Son : ${S.snd ? 'oui' : 'non'}</button><button class="btn" data-x="mus">Musique : ${S.mus ? 'oui' : 'non'}</button><button class="btn" data-x="quit">Quitter le duel</button><button class="btn red" data-x="shut">Continuer</button></div>`),
    shut, mull: mullOk, go: () => { shut(); pre.go(); }, lead: useLead,
    quick: () => { shut(); start([toPlay(monDeck(), 'Toi'), advers()], { mode: 'quick', lv: Q.lv }); },
    auto: () => { const z = cur(); remplace(autoDeck(z.t, B.i != null ? pool(z.t, 3) : ownPool(z.t))); toast('Deck composé avec tes meilleures cartes'); }, vider: () => remplace({}),
    defaire: () => { const c = B.undo.pop(); if (c) { cur().cards = JSON.parse(c); save(); majBande(); majNb(); } }, modif: () => { shut(); D = null; B.i = null; B.t = pre.t; decks(); scrollTo(0, 0); }, neuf,
    cont: () => { shut(); draw(); if (FX.on) FX.manche(); if (D.G.fin) return next(); next(); flush(); },
    pass: () => {
      if (!mine()) return; const G = D.G, me = D.me, p = previ({ t: 'pass' }), perdu = p && p.moi[1] < p.lui[1];
      if (perdu && (G.p[1 - me].passed || G.p[me].gems === 1)) return popup(`<h3>Passer maintenant ?</h3><p>${G.p[1 - me].passed ? G.p[me].gems === 1 ? 'Tu perdras le duel.' : 'Tu perdras cette manche.' : 'Tu es derrière et il ne te reste qu’une Poké Ball : tu risques de perdre le duel.'} Score : ${p.moi[1]} à ${p.lui[1]}.</p><div class="acts"><button class="btn red" data-x="passe">Passer quand même</button><button class="btn lite" data-x="shut">Continuer à jouer</button></div>`);
      doAct({ t: 'pass' });
    }, passe: () => { shut(); if (mine()) doAct({ t: 'pass' }); }, mus: () => { S.mus = !S.mus; save(); $$('[data-x=mus]').forEach(b => b.textContent = `Musique : ${S.mus ? 'oui' : 'non'}`); ambiance(); }, snd: () => { S.snd = !S.snd; save(); shut(); if (!D.busy) draw(); },
    quit: () => popup(`<h3>Quitter le duel ?</h3><p>${D.ctx.net ? 'La partie avec ton ami s’arrêtera.' : 'Tu pourras le reprendre depuis l’accueil.'}</p><div class="acts"><button class="btn red" data-x="bye">Quitter</button><button class="btn lite" data-x="shut">Continuer</button></div>`),
    bye: () => { Net.close(); home(); }, host: () => connect(true), join: () => connect(false) })[d.x]?.();
});
addEventListener('input', e => { if (e.target.id === 'pseudo') { S.pseudo = e.target.value.trim().slice(0, 12); save(); } if (e.target.id === 'titre') { S.titre = e.target.value; save(); } if (e.target.id === 'bq') { B.q = e.target.value; majGrille(); } if (e.target.id === 'btri') { B.tri = e.target.value; majGrille(); } if (e.target.id === 'nomd' && B.i != null) { S.free[B.i].nom = e.target.value.trim() || 'Sans nom'; save(); } });
let dr = null;
addEventListener('pointerdown', e => { const b = e.target.closest('[data-h]'); if (b && D && !modal.innerHTML && !dr) dr = { u: +b.dataset.h, k: b.dataset.k, x: e.clientX, y: e.clientY, id: e.pointerId, b }; });
addEventListener('pointermove', e => {
  if (!dr || e.pointerId !== dr.id) return;
  const dx = e.clientX - dr.x, dy = e.clientY - dr.y;
  if (!dr.g && Math.hypot(dx, dy) > 10 && mine() && (e.pointerType === 'mouse' || -dy > Math.abs(dx))) { D.sel = dr.u; mark(); const t = document.createElement('div'); t.className = 'ghost'; t.innerHTML = card(dr.k, { tag: 'div', st: '--h:170px' }); document.body.append(t); dr.g = t; }
  if (dr.g) { dr.g.style.left = e.clientX + 'px'; dr.g.style.top = e.clientY + 'px'; }
});
addEventListener('pointerup', e => {
  if (!dr || e.pointerId !== dr.id) return; const z = dr; dr = null;
  if (!z.g) { if (Math.hypot(e.clientX - z.x, e.clientY - z.y) > 12) return; if (small()) return; if (D.sel === z.u && mine()) tryPlay(z.u); else { D.sel = z.u; mine() ? mark() : info(z.k); } return; }
  z.g.remove(); const el = document.elementFromPoint(e.clientX, e.clientY), r = el?.closest('.row'), c = el?.closest('.board .card');
  if (!r) { D.sel = null; return mark(); }
  tryPlay(z.u, r.dataset.row, z.k === 'rappel' && c && +r.dataset.side === D.me && !C[c.dataset.k].hero || c && +r.dataset.side !== D.me && (C[z.k].coeur || C[z.k].ab === 'charme') ? +c.dataset.u : undefined);
});
addEventListener('click', e => { const c = e.target.closest('.fiche .card,.gleader'); if (c) cri(c.dataset.k ? C[c.dataset.k].id : +c.dataset.id); });
addEventListener('contextmenu', e => { const c = e.target.closest('.cel'); if (c && !small()) { e.preventDefault(); change(c.dataset.c, -1); } });
addEventListener('toggle', e => { if (e.target.className === 'chef') B.chef = e.target.open; }, true);
addEventListener('pointercancel', () => { dr?.g?.remove(); dr = null; });
addEventListener('keydown', e => { const t = e.target; if (e.key !== 'Enter' && e.key !== ' ') return; if (t.dataset?.h && D) { if (small()) return; e.preventDefault(); const u = +t.dataset.h; if (D.sel === u) tryPlay(u); else { D.sel = u; mark(); } } else if (t.matches?.('.row.ok')) { e.preventDefault(); t.click(); } });
addEventListener('pointerover', e => { const l = e.pointerType === 'mouse' && !small() && e.target.closest('.cel .card,.bande .card'); if (l && $('#bi')) $('#bi').innerHTML = lire(l.dataset.k); else if (e.pointerType === 'mouse' && $('#bi') && !$('#bi .bil') && e.target.closest('.filtres,.opts,.chef,.navi,.top,.tete')) $('#bi').innerHTML = lire(); const b = e.pointerType === 'mouse' && !dr && D && e.target.closest('.hand .card,.board .card'); if (b && !small()) { const c = b.dataset.u && D.G.p.flatMap(p => RS.flatMap(r => p.rows[r])).find(c => c.u === +b.dataset.u); info(b.dataset.k, null, c); } });
let gl; addEventListener('touchstart', e => { gl = e.target.closest('.fiche.pages') ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
addEventListener('touchend', e => { if (!gl) return; const x = e.changedTouches[0].clientX - gl[0], y = e.changedTouches[0].clientY - gl[1]; gl = null; if (Math.abs(x) > 55 && Math.abs(x) > Math.abs(y) * 1.6) { const h = handSorted(), i = h.indexOf(D?.sel); if (i >= 0) ficheMain(h[(i + (x < 0 ? 1 : -1) + h.length) % h.length]); } });
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => D && !dr && !D.busy && draw(), 150); });
// images de décor pour la feuille de style
for (const t in T) if (im('ter_' + t, 'webp')) document.documentElement.style.setProperty('--ter-' + t, `url("${im('ter_' + t, 'webp')}")`);
for (const [v, n] of Object.entries({ bois: 'bois2', fond: 'fond', taverne: 'taverne', dos: 'dos', cadre: 'cadre', tige: 'tige', barre: 'barre', r0: 'r0', r1: 'r1', r2: 'r2', r3: 'r3', r4: 'r4', r5: 'r5' })) document.documentElement.style.setProperty('--' + v, `url("${im(n, 'webp')}")`);
home();
