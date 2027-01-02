'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], app = $('#app'), modal = $('#modal');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
// images : regroupées dans img1.js à img17.js, transformées en adresses locales au chargement
const IMGS = {}; for (const n in window.IMG) { const b = atob(IMG[n]); IMGS[n] = URL.createObjectURL(new Blob([Uint8Array.from(b, c => c.charCodeAt(0))], { type: 'image/webp' })); } window.IMG = null;
const im = (n, x) => IMGS[n + '.' + x];
const pick = a => a[Math.floor(Math.random() * a.length)];
// ---- icônes des boutons (celles des capacités sont dans icones.js) ----
const sv = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
// ---- sauvegarde (dans ce navigateur) ----
// Co : vrai quand on est dans l'histoire en coop. Les cartes et les decks sont communs ; seule l'étape (S.coop.step) est à part
let Co = false; const SV = () => S;
const KEY = 'pokegwent1', COOP0 = { step: 0, v2: 1, v3: 1, v4: 1, v5: 1, v6: 1, v7: 1, v8: 1, v9: 1 };
// or : écus, ec : éclats, sh : exemplaires shiny possédés, shu : combien il en met dans ses decks, plx : plateaux achetés, plat : plateau choisi, vit : vitrine du jour
let S = { v: 1, bl: 2, f: 1, lim: 1, own: {}, types: [], free: [], rk: null, st: {}, ex: [], decks: {}, leads: {}, wins: {}, step: 0, snd: true, mus: true, or: ECUS.debut, ec: 0, sh: {}, shu: {}, lsh: {}, plx: [], plat: '', coop: { ...COOP0 } };
try { const j = JSON.parse(localStorage.getItem(KEY)); if (j && j.v === 1) { if (!j.f) localStorage.setItem(KEY + '-avant', JSON.stringify(j)); S = { ...S, bl: 0, f: 0, lim: 0, ...j }; } } catch {}
// anciennes parties : les Danse-Lames en trop deviennent les nouveaux boosts, sans rien perdre
// les parties d'avant la version 65 avaient une collection en solo et une autre en coop : on réunit tout, sans rien perdre
function fusion(o) {
  const c = o.coop || {}; o.own ||= {}; o.types ||= []; o.decks ||= {}; o.leads ||= {}; o.wins ||= {}; o.free ||= [];
  for (const [k, n] of Object.entries(c.own || {})) if (C[k] && n > 0) o.own[k] = Math.min(C[k].n, (o.own[k] || 0) + n);
  for (const [t, n] of Object.entries(c.wins || {})) if (T[t]) o.wins[t] = (o.wins[t] || 0) + n;
  for (const t of c.types || []) { const d = c.decks?.[t]; if (!T[t]) continue;
    if (!o.types.includes(t)) { o.types.push(t); o.decks[t] = d || { ...STARTER[t] }; o.leads[t] = c.leads?.[t] || leadsOf(t)[0]; }
    else if (d && JSON.stringify(Object.entries(d).sort()) !== JSON.stringify(Object.entries(o.decks[t] || {}).sort())) o.free.push({ t, lead: c.leads?.[t] || leadsOf(t)[0], nom: `${T[t].nom} coop`, cards: d }); }
  // champions déjà battus : leur type est débloqué, même s'il a changé
  if (o.types.length) for (const f of [...FOES.slice(0, o.step || 0), ...DUOS.slice(0, c.step || 0).flatMap(d => d.f.map(i => DRS[i]))]) if (f.boss && !f.norm && !o.types.includes(f.t)) { o.types.push(f.t); o.decks[f.t] = { ...STARTER[f.t] }; o.leads[f.t] = leadsOf(f.t)[0]; }
  // les decks de départ font partie de la collection
  for (const t of o.types) for (const [k, n] of Object.entries(STARTER[t] || {})) o.own[k] = Math.max(o.own[k] || 0, n);
  o.coop = { ...COOP0, step: c.step || 0 }; o.or ??= ECUS.debut; o.ec ??= 0; o.sh ||= {}; o.shu ||= {}; o.plx ||= []; o.plat ||= ''; o.f = 1;
}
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
  if (!o.f) fusion(o);
  // decks enregistrés : on retire les cartes qui n'ont plus le droit d'y être, et on complète avec les meilleures cartes disponibles
  const range = (d, t, P) => { const X = Object.keys(d).filter(k => !C[k] || !inType(k, t)); if (!X.length) return; for (const k of X) delete d[k]; let n = 0; for (const k in d) if (!C[k].spe) n += d[k]; const A = autoDeck(t, P); for (const [L, K] of [[A, Object.keys(A)], [P, Object.keys(P)]]) for (const k of K) while (!C[k].spe && n < MIN_U && (d[k] || 0) < L[k]) { d[k] = (d[k] || 0) + 1; n++; } };
  for (const z of [o]) for (const t in z?.decks || {}) if (T[t] && z.decks[t]) range(z.decks[t], t, Object.fromEntries(Object.entries(z.own || {}).filter(([k, n]) => n && C[k] && inType(k, t))));
  for (const z of o.free || []) if (T[z.t] && z.cards) range(z.cards, z.t, Object.fromEntries(Object.entries(o.own || {}).filter(([k, n]) => n && C[k] && inType(k, z.t))));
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
// contour : une moitié par type, Normal compris. Mew et Mewtwo vont dans tous les decks sans être Normal : ils restent Psy
const NEUTRE = ['150', '151'], bords = d => { const ty = d.t.filter(t => t !== 'n'); return ty.length && ty.length < d.t.length && !NEUTRE.includes(d.k) ? [...ty, 'n'] : ty.length ? ty : ['n']; };
const tyc = d => { const [a, b, c] = bords(d); return `--c:var(--${a});${b ? `--c2:var(--${b});` : ''}${c ? `--c3:var(--${c});` : ''}`; };
function card(k, o = {}) {
  const d = C[k], f = o.rg ? d.rage[o.rg - 1] : d, pw = o.pw ?? f.pow, g = o.tag || 'button';
  return `<${g} class="${['card', d.evo && !aSuite.has(k) && 'fin', d.spe && 'spe', d.hero && 'hero', d.rar === 'ultra' && 'ultra', f.nom.length > 16 ? 'nm3' : f.nom.length > 11 && 'nm2', d.hero && (d.evo || d.ab !== 'heros') && 'mega', d.hero && bords(d)[1] && 'bi', 'o-' + (d.t.find(t => t !== 'n') || 'n'), o.rg && d.ab !== 'tetegel' && 'enr', o.sh && (d.sai ? 'rgsk' : 'shiny'), o.cls].filter(Boolean).join(' ')}" style="${tyc(d)}${o.st || ''}" data-k="${k}" ${o.at || ''} aria-label="${f.nom}${o.rg && d.ab !== 'tetegel' ? ', enragé' : ''}${d.spe ? '' : ', puissance ' + pw}"><img src="${o.sh && imSk(d, f, o.sh) || im(d.spe ? d.k : f.id, 'webp')}" alt="" draggable="false"${o.sh ? ` onerror="this.onerror=null;this.src='${im(d.spe ? d.k : f.id, 'webp')}'"` : ''}>${d.spe ? '' : `<span class="pw ${pw > f.pow ? 'up' : pw < f.pow ? 'dn' : ''}">${pw}</span>`}<span class="ics">${d.spe ? '' : `<i class="ic r">${IC[d.row]}</i>`}${d.ab ? `<i class="ic a">${IC[d.ab]}</i>` : ''}${d.evo ? `<i class="ic e">${IC.evo}</i>` : ''}${d.hero && d.ab !== 'heros' ? `<i class="ic e h">${IC.heros}</i>` : ''}</span>${o.mk || ''}${o.sh && !d.sai ? '<span class="etin" title="Shiny"></span>' : ''}${o.co ? `<span class="co" title="Porte un cœur">${IC.charme}</span>` : ''}${o.qt ? `<span class="qt">${o.qt}</span>` : ''}<span class="nm">${f.nom}</span></${g}>`;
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
  return eff(d.row, ROW[d.row], d.t[0] === 'n' ? 'Va dans tous les decks.' + (d.ami ? ` Idéal avec le type ${d.ami.map(t => T[t].nom).join(' ou ')}.` : '') : (d.t.length > 1 ? 'Va dans les decks ' + d.t.map(t => T[t].nom).join(d.t.length > 2 ? ', ' : ' et ') : 'Type ' + T[d.t[0]].nom) + '.' + (d.jeton ? ' Il n’est jamais dans un deck : Brindibou et Efflèche l’appellent.' : '')) + (d.ab ? eff(d.ab, AB[d.ab][0], abTxt(d)) : '') + (d.hero && d.ab !== 'heros' ? eff('heros', RNOM[d.rar], AB.heros[1]) : '') + (d.rage ? `<div class="formes">${d.rage.map((f, i) => `<figure class="${c?.rg === i + 1 ? 'on' : ''}"><img src="${im(f.id, 'webp')}" alt=""><figcaption><b>${f.pow}</b> ${f.nom}${d.rage.length > 1 ? i ? '<br>2e rage' : '<br>1re rage' : ''}</figcaption></figure>`).join('')}</div>` : '') + (d.evo ? eff('evo', 'Évolution', d.ab === 'sommeil' ? `Si ${C[d.evo].nom} est sur ton terrain, il évolue : au réveil, il vaut 12 au lieu de 8.` : C[d.evo].ab === 'espion' ? `Si ton espion ${C[d.evo].nom} est chez l’adversaire, il quitte son camp et évolue : ${d.nom} gagne +${EVO_BONUS}.` : `Si ${C[d.evo].nom} est sur ton terrain, il évolue : sa puissance s’ajoute, avec +${EVO_BONUS} en prime.`) : '') + (nx.length ? `<p>Évolue en ${nx.join(', ')}.</p>` : '') + (c?.psn ? eff('poison', 'Empoisonné', 'Il perd 1 à chaque carte adverse, jusqu’à 1.') : '') + (c?.rac ? eff('rac', 'Enraciné', 'Le passif Plante l’a gardé de la manche précédente, avec sa puissance de base.') : '') + (c?.e ? eff('orage', `Passif Électrik +${c.e}`, 'Ce bonus n’est jamais doublé, mais il peut être affaibli.') : '') + (c?.bo ? eff('bo', 'Bouclier de diamant', 'Il annule la prochaine attaque qui vise ce Pokémon, puis se brise.') : '') + (c?.ch ? eff('charme', 'Charmé', 'Il a changé de camp. Le passif Fée lui a donné +2.') : '') + (c?.co ? eff('charme', 'Sous le charme', 'Il porte déjà un cœur : au prochain, il change de camp. Le faire évoluer ou le reprendre en main efface le cœur.') : '') + (c?.gl ? eff('gel', 'Gelé', 'Il ne compte que pour sa puissance de base. Le faire évoluer le dégèle, sauf si toute la rangée est gelée.') : '') + (c?.slp ? eff('sommeil', 'Endormi', 'Sa puissance est divisée par deux.') : '');
}
const small = () => innerWidth <= 1080;
const popup = (h, cls = '') => { $('#toast').innerHTML = ''; modal.innerHTML = `<div class="box ${cls}" role="dialog" aria-modal="true">${h}</div>`; modal.querySelector('.btn')?.focus({ preventScroll: true }); };
const shut = () => { modal.innerHTML = ''; };
// fiche d'une carte en grand, avec ses effets. acts : boutons propres à l'endroit où elle est ouverte
const CROIX = sv('<path d="M5 5l14 14M19 5 5 19"/>');
const fiche = (k, acts = '', o = {}) => popup(`<button class="croix" data-x="shut" aria-label="Fermer">${CROIX}</button><div class="vue">${o.pages ? `<button class="fl" data-x="near:-1" aria-label="Carte précédente">${sv('<path d="M15 4 7 12l8 8"/>')}</button>` : ''}${card(k, { tag: 'div', pw: o.pw, rg: o.c?.rg, sh: o.sh ?? estSh(o.c) })}${o.pages ? `<button class="fl" data-x="near:1" aria-label="Carte suivante">${sv('<path d="m9 4 8 8-8 8"/>')}</button>` : ''}${o.et ? etoile(k) : ''}</div><h3>${o.c?.rg ? C[k].rage[o.c.rg - 1].nom : C[k].nom}</h3>${o.prev || ''}<div class="txt">${desc(k, o.c)}</div>${acts ? `<div class="acts" style="width:100%">${acts}</div>` : ''}`, 'fiche' + (o.pages ? ' pages' : ''));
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
  { id: 'c100', nom: 'Collection complète', txt: 'Possède tous les exemplaires de toutes les cartes.', img: 151, but: 100, v: () => Math.floor(collec()[0] / collec()[1] * 100), pc: 1, pl: 'tresor' },
  ...EXCOL,
  { id: 'red', nom: 'Au sommet', txt: 'Bats Red.', img: 243, but: 1, v: () => S.step > FOES.findIndex(f => f.nom === 'Red') ? 1 : 0 },
  { id: 'rage', nom: 'Vague de colère', txt: 'Fais entrer 25 berserkers en rage.', img: 760, but: 25, v: () => S.st.rage || 0 },
  { id: 'charme', nom: 'Bourreau des cœurs', txt: 'Attire 20 Pokémon adverses dans ton camp.', img: 700, but: 20, v: () => S.st.charme || 0 },
  { id: 'duo', nom: 'Frères d’armes', txt: 'Gagne 5 combats de l’histoire en coop.', img: 'dr25', but: 5, v: () => S.st.coop || 0 },
  { id: 'ami', nom: 'Entre amis', txt: 'Gagne un duel à deux en ligne.', img: 311, but: 1, v: () => S.st.ami || 0 }
];
// vérifie les exploits ; renvoie le texte à afficher pour ceux qui viennent d'être réussis
function exploits() {
  const n = EXPL.filter(e => !S.ex.includes(e.id) && e.v() >= e.but); let h = '';
  for (const e of n) { S.ex.push(e.id); const g = S.types.length ? tirage([tire(c => !c.spe), tire(() => 1)]) : []; h += `<div class="exo"><img src="${e.dos || e.pl ? recIm(e) : im(e.img, 'webp')}" alt=""><p><b>Exploit : ${e.nom}</b>${e.dos ? `<br>${DOS[e.dos]} débloqué !` : e.pl ? `<br>Plateau ${PLEX[e.pl]} débloqué !` : ''}${g.length ? `<br>Tu gagnes ${g.map(r => C[r.k].nom + (r.sh ? ' shiny' : '') + (r.ecl ? ` (en double : +${r.ecl} éclats)` : '')).join(' et ')}.` : ''}</p></div>`; }
  // les plateaux exclusifs rejoignent ceux du joueur
  for (const e of EXPL) if (e.pl && S.ex.includes(e.id) && !S.plx.includes(e.pl)) { S.plx.push(e.pl); n.push(e); }
  if (n.length) save(); return h;
}
// ---- profil : nom, avatar et titre, montrés aux autres joueurs ----
const AV0 = '133', TITRE0 = 'Nouveau venu';
const avatar = k => im('f' + k, 'webp') || im(k, 'webp') || im(AV0, 'webp');   // fdr0… : visages des dresseurs
const titreDe = id => EXPL.find(e => e.id === id)?.nom || TITRE0;
const monProf = () => ({ nom: (S.pseudo || '').trim() || 'Joueur', av: im(S.avatar, 'webp') ? S.avatar : AV0, ti: S.ex.includes(S.titre) ? S.titre : '', pl: S.plx.includes(S.plat) ? S.plat : '', dos: monDos() });
// profil reçu d'un autre joueur : on ne garde que ce qui existe dans le jeu
const okProf = p => ({ nom: String(p?.nom || '').trim().slice(0, 12) || 'Joueur', av: typeof p?.av === 'string' && AVATARS().some(g => g.L.some(a => a.k === p.av)) ? p.av : AV0, ti: EXPL.some(e => e.id === p?.ti) ? p.ti : '', pl: lesPl().includes(p?.pl) ? p.pl : '', dos: Object.hasOwn(DOS, p?.dos || '') ? p.dos : '' });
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
  <dl><div><dt>Duels gagnés</dt><dd>${w}<small> sur ${n}</small></dd></div><div><dt>Type favori</dt><dd>${fav && fav[1] ? T[fav[0]].nom : 'Aucun'}</dd></div><div><dt>Collection</dt><dd>${l}<small> sur ${tot}</small></dd></div><div><dt>Mode classé</dt><dd>${LIGUES[ligue(ptsR())][1]}<small> ${ptsR()} points</small></dd></div><div><dt>Exploits</dt><dd>${S.ex.length}<small> sur ${EXPL.length}</small></dd></div></dl></section>
  <h3 class="st3">Ton plateau de jeu</h3><div class="pls mini">${[['', 'Par défaut', 'Celui de ton type'], ...lesPl().filter(k => S.plx.includes(k)).map(k => [k, nomPl(k), 'Pour tous les types'])].map(([k, n, x]) => `<button class="ppl ${(S.plx.includes(S.plat) ? S.plat : '') === k ? 'ok' : ''}" data-x="plat:${k}" aria-pressed="${(S.plat || '') === k}"><div style="background-image:url('${im('ter_' + (k || fav?.[0] || 'feu'), 'webp')}')"></div><b>${n}</b><small>${x}</small></button>`).join('')}<button class="ppl plus" data-x="voirpl"><i>+</i><b>Boutique</b><small>D’autres plateaux</small></button></div>
  <h3 class="st3">Ton dos de cartes</h3><div class="doss">${['', ...Object.keys(DOS)].map(k => { const a = !k || aDos(k), e = EXPL.find(e => e.dos === k); return `<button class="dosb ${monDos() === k ? 'on' : ''}" data-x="dos:${k}" ${a ? '' : 'disabled'} aria-pressed="${monDos() === k}"><img src="${dosIm(k)}" alt=""><b>${k ? DOS[k] : 'Dos classique'}</b>${a ? '' : `<small>${e.txt}</small>`}</button>`; }).join('')}</div>
  <h3 class="st3">Choisis ton avatar</h3><div class="avtabs" role="group" aria-label="Familles d’avatars">${G.map(x => `<button class="${x === g ? 'on' : ''}" style="--c:var(--${T[x.id] ? x.id : 'n'})" data-avg="${x.id}">${x.nom}</button>`).join('')}</div>
  <div class="avs">${g.L.map(a => `<button class="${a.k === p.av ? 'on' : ''}" data-av="${a.k}" aria-pressed="${a.k === p.av}">${rond(a.k)}<span>${a.nom}</span></button>`).join('')}</div>
  <p class="intro" style="margin-top:20px">Ton profil est montré aux autres dans les duels à deux et à la table à quatre. Il est gardé avec ta partie, et le code de Sauvegarde l’emporte aussi.</p></div>`;
}
function pageExploits() {
  exploits();
  app.innerHTML = `<div class="page">${head('Exploits', `<span>${S.ex.length} / ${EXPL.length}</span>`, 'adv')}<p class="intro">Chaque exploit réussi t’offre 2 cartes. Ils comptent dans tous les modes.</p><div class="exs">${EXPL.map(e => { const ok = S.ex.includes(e.id), v = Math.min(e.v(), e.but); return `<div class="exl ${ok ? 'ok' : ''}"><img src="${im(e.img, 'webp')}" alt=""><div><b>${e.nom}</b><p>${e.txt}</p>${e.dos || e.pl ? `<p class="exr">En plus : ${e.dos ? DOS[e.dos] : 'plateau ' + PLEX[e.pl]}</p>` : ''}${ok ? '<strong>Réussi</strong>' : `<div class="jauge"><span></span><b>${v}${e.pc ? ' %' : ''} / ${e.but}${e.pc ? ' %' : ''}</b><i><i style="width:${v / e.but * 100}%"></i></i></div>`}</div></div>`; }).join('')}</div></div>`;
}
// ---- code de sauvegarde, pour passer d'un appareil à l'autre ----
const enCode = o => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o))));
// ne garde d'un code reçu que ce qui existe vraiment dans le jeu
function lireCode(t) {
  const j = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.replace(/\s/g, '')), c => c.charCodeAt(0)))); if (!j || j.v !== 1) throw 0; migre(j);
  const o = (a, k) => Object.hasOwn(a, k), nb = (x, m) => Math.max(0, Math.min(m, Math.floor(+x) || 0)), cartes = (d, t) => Object.fromEntries(Object.entries(d || {}).filter(([k]) => o(C, k) && (!t || inType(k, t))).map(([k, n]) => [k, nb(n, C[k].n)]).filter(e => e[1]));
  const lead = (t, l) => o(LEAD, l) && LEAD[l].t === t ? l : leadsOf(t)[0], n = {};
  const nbs = (d, f) => Object.fromEntries(Object.entries(d || {}).filter(([k]) => o(C, k)).map(([k, n]) => [k, nb(n, f(k))]).filter(e => e[1])), own0 = cartes(j.own), sh0 = nbs(j.sh, k => own0[k] || 0);
  const partie = (j, max) => { const types = (Array.isArray(j?.types) ? j.types : []).filter((t, i, a) => o(T, t) && a.indexOf(t) === i), own = cartes(j?.own); return { own, types, step: nb(j?.step, max), last: types.includes(j?.last) ? j.last : types[0], wins: Object.fromEntries(Object.keys(T).map(t => [t, nb(j.wins?.[t], 1e6)]).filter(e => e[1])), leads: Object.fromEntries(types.map(t => [t, lead(t, j.leads?.[t])])), decks: Object.fromEntries(types.map(t => [t, Object.fromEntries(Object.entries(cartes(j.decks?.[t], t)).map(([k, v]) => [k, Math.min(v, own[k] || 0)]).filter(e => e[1]))])) }; };
  for (const [k, v] of Object.entries(j.st || {})) if (['win', 'parf', 'evo', 'evo3', 'ecra', 'dodo', 'ko', 'pil', 'ami', 'duel', 'rage', 'charme', 'coop', 'boss', 'quete', 'troc', 'draft', 'drmax'].includes(k)) n[k] = nb(v, 1e6); n.types = (Array.isArray(j.st?.types) ? j.st.types : []).filter(t => o(T, t));
  return migre({ v: 1, bl: 2, f: 1, ...partie(j, FOES.length), coop: { ...COOP0, step: nb(j.coop?.step, DUOS.length) }, or: nb(j.or, 1e7), ec: nb(j.ec, 1e7), sh: sh0, shu: nbs(j.shu, k => sh0[k] || 0), plx: [...new Set(Array.isArray(j.plx) ? j.plx : [])].filter(k => lesPl().includes(k)), plat: lesPl().includes(j.plat) ? j.plat : '', dos: Object.hasOwn(DOS, j.dos || '') ? j.dos : '', dr: okDraft(j.dr, nb), drj: String(j.drj || '').slice(0, 10), rs: Object.fromEntries(SAIK.filter(k => own0[k]).map(k => [k, nb(j.rs?.[k], 4)])), rk: j.rk ? { ...saisonOk(j.rk, nb), p: nb(j.rk.p, 99999), w: nb(j.rk.w, 1e6), l: nb(j.rk.l, 1e6), L: (Array.isArray(j.rk.L) ? j.rk.L : []).slice(0, 5).filter(z => z && ['h', 'd', 'a'].includes(z.s)).map(z => ({ s: z.s, k: z.s === 'd' ? nb(z.k, 60) : String(z.k), nom: z.nom == null ? undefined : String(z.nom), lead: z.lead == null ? undefined : String(z.lead) })) } : null, bw: Number.isInteger(j.bw?.s) ? { s: j.bw.s } : null,
    qu: j.qu?.L?.length === 3 && j.qu.L.every(q => q && o(QUETES, q.id) && (!QUETES[q.id].type || o(T, q.t))) ? { j: String(j.qu.j).slice(0, 10), L: j.qu.L.map(q => ({ id: q.id, t: QUETES[q.id].type ? q.t : '', n: nb(q.n, QUETES[q.id].but), ok: +!!q.ok })), ch: +!!j.qu.ch, pr: +!!j.qu.pr } : null, lsh: Object.fromEntries(Object.entries(j.lsh || {}).filter(([k]) => o(LEAD, k)).map(([k, n]) => [k, +!!n])), cod: typeof j.cod === 'string' ? j.cod.slice(0, 12) : '',
    vit: j.vit?.j && Array.isArray(j.vit.L) && j.vit.L.every(v => v && o(C, v.k)) ? { j: String(j.vit.j).slice(0, 10), L: j.vit.L.slice(0, 10).map(v => ({ k: v.k, sh: !!v.sh, p: ECUS.vitrine[C[v.k].rar] * (v.sh ? ECUS.shiny : 1), v: +!!v.v })) } : null, pseudo: String(j.pseudo || '').trim().slice(0, 12), avatar: im(j.avatar, 'webp') ? String(j.avatar) : undefined, titre: EXPL.some(e => e.id === j.titre) ? j.titre : '', snd: j.snd !== false, mus: j.mus !== false, tuto: true, 
    free: (Array.isArray(j.free) ? j.free : []).slice(0, 60).filter(z => z && o(T, z.t)).map(z => ({ t: z.t, lead: lead(z.t, z.lead), nom: String(z.nom || 'Deck').slice(0, 24), cards: cartes(z.cards, z.t) })), st: n, ex: (Array.isArray(j.ex) ? j.ex : []).filter(e => EXPL.some(x => x.id === e)) });
}
const sauvegarde = () => { const { duel, ...o } = S; popup(`<h3>Sauvegarde</h3><p>Ta partie reste dans ce navigateur. Copie ce code pour la retrouver sur un autre appareil.</p><textarea id="sv" readonly rows="3" aria-label="Ton code">${enCode(o)}</textarea><button class="btn red" data-x="copier">Copier mon code</button><p>Tu as déjà un code ? Colle-le ici. Il remplacera la partie de cet appareil.</p><textarea id="sv2" rows="3" aria-label="Code à charger" placeholder="Colle ton code"></textarea><div class="acts"><button class="btn" data-x="charger">Charger ce code</button><button class="btn lite" data-x="shut">Fermer</button></div>`); };
const NAVI = [
  ['home', 'Accueil', sv('<path d="M3 11 12 4l9 7M6 9v11h12V9"/>')],
  ['adv', 'Aventure', sv('<path d="M6 21V4M6 5h12l-3 4 3 4H6"/>')],
  ['decks', 'Decks', sv('<rect x="3" y="6" width="11" height="15" rx="2"/><path d="M8 3h11a2 2 0 0 1 2 2v13"/>')],
  ['quick', 'Duel', sv('<path d="M4 4l13 13M20 4 7 17M14 20l6-6M4 14l6 6"/>')],
  ...(Net.ok ? [['online', 'En ligne', sv('<circle cx="8" cy="8" r="3.5"/><circle cx="17" cy="9" r="2.8"/><path d="M2 20c0-4 3-6 6-6s6 2 6 6M16 14c3 0 6 2 6 5"/>')]] : []),
  ['shop', 'Boutique', sv('<path d="M4 9h16l-1 12H5zM8 9V7a4 4 0 0 1 8 0v2"/>')],
  ['rules', 'Règles', sv('<path d="M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14"/>')]
];
const somme = o => Object.values(o).reduce((a, b) => a + b, 0);
const collec = () => { const tot = Object.values(C).reduce((a, c) => a + c.n, 0), l = Object.entries(SV().own).reduce((a, [k, n]) => a + (C[k] && !C[k].sai ? n : 0), 0); return [l, tot]; };
function home() {
  D = null; shut(); const f = FOES[SV().step], neuf = !SV().types.length;
  // chaque bouton laisse voir un coin d'illustration à droite
  const ART = { coop: 'dr25', quick: 68, draft: 1009, online: 852, quatre: 34, decks: 25, shop: 52 }, b = (go, t, d) => `<button class="mb" data-go="${go}">${ART[go] ? `<img src="${im(ART[go], 'webp')}" alt="" class="art">` : ''}${go === 'coop' ? sv('<circle cx="8" cy="7" r="3"/><circle cx="16" cy="7" r="3"/><path d="M3 20v-3a5 5 0 0 1 9-3 5 5 0 0 1 9 3v3M9 20h6"/>') : go === 'draft' ? sv('<rect x="2" y="7" width="8" height="12" rx="1.5"/><rect x="14" y="7" width="8" height="12" rx="1.5"/><rect x="8" y="4" width="8" height="12" rx="1.5"/>') : go === 'quatre' ? sv('<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>') : NAVI.find(n => n[0] === go)[2]}<b>${t}</b><span>${d}</span></button>`;
  const nd = S.types.length + S.free.length, neufVit = S.types.length && S.vit?.j !== jour();
  const av = `<button class="mb or" data-go="adv"><img src="${f && !neuf ? portrait(noDr(S.step)) : im(neuf ? 133 : 143, 'webp')}" alt="" class="tete">${''}<b>${neuf ? 'Commencer l’aventure' : 'Aventure'}</b><span>${neuf ? 'Choisis ton premier deck' : f ? `${f.boss ? 'Prochain champion' : 'Prochain duel'} : ${f.nom}` : 'Terminée, bravo !'}</span>${neuf ? '' : `<em class="prog"><i style="width:${S.step / FOES.length * 100}%"></i></em><small>${S.step} / ${FOES.length}</small>`}</button>`;
  app.innerHTML = `<div class="home"><div class="braises" aria-hidden="true">${Array.from({ length: 16 }, (_, i) => `<i style="--x:${(i * 37 + 11) % 100}%;--d:${(i * 1.7 % 9).toFixed(1)}s;--t:${7 + i * 13 % 7}s;--s:${2 + i % 3}px"></i>`).join('')}</div><div class="haut">${badge(monProf())}<button class="bourse mini" data-go="shop" aria-label="Boutique : ${S.or} écus, ${S.ec} éclats">${nEcu(S.or)}${nEcl(S.ec)}</button></div><h1>PokéGwent</h1><div class="hm">${S.duel ? `<button class="mb rep" data-go="resume">${sv('<path d="M6 4l14 8-14 8z"/>')}<b>Reprendre le duel</b><span>Contre ${esc(S.duel.G.p[1].nom)}, manche ${S.duel.G.round}</span></button>` : ''}${av}${S.types.length ? `<button class="mb def" data-go="defis"><img src="${portrait(BOSS[noBoss()].f[0])}" alt="" class="art">${IC.quete}<b>Défis</b><span>${aPrendre() ? 'Récompense à prendre !' : `Quêtes ${quetes().filter(q => q.ok).length} / 3${bossBattu() ? '' : ', boss à battre'}`}</span>${aPrendre() ? '<u></u>' : ''}</button>` : ''}${Net.ok ? b('coop', 'Histoire coop', S.types.length ? S.coop.step < DUOS.length ? `Étape ${S.coop.step + 1} sur ${DUOS.length}` : 'Terminée, bravo !' : 'À deux') : ''}${b('quick', 'Duel rapide', 'Contre l’IA')}${b('draft', 'Draft', S.dr ? S.dr.ph === 'jeu' ? `${S.dr.w} ${qPl(S.dr.w, 'victoire')}, ${S.dr.l} ${qPl(S.dr.l, 'défaite')}` : S.dr.ph === 'fin' ? 'Récompense à prendre !' : 'Deck en construction' : drGratuit() ? 'Gratuite aujourd’hui' : 'Un deck, 12 duels')}${Net.ok ? b('online', 'Duel à deux', 'En ligne') : ''}${b('quatre', 'Table à quatre', 'Solo ou 2 contre 2')}${b('decks', 'Decks', `${nd} deck${nd > 1 ? 's' : ''}, ${collec()[0]} cartes`)}${b('shop', 'Boutique', neufVit ? 'Nouvelle vitrine !' : 'Boosters et vitrine')}</div><div class="pied"><button data-go="rules">Règles</button><button data-go="exploits">Exploits ${S.ex.length} / ${EXPL.length}</button><button data-x="sauver">Sauvegarde</button><button data-x="mus">Musique : ${S.mus ? 'oui' : 'non'}</button></div><small>Jeu de fan non officiel</small></div>`;
  if (S.rk) { rkS(); annonceS(); }   // une saison vient de finir
  if (!modal.innerHTML) annonceLim();
}
// barre de navigation (en haut sur ordinateur, en bas sur téléphone) et titre de la page
const head = (t, x = '', k = '') => `<nav class="navi" aria-label="Menu">${NAVI.map(([g, n, i]) => `<button data-go="${g}" ${g === k ? 'class="on" aria-current="page"' : ''}>${i}<span>${n}</span>${g === 'shop' && S.types.length && S.vit?.j !== jour() ? '<u aria-label="Nouvelle vitrine"></u>' : ''}</button>`).join('')}</nav><div class="top"><h2>${t}</h2>${x}</div>`;
const sousAv = k => `<div class="seg large" role="group" aria-label="Aventure"><button class="${k ? '' : 'on'}" data-go="adv">Seul</button><button class="${k ? 'on' : ''}" data-go="coop">En coop</button></div>`;
const jauge = (n, tot, t) => `<div class="jauge"><span>${t}</span><b>${n} / ${tot}</b><i><i style="width:${n / tot * 100}%"></i></i></div>`;
// choix du leader : trois portraits, et le pouvoir de celui qui est choisi
const leadRow = (t, sel, at, ouvert = () => true) => `<div class="lds" style="--c:var(--${t})">${leadsOf(t).map((k, i) => { const o = ouvert(k); return `<button class="ld ${k === sel ? 'on' : ''}" ${at(k)} ${o ? '' : 'disabled'} aria-pressed="${k === sel}"><img src="${imL(k, monL(k) && !at(k).includes('"lb:'))}" alt=""><b>${LEAD[k].nom}</b>${o ? '' : `<small>${Math.min(SV().wins[t] || 0, i * 3)} / ${i * 3} victoires</small>`}</button>`; }).join('')}</div><p class="ldt"><b>${LEAD[sel].pw} :</b> ${LEAD[sel].txt}</p><p class="ldt"><b>Passif ${T[t].nom} :</b> ${T[t].pas}</p>`;
const tuile = (o) => `<button class="tu ${o.on ? 'on' : ''}" style="--c:var(--${o.t || 'n'})" ${o.at}>${o.img ? `<img src="${o.src || im(o.img, 'webp')}" alt="">` : `<i class="plus">${o.ic || '+'}</i>`}<b>${esc(o.nom)}</b>${o.sous ? `<small>${o.sous}</small>` : ''}</button>`;
function unlock(t) {
  if (S.types.includes(t)) return false;
  S.types.push(t); const e = debloque(t); S.leads[t] = leadsOf(t)[0]; S.decks[t] = { ...STARTER[t] }; save(); return [e];
}
const ownPool = t => Object.fromEntries(Object.entries(SV().own).filter(([k, n]) => n && inType(k, t)));
const cnt = (D, t) => { let u = 0, s = 0, p = 0; for (const k in D) { if (C[k].spe) s += D[k]; else u += D[k]; p += C[k].pow * D[k]; } const tr = tropD(D, t); return { u, s, p, tr, ok: u >= MIN_U && s <= MAX_S && !tr.length }; };
// ce qui ne va pas dans un deck, en clair
const defautD = c => c.u < MIN_U ? `Encore ${MIN_U - c.u} Pokémon` : c.s > MAX_S ? `${c.s - MAX_S} ${qPl(c.s - MAX_S, 'spéciale')} en trop` : c.tr.length ? `${c.tr[0][1] - c.tr[0][2]} ${LIMN[c.tr[0][0]][c.tr[0][1] - c.tr[0][2] > 1 ? 1 : 0]} en trop` : '';
const leadOpen = k => leadsOf(LEAD[k].t).indexOf(k) * 3 <= (SV().wins[LEAD[k].t] || 0);

function adv() {
  if (!SV().types.length) {
    app.innerHTML = `<div class="page">${head('Choisis ton premier type', sousAv(0), 'adv')}<p class="intro">Tu reçois son deck de départ. Les autres types se gagnent en battant leurs champions.</p><div class="choose">${['plante', 'feu', 'eau'].map(t => `<button class="starter" style="--c:var(--${t})" data-start="${t}"><img src="${im({ plante: 1, feu: 4, eau: 7 }[t], 'webp')}" alt=""><h3>${T[t].nom}</h3><p>${T[t].pas}</p></button>`).join('')}</div></div>`; return;
  }
  const f = FOES[SV().step], [l, tot] = collec();
  app.innerHTML = `<div class="page">${head('Aventure', sousAv(0), 'adv')}
  ${f ? `<section class="suivant" style="--c:var(--${colT(f)})"><img src="${portrait(noDr(SV().step))}" alt=""><div><p>${f.boss ? 'Prochain champion' : 'Prochain adversaire'}</p><h3>${f.nom}</h3><q>${f.dit}</q><p class="chips"><span>${nomT(f)}</span><span>Leader ${LEAD[f.lead].nom}</span><span>${NIV[f.lv]}</span></p><button class="btn red" data-foe="${SV().step}">Affronter</button></div></section>` : '<section class="suivant fini"><div><h3>Tu as battu tout le monde !</h3><p>Rejoue les duels pour finir ta collection.</p></div></section>'}
  <div class="jauges">${jauge(SV().step, FOES.length, 'Dresseurs battus')}${jauge(l, tot, 'Collection')}<button class="jb" data-go="exploits">${jauge(S.ex.length, EXPL.length, 'Exploits')}</button></div>
  <h3 class="st3">Le chemin</h3><div class="path">${FOES.map((f, i) => { const l = i > SV().step; return `<button class="foe ${f.boss ? 'boss' : ''} ${l ? 'lock' : i < SV().step ? 'done' : 'now'}" style="--c:var(--${colT(f)})" ${l ? 'disabled' : ''} data-foe="${i}"><img src="${l ? im('dos', 'webp') : portrait(noDr(i))}" alt=""><i class="no">${f.boss ? IC.heros : i + 1}</i><span><b>${l ? f.boss ? 'Champion' : 'Dresseur' : f.nom}</b>${nomT(f)}</span></button>`; }).join('')}</div></div>`;
}
const noDr = i => DRS.indexOf(FOES[i]), nomT = f => f.norm ? 'Normal' : T[f.t].nom, colT = f => f.norm ? 'n' : f.t, portrait = i => im('dr' + i, 'webp') || im(DRS[i].img, 'webp');
const NIV = ['', 'Facile', 'Moyen', 'Difficile', 'Maître'];
let pre = {};
function deckPick(title, go, extra = '') {           // choix du deck avant un duel
  if (!SV().types.includes(pre.t)) pre.t = SV().last && SV().types.includes(SV().last) ? SV().last : SV().types[0];
  const c = cnt(SV().decks[pre.t], pre.t);
  popup(`${extra}<div class="tuiles">${SV().types.map(t => { const c = cnt(SV().decks[t], t); return tuile({ t, on: t === pre.t, img: 1, src: imL(S.leads[t]), nom: T[t].nom, sous: c.ok ? `Puissance ${c.p}` : 'À revoir', at: `data-pt="${t}"` }); }).join('')}</div>${c.ok ? '' : `<p class="bad">Ce deck n’est pas valable : ${defautD(c).toLowerCase()}.</p>`}<div class="acts"><button class="btn red" data-x="go" ${c.ok ? '' : 'disabled'}>Combattre</button><button class="btn lite" data-x="modif">Modifier ce deck</button><button class="btn lite" data-x="shut">Annuler</button></div>`, 'duelbox');
  pre.again = () => deckPick(title, go, extra); pre.go = () => { SV().last = pre.t; go({ type: pre.t, lead: SV().leads[pre.t], cards: flat(SV().decks[pre.t]), sh: mesSh(SV().decks[pre.t], S.leads[pre.t]), nom: 'Toi' }); };
}
const foePick = (i, vrai) => { if (!i && !vrai) return choixTuto(); const f = FOES[i]; deckPick('Avec quel deck ?', d => start([d, { type: f.t, lead: f.lead, nom: f.nom, av: im('dr' + noDr(i), 'webp') ? 'dr' + noDr(i) : String(f.img), cards: flat(deckDe(f)) }], { mode: 'adv', foe: i, lv: f.lv }), `<div class="face" style="--c:var(--${colT(f)})"><img src="${portrait(noDr(i))}" alt=""><div><h2>${f.nom}</h2><p>« ${f.dit} »</p><p class="chips"><span>${nomT(f)}</span><span>${NIV[f.lv]}</span></p><p><b>${LEAD[f.lead].nom} :</b> ${LEAD[f.lead].txt}</p><p><b>Passif${f.norm ? ' ' + T[f.t].nom : ''} :</b> ${T[f.t].pas}</p></div></div><h3>Avec quel deck ?</h3>`); };

// ---- duel rapide ----
// Q.h : deck d'histoire de ce type ; Q.d : numéro d'un deck libre ; sinon deck de départ du type Q.a, même pas encore débloqué
let Q = { a: 'feu', b: 'eau', la: 'hooh', lb: 'kyogre', lv: 2 };
const leadBtn = (k, on, at, lock) => `<button class="lead ${on ? 'on' : ''} ${lock ? 'lock' : ''}" style="--c:var(--${LEAD[k].t})" ${at} ${lock ? 'disabled' : ''} aria-pressed="${!!on}"><img src="${im(LEAD[k].id, 'webp')}" alt=""><span><b>${LEAD[k].nom}</b>${lock || LEAD[k].pw + ' : ' + LEAD[k].txt}</span></button>`;
const myFree = () => Q.d != null && S.free[Q.d] && freeOk(S.free[Q.d]) ? S.free[Q.d] : null;
const hist = () => myFree() ? null : Q.h && S.types.includes(Q.h) && cnt(S.decks[Q.h], Q.h).ok ? Q.h : null;
const monDeck = () => { const t = hist(); return myFree() || (t ? { t, lead: S.leads[t], cards: S.decks[t] } : { t: Q.a, lead: leadOpen(Q.la) && LEAD[Q.la].t === Q.a ? Q.la : leadsOf(Q.a)[0], cards: STARTER[Q.a] }); };
// premier passage : on propose le dernier deck joué dans l'histoire
const qDef = () => { if (Q.vu || !S.types.length) return; Q.vu = 1; if (Q.d == null && !Q.h) Q.h = S.types.includes(S.last) ? S.last : S.types[0]; };
function choixDeck() {
  qDef(); const z = myFree(), h = hist(), t = monDeck().t, L = monDeck().lead, salle = X && !X.G, tu = (x, on, at, sous, off) => tuile({ t: x, on, img: 1, src: imL(leadsOf(x)[0]), nom: T[x].nom, sous, at: `${at} ${off ? 'disabled' : ''}` });
  const grp = (n, L) => L.length ? `<h4 class="grpd">${n}</h4><div class="tuiles">${L.join('')}</div>` : '';
  return `<div class="panneau"><h3>Ton deck</h3>${grp('Mes decks d’histoire', S.types.map(x => { const ok = cnt(S.decks[x], x).ok; return tuile({ t: x, on: h === x, img: 1, src: imL(S.leads[x]), nom: T[x].nom, sous: ok ? `Puissance ${cnt(S.decks[x], x).p}` : 'À revoir', at: `data-q="h:${x}" ${ok ? '' : 'disabled'}` }); }))}${grp('Mes decks libres', [...S.free.map((f, i) => tuile({ t: f.t, on: z === f, img: 1, src: imL(f.lead), nom: f.nom, sous: freeOk(f) ? `Puissance ${cnt(f.cards).p}` : 'À revoir', at: `data-q="d:${i}" ${freeOk(f) ? '' : 'disabled'}` })), ...(salle ? [] : [tuile({ nom: S.free.length ? 'Gérer' : 'Créer', at: 'data-go="libres"' })])])}<details class="depart" ${!z && !h || Q.dep ? 'open' : ''}><summary>Decks de départ<small>Un deck équilibré par type, même si tu ne l’as pas débloqué</small></summary><div class="tuiles">${Object.keys(T).map(x => tu(x, !z && !h && x === t, `data-q="a:${x}"`, 'Départ')).join('')}</div></details>${z || h ? `<p class="ldt"><b>${LEAD[L].nom}, ${LEAD[L].pw} :</b> ${LEAD[L].txt}</p><p class="ldt"><b>Passif ${T[t].nom} :</b> ${T[t].pas}</p><button class="btn" data-x="${z ? 'edit:' + Q.d : 'edith:' + h}">Modifier ce deck</button>` : leadRow(t, L, k => `data-q="la:${k}"`, leadOpen)}</div>`;
}
function quick() {
  const h = Q.b === '?';
  app.innerHTML = `<div class="page avecbarre">${head('Duel rapide', sousDuel('quick'), 'quick')}<div class="two">${choixDeck()}<div class="panneau"><h3>Ton adversaire</h3><div class="tuiles">${tuile({ on: h, ic: '?', nom: 'Hasard', sous: 'Surprise', at: 'data-q="b:?"' })}${Object.keys(T).map(x => tuile({ t: x, on: x === Q.b, img: LEAD[leadsOf(x)[0]].id, nom: T[x].nom, at: `data-q="b:${x}"` })).join('')}</div>${h ? '<p class="ldt">Le type et le leader adverses seront tirés au sort.</p>' : leadRow(Q.b, Q.lb, k => `data-q="lb:${k}"`)}</div></div>
  <div class="barre"><div class="seg" role="group" aria-label="Difficulté">${['Facile', 'Normal', 'Difficile', 'Maître'].map((n, i) => `<button class="${Q.lv === i + 1 ? 'on' : ''}" data-q="lv:${i + 1}">${n}</button>`).join('')}</div><button class="btn red" data-x="quick">Lancer<span class="gd"> le duel</span></button></div></div>`;
}
const advers = () => { const t = Q.b === '?' ? pick(Object.keys(T)) : Q.b; return full(t, Q.b === '?' ? pick(leadsOf(t)) : Q.lb, 'Adversaire'); };
// deck de l'ordinateur selon la difficulté : deck de départ, bon deck, puis les meilleures cartes
const deckLv = (t, lv) => lv < 2 ? STARTER[t] : autoDeck(t, pool(t, Math.min(3, lv)));
const full = (t, lead, nom) => ({ type: t, lead, nom, cards: flat(deckLv(t, Q.lv)) });

// ---- decks ----
// B.i : numéro du deck libre en cours d'édition, ou null pour les decks de l'aventure
const cur = () => B.i != null ? S.free[B.i] : { t: B.t, get lead() { return SV().leads[B.t]; }, set lead(v) { SV().leads[B.t] = v; }, get cards() { return SV().decks[B.t]; }, set cards(v) { SV().decks[B.t] = v; } };
const have = k => S.own[k] || 0;
// cartes d'un deck que le joueur n'a pas (encore) : { clé: nombre }
const manquants = D => Object.fromEntries(Object.entries(D).map(([k, n]) => [k, n - have(k)]).filter(e => e[1] > 0));
const prixManque = M => Object.entries(M).reduce((a, [k, n]) => a + (C[k].sai ? Infinity : n * CREER(C[k])), 0);
const freeOk = z => cnt(z.cards, z.t).ok && !somme(manquants(z.cards));
const toPlay = (z, nom) => ({ type: z.t, lead: z.lead, nom, cards: flat(z.cards), sh: mesSh(z.cards, z.lead) });
const sousmenu = k => `<div class="seg large" role="group" aria-label="Decks"><button class="${k === 'decks' ? 'on' : ''}" data-go="decks" ${S.types.length ? '' : 'disabled'}>Histoire</button><button class="${k === 'libres' ? 'on' : ''}" data-go="libres">Decks libres</button></div>`;
function libres() {
  B.i = null;
  app.innerHTML = `<div class="page">${head('Decks', sousmenu('libres'), 'decks')}<p class="intro">Construis un deck de n’importe quel type avec les cartes de ta collection. Ces decks servent au duel rapide et à tous les modes en ligne.</p><div class="frees">${S.free.map((z, i) => { const c = cnt(z.cards, z.t), M = manquants(z.cards), nM = somme(M), pret = freeOk(z), tete = Object.keys(z.cards).filter(k => !C[k].spe).sort((a, b) => C[b].pow - C[a].pow).slice(0, 5); return `<article class="free" style="--c:var(--${z.t})"><div class="ent"><img src="${imL(z.lead)}" alt=""><div><h3>${esc(z.nom)}</h3><p>${T[z.t].nom}, ${LEAD[z.lead].nom}</p></div></div><div class="mains">${tete.map(k => card(k, { tag: 'div', sh: onSh(k) })).join('')}</div><p class="${pret ? '' : 'non'}">${nM ? `Il te manque ${nM} carte${nM > 1 ? 's' : ''} de ce deck` : c.ok ? `${c.u} Pokémon, ${c.s} spéciales, puissance ${c.p}` : `À revoir : ${defautD(c).toLowerCase()}`}</p><div class="acts"><button class="btn red" data-x="${nM ? 'manque' : 'jouer'}:${i}" ${pret || nM ? '' : 'disabled'}>${nM ? 'Compléter' : 'Jouer'}</button><button class="btn" data-x="edit:${i}">Modifier</button><button class="btn ico" data-x="copie:${i}" aria-label="Copier ce deck" title="Copier">${sv('<rect x="3" y="3" width="12" height="12" rx="2"/><path d="M9 19v0a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2"/>')}</button><button class="btn ico" data-x="suppr:${i}" aria-label="Supprimer ce deck" title="Supprimer">${sv('<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6"/>')}</button></div></article>`; }).join('')}<button class="free nouveau" data-x="neuf"><i>+</i><b>Nouveau deck</b><span>Avec les cartes de ta collection, dans le type que tu veux.</span></button></div></div>`;
}
// un type est possible dès que la collection a assez de Pokémon pour lui
const nbU = t => Object.entries(ownPool(t)).reduce((a, [k, n]) => a + (C[k].spe ? 0 : n), 0);
const neuf = () => popup(`<h3>Quel type pour ce deck ?</h3><p>Il faut ${MIN_U} Pokémon du type ou Normal dans ta collection.</p><div class="tabs nt">${Object.keys(T).map(t => { const n = nbU(t); return `<button class="tab on" style="--c:var(--${t})" data-x="cree:${t}" ${n < MIN_U ? 'disabled' : ''}>${T[t].nom}<small>${n < MIN_U ? `${n} / ${MIN_U}` : `${n} cartes`}</small></button>`; }).join('')}</div><button class="btn lite" data-x="shut">Annuler</button>`);
// deck libre avec des cartes qu'on n'a pas : les créer, ou les remplacer par celles de la collection
function completer(i) { const z = S.free[i], M = manquants(z.cards), p = prixManque(M); popup(`<h3>Compléter « ${esc(z.nom)} »</h3><p>Il te manque : ${Object.entries(M).map(([k, n]) => C[k].nom + (n > 1 ? ' ×' + n : '')).join(', ')}.</p><div class="acts"><button class="btn red" data-x="mremp:${i}">Remplacer par mes cartes</button><button class="btn" data-x="mcree:${i}" ${S.ec < p ? 'disabled' : ''}>Tout créer ${nEcl(p)}</button><button class="btn lite" data-x="shut">Annuler</button></div><p>Tu as ${nEcl(S.ec)} éclats.</p>`); }
function remplir(z) { for (const [k, n] of Object.entries(manquants(z.cards))) if (!(z.cards[k] -= n)) delete z.cards[k]; const P = ownPool(z.t), A = autoDeck(z.t, P); let n = cnt(z.cards, z.t).u; for (const L of [A, P]) for (const k of Object.keys(L)) while (!C[k].spe && n < MIN_U && (z.cards[k] || 0) < L[k] && resteG(z.cards, k, z.t)) { z.cards[k] = (z.cards[k] || 0) + 1; n++; } }
// remet un deck dans les limites : les plus faibles de chaque groupe laissent leur place à d'autres cartes de la collection
function corrige(z) { for (const [g, n, m] of tropD(z.cards, z.t)) { let q = n - m; for (const k of Object.keys(z.cards).filter(k => grpD(k) === g).sort((a, b) => C[a].pow - C[b].pow)) while (q > 0 && z.cards[k]) { q--; if (!--z.cards[k]) delete z.cards[k]; } } remplir(z); }
const horsLim = () => [...S.types.map(t => ({ t, cards: S.decks[t], nom: 'Deck ' + T[t].nom })), ...S.free].filter(z => tropD(z.cards, z.t).length);
function annonceLim() {
  if (S.lim || !S.types.length) return; const L = horsLim(); S.lim = 1; save(); if (!L.length) return;
  popup(`<h3>Nouvelles limites de deck</h3><p>Un deck contient au plus 2 Pokémon avec Soin, 2 espions (3 en Ténèbres), 2 Légendaires et 1 Ultra légendaire.</p><p><b>${L.length > 1 ? 'Ces decks dépassent' : 'Ce deck dépasse'} :</b> ${L.map(z => esc(z.nom)).join(', ')}.</p><p>Je peux remplacer les cartes en trop par d’autres de ta collection.</p><div class="acts"><button class="btn red" data-x="limok">Corriger pour moi</button><button class="btn lite" data-x="shut">Je le fais moi-même</button></div>`);
}
let B = {};
// toutes les cartes du deck à la suite, rangée par rangée
function bande(z, c) {
  const dk = z.cards, L = Object.keys(dk), g = [...RS.map(r => [r, ROW[r], L.filter(k => C[k].row === r)]), ['spe', 'Spéciales', L.filter(k => C[k].spe)]];
  const etat = defautD(c) ? defautD(c) : somme(manquants(dk)) ? 'Cartes manquantes' : 'Deck prêt';
  const mq = somme(manquants(dk)); const bt = (x, n, ic, off) => `<button class="btn" data-x="${x}" ${off ? 'disabled' : ''} aria-label="${n}" title="${n}">${sv(ic)}<span>${n}</span></button>`;
  return `<div class="tete"><strong class="etat ${c.ok && !mq ? 'ok' : ''}">${etat}</strong><span class="nbs"><span><b>${c.u}</b> Pokémon</span><span><b>${c.s}</b> / ${MAX_S} spéciales</span></span><span class="limd">${Object.keys(LIMN).map(g => { const n = nbG(dk, g), m = maxD(g, z.t); return `<span class="${n > m ? 'trop' : n === m ? 'plein' : ''}" title="${LIMN[g][1]} : ${n} sur ${m}" aria-label="${LIMN[g][1]} : ${n} sur ${m}"><i class="${g}">${IC[g === 'legendaire' || g === 'ultra' ? 'heros' : g]}</i>${n}/${m}</span>`; }).join('')}</span><span class="pt">Puissance <b>${c.p}</b></span><span class="outils">${bt('defaire', 'Annuler', '<path d="M8 5 3 10l5 5M3 10h11a6 6 0 0 1 0 12h-3"/>', !B.undo?.length)}${bt('auto', 'Composer', '<path d="M4 20 15 9M17 3v5M14.5 5.5h5M20 11v4M18 13h4M9 3v3M7.5 4.5h3"/>')}${bt('vider', 'Vider', '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>', !L.length)}</span></div><div class="suite">${g.map(([r, n, ks]) => ks.length ? `<div class="grp"><span class="gt" title="${n}">${r === 'spe' ? IC.explose : IC[r]}<b>${ks.reduce((a, k) => a + dk[k], 0)}</b></span>${ks.sort((a, b) => C[b].pow - C[a].pow || C[a].id - C[b].id).map(k => card(k, { cls: k === B.neuve ? 'pop' : '', at: `data-rm="${k}" title="Retirer ${C[k].nom}"`, sh: onSh(k), qt: dk[k] > 1 ? '×' + dk[k] : '' })).join('')}</div>` : '').join('') || '<p>Ton deck est vide. Ajoute des cartes avec le bouton +.</p>'}</div>`;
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
const lire = k => k ? `${card(k, { tag: 'div', sh: !!mesSh({ [k]: 9 })[k] })}<h3 style="margin:12px 0 4px">${C[k].nom}</h3><p class="rar ra-${C[k].rar}"><i></i>${RNOM[C[k].rar]}</p>${desc(k)}${shBtn(k)}` : bilan();
// nombre d'exemplaires shiny utilisés dans tous ses decks
const ETO = sv('<path d="M10 3c.8 5 2.2 6.4 7 7-4.8.6-6.200 2-7 7-.8-5-2.200-6.400-7-7 4.800-.6 6.200-2 7-7zM19 14c.3 2 .9 2.700 3 3-2.100.3-2.700 1-3 3-.3-2-.9-2.700-3-3 2.100-.3 2.700-1 3-3z"/>'), aShin = k => !!(S.sh[k] && aSh(k)), onSh = k => aShin(k) && S.shu[k] > 0;
// bouton posé sur la carte : met ou retire son skin shiny (tous les exemplaires shiny qu'on possède)
const etoile = k => aShin(k) ? `<button class="tsh ${onSh(k) ? 'on' : ''}" data-x="tsh:${k}" aria-pressed="${onSh(k)}" aria-label="${nomSk(k)} de ${C[k].nom}" title="${nomSk(k)}">${ETO}</button>` : '';
function basculeSh(k) {
  S.shu[k] = onSh(k) ? 0 : S.sh[k]; save(); snd('play'); majSh(k); toast(onSh(k) ? `${C[k].nom} : ${nomSk(k)} activé` : `${C[k].nom} : skin normal`);
}
function majSh(k) {
  const sh = onSh(k), e = $(`.cel[data-c="${k}"]`); if (e) { e.querySelector('.card').outerHTML = card(k, { at: `data-add="${k}"`, sh }); e.querySelector('.tsh')?.remove(); e.insertAdjacentHTML('beforeend', etoile(k)); majNb(); }
  const f = modal.querySelector('.fiche .vue .card'); if (f && f.dataset.k === k) { f.outerHTML = card(k, { tag: 'div', sh }); modal.querySelector('.fiche .vue .tsh')?.remove(); modal.querySelector('.fiche .vue').insertAdjacentHTML('beforeend', etoile(k)); }
  for (const z of $$('.shc')) z.outerHTML = shBtn(k); const p = $('#bi > .card'); if (p && p.dataset.k === k) $('#bi').innerHTML = lire(k); if ($('#bande')) majBande();
}
const shBtn = k => aShin(k) && S.sh[k] > 1 ? `<div class="shc"><span>${C[k].sai ? 'Exemplaires avec le skin de rang' : 'Exemplaires shiny dans tes decks'}</span><div class="pas"><button data-x="shu:${k}:-1" aria-label="Un de moins">−</button><b>${S.shu[k] || 0} / ${S.sh[k]}</b><button data-x="shu:${k}:1" aria-label="Un de plus">+</button></div></div>` : '';
function bilan() {
  const dk = cur().cards, U = Object.keys(dk).filter(k => !C[k].spe), tot = r => U.filter(k => C[k].row === r).reduce((a, k) => [a[0] + dk[k], a[1] + dk[k] * C[k].pow], [0, 0]), max = Math.max(1, ...RS.map(r => tot(r)[1])), ab = {};
  for (const k of U) if (C[k].ab) ab[C[k].ab] = (ab[C[k].ab] || 0) + dk[k];
  return `<h3>Ton deck</h3><div class="bil">${RS.map(r => { const [n, p] = tot(r); return `<div><i class="ri r">${IC[r]}</i><span>${ROW[r]}<small>${n} carte${n > 1 ? 's' : ''}</small></span><b>${p}</b><em><i style="width:${p / max * 100}%"></i></em></div>`; }).join('')}</div><h4>Capacités</h4><div class="bab">${Object.entries(ab).sort((a, b) => b[1] - a[1]).map(([a, n]) => `<span><i class="ri a">${IC[a]}</i>${AB[a][0]}${n > 1 ? ` ×${n}` : ''}</span>`).join('') || 'Aucune pour l’instant.'}</div><p class="aide">Survole une carte pour la lire. Clique dans la collection pour l’ajouter, ou dans la bande du haut pour la retirer.</p>`;
}
const cle = () => B.i != null ? 'f' + B.i : B.t;
function decks() {
  const libre = B.i != null; if (!libre) { if (!SV().types.length) return libres(); if (!SV().types.includes(B.t)) B.t = SV().last && SV().types.includes(SV().last) ? SV().last : SV().types[0]; }
  const z = cur(), t = z.t; if (B.cle !== cle()) { B.cle = cle(); B.undo = []; B.q = ''; B.r = ''; B.seul = B.loin = false; }
  const ordre = Object.keys(T).sort((a, b) => SV().types.includes(b) - SV().types.includes(a));
  const salle = X && !X.G; app.innerHTML = `<div class="page edit">${salle ? `<div class="top"><h2>${libre ? esc(z.nom) : 'Deck ' + T[t].nom}</h2><button class="btn red" data-t4="finedit">Retour au salon</button></div><p class="intro">Tu restes connecté : ton deck sera envoyé quand tu reviendras au salon.</p>` : libre ? head(`<label class="nomd"><input id="nomd" maxlength="24" value="${esc(z.nom)}" autocomplete="off" aria-label="Nom du deck">${sv('<path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/>')}</label>`, '<button class="btn red" data-go="libres">Terminé</button>', 'decks') : head('Decks', sousmenu('decks'), 'decks') + `<div class="tuiles types">${ordre.map(x => { const o = SV().types.includes(x); return tuile({ t: x, on: x === t, img: 'dos', src: o ? imL(S.leads[x]) : '', nom: T[x].nom, sous: o ? cnt(SV().decks[x], x).ok ? 'Prêt' : 'À revoir' : 'À débloquer', at: `data-bt="${x}" ${o ? '' : 'disabled'}` }); }).join('')}</div>`}
  <details class="chef" ${B.chef ? 'open' : ''}><summary><img src="${imL(z.lead)}" alt=""><span><b>${LEAD[z.lead].nom}, ${LEAD[z.lead].pw}</b><small>${LEAD[z.lead].txt}</small></span><em>Leader</em></summary>${leadRow(t, z.lead, k => `data-ld="${k}"`, k => k === z.lead || leadOpen(k))}</details>
  <div id="seuil"></div><section class="bande" id="bande" style="--c:var(--${t})" aria-label="Cartes du deck"></section>
  <div class="build"><div><div class="filtres"><div class="seg" role="group" aria-label="Famille">${[['tout', 'Tout'], ['type', T[t].nom], ['n', 'Neutres'], ['spe', 'Spéciales']].map(([a, b]) => `<button data-bf="${a}">${b}</button>`).join('')}</div><div class="seg icos" role="group" aria-label="Rangée">${RS.map(r => `<button data-br="${r}" aria-label="${ROW[r]}" title="${ROW[r]}">${IC[r]}</button>`).join('')}</div><input id="bq" type="search" placeholder="Chercher" aria-label="Chercher un nom ou un effet" autocomplete="off"></div>
  <div class="opts"><span id="nbc"></span><button data-bo="seul">Dans mon deck</button><button data-bo="loin">Toutes les cartes</button><span class="opec">${nEcl(S.ec)}</span><select id="btri" aria-label="Trier"><option value="num">Par famille</option><option value="force">Par force</option><option value="cap">Par capacité</option></select></div><div class="grid" id="grille"></div></div><div class="list" id="bi">${lire()}</div></div></div>`;
  $('#bq').value = B.q || ''; $('#btri').value = B.tri || 'num'; majBande(); majGrille();
}
function majBande() {
  const z = cur(), b = $('#bande'), x = b.querySelector('.suite')?.scrollLeft || 0; b.innerHTML = bande(z, cnt(z.cards, z.t));
  const s = b.querySelector('.suite'); s.scrollLeft = x; if (B.neuve) b.querySelector(`[data-rm="${B.neuve}"]`)?.scrollIntoView({ block: 'nearest', inline: 'center' }); B.neuve = null;
  poser(); if ($('#bi .bil')) $('#bi').innerHTML = lire();
}
const sansAcc = x => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function majGrille() {
  const z = cur(), f = B.f || 'tout', q = sansAcc((B.q || '').trim()), texte = d => sansAcc(d.nom + ' ' + (d.spe ? d.txt : d.ab ? AB[d.ab][0] : '') + ' ' + (d.row ? ROW[d.row] : ''));
  const L = [...Object.keys(C), ...SAIK.filter(k => have(k) || z.cards[k])].filter(k => { const d = C[k]; return inType(k, z.t) && (f === 'tout' || (f === 'spe' ? d.spe : f === 'n' ? d.t.includes('n') && !d.spe : !d.t.includes('n'))) && (!B.r || d.row === B.r) && (!B.seul || z.cards[k]) && (B.loin || have(k) || z.cards[k]) && (!q || texte(d).includes(q)); });
  // par famille : les évolutions se suivent, dans l'ordre de la première forme
  const rac = k => { while (C[k].evo) k = C[k].evo; return k; }, grp = k => C[k].spe ? 3 : C[k].t.includes('n') ? C[k].ami?.includes(z.t) ? 1 : 2 : 0;
  L.sort((a, b) => B.tri === 'force' ? !!C[a].spe - !!C[b].spe || C[b].pow - C[a].pow || C[a].id - C[b].id : B.tri === 'cap' ? (C[a].ab ? 0 : C[a].spe ? 2 : 1) - (C[b].ab ? 0 : C[b].spe ? 2 : 1) || (C[a].ab < C[b].ab ? -1 : C[a].ab > C[b].ab ? 1 : C[b].pow - C[a].pow) : grp(a) - grp(b) || C[rac(a)].id - C[rac(b)].id || C[a].pow - C[b].pow || 0);
  // un titre à chaque changement de groupe
  const nomG = k => B.tri === 'force' ? C[k].spe ? 'Spéciales' : 'Force ' + C[k].pow : B.tri === 'cap' ? C[k].ab ? C[k].ab : C[k].spe ? 'Spéciales' : 'Sans capacité' : ['Type ' + T[z.t].nom, 'Neutres, idéals avec ' + T[z.t].nom, 'Neutres', 'Spéciales'][grp(k)];
  const nomC = d => d.spe ? d.meteo ? 'Météo' : d.boost ? 'Boost' : 'Spéciale' : d.ab ? AB[d.ab][0] : 'Sans capacité';
  let av = ''; $('#grille').innerHTML = L.map(k => { const g = nomG(k), t = g === av ? '' : `<h3 class="sep">${AB[g] ? `<i class="ri a">${IC[g]}</i><span>${AB[g][0]}<small>${AB[g][1]}</small></span>` : g}</h3>`; av = g; return t + `<div class="cel" data-c="${k}">${card(k, { at: `data-add="${k}"`, sh: !!mesSh({ [k]: 9 })[k] })}<span class="cap ${C[k].ab || C[k].spe ? '' : 'non-cap'}">${nomC(C[k])}</span><div class="pas"><button data-x="chg:${k}:-1" aria-label="Retirer ${C[k].nom}">−</button><b></b><button data-x="chg:${k}:1" aria-label="Ajouter ${C[k].nom}">+</button></div><button class="cree" data-x="creer:${k}" aria-label="Créer ${C[k].nom} pour ${CREER(C[k])} éclats">Créer ${nEcl(CREER(C[k]))}</button>${etoile(k)}</div>`; }).join('') || `<p class="sep">${B.seul ? 'Aucune carte de ton deck ne correspond.' : 'Aucune carte ne correspond. Change les filtres ou la recherche.'}</p>`;
  $('#nbc').textContent = `${L.length} carte${L.length > 1 ? 's' : ''}`; $$('[data-bo]').forEach(b => { b.classList.toggle('on', !!B[b.dataset.bo]); b.setAttribute('aria-pressed', !!B[b.dataset.bo]); });
  $$('[data-bf]').forEach(b => b.classList.toggle('on', b.dataset.bf === f)); $$('[data-br]').forEach(b => b.classList.toggle('on', b.dataset.br === B.r)); majNb();
}
function majNb() { const dk = cur().cards; $$('.cel').forEach(e => { const k = e.dataset.c, h = have(k), n = dk[k] || 0, [m, p] = e.querySelectorAll('.pas button'); e.classList.toggle('dans', n > 0); e.classList.toggle('loin', !h); e.querySelector('.pas b').textContent = h ? `${n} / ${h}` : 'À gagner'; m.disabled = !n; p.disabled = n >= h; const c = e.querySelector('.cree'); c.hidden = h >= C[k].n; c.disabled = S.ec < CREER(C[k]); }); const o = $('.opec'); if (o) o.innerHTML = nEcl(S.ec); }
const memo = () => { (B.undo ||= []).push(JSON.stringify(cur().cards)); if (B.undo.length > 60) B.undo.shift(); };
function change(k, d) {
  const dk = cur().cards, n = (dk[k] || 0) + d; if (n < 0 || n > have(k)) return;
  if (d > 0 && !resteG(dk, k, cur().t)) { const g = grpD(k), m = maxD(g, cur().t); return toast(`Pas plus de ${m} ${LIMN[g][m > 1 ? 1 : 0]} par deck`); }
  memo(); if (n) dk[k] = n; else delete dk[k]; if (d > 0) B.neuve = k; save(); snd('play'); majBande(); majNb();
}
function remplace(c) { memo(); cur().cards = c; save(); majBande(); majNb(); }
let ongl = 'bases';
const MECA = {
  combat: () => `<b>La rage :</b> une rangée mise en rage le reste jusqu’à la fin de la manche. Tous ses berserkers, déjà posés ou à venir, changent de forme : Riolu à ${C[447].pow} devient Lucario à ${C[447].rage[0].pow}. Férosinge peut même enrager deux fois. En Contact, un Pokémon enragé ignore la Grêle.`,
  fee: () => '<b>Le charme :</b> certaines cartes donnent un cœur à un Pokémon adverse. Au 2e cœur, il rejoint ton camp avec toute sa puissance. Pour protéger le tien, fais-le évoluer ou reprends-le avec Rappel. Les Légendaires résistent.',
  glace: () => '<b>La Grêle :</b> elle ne touche que la rangée Contact, mais des deux côtés. Tes Pokémon Glace y gagnent +2, les autres tombent à 1. Zénith fait tout disparaître : garde de quoi la relancer.',
  tenebres: () => '<b>La ruse :</b> une carte en Embuscade se pose face cachée et ne compte pas encore. L’adversaire se croit devant, il passe, et elle se retourne avec +4. Racket prend une carte de sa main contre ta plus faible. Place tes espions là où il a le plus de Pokémon : toute la rangée perd 2.',
  acier: () => '<b>La forteresse :</b> un bouclier annule une attaque entière, l’armure absorbe les dégâts petit à petit. Forge rapporte bien plus sur un Pokémon protégé : pose d’abord ton blindé, puis forge. Métang et Métalosse vont chercher leur pré-évolution jusque dans ton deck.',
  psy: () => '<b>L’esprit :</b> tu joues avec le temps et l’espace. La Distorsion renverse une rangée des deux côtés : joues-y tes petits Pokémon, l’adversaire regrettera ses gros. La Télékinésie arrache un Pokémon à sa rangée doublée ou l’envoie dans la météo. Une Prescience frappe plus tard, mais elle part aussi quand tu passes : elle n’est jamais perdue.',
  roche: () => '<b>Les Rochers :</b> ton premier Pokémon Roche dans une rangée y dresse un Rocher (2), et il reste jusqu’à la fin du duel. Occupe les trois rangées dès la première manche : tu commenceras les suivantes avec de l’avance. Les Fossiles reviennent une fois tout seuls, joue-les tôt.',
  insecte: () => '<b>L’essaim :</b> chaque Insecte amène sa Larve (2). Seules, elles ne valent rien ; à dix, Nuée, Appel d’Ordre et les rangées doublées les rendent redoutables. Un Cocon va chercher son évolution dans le deck : laisse-le éclore. Méfie-toi de la météo et de tout ce qui frappe une rangée entière.',
  vol: () => '<b>Le ciel est libre :</b> tes Pokémon Vol vont où tu veux. Fuis la météo, ouvre une rangée vide pour gagner +2, ou empile-les là où ta rangée est doublée. Formation récompense un terrain occupé partout, Altitude protège celui qui reste seul.',
  poison: () => '<b>Les doses :</b> chaque dose retire 2 et reste sur le Pokémon. À la 3e, il est K.O., même s’il était énorme. Vise toujours le même, puis laisse la contagion finir la rangée. Un bouclier arrête une dose, et les Légendaires y sont insensibles.',
  sol: () => '<b>Sous terre :</b> un Pokémon Enfoui ne compte pas tout de suite, mais il t’attend au début de la manche suivante avec +5. Tu peux donc perdre une manche en préparant la prochaine. Pose Sables Mouvants tôt : tout ce qui arrive en face s’enlise.',
  spectre: () => '<b>La défausse :</b> elle travaille pour toi. Hantise renforce une rangée tant que la carte y repose, Cortège y compte ses semblables, et un Revenant en ressort la première fois. Dès le début du combat, change donc les cartes que tu veux y envoyer. Attention : Soin et Rayon Spectral en retirent des cartes, donc aussi leurs bonus.'
};
function rules() {
  const ex = a => Object.values(C).filter(d => d.ab === a).sort((x, y) => y.pow - x.pow).slice(0, 3);
  const P = {
    bases: () => `<div class="sheet"><div><h3>Le but</h3><p>Avoir plus de puissance que l’adversaire à la fin de la manche. Il faut gagner 2 manches. Tu commences avec 10 cartes, et tu n’en pioches presque plus ensuite : ne dépense pas tout dès la première manche !</p><button class="btn red" data-x="tuto:choix">Apprendre avec le Prof. Chen</button></div>
  <div><h3>Ton tour</h3><ol><li>Joue une carte : glisse-la sur le plateau, ou clique-la deux fois.</li><li>Ou utilise ton leader, une seule fois par duel.</li><li>Ou passe : tu ne joues plus jusqu’à la fin de la manche, et l’adversaire peut continuer.</li></ol></div>
  <div><h3>Lire une carte</h3><ul class="leg">${RS.map(r => `<li><i class="ri r">${IC[r]}</i>Icône dorée : il se pose en rangée ${ROW[r]}.</li>`).join('')}<li><i class="ri a">${IC.tir}</i>Icône claire : sa capacité.</li><li><i class="ri e">${IC.evo}</i>Icône verte : il évolue depuis un autre Pokémon.</li></ul></div>
  <div><h3>Les limites d’un deck</h3><p>Au moins ${MIN_U} Pokémon et ${MAX_S} cartes spéciales au plus. Un deck contient aussi au maximum 2 Pokémon avec Soin, 2 espions (3 dans un deck Ténèbres), 2 Légendaires et 1 Ultra légendaire.</p></div><div><h3>L’évolution</h3><p>Pose Salamèche, puis Reptincel : Salamèche évolue. Reptincel garde sa puissance, ajoute celle de Salamèche et gagne +${EVO_BONUS}. C’est très fort, mais tout est sur une seule carte : gare à la météo et à Explosion. Si le petit est un espion parti chez l’adversaire, comme Doudouvet, il quitte son camp et l’évolution gagne +${EVO_BONUS}.</p></div>
  <div><h3>À quatre</h3><p>Le terrain est coupé en quatre quarts, et chacun joue à son tour. Une carte d’attaque te fait choisir qui viser. La météo et Explosion touchent tout le monde.</p><p><b>Chacun pour soi :</b> 3 manches, avec 3, 2, 1 ou 0 points selon ta place. Les passifs « manche gagnée » servent au 1er, et « manche perdue » aux deux derniers.</p><p><b>2 contre 2 :</b> les alliés additionnent leur puissance, et tu peux doubler une rangée de ton allié. Il faut gagner 2 manches.</p></div>
  <div><h3>L’histoire en coop</h3><p>Avec un ami, tu affrontes les dresseurs deux par deux, en 2 contre 2. Vous jouez avec les cartes et les decks de votre collection, mais l’étape atteinte est séparée de l’aventure en solo. Chaque victoire vous rapporte 5 cartes et ${ECUS.victoire} écus chacun.</p></div>
  <div><h3>Draft</h3><p>Choisis un leader parmi trois, puis ${DRN} fois une carte parmi trois. Une carte qui en appelle d’autres (Horde, Lien, Ralliement…) arrive avec elles. Tu joues ensuite avec ce deck jusqu’à ${DRVIES} défaites ou ${DRMAX} victoires, contre des adversaires qui ont drafté le leur. Chaque victoire rapporte 50 écus, et toutes les 3 victoires un booster Le Trésor du royaume. La première Draft du jour est gratuite, les suivantes coûtent ${DRPRIX} écus. Les cartes choisies ne rejoignent pas ta collection.</p></div><div><h3>Mode classé</h3><p>Chacun amène 5 decks, les siens ou des decks de départ, avec 5 leaders différents. Après avoir vu les leaders, chaque joueur bannit 2 decks de l’autre. On enchaîne ensuite les duels avec les 3 decks restants : un deck qui gagne ne peut plus servir, et le premier à gagner avec 2 decks différents remporte le match. Tu peux inviter un ami ou chercher un joueur au hasard ; après 1 min 30, l’ordinateur prend la place, avec un niveau qui dépend de ta ligue. Une victoire rapporte ${RGAIN} points de ligue et ${RPRIX} écus, une défaite en coûte ${RPERTE} points. Une saison dure un mois. Quand une nouvelle commence, tu repars au début de la ligue juste en dessous de la tienne, et tes victoires repartent de zéro. Ton bilan reste affiché dans Classé. Si tu as joué au moins ${SMIN} matchs classés, tu gagnes aussi les cartes de la saison, avec un skin de rang : sa couleur dépend de ta meilleure ligue du mois. Ces cartes ne se trouvent pas ailleurs et ne s’échangent pas.</p></div><div><h3>Défis</h3><p>Chaque jour, trois quêtes rapportent ${QPRIX} écus chacune, et les finir toutes offre un booster. Chaque lundi, un nouveau boss arrive avec une règle spéciale : ta première victoire de la semaine donne ${BPRIX} écus et une carte shiny. Compléter ta collection débloque des dos de cartes et des plateaux exclusifs.</p></div><div><h3>Échanger</h3><p>Dans En ligne, puis Échange, tu peux échanger une carte contre une carte de ton ami, shiny ou non. Rien ne bouge tant que vous n’avez pas accepté tous les deux.</p></div><div><h3>L’aventure</h3><p>Chaque victoire rapporte ${ECUS.victoire} écus et 5 cartes : 3 du type de ton deck et 2 autres. Battre un champion d’un nouveau type débloque son deck de départ, dont les cartes rejoignent ta collection. Trois puis six victoires avec un type débloquent ses autres leaders.</p></div><div><h3>Raretés et éclats</h3><p>Une carte est Normale, Rare (elle a un pouvoir), Épique (dernière évolution) ou Légendaire. Les Ultra légendaires ont un pouvoir en plus et ne se trouvent que dans Les Brèches du temps. Si tu gagnes une carte que tu as déjà au maximum, elle devient des éclats : 2 sans pouvoir, 10 avec un pouvoir, 25 pour une Légendaire, 50 pour une Ultra légendaire.</p><p>Dans l’éditeur de decks, tu peux créer une carte qui te manque : 20 éclats pour une Normale, 60 pour une Rare, 150 pour une Épique, 400 pour une Légendaire.</p></div><div><h3>Écus et boutique</h3><p>Une victoire dans l’histoire ou en ligne rapporte ${ECUS.victoire} écus, et un nouveau champion battu ${ECUS.champion} de plus. Un duel en ligne donne 5 cartes au gagnant, et 3 cartes avec ${ECUS.defaite} écus au perdant.</p><p>À la boutique : des boosters de 5 cartes. Le Trésor du royaume peut donner n’importe quelle carte sauf une Ultra légendaire (${ECUS.paquetTout} écus), les cinq boosters classiques se partagent les cartes d’origine (${ECUS.paquet} écus), Les Brèches du temps en ajoutent ${TEMPS.length} (${ECUS.paquetTemps} écus), et deux boosters de type changent chaque jour (${ECUS.paquetJour} écus), une vitrine de 10 cartes qui change chaque jour, et des plateaux de jeu.</p></div><div><h3>Crédits</h3><p>Musiques : « Lands » d’Alex-Productions, « Echoes of Valor » d’Alexander Nakarada, « Refusing the Ultimatum » d’Arthur Vyncke.</p><p>Icônes des capacités : Caro Asercion, DarkZaitzev, Delapouite, HeavenlyDog, Lorc, Sbed, Skoll, Quoting, sur <a href="https://game-icons.net" target="_blank" rel="noopener" style="color:inherit">game-icons.net</a> (licence CC BY 3.0).</p></div></div>`,
    capa: () => `<div class="regs">${Object.keys(AB).filter(a => ex(a).length).map(a => `<article><i class="ri a">${IC[a]}</i><div><h3>${AB[a][0]}</h3><p>${AB[a][1]}</p></div><div class="ex">${ex(a).map(d => `<img src="${src(d)}" alt="${d.nom}" title="${d.nom}">`).join('')}</div></article>`).join('')}</div>`,
    types: () => `<div class="rty">${Object.keys(T).map(t => `<article style="--c:var(--${t})"><h3>${T[t].nom}</h3><p><b>Passif :</b> ${T[t].pas}</p>${MECA[t] ? `<p>${MECA[t]()}</p>` : ''}<ul>${leadsOf(t).map(k => `<li><img src="${im(LEAD[k].id, 'webp')}" alt=""><div><b>${LEAD[k].nom}, ${LEAD[k].pw}</b><br>${LEAD[k].txt}</div></li>`).join('')}</ul></article>`).join('')}</div>`,
    spe: () => `<div class="regs sp">${Object.keys(SPE).map(k => `<article><img src="${im(k, 'webp')}" alt=""><div><h3>${SPE[k].nom}</h3>${SPE[k].ami ? `<small>Idéale avec le type ${T[SPE[k].ami[0]].nom}</small>` : ''}<p>${SPE[k].txt}</p></div></article>`).join('')}</div>`
  };
  app.innerHTML = `<div class="page">${head('Règles', `<div class="seg large" role="group" aria-label="Chapitres">${[['bases', 'Bases'], ['capa', 'Capacités'], ['types', 'Types'], ['spe', 'Spéciales']].map(([a, n]) => `<button class="${a === ongl ? 'on' : ''}" data-rg="${a}">${n}</button>`).join('')}</div>`, 'rules')}${P[ongl]()}</div>`;
}

// ---- duel ----
// D = {G, me (0/1), ctx, sel, log, busy}. Le joueur local est toujours affiché en bas.
let D = null, X = null, tk = 0;   // X : table à quatre (table.js)
function start(ds, ctx, seed = Math.random() * 2 ** 31 | 0, me = 0) {
  const G = E.create(ds, seed); G.p.forEach((p, i) => { p.av = ds[i].av || (i === me ? monProf().av : null); p.pl = ds[i].pl ?? (i === me ? monProf().pl : ''); }); if (ctx.b != null) E.loi(G, BOSS[ctx.b].loi, [1]); G.p.forEach((p, i) => p.dos = ds[i].dos ?? (i === me ? monDos() : '')); poseSh(G, ds.map(d => d.sh)); D = { G, me, ctx, sel: null, log: [], busy: false, mull: true, id: ++tk }; if (ctx.tu != null) { rangeTuto(G); D.mull = false; draw(); keep(); scrollTo(0, 0); return next(); }
  if (!ctx.net) aiMull(G, 1);
  draw(); mull();
}
function mull(s = [], last) {
  popup(`${S.tuto ? '' : `<div class="note"><strong>Ton premier duel.</strong> Le plus de puissance gagne la manche, et il faut 2 manches. Tes 10 cartes doivent durer tout le duel : si une manche est mal partie, passe et garde tes cartes pour la suite. Pose un Pokémon avant son évolution pour le renforcer.</div>`}${D.ctx.b != null ? loiHtml(BOSS[D.ctx.b]) : ''}<h3>Tu peux changer 2 cartes</h3><p>Clique celles que tu veux ${D.G.p[D.me].type === 'spectre' ? 'envoyer dans ta défausse (passif Spectre)' : 'remettre dans ton deck'}.</p><div class="grid">${D.G.p[D.me].hand.map(c => card(c.k, { cls: s.includes(c.u) ? 'sel' : '', at: `data-mu="${c.u}"`, sh: estSh(c) })).join('')}</div><div id="mi" style="max-width:480px;min-height:60px">${last ? `<strong>${C[last].nom}</strong>${desc(last)}` : ''}</div><button class="btn red" data-x="mull">${s.length ? `Changer ${s.length} carte${s.length > 1 ? 's' : ''}` : 'Garder ma main'}</button>`); D.ms = s;
}
function mullOk() {
  if (D.ctx.net) { D.mine = D.ms; Net.send({ t: 'mull', us: D.ms }); popup('<h3>On attend ton adversaire…</h3>'); return mullNet(); }
  E.mulligan(D.G, 0, D.ms); go1();
}
function mullNet() { if (!D.mine || !D.theirs) return; const z = [D.mine, D.theirs]; E.mulligan(D.G, 0, z[D.me]); E.mulligan(D.G, 1, z[1 - D.me]); go1(); }
function go1() { D.mull = false; S.tuto = true; shut(); draw(); say(D.G.ev); D.G.ev = []; toast(D.G.turn === D.me ? 'C’est toi qui commences' : `${D.G.p[1 - D.me].nom} commence`); keep(); next(); for (const m of D.wait || []) netAct(m); D.wait = null; }
const keep = () => { if (D.ctx.net || D.ctx.mode === 'rang') return; S.duel = D.G.over ? null : { G: D.G, ctx: D.ctx, log: D.log }; save(); };
function resume() { const z = S.duel; if (!z) return home(); D = { G: z.G, me: 0, ctx: z.ctx, log: z.log, sel: null, id: ++tk }; draw(); if (D.G.fin) endRound(); else next(); }
function next() { const G = D.G, id = D.id; coach(); if (G.fin) return setTimeout(() => D?.id === id && endRound(), 1100); if (G.over || G.turn === D.me || D.ctx.net) return; setTimeout(() => { if (D?.id === id && !G.fin && G.turn !== D.me) if (enTuto()) { const a = coupTuto(); if (a) doAct(a); } else reflechit(G, D.ctx.lv, () => D?.id === id && D.G === G).then(a => a && doAct(a)); }, D.ctx.lv > 3 ? 250 : 800); }
// niveau Maître : il réfléchit par petits morceaux, pour que la page reste fluide
async function reflechit(G, lv, ok) {
  const P = lv > 3 && aiPlan(G); if (!P) return aiMove(G, Math.min(lv, 3)); const t = performance.now();
  while (P.n < 48 && (P.n < 5 || performance.now() - t < 1500)) { aiEssai(P); await new Promise(r => setTimeout(r, 0)); if (!ok()) return null; }
  return aiChoix(P);
}
const Z = () => D || X;     // duel en cours, ou table à quatre
const nm = i => i === Z().me ? 'Tu' : Z().G.p[i].nom, vb = (i, a, b) => `${nm(i)} ${i === Z().me ? a : b}`;
// perte réelle d'un Pokémon touché. Les dégâts passent avant les boosts : doublé, il perd le double
const perte = e => e.vr == null ? ` : −${e.n}` : e.pv ? '' : e.ko ? ` : −${e.vr}` : !e.vr ? ', sans effet visible' : ` : −${e.vr}` + (e.vr > e.n && e.vr % e.n === 0 ? ` (${e.n}, ${e.vr === 2 * e.n ? 'doublé' : '×' + e.vr / e.n} par son boost)` : '');
function say(ev) {
  const moi = Z().me; qCoups(ev, moi); for (const e of ev) { if (e.t === 'ko' && e.i !== moi) st('ko'); if (e.i === moi && e.t === 'evo') { st('evo'); if (C[e.de].evo) st('evo3'); } if (e.i === moi && e.t === 'pillage') st('pil'); if (e.i === moi && e.t === 'rage') st('rage'); if (e.i === moi && e.t === 'charme') st('charme'); }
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
    if (e.t === 'ruse') { out.push(`Passif Ténèbres : −2 sur toute la rangée ${ROW[e.rg]}`); snd('ko'); }
    if (e.t === 'seisme') { out.push(e.k ? `${n} fait trembler la rangée ${ROW[e.rg]} !` : 'Toute la terre tremble !'); snd('ko'); }
    if (e.t === 'fouille') out.push(`${n} déterre ${C[e.k2].nom}`);
    if (e.t === 'bourrasque') out.push(`${n} chasse la météo : +${e.n}`);
    if (e.t === 'fierte') out.push(`Passif Dragon : ${n} gagne +3`);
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
    if (['elan', 'revanche', 'ancien', 'avenir', 'patience'].includes(e.t)) out.push(`${AB[e.t][0]} : ${n} gagne +${e.n}`);
    if (e.t === 'terrier') { out.push(`${n} creuse et ressort sur le terrain !`); snd('evo'); }
    if (e.t === 'ultraboost') out.push(`Ultra-Boost : ${n} gagne +${e.n}`);
    if (e.t === 'transfert') out.push(`${n} transfère ${e.n} dose${e.n > 1 ? 's' : ''} de poison`);
    if (e.t === 'garde') out.push(`${n} protège ${C[e.k2].nom} : 4 d’armure`);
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
  const G = D.G; if (D.busy || !E.legal(G, a) || !okTuto(a, G.turn === D.me)) return false; if (enTuto()) D.ctx.tu++;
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
  const w = e.w === me, pas = e.pas.map(x => { const own = x.i === me, n = x.k && C[x.k].nom, ty = T[x.t] ? x.t : 'n'; return `<div class="pasl" style="--c:var(--${ty})"><img src="${x.k ? im(C[x.k].id, 'webp') : imL(G.p[x.i].lead, G.p[x.i].ls)}" alt=""><p>${{ plante: `Passif Plante : ${n} reste sur le terrain ${own ? 'de ton côté' : 'adverse'}.`, eau: `Passif Eau : ${own ? 'tu pioches' : 'l’adversaire pioche'} 1 carte.`, feu: `Passif Feu : ${own ? 'l’adversaire perd' : 'tu perds'} ${n}.`, tresor: `Trésor : ${own ? 'tu pioches' : 'l’adversaire pioche'} 1 carte.`, automate: `${n} revient dans ${own ? 'ta main' : 'la main adverse'}.`, appel: `Illusion : ${x.n} ${n} ${x.n > 1 ? 'arrivent' : 'arrive'} ${own ? 'de ton côté' : 'chez l’adversaire'}.`, revenant: `${n} revient d’entre les morts ${own ? 'de ton côté' : 'chez l’adversaire'}.`, roche: `Passif Roche : ${x.n > 1 ? `${x.n} Rochers restent` : 'un Rocher reste'} ${own ? 'de ton côté' : 'chez l’adversaire'}.`, fossile: `Fossile : ${n} se réveille ${own ? 'de ton côté' : 'chez l’adversaire'} !`, surgit: `Surprise : ${n} surgit de terre ${own ? 'de ton côté' : 'chez l’adversaire'} !`, sol: `Passif Sol : ${n} surgit du deck ${own ? 'de ton côté' : 'chez l’adversaire'}.`, terrier: `Terrier : ${n} ressort ${own ? 'de ton côté' : 'chez l’adversaire'}.`, combat: `Passif Combat : ${own ? 'ta' : 'la'} rangée Contact${own ? '' : ' adverse'} commence en rage.`, dragon: `Passif Dragon : ${own ? 'tu gagnes' : 'l’adversaire gagne'} l’égalité.` }[x.t].replace(/^([^:]+:)/, '<b>$1</b>')}</p></div>`; }).join('');
  if (w) { qManche(e.s[me] - e.s[1 - me]); if (e.s[me] - e.s[1 - me] >= 50) st('ecra'); if (ronfle) st('dodo'); }
  snd(w ? 'win' : 'lose');
  if (G.over) return over();
  popup(`<h2>${e.w < 0 ? 'Manche nulle' : w ? 'Manche gagnée !' : 'Manche perdue'}</h2><p class="gros">${e.s[me]} à ${e.s[1 - me]}</p>${e.w < 0 ? '<p>Vous perdez chacun une Poké Ball.</p>' : ''}${pas}<button class="btn red" data-x="cont">Manche suivante</button>`);
}
// après une victoire dans l'histoire (solo ou coop) : types débloqués, nouveau leader, écus et 5 cartes
function recompense(t, boss, first) {
  let h = '', or = ECUS.victoire + (boss.length && first ? ECUS.champion : 0); S.wins[t] = (S.wins[t] || 0) + 1; const nl = leadsOf(t).find((k, i) => i && i * 3 === S.wins[t]);
  for (const b of boss) { const u = unlock(b); if (u) h += `<p><strong>Type ${T[b].nom} débloqué :</strong> son deck de départ rejoint ta collection${u[0] ? ` (+${u[0]} éclats pour les cartes en double)` : ''}.</p>`; }
  if (nl) h += `<p><strong>Nouveau leader :</strong> ${LEAD[nl].nom}.</p>`;
  const L = tirage(rewards(t, 5, boss.length > 0 && first)); S.or += or; save(); return h + gainsTxt(or, L) + lots(L, t);
}
function over() {
  if (enTuto()) return finTuto();
  const G = D.G, me = D.me, w = G.over.w === me, c = D.ctx; let extra = '', acts = '<button class="btn red" data-go="home">Accueil</button>';
  st('duel'); qDuel(w, G.p[me], G.p[me].gems === 2); if (w) { st('win'); if (G.p[me].gems === 2) st('parf'); if (c.net) st('ami'); const t = G.p[me].type; if (!(S.st.types ||= []).includes(t)) S.st.types.push(t); } save();
  if (c.mode === 'draft') [extra, acts] = finDraft(G.over.w < 0 ? -1 : +w);
  else if (R) [extra, acts] = rgDuel(G.over.w < 0 ? -1 : +w, G.p[me].type);
  else if (c.net) { N.sc ||= [0, 0]; if (G.over.w >= 0) N.sc[w ? 0 : 1]++; extra = `<p><b>Toi ${N.sc[0]}, ton ami ${N.sc[1]}</b></p>` + gainNet(w, G.p[me].type); acts = '<button class="btn red" data-x="re">Revanche</button><button class="btn lite" data-go="online">Changer de deck</button><button class="btn lite" data-go="home">Accueil</button>'; }
  if (c.mode === 'adv') {
    acts = `<button class="btn red" data-go="adv">Retour à l’aventure</button><button class="btn lite" data-foe="${c.foe}">${w ? 'Rejouer' : 'Réessayer'}</button>`;
    if (w) {
      const f = FOES[c.foe], first = c.foe === SV().step; if (first) SV().step++;
      extra += recompense(G.p[0].type, f.boss && !f.norm ? [f.t] : [], first);
      acts += '<button class="btn lite" data-go="decks">Mes decks</button>';
      save();
    }
  } else if (c.mode === 'boss') {
    acts = `<button class="btn red" data-go="defis">Retour aux défis</button><button class="btn lite" data-x="boss:1">${w ? 'Rejouer' : 'Réessayer'}</button>`; if (w) extra += gainBoss(c.b, G.p[0].type); else extra += '<p>Essaie un autre deck : tu peux le défier autant de fois que tu veux.</p>';
  } else if (c.mode === 'quick') acts = '<button class="btn red" data-x="quick">Rejouer</button><button class="btn lite" data-go="quick">Changer de deck</button><button class="btn lite" data-go="home">Accueil</button>';
  extra = exploits() + extra;
  popup(`<h2>${G.over.w < 0 ? 'Match nul' : w ? 'Victoire !' : 'Défaite'}</h2><div class="mans">${G.hist.map((h, i) => `<div class="${h.w === me ? 'g' : h.w < 0 ? '' : 'p'}"><span>Manche ${i + 1}</span><b>${h.s[me]}</b><b>${h.s[1 - me]}</b></div>`).join('')}</div>${extra}<div class="acts">${acts}</div>`);
}

// rappel court du passif de chaque joueur, avec son état du moment
const pasEtat = p => ({ feu: ['duel', 'Manche perdue : brûle une carte'], eau: ['tresor', 'Manche gagnée : +1 carte'], plante: ['rac', '1 Pokémon reste à chaque manche'], elek: ['orage', p.charge ? `Chargeur : +5 encore ${p.charge} fois` : p.first ? 'Prochain Pokémon : +5' : '+5 déjà utilisé', !p.charge && !p.first], combat: ['berserk', 'K.O. : la rage monte'], fee: ['charme', 'Pokémon charmé : +2'], spectre: ['hantise', `Défausse : ${p.disc.filter(c => !C[c.k].spe).length} Pokémon`], tenebres: ['espion', 'Espion posé : −2 à sa rangée'], psy: ['vision', p.premo > 1 ? 'Visions déjà accomplies' : p.premo ? 'Encore 1 Pokémon adverse : −5' : '2 prochains adverses : −5', p.premo > 1], vol: ['altitude', 'Rangée au choix, +2 si vide'], poison: ['dard', p.venin ? '1 dose par Pokémon Poison' : '1 dose par Poison, 1er K.O. : +1 carte'], sol: ['enfoui', p.sous?.length ? `Sous terre : ${p.sous.length}` : 'Un Sol surgit à chaque manche'], roche: ['rocher', `Rochers : ${RS.reduce((s, r) => s + p.rows[r].filter(c => c.k === 'rocher').length, 0)}`], insecte: ['ponte', `Sur le terrain : ${RS.reduce((s, r) => s + p.rows[r].length, 0)}`], acier: ['rempart', p.first ? 'Prochain Pokémon : +3, bouclier' : 'Bouclier déjà donné', !p.first], glace: ['alerte', (D || X)?.G?.weather.c ? 'Il grêle : +2 en Contact' : 'Grêle : +2 en Contact', !(D || X)?.G?.weather.c], dragon: ['royal', p.drac ? 'Gagne les égalités' : 'Prochain Dragon : +3'] })[p.type].reduce((h, x, i) => i === 0 ? `<i>${IC[x]}</i>` : i === 1 ? h + `<span>${x}</span>` : x ? h.replace('<i>', '<i class="vide">') : h, '');
// le sol peint du type de chaque joueur, sous ses trois rangées ; celui d'en face est retourné
const terrain = (t, cl = '') => `<span class="ter ${cl}" style="--t:var(--ter-${t})"></span>`;
let seen = new Set(), seenId = 0;
function draw() {
  const G = D.G, me = D.me, op = 1 - me, my = G.turn === me && !G.fin && !G.over && !D.mull, sc = [E.score(G, 0), E.score(G, 1)];
  if (seenId !== D.id) { seen = new Set(); seenId = D.id; }
  const pl = i => { const p = G.p[i], L = LEAD[p.lead], can = i === me && my && E.canLeader(G, i); return `<div class="pl ${i === me ? 'me' : ''} ${sc[i] > sc[1 - i] ? 'win' : ''}" style="--d:${T[p.type].deep};${dosSt(p.dos)}"><div class="who"><span class="qui">${p.av ? rond(p.av) : ''}${esc(p.nom)}</span><span class="gems" aria-label="${p.gems} vies">${[1, 2].map(n => `<i class="${p.gems >= n ? '' : 'no'}"></i>`).join('')}</span></div><div class="sc" aria-label="Score">${sc[i]}</div>${i === op ? `<div class="backs" aria-hidden="true">${p.hand.map(c => (G.p[me].vu || []).includes(c.u) ? `<i class="vue1" style="background-image:url(${im(C[c.k].spe ? c.k : C[c.k].id, 'webp')})" title="${C[c.k].nom}"></i>` : '<i></i>').join('')}</div>` : ''}<button class="ldr ${p.used ? 'used' : ''} ${can ? 'can' : ''}" data-lead="${i}"><img src="${imL(p.lead, p.ls)}" alt=""><span><b>${L.nom}</b><br>${p.used ? 'Déjà utilisé' : L.pw}</span></button><div class="pasf" style="--c:var(--${p.type})" title="${T[p.type].pas}">${pasEtat(p)}</div><div class="nb"><span>Main : ${p.hand.length}</span><span>Deck : ${p.deck.length}</span><button data-disc="${i}">Défausse : ${p.disc.length}</button>${p.sous?.length ? `<span>Sous terre : ${p.sous.length}</span>` : ''}</div><div class="st">${p.passed ? 'A passé' : G.turn === i && !D.mull && !G.fin ? i === me ? 'À toi de jouer' : 'Réfléchit…' : ''}</div></div>`; };
  const row = (i, r, n) => { const P = E.rowPow(G, i, r), p = G.p[i], w = G.weather[r]; return `<div class="row ${p.horn[r] ? 'horn' : ''} ${p.rage?.[r] ? 'rage' : ''} ${p.abri?.[r] ? 'abri' : ''} ${p.gel?.[r] ? 'gelee' : ''} ${p.inde?.[r] ? 'inde' : ''} ${G.dist?.[r] ? 'disto' : ''} ${p.pics?.[r] != null ? 'piegee' : ''} ${p.fert?.[r] ? 'fertile' : ''}" style="--c:var(--${p.type});--r:var(--r${n});${i === me ? '' : dosSt(p.dos)}" data-row="${r}" data-side="${i}"><div class="rh" title="${ROW[r]}${p.horn[r] ? ', puissance doublée' : ''}${p.rage?.[r] ? ', en rage' : ''}"><span class="ricon">${IC[r]}</span><b>${E.rowSum(G, i, r)}</b></div><div class="cards">${p.rows[r].map(c => c.ca && i !== me ? dosHtml(c, seen.has(c.u) ? '' : 'pop') : card(c.k, { pw: c.ca ? E.base(c) + c.b : P[c.u], rg: c.rg, co: c.co, mk: mkHtml(c), sh: estSh(c), cls: [seen.has(c.u) ? '' : 'pop', ...marques(c).map(m => 'a-' + m[1]), c.psn ? 'psn' : '', c.slp ? 'slp' : ''].join(' '), at: `data-u="${c.u}"` })).join('')}</div>${w ? `<span class="wx ${r}"></span>` : ''}</div>`; };
  const W = Object.keys(G.weather).map(r => ({ c: 'grele', d: 'brume', s: 'sable' }[r]));
  const sx = $('.hand')?.scrollLeft || 0;
  app.innerHTML = `<div class="duel"><div class="left">${pl(op)}<div class="wea ${W.length ? '' : 'sec'}">${W.length ? W.map(k => `<img src="${im(k, 'webp')}" alt="${SPE[k].nom}" title="${SPE[k].nom}">`).join('') + (W.length === 1 ? `<span class="wn">${SPE[W[0]].nom}</span>` : '') : `Manche ${G.round}, ciel dégagé`}</div>${pl(me)}</div>
  <div class="board"><div class="rows">${['s', 'd', 'c'].map((r, n) => row(op, r, n)).join('')}${RS.map((r, n) => row(me, r, n + 3)).join('')}${terrain(G.p[op].pl || G.p[op].type, 'haut')}${terrain(G.p[me].pl || G.p[me].type, 'bas')}</div><span class="cadre"></span></div>
  <div class="hand">${[...G.p[me].hand].sort((a, b) => !!C[a.k].spe - !!C[b.k].spe || C[a.k].pow - C[b.k].pow || (a.k < b.k ? -1 : 1)).map(c => card(c.k, { at: `data-h="${c.u}"`, sh: estSh(c) })).join('')}</div>
  <div class="right"><button class="btn red" data-x="pass" ${my ? '' : 'disabled'}>Passer la manche</button><div class="info"></div><div class="log">${D.log.slice(0, 5).map(esc).join('<br>')}</div>${D.ctx.net ? '<button class="btn" data-x="emos">Réagir</button>' : ''}<div class="tools"><button class="btn" data-x="snd">Son : ${S.snd ? 'oui' : 'non'}</button><button class="btn" data-x="mus">Musique : ${S.mus ? 'oui' : 'non'}</button><button class="btn" data-x="quit">Quitter</button></div></div></div>`;
  for (const p of G.p) for (const r of RS) for (const c of p.rows[r]) seen.add(c.u);
  if (small()) $('.pl.me').insertAdjacentHTML('beforeend', `<div class="tools"><span class="st">${my ? 'À toi de jouer' : G.p[me].passed ? 'Tu as passé' : 'L’adversaire joue…'}</span><button class="btn red" data-x="pass" ${my ? '' : 'disabled'}>Passer</button><button class="btn" data-x="menu">Menu</button></div>`);
  $('.hand').scrollLeft = sx; fit(); mark(); coach(); if (touche1) ambiance();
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
  z.innerHTML = k ? (sel ? previHtml(coup(sel)) + `<p style="font-size:15px"><b>${C[k].coeur ? 'Touche le Pokémon à charmer.' : C[k].choix ? k === 'distorsion' ? 'Choisis la rangée à renverser, des deux côtés.' : 'Choisis la rangée à mettre en rage.' : E.agile(D.G.p[D.me], k) ? 'Choisis sa rangée.' : 'Reclique la carte pour la jouer.'}</b></p>` : '') + card(k, { tag: 'div', rg: onBoard?.rg, sh: estSh(onBoard || sel) }) + desc(k, onBoard) + '' : `<p><b>Ton passif ${T[D.G.p[D.me].type].nom} :</b> ${T[D.G.p[D.me].type].pas}</p><p><b>Passif adverse ${T[D.G.p[1 - D.me].type].nom} :</b> ${T[D.G.p[1 - D.me].type].pas}</p><p>Glisse une carte sur le plateau pour la jouer, ou survole-la pour la lire.</p>`;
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
let chCb; function choose(t, L, cb, sous = '') { chCb = cb; popup(`<h3>${t}</h3>${sous && L.some(c => c.co) ? `<p>${sous}</p>` : ''}<div class="grid">${L.map(c => card(c.k, { rg: c.rg, pw: c.pw, co: c.co, at: `data-ch="${c.u}"`, sh: estSh(c) })).join('')}</div><button class="btn lite" data-x="shut">Annuler</button>`); }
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
  fiche(c.k, go, { sh: estSh(c), pages: handSorted().length > 1, prev: previHtml(coup(c)) });
}
// ---- duel à deux ----
let N = {}, surDeck = null;       // surDeck : page à redessiner quand on change de deck
const sousEnLigne = k => `<div class="seg large" role="group" aria-label="Mode en ligne"><button class="${k === 2 ? 'on' : ''}" data-go="online">À deux</button><button class="${k === 4 ? 'on' : ''}" data-go="quatre">À quatre</button><button class="${k === 6 ? 'on' : ''}" data-go="rang">Classé</button><button data-go="coop">Histoire</button><button class="${k === 5 ? 'on' : ''}" data-go="troc">Échange</button></div>`;
function online(msg = '') {
  Net.close(); N = {}; surDeck = null;
  app.innerHTML = `<div class="page">${head('Duel à deux', sousEnLigne(2), 'online')}${msg ? `<p class="bad" style="margin-bottom:14px">${esc(msg)}</p>` : ''}${badge(monProf())}<p class="intro">Le gagnant remporte 5 cartes et ${ECUS.victoire} écus, le perdant 3 cartes et ${ECUS.defaite} écus.</p>${choixDeck()}<div class="two" style="margin-top:20px"><div class="panneau parch"><h3>Inviter un ami</h3><p>Tu obtiens un code à lui envoyer.</p><button class="btn red" data-x="host">Créer une partie</button></div><div class="panneau parch"><h3>Rejoindre</h3><p>Entre le code de ton ami.</p><div class="ligne"><input id="code" maxlength="5" autocomplete="off" aria-label="Code de la partie" placeholder="CODE"><button class="btn red" data-x="join">Rejoindre</button></div></div></div></div>`;
}
function connect(host) {
  const code = host ? Array.from({ length: 5 }, () => pick([...'ABCDEFGHJKMNPQRSTUVWXYZ23456789'])).join('') : $('#code').value.trim().toUpperCase(); if (code.length !== 5) return toast('Le code a 5 caractères');
  const z = monDeck(); N = { host, d: { type: z.t, lead: z.lead, cards: z.cards, sh: mesSh(z.cards, z.lead) } };
  popup(host ? `<h3>Envoie ce code à ton ami</h3><p class="gros" style="letter-spacing:4px">${code}</p><p>Le duel démarre dès qu’il l’a entré. Garde cette page ouverte.</p><button class="btn lite" data-go="online">Annuler</button>` : `<h3>Connexion…</h3><button class="btn lite" data-go="online">Annuler</button>`);
  Net.open(code, host, { open: () => { if (!host) Net.send({ t: 'deck', d: N.d, p: monProf(), v: VERSION }); }, msg: netMsg, fail: m => setTimeout(() => { if (D?.G.over) { N.parti = true; const b = $('[data-x=re]'); if (b) { b.disabled = true; b.textContent = 'Ton ami est parti'; } return; } if (!D && !N.d) return; D = null; shut(); online(m); }, D ? 2500 : 0) });
}
// le deck reçu vient d'un autre joueur : on vérifie tout avant de s'en servir
// à augmenter à chaque changement de cartes ou de règles (avec ?v= dans index.html)
const VERSION = 73;
const vieux = 'Vous n’avez pas la même version du jeu. Fermez et rouvrez la page tous les deux, puis réessayez.';
// f : dresseur de l'histoire, qui peut avoir plus d'exemplaires que les joueurs
const okDeck = (d, f) => d && Object.hasOwn(T, d.type) && Object.hasOwn(LEAD, d.lead) && LEAD[d.lead].t === d.type && d.cards && typeof d.cards === 'object' && Object.entries(d.cards).every(([k, n]) => Object.hasOwn(C, k) && inType(k, d.type) && Number.isInteger(n) && n > 0 && n <= (f?.plus?.[k] ?? C[k].n)) && (f?.plus ? { ...cnt(d.cards, d.type), ok: cnt(d.cards, d.type).u >= MIN_U && cnt(d.cards, d.type).s <= MAX_S } : cnt(d.cards, d.type)).ok;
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
function netGo(ds, seed, me) { start(ds.map((d, i) => ({ ...toPlay({ t: d.type, lead: d.lead, cards: d.cards }, i === me ? 'Toi' : N.op.nom), sh: okSh(d.sh, d.cards), pl: i === me ? monProf().pl : N.op.pl, dos: i === me ? monDos() : N.op.dos, av: i === me ? monProf().av : N.op.av, ti: i === me ? '' : N.op.ti })), { mode: 'net', net: 1 }, seed, me); }
// un coup reçu pendant une animation ou avant la fin de manche attend son tour
function netAct(m) { (D.q ||= []).push(m); flush(); }
function flush() { if (!D?.q?.length || D.busy || D.G.fin || D.mull) return; const m = D.q.shift(); if (D.G.turn !== D.me) doAct(m.a, true); }

// ---- événements ----
// petite entrée en douceur quand on change d'écran (pas quand le même écran se redessine)
const entre = () => { if (!FX.on) return; app.classList.remove('entre'); void app.offsetWidth; app.classList.add('entre'); clearTimeout(entre.t); entre.t = setTimeout(() => app.classList.remove('entre'), 700); souffle(.05, 900, 500, .07, 1.5); };
const GO = { home, draft: () => draft(), adv, exploits: pageExploits, quick, libres, defis, troc: () => troc(), rang: () => rang(), decks: () => { B.i = null; decks(); }, rules, resume, online, profil, quatre: () => quatre(), coop: () => coop(), shop };
addEventListener('click', e => {
  const b = e.target.closest('button,[data-row].ok,[data-u]'); if (!b || b.disabled) return; const d = b.dataset;
  if (d.go) { if (X) quitter4(); if (Tr) finTroc(); if (R) finRang(); surDeck = null; if (D?.ctx.net || N.d) { Net.close(); N = {}; } if (d.go !== 'resume') { shut(); D = null; } $('#toast').innerHTML = ''; Co = d.go === 'coop'; GO[d.go](); entre(); if (d.go !== 'decks') scrollTo(0, 0); return; }
  if (d.start) { unlock(d.start); Co ? coop() : adv(); return; }
  if (d.foe) { D = null; adv(); return foePick(+d.foe); }
  if (d.pt) { pre.t = d.pt; return pre.again(); }
  if (d.q) { const [k, v] = d.q.split(':'); if (k === 'lv') Q.lv = +v; else if (k === 'd') { Q.d = +v; Q.h = null; } else if (k === 'h') { Q.h = v; Q.d = null; Q.dep = 0; } else { if (k === 'a') { Q.d = Q.h = null; Q.dep = 1; } Q[k] = v; if (k.length === 1 && v !== '?') Q['l' + k] = leadsOf(v)[0]; } return surDeck ? surDeck() : $('#code') ? online() : quick(); }
  if (d.avg) { Pf.g = d.avg; const y = scrollY; profil(); return scrollTo(0, y); }
  if (d.av) { S.avatar = d.av; save(); snd('play'); const y = scrollY, x = $('.avtabs').scrollLeft; profil(); $('.avtabs').scrollLeft = x; return scrollTo(0, y); }
  if (d.rg) { ongl = d.rg; rules(); return scrollTo(0, 0); } if (d.bo) { B[d.bo] = !B[d.bo]; return majGrille(); }
  if (d.bt) { B.t = d.bt; return decks(); } if (d.bf) { B.f = d.bf; return majGrille(); } if (d.br) { B.r = B.r === d.br ? '' : d.br; if (B.f === 'spe') B.f = 'tout'; return majGrille(); } if (d.ld) { cur().lead = d.ld; save(); return decks(); }
  if ((d.add || d.rm) && $('#grille')) {
    const k = d.add || d.rm; if (!small()) { $('#bi').innerHTML = lire(k); return change(k, d.add ? 1 : -1); }
    const h = have(k), n = cur().cards[k] || 0, cr = h < C[k].n && !C[k].sai ? `<button class="btn" data-x="creer:${k}" ${S.ec < CREER(C[k]) ? 'disabled' : ''}>Créer ${nEcl(CREER(C[k]))}</button>` : '';          // au doigt : on lit la carte, puis on ajoute ou on retire
    return fiche(k, h ? `<p style="flex-basis:100%"><b class="rar ra-${C[k].rar}"><i></i>${RNOM[C[k].rar]}</b> ${n} dans le deck, ${h} possédé${h > 1 ? 's' : ''}, ${C[k].n} au maximum</p>${shBtn(k)}<button class="btn red" data-x="dk:${k}:1" ${n < h ? '' : 'disabled'}>Ajouter</button><button class="btn" data-x="dk:${k}:-1" ${n ? '' : 'disabled'}>Retirer</button>${cr}` : `<p style="flex-basis:100%"><b class="rar ra-${C[k].rar}"><i></i>${RNOM[C[k].rar]}</b> Pas encore dans ta collection.</p>${cr}`, { sh: !!mesSh({ [k]: 9 })[k], et: 1 });
  }
  if (d.rw) { $$('[data-rw]').forEach(x => x.classList.toggle('sel', x === b)); $('#rwi').innerHTML = `<strong>${C[d.rw].nom}</strong>${desc(d.rw)}`; return; }
  if (d.ri && R2) { const u = +d.ri, s = R2.s, y = modal.scrollTop, z = modal.firstElementChild?.scrollTop || 0; rite(R2.p, R2.cb, s.includes(u) ? s.filter(x => x !== u) : s.length < 2 ? [...s, u] : s, d.k); modal.scrollTop = y; if (modal.firstElementChild) modal.firstElementChild.scrollTop = z; return; }
  if (d.x === 'rite' && R2) { const { cb, s } = R2; R2 = null; shut(); return cb(s); }
  if (d.mu) { const u = +d.mu, s = D.ms; return mull(s.includes(u) ? s.filter(x => x !== u) : s.length < 2 ? [...s, u] : s, d.k); }
  if (d.ch) { shut(); return chCb(+d.ch); }
  if (d.disc) { const L = D.G.p[d.disc].disc; return popup(`<h3>Défausse</h3><div class="grid">${L.map(c => card(c.k, { tag: 'div', st: '--h:120px', sh: estSh(c) })).join('') || 'Vide pour l’instant.'}</div><button class="btn lite" data-x="shut">Fermer</button>`); }
  if (d.lead) { const i = +d.lead, L = LEAD[D.G.p[i].lead], ok = i === D.me && mine() && E.canLeader(D.G, i); return popup(`<img src="${imL(D.G.p[i].lead, D.G.p[i].ls)}" alt="" class="gleader" data-id="${L.id}"><h2>${L.nom}</h2><p><strong>${L.pw} :</strong> ${L.txt} Utilisable une fois par duel, à la place d’une carte.</p>${ok && !L.rang && !E.leadPick(D.G, i) ? previHtml(previ({ t: 'leader' })) : ''}<div class="acts">${ok ? L.rang ? rageLead() : '<button class="btn red" data-x="lead">Utiliser</button>' : ''}<button class="btn lite" data-x="shut">Fermer</button></div><p><strong>Passif ${T[D.G.p[i].type].nom} :</strong> ${T[D.G.p[i].type].pas}</p><div class="pasf" style="--c:var(--${D.G.p[i].type})">${pasEtat(D.G.p[i])}</div>`); }
  if (d.h) { if (small() && D && !D.mull) ficheMain(+d.h); return; }                                   // main : gérée par le glisser ci-dessous
  if (b.closest('.board') && D) { const sel = D.sel, r = b.closest('.row'); if (sel != null) { const k = D.G.p[D.me].hand.find(c => c.u === sel)?.k; if (r.classList.contains('ok')) return tryPlay(sel, r.dataset.row, C[k].coeur && d.u ? +d.u : undefined); } if (d.u) { const i = +r.dataset.side, c = D.G.p[i].rows[r.dataset.row].find(c => c.u === +d.u); if (c.ca && i !== D.me) return toast('Carte cachée : elle se retournera quand tu passeras'); if (small()) fiche(d.k, '', { c, pw: E.rowPow(D.G, i, r.dataset.row)[c.u] }); else info(d.k, null, c); } return; }
  if (d.x?.includes(':')) {
    const [a, x, y] = d.x.split(':');
    if (a === 'emo') { shut(); const n = Date.now(); if (n - (N.te || 0) < 1500 || !Net.send) return; N.te = n; Net.send({ t: 'emo', n: x }); return emo(x, true); }
    if (a === 'lrow') { shut(); return doAct({ t: 'leader', row: x }); }
    if (a === 'play') { shut(); return tryPlay(+x, y); }
    if (a === 'near') { const h = handSorted(), i = h.indexOf(D.sel); return ficheMain(h[(i + +x + h.length) % h.length]); }
    if (SHOPX[a]) return SHOPX[a](x, y); if (DEFX[a]) return DEFX[a](x, y); if (TROCX[a]) return TROCX[a](x, y); if (RANGX[a]) return RANGX[a](x, y); if (TUTOX[a]) return TUTOX[a](x, y); if (DRAFTX[a]) return DRAFTX[a](x, y);
    if (a === 'shu') { S.shu[x] = Math.max(0, Math.min(S.sh[x] || 0, (S.shu[x] || 0) + +y)); save(); majSh(x); return; }
    if (a === 'tsh') return basculeSh(x);
    if (a === 'manque') return completer(+x);
    if (a === 'mremp') { remplir(S.free[x]); save(); shut(); return libres(); }
    if (a === 'mcree') { const M = manquants(S.free[x].cards), p = prixManque(M); if (S.ec < p) return; S.ec -= p; for (const k in M) S.own[k] = (S.own[k] || 0) + M[k]; save(); shut(); snd('evo'); return libres(); }
    if (a === 'edith') { B.i = null; B.t = x; B.f = 'type'; if (X) X.edit = true, editSalon(true); decks(); return scrollTo(0, 0); }
    if (a === 'cree') { S.free.push({ t: x, lead: leadsOf(x)[0], nom: `Deck ${T[x].nom}`, cards: autoDeck(x, ownPool(x)) }); B.i = S.free.length - 1; save(); shut(); return decks(); }
    if (a === 'jouer') { Q.d = +x; quick(); return scrollTo(0, 0); }
    if (a === 'edit') { B.i = +x; if (X) X.edit = true, editSalon(true); B.f = 'type'; decks(); return scrollTo(0, 0); }
    if (a === 'copie') { S.free.splice(+x + 1, 0, { ...S.free[x], cards: { ...S.free[x].cards }, nom: (S.free[x].nom + ' bis').slice(0, 24) }); Q.d = null; save(); return libres(); }
    if (a === 'suppr') return popup(`<h3>Supprimer « ${esc(S.free[x].nom)} » ?</h3><div class="acts"><button class="btn red" data-x="efface:${x}">Supprimer</button><button class="btn lite" data-x="shut">Annuler</button></div>`);
    if (a === 'efface') { S.free.splice(+x, 1); Q.d = null; save(); shut(); return libres(); }
    if (a === 'dk') { shut(); return change(x, +y); }
    if (a === 'chg') return change(x, +y);
  }
  if (d.x) ({ ouvrir: dechire, suiv: suite, toutv: () => O && bilanPaq(), sautep: () => saute(grosse), sautsh: () => saute(r => r.sh), finp: finPaq, voirpl: () => { Bq = 'plateaux'; shop(); scrollTo(0, 0); }, emos: choixEmo, re: () => { N.moi = true; Net.send?.({ t: 're' }); b.disabled = true; b.textContent = 'On attend ton ami…'; revanche(); }, sauver: sauvegarde,
    copier: () => { const t = $('#sv'); t.select(); (navigator.clipboard?.writeText(t.value) || Promise.reject()).then(() => toast('Code copié'), () => toast('Sélectionne le code et copie-le à la main')); },
    charger: () => { try { const n = lireCode($('#sv2').value); if (!n.types.length && !n.free.length) throw 0; S = n; save(); metDos(); home(); toast('Partie chargée'); } catch { toast('Ce code n’est pas valable'); } },
    menu: () => popup(`<h3>Menu</h3><p><b>Ton passif ${T[D.G.p[D.me].type].nom} :</b> ${T[D.G.p[D.me].type].pas}</p><p><b>Passif adverse ${T[D.G.p[1 - D.me].type].nom} :</b> ${T[D.G.p[1 - D.me].type].pas}</p><div class="acts">${D.ctx.net ? '<button class="btn" data-x="emos">Réagir</button>' : ''}<button class="btn" data-x="snd">Son : ${S.snd ? 'oui' : 'non'}</button><button class="btn" data-x="mus">Musique : ${S.mus ? 'oui' : 'non'}</button><button class="btn" data-x="quit">Quitter le duel</button><button class="btn red" data-x="shut">Continuer</button></div>`),
    shut, mull: mullOk, go: () => { shut(); pre.go(); }, lead: useLead,
    quick: () => { shut(); start([toPlay(monDeck(), 'Toi'), advers()], { mode: 'quick', lv: Q.lv }); },
    limok: () => { for (const z of horsLim()) corrige(z); save(); shut(); toast('Tes decks sont prêts'); },
    auto: () => { const z = cur(); remplace(autoDeck(z.t, ownPool(z.t))); toast('Deck composé avec tes meilleures cartes'); }, vider: () => remplace({}),
    defaire: () => { const c = B.undo.pop(); if (c) { cur().cards = JSON.parse(c); save(); majBande(); majNb(); } }, modif: () => { shut(); D = null; B.i = null; B.t = pre.t; decks(); scrollTo(0, 0); }, neuf,
    cont: () => { shut(); draw(); if (FX.on) FX.manche(); if (D.G.fin) return next(); next(); flush(); },
    pass: () => {
      if (!mine()) return; const G = D.G, me = D.me, p = previ({ t: 'pass' }), perdu = p && p.moi[1] < p.lui[1];
      if (perdu && (G.p[1 - me].passed || G.p[me].gems === 1)) return popup(`<h3>Passer maintenant ?</h3><p>${G.p[1 - me].passed ? G.p[me].gems === 1 ? 'Tu perdras le duel.' : 'Tu perdras cette manche.' : 'Tu es derrière et il ne te reste qu’une Poké Ball : tu risques de perdre le duel.'} Score : ${p.moi[1]} à ${p.lui[1]}.</p><div class="acts"><button class="btn red" data-x="passe">Passer quand même</button><button class="btn lite" data-x="shut">Continuer à jouer</button></div>`);
      doAct({ t: 'pass' });
    }, passe: () => { shut(); if (mine()) doAct({ t: 'pass' }); }, mus: () => { S.mus = !S.mus; save(); $$('[data-x=mus]').forEach(b => b.textContent = `Musique : ${S.mus ? 'oui' : 'non'}`); ambiance(); }, snd: () => { S.snd = !S.snd; save(); shut(); if (!D.busy) draw(); },
    quit: () => R ? quitR() : popup(`<h3>Quitter le duel ?</h3><p>${D.ctx.net ? 'La partie avec ton ami s’arrêtera.' : 'Tu pourras le reprendre depuis l’accueil.'}</p><div class="acts"><button class="btn red" data-x="bye">Quitter</button><button class="btn lite" data-x="shut">Continuer</button></div>`),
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
for (const t in { ...T, ...PLATEAUX, ...PLEX }) if (im('ter_' + t, 'webp')) document.documentElement.style.setProperty('--ter-' + t, `url("${im('ter_' + t, 'webp')}")`);
for (const [v, n] of Object.entries({ bois: 'bois2', fond: 'fond', taverne: 'taverne', dos: 'dos', cadre: 'cadre', tige: 'tige', barre: 'barre', r0: 'r0', r1: 'r1', r2: 'r2', r3: 'r3', r4: 'r4', r5: 'r5' })) document.documentElement.style.setProperty('--' + v, `url("${im(n, 'webp')}")`);
metDos(); home();
