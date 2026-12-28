'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], app = $('#app'), modal = $('#modal');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
// images : regroupées dans img1.js à img7.js, transformées en adresses locales au chargement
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
  evo: sv('<path d="M4 20h5v-6h6V8h5M16 4l4 4-4 4"/>')
};
// ---- sauvegarde (dans ce navigateur) ----
const KEY = 'pokegwent1'; let S = { v: 1, own: {}, types: [], free: [], decks: {}, leads: {}, wins: {}, step: 0, snd: true };
try { const j = JSON.parse(localStorage.getItem(KEY)); if (j && j.v === 1) S = { ...S, ...j }; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
// ---- sons ----
let ac; function snd(k) {
  if (!S.snd) return; try { ac ||= new AudioContext(); const t = ac.currentTime;
    for (const [f, d, l] of { play: [[330, 0, .09]], ko: [[180, 0, .2], [110, .08, .25]], evo: [[440, 0, .1], [554, .09, .1], [740, .18, .22]], win: [[523, 0, .12], [659, .12, .12], [784, .24, .3]], lose: [[330, 0, .18], [262, .18, .35]], lead: [[262, 0, .3], [392, 0, .3], [523, .1, .35]] }[k] || []) {
      const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.12, t + d); g.gain.exponentialRampToValueAtTime(.001, t + d + l); o.connect(g).connect(ac.destination); o.start(t + d); o.stop(t + d + l); }
  } catch {}
}
// ---- carte ----
const src = d => im(d.spe ? d.k : d.id, 'webp');
const tyc = d => { const ty = d.t.filter(t => t !== 'n'); return `--c:var(--${ty[0] || 'n'});${ty[1] ? `--c2:var(--${ty[1]});` : ''}`; };
function card(k, o = {}) {
  const d = C[k], pw = o.pw ?? d.pow, g = o.tag || 'button';
  return `<${g} class="${['card', d.spe && 'spe', d.hero && 'hero', o.cls].filter(Boolean).join(' ')}" style="${tyc(d)}${o.st || ''}" data-k="${k}" ${o.at || ''} aria-label="${d.nom}${d.spe ? '' : ', puissance ' + pw}"><img src="${src(d)}" alt="" draggable="false">${d.spe ? '' : `<span class="pw ${pw > d.pow ? 'up' : pw < d.pow ? 'dn' : ''}">${pw}</span>`}<span class="ics">${d.spe ? '' : `<i class="ic r">${IC[d.row]}</i>`}${d.ab ? `<i class="ic a">${IC[d.ab]}</i>` : ''}${d.evo ? `<i class="ic e">${IC.evo}</i>` : ''}</span>${o.qt ? `<span class="qt">${o.qt}</span>` : ''}<span class="nm">${d.nom}</span></${g}>`;
}
const eff = (ic, t, x) => `<div class="eff"><i class="ri ${ic.length === 1 ? 'r' : ic === 'evo' ? 'e' : 'a'}">${IC[ic]}</i><div><b>${t}.</b> ${x}</div></div>`;
function desc(k, c) {
  const d = C[k]; if (d.spe) return `<p>${d.txt}</p>`;
  const nx = Object.values(C).filter(x => x.evo === k).map(x => x.nom);
  return eff(d.row, ROW[d.row], d.t[0] === 'n' ? 'Va dans tous les decks.' : 'Type ' + d.t.map(t => T[t].nom).join(' et ') + '.') + (d.ab ? eff(d.ab, ...AB[d.ab]) : '') + (d.evo ? eff('evo', 'Évolution', `Si ${C[d.evo].nom} est sur ton terrain, il évolue : sa puissance s’ajoute, avec +${EVO_BONUS} en prime.`) : '') + (nx.length ? `<p>Évolue en ${nx.join(', ')}.</p>` : '') + (c?.psn ? eff('poison', 'Empoisonné', 'Il perd 1 à chaque carte adverse, jusqu’à 1.') : '') + (c?.slp ? eff('sommeil', 'Endormi', 'Sa puissance est divisée par deux.') : '');
}
const small = () => innerWidth <= 1080;
const popup = (h, cls = '') => { $('#toast').innerHTML = ''; modal.innerHTML = `<div class="box ${cls}" role="dialog" aria-modal="true">${h}</div>`; modal.querySelector('.btn')?.focus({ preventScroll: true }); };
const shut = () => { modal.innerHTML = ''; };
// fiche d'une carte en grand, avec ses effets. acts : boutons propres à l'endroit où elle est ouverte
const fiche = (k, acts = '', o = {}) => popup(`${card(k, { tag: 'div', pw: o.pw })}<h3>${C[k].nom}</h3><div class="txt">${desc(k, o.c)}</div><div class="acts" style="width:100%">${acts}<button class="btn lite" data-x="shut">Fermer</button></div>`, 'fiche');
const toast = m => { const e = document.createElement('div'); e.textContent = m; $('#toast').append(e); setTimeout(() => e.remove(), 1700); };

// ---- accueil ----
function home() {
  D = null; shut();
  app.innerHTML = `<div class="home"><h1>PokéGwent</h1><nav>${S.duel ? '<button class="btn red" data-go="resume">Reprendre le duel</button>' : ''}<button class="btn ${S.duel ? '' : 'red'}" data-go="adv">Aventure</button><button class="btn" data-go="quick">Duel rapide</button>${Net.ok ? '<button class="btn" data-go="online">Duel à deux</button>' : ''}<button class="btn" data-go="decks" ${S.types.length ? '' : 'disabled'}>Mes decks</button><button class="btn" data-go="libres">Decks libres</button><button class="btn" data-go="rules">Règles</button><small>Jeu de fan non officiel. La partie est sauvegardée dans ce navigateur.</small></nav></div>`;
}
const head = (t, x = '') => `<div class="top"><button class="btn lite" data-go="home">Accueil</button><h2>${t}</h2>${x}</div>`;
function addCards(o) { for (const k in o) S.own[k] = Math.min(C[k].n, (S.own[k] || 0) + o[k]); }
function unlock(t) {
  if (S.types.includes(t)) return false;
  S.types.push(t); const P = pool(t, 1); for (const k in P) S.own[k] = Math.max(S.own[k] || 0, P[k]);
  S.leads[t] = leadsOf(t)[0]; S.decks[t] = autoDeck(t, ownPool(t)); save(); return true;
}
const ownPool = t => Object.fromEntries(Object.entries(S.own).filter(([k, n]) => n && inType(k, t)));
const cnt = D => { let u = 0, s = 0, p = 0; for (const k in D) { if (C[k].spe) s += D[k]; else u += D[k]; p += C[k].pow * D[k]; } return { u, s, p, ok: u >= MIN_U && s <= MAX_S }; };
const leadOpen = k => leadsOf(LEAD[k].t).indexOf(k) * 3 <= (S.wins[LEAD[k].t] || 0);

function adv() {
  if (!S.types.length) {
    app.innerHTML = `<div class="page">${head('Choisis ton premier type')}<p style="margin-bottom:18px">Tu reçois son deck de départ. Les autres types se gagnent en battant leurs champions.</p><div class="choose">${['plante', 'feu', 'eau'].map(t => `<button class="starter" style="--c:var(--${t})" data-start="${t}"><img src="${im({ plante: 1, feu: 4, eau: 7 }[t], 'webp')}" alt=""><h3>${T[t].nom}</h3><p>${T[t].pas}</p></button>`).join('')}</div></div>`; return;
  }
  const tot = Object.values(C).reduce((a, c) => a + c.n, 0), have = Object.values(S.own).reduce((a, b) => a + b, 0);
  app.innerHTML = `<div class="page">${head('Aventure', `<span>${have} cartes sur ${tot}</span><button class="btn" data-go="decks">Mes decks</button>`)}<div class="path">${FOES.map((f, i) => { const l = i > S.step; return `<button class="foe ${f.boss ? 'boss' : ''} ${l ? 'lock' : i < S.step ? 'done' : 'now'}" style="--c:var(--${f.t})" ${l ? 'disabled' : ''} data-foe="${i}"><img src="${im(l ? 'dos' : f.img, 'webp')}" alt=""><span><b>${l ? '???' : f.nom}</b>${T[f.t].nom}${f.boss ? ', champion' : ''}</span></button>`; }).join('')}</div>${S.step >= FOES.length ? '<h3 style="margin-top:24px">Tu as battu tout le monde. Rejoue les duels pour finir ta collection !</h3>' : ''}</div>`;
}
let pre = {};
function deckPick(title, go, extra = '') {           // choix du deck avant un duel
  if (!S.types.includes(pre.t)) pre.t = S.last && S.types.includes(S.last) ? S.last : S.types[0];
  const c = cnt(S.decks[pre.t]);
  popup(`${extra}<h3>${title}</h3><div class="tabs">${S.types.map(t => `<button class="tab ${t === pre.t ? 'on' : ''}" style="--c:var(--${t})" data-pt="${t}">${T[t].nom}</button>`).join('')}</div><p>Leader : ${LEAD[S.leads[pre.t]].nom}. ${c.u} Pokémon, ${c.s} cartes spéciales.</p>${c.ok ? '' : `<p class="bad">Ce deck n’est pas valable : il faut au moins ${MIN_U} Pokémon et ${MAX_S} spéciales au plus.</p>`}<div class="acts"><button class="btn red" data-x="go" ${c.ok ? '' : 'disabled'}>Combattre</button><button class="btn lite" data-go="decks">Modifier le deck</button><button class="btn lite" data-x="shut">Annuler</button></div>`);
  pre.again = () => deckPick(title, go, extra); pre.go = () => { S.last = pre.t; go({ type: pre.t, lead: S.leads[pre.t], cards: flat(S.decks[pre.t]), nom: 'Toi' }); };
}
const foePick = i => { const f = FOES[i]; deckPick('Avec quel deck ?', d => start([d, { type: f.t, lead: f.lead, nom: f.nom, cards: flat(autoDeck(f.t, pool(f.t, f.dk), inType(f.img, f.t) ? [String(f.img)] : [])) }], { mode: 'adv', foe: i, lv: f.lv }), `<img src="${im(f.img, 'webp')}" alt="" style="height:190px;border-radius:10px"><h2>${f.nom}</h2><p>« ${f.dit} »</p><p>${T[f.t].nom}, leader ${LEAD[f.lead].nom}. ${T[f.t].pas}</p>`); };

// ---- duel rapide ----
let Q = { a: 'feu', b: 'eau', la: 'hooh', lb: 'kyogre', lv: 2 };
const leadBtn = (k, on, at, lock) => `<button class="lead ${on ? 'on' : ''} ${lock ? 'lock' : ''}" style="--c:var(--${LEAD[k].t})" ${at} ${lock ? 'disabled' : ''} aria-pressed="${!!on}"><img src="${im(LEAD[k].id, 'webp')}" alt=""><span><b>${LEAD[k].nom}</b>${lock || LEAD[k].pw + ' : ' + LEAD[k].txt}</span></button>`;
// mon deck pour un duel libre : Q.d = numéro d'un deck libre, sinon deck tout prêt du type Q.a
const myFree = () => Q.d != null && S.free[Q.d] ? S.free[Q.d] : null;
const monDeck = () => myFree() || { t: Q.a, lead: Q.la, cards: autoDeck(Q.a, pool(Q.a, 3)) };
function choixDeck() {
  const z = myFree(), t = z ? z.t : Q.a;
  return `<div><h3>Ton deck</h3><div class="tabs" style="margin-top:12px">${S.free.map((f, i) => `<button class="tab ${z === f ? 'on' : ''}" style="--c:var(--${f.t})" data-q="d:${i}" ${freeOk(f) ? '' : 'disabled title="Deck à compléter"'}>${esc(f.nom)}</button>`).join('')}<button class="tab" data-go="libres">${S.free.length ? 'Gérer mes decks' : 'Créer un deck'}</button></div><p style="margin:14px 0 8px">Ou un deck tout prêt :</p><div class="tabs">${Object.keys(T).map(x => `<button class="tab ${!z && x === t ? 'on' : ''}" style="--c:var(--${x})" data-q="a:${x}">${T[x].nom}</button>`).join('')}</div><p style="margin-top:12px">${T[t].pas}</p><div class="leads" style="grid-template-columns:1fr">${(z ? [z.lead] : leadsOf(t)).map(k => leadBtn(k, k === (z ? z.lead : Q.la), z ? 'data-go="libres"' : `data-q="la:${k}"`)).join('')}</div></div>`;
}
function quick() {
  const side = (n, t, l, z) => `<div><h3>${n}</h3><div class="tabs" style="margin-top:12px">${Object.keys(T).map(x => `<button class="tab ${x === t ? 'on' : ''}" style="--c:var(--${x})" data-q="${z}:${x}">${T[x].nom}</button>`).join('')}</div><p style="margin-top:12px">${T[t].pas}</p><div class="leads" style="grid-template-columns:1fr">${leadsOf(t).map(k => leadBtn(k, k === l, `data-q="l${z}:${k}"`)).join('')}</div></div>`;
  app.innerHTML = `<div class="page">${head('Duel rapide')}<div class="two">${choixDeck()}${side('Deck adverse', Q.b, Q.lb, 'b')}</div><div class="top" style="margin-top:8px"><div class="tabs">${['Facile', 'Normal', 'Difficile'].map((n, i) => `<button class="tab ${Q.lv === i + 1 ? 'on' : ''}" data-q="lv:${i + 1}">${n}</button>`).join('')}</div><button class="btn red" data-x="quick">Lancer le duel</button></div><p>Toutes les cartes du jeu sont disponibles. Ce mode ne rapporte pas de cartes.</p></div>`;
}
const full = (t, lead, nom) => ({ type: t, lead, nom, cards: flat(autoDeck(t, pool(t, 3))) });

// ---- decks ----
// B.i : numéro du deck libre en cours d'édition, ou null pour les decks de l'aventure
const cur = () => B.i != null ? S.free[B.i] : { t: B.t, get lead() { return S.leads[B.t]; }, set lead(v) { S.leads[B.t] = v; }, get cards() { return S.decks[B.t]; }, set cards(v) { S.decks[B.t] = v; } };
const have = k => B.i != null ? C[k].n : S.own[k] || 0;
const freeOk = z => cnt(z.cards).ok;
const toPlay = (z, nom) => ({ type: z.t, lead: z.lead, nom, cards: flat(z.cards) });
function libres() {
  B.i = null;
  app.innerHTML = `<div class="page">${head('Decks libres', '<button class="btn red" data-x="neuf">Nouveau deck</button>')}<p style="margin-bottom:18px">Toutes les cartes et tous les leaders sont débloqués ici. Ces decks servent au duel à deux et au duel rapide.</p>${S.free.length ? `<div class="frees">${S.free.map((z, i) => { const c = cnt(z.cards); return `<div class="free" style="--c:var(--${z.t})"><img src="${im(LEAD[z.lead].id, 'webp')}" alt=""><div><h3>${esc(z.nom)}</h3><p>${T[z.t].nom}, leader ${LEAD[z.lead].nom}</p><p class="${c.ok ? '' : 'non'}">${c.u} Pokémon, ${c.s} spéciales${c.ok ? '' : ' : à compléter'}</p><div class="tabs"><button class="tab" data-x="edit:${i}">Modifier</button><button class="tab" data-x="copie:${i}">Copier</button><button class="tab" data-x="suppr:${i}">Supprimer</button></div></div></div>`; }).join('')}</div>` : '<p><strong>Aucun deck pour l’instant.</strong> Crée le premier : tu pars d’un deck complet, puis tu changes ce que tu veux.</p>'}</div>`;
}
const neuf = () => popup(`<h3>Quel type pour ce deck ?</h3><div class="tabs" style="justify-content:center">${Object.keys(T).map(t => `<button class="tab on" style="--c:var(--${t})" data-x="cree:${t}">${T[t].nom}</button>`).join('')}</div><button class="btn lite" data-x="shut">Annuler</button>`);
let B = {};
// toutes les cartes du deck à la suite, rangée par rangée
function bande(z, c) {
  const dk = z.cards, L = Object.keys(dk), g = [...RS.map(r => [r, ROW[r], L.filter(k => C[k].row === r)]), ['spe', 'Spéciales', L.filter(k => C[k].spe)]];
  return `<section class="bande" style="--c:var(--${z.t})" aria-label="Cartes du deck"><div class="tete"><h3>Ton deck</h3><span class="${c.u < MIN_U ? 'non' : ''}">${c.u} Pokémon (${MIN_U} min)</span><span class="${c.s > MAX_S ? 'non' : ''}">${c.s} spéciales (${MAX_S} max)</span><span class="pt">Puissance ${c.p}</span><button class="tab" data-x="auto">Composer pour moi</button></div><div class="suite">${g.map(([r, n, ks]) => ks.length ? `<div class="grp"><span class="gt" title="${n}">${r === 'spe' ? IC.explose : IC[r]}<b>${ks.reduce((a, k) => a + dk[k], 0)}</b></span>${ks.sort((a, b) => C[b].pow - C[a].pow || C[a].id - C[b].id).map(k => card(k, { cls: k === B.neuve ? 'pop' : '', at: `data-rm="${k}" title="Retirer ${C[k].nom}"`, qt: dk[k] > 1 ? '×' + dk[k] : '' })).join('')}</div>` : '').join('') || '<p>Ton deck est vide : touche une carte pour l’ajouter.</p>'}</div></section>`;
}
// panneau de lecture à droite (ordinateur)
const lire = k => k ? `${card(k, { tag: 'div' })}<h3 style="margin:12px 0 4px">${C[k].nom}</h3>${desc(k)}` : '<h3>Lire une carte</h3><p style="margin-top:8px">Survole une carte pour voir son effet. Clique dans la collection pour l’ajouter, et dans la bande du haut pour la retirer.</p>';
function decks() {
  const libre = B.i != null; if (!libre) { if (!S.types.length) return adv(); if (!S.types.includes(B.t)) B.t = S.last || S.types[0]; }
  const z = cur(), t = z.t, dk = z.cards, c = cnt(dk), ks = Object.keys(C).filter(k => inType(k, t));
  const f = { type: k => !C[k].t.includes('n'), n: k => C[k].t.includes('n') && !C[k].spe, spe: k => C[k].spe }[B.f || 'type'];
  const y = $('.build') ? scrollY : 0, bx = $('.bande .suite')?.scrollLeft || 0;
  app.innerHTML = `<div class="page">${libre ? head('Deck libre', '<button class="btn" data-go="libres">Terminé</button>') + `<label class="nomd">Nom du deck <input id="nomd" maxlength="24" value="${esc(z.nom)}" autocomplete="off"></label>` : head('Mes decks', `<button class="btn" data-go="libres">Decks libres</button><button class="btn" data-go="adv">Aventure</button>`)}<div class="tabs">${libre ? '' : Object.keys(T).map(x => `<button class="tab ${x === t ? 'on' : ''}" style="--c:var(--${x})" ${S.types.includes(x) ? '' : 'disabled title="Bats un champion de ce type"'} data-bt="${x}">${T[x].nom}</button>`).join('')}</div>
  <div class="leads">${leadsOf(t).map((k, i) => leadBtn(k, z.lead === k, `data-ld="${k}"`, libre || leadOpen(k) ? '' : `Gagne ${i * 3} duels d’aventure en ${T[t].nom} (${S.wins[t] || 0} pour l’instant).`)).join('')}</div>
  ${bande(z, c)}
  <div class="build"><div><div class="tabs" style="margin-bottom:14px">${[['type', T[t].nom], ['n', 'Neutres'], ['spe', 'Spéciales']].map(([a, b]) => `<button class="tab ${(B.f || 'type') === a ? 'on' : ''}" data-bf="${a}">${b}</button>`).join('')}</div><div class="grid">${ks.filter(f).sort((a, b) => C[a].id - C[b].id).map(k => { const h = have(k), d = dk[k] || 0; return card(k, { cls: h ? d ? 'sel' : '' : 'off', at: `data-add="${k}" ${h ? '' : 'aria-disabled="true"'}`, qt: h ? `${d}/${h}` : 'à gagner' }); }).join('')}</div></div>
  <div class="list" id="bi">${lire()}</div></div></div>`;
  const b = $('.bande .suite'); b.scrollLeft = bx; if (B.neuve) $(`.bande [data-rm="${B.neuve}"]`)?.scrollIntoView({ block: 'nearest', inline: 'center' }); B.neuve = null;
  document.documentElement.style.setProperty('--bh', $('.bande').offsetHeight + 'px');
  scrollTo(0, y);
}
function rules() {
  app.innerHTML = `<div class="page">${head('Règles')}<div class="sheet"><div><h3>Le but</h3><p>Avoir plus de puissance que l’adversaire à la fin de la manche. Il faut gagner 2 manches. Tu commences avec 10 cartes, et tu n’en pioches presque plus ensuite : ne dépense pas tout dès la première manche !</p></div>
  <div><h3>Ton tour</h3><ol><li>Joue une carte : glisse-la sur le plateau, ou clique-la deux fois.</li><li>Ou utilise ton leader, une seule fois par duel.</li><li>Ou passe : tu ne joues plus jusqu’à la fin de la manche, et l’adversaire peut continuer.</li></ol></div>
  <div><h3>L’évolution</h3><p>Pose Salamèche, puis Reptincel : Salamèche évolue. Reptincel garde sa puissance, ajoute celle de Salamèche et gagne +${EVO_BONUS}. C’est très fort, mais tout est sur une seule carte : gare à la météo et à Explosion.</p></div>
  <div><h3>Les rangées</h3><ul style="list-style:none;padding:0">${RS.map(r => `<li><i class="ri r">${IC[r]}</i>${ROW[r]}</li>`).join('')}</ul><p>Chaque Pokémon va dans la rangée dessinée sur sa carte.</p></div>
  <div><h3>Les capacités</h3><ul style="list-style:none;padding:0">${Object.keys(AB).map(a => `<li><i class="ri a">${IC[a]}</i><strong>${AB[a][0]}.</strong> ${AB[a][1]}</li>`).join('')}</ul></div>
  <div><h3>Les cartes spéciales</h3><ul>${Object.keys(SPE).map(k => `<li><strong>${SPE[k].nom}.</strong> ${SPE[k].txt}</li>`).join('')}</ul></div>
  <div><h3>Les types</h3><ul>${Object.values(T).map(t => `<li><strong>${t.nom}.</strong> ${t.pas}</li>`).join('')}</ul></div>
  <div><h3>L’aventure</h3><p>Chaque victoire rapporte 5 cartes : 3 du type de ton deck et 2 autres (un autre type, une neutre ou une spéciale). Battre un champion d’un nouveau type débloque son deck de départ. Trois puis six victoires avec un type débloquent ses autres leaders.</p></div></div></div>`;
}

// ---- duel ----
// D = {G, me (0/1), ctx, sel, log, busy}. Le joueur local est toujours affiché en bas.
let D = null, tk = 0;
function start(ds, ctx, seed = Math.random() * 2 ** 31 | 0, me = 0) {
  const G = E.create(ds, seed); D = { G, me, ctx, sel: null, log: [], busy: false, mull: true, id: ++tk }; if (!ctx.net) aiMull(G, 1);
  draw(); mull();
}
function mull(s = [], last) {
  popup(`${S.tuto ? '' : `<div class="note"><strong>Ton premier duel.</strong> Le plus de puissance gagne la manche, et il faut 2 manches. Tes 10 cartes doivent durer tout le duel : si une manche est mal partie, passe et garde tes cartes pour la suite. Pose un Pokémon avant son évolution pour le renforcer.</div>`}<h3>Tu peux changer 2 cartes</h3><p>Clique celles que tu veux remettre dans ton deck.</p><div class="grid">${D.G.p[D.me].hand.map(c => card(c.k, { cls: s.includes(c.u) ? 'sel' : '', at: `data-mu="${c.u}"` })).join('')}</div><div id="mi" style="max-width:480px;min-height:60px">${last ? `<strong>${C[last].nom}</strong>${desc(last)}` : ''}</div><button class="btn red" data-x="mull">${s.length ? `Changer ${s.length} carte${s.length > 1 ? 's' : ''}` : 'Garder ma main'}</button>`); D.ms = s;
}
function mullOk() {
  if (D.ctx.net) { D.mine = D.ms; Net.send({ t: 'mull', us: D.ms }); popup('<h3>On attend ton adversaire…</h3>'); return mullNet(); }
  E.mulligan(D.G, 0, D.ms); go1();
}
function mullNet() { if (!D.mine || !D.theirs) return; const z = [D.mine, D.theirs]; E.mulligan(D.G, 0, z[D.me]); E.mulligan(D.G, 1, z[1 - D.me]); go1(); }
function go1() { D.mull = false; S.tuto = true; shut(); draw(); toast(D.G.turn === D.me ? 'C’est toi qui commences' : `${D.G.p[1 - D.me].nom} commence`); keep(); next(); for (const m of D.wait || []) netAct(m); D.wait = null; }
const keep = () => { if (D.ctx.net) return; S.duel = D.G.over ? null : { G: D.G, ctx: D.ctx, log: D.log }; save(); };
function resume() { const z = S.duel; if (!z) return home(); D = { G: z.G, me: 0, ctx: z.ctx, log: z.log, sel: null, id: ++tk }; draw(); if (D.G.fin) endRound(); else next(); }
function next() { const G = D.G, id = D.id; if (G.fin) return setTimeout(() => D?.id === id && endRound(), 1100); if (G.over || G.turn === D.me || D.ctx.net) return; setTimeout(() => { if (D?.id === id && !G.fin && G.turn !== D.me) doAct(aiMove(G, D.ctx.lv)); }, 800); }
const nm = i => i === D.me ? 'Tu' : D.G.p[i].nom, vb = (i, a, b) => `${nm(i)} ${i === D.me ? a : b}`;
function say(ev) {
  const out = [];
  for (const e of ev) {
    const n = e.k && C[e.k].nom;
    if (e.t === 'play') D.log.unshift(vb(e.i, 'joues', 'joue') + ' ' + n);
    if (e.t === 'pass') out.push(e.vide ? vb(e.i, 'n’as plus de cartes', 'n’a plus de cartes') : vb(e.i, 'passes', 'passe'));
    if (e.t === 'tir') out.push(`${n} touche ${C[e.k2].nom} : −${e.n}`);
    if (e.t === 'duel') out.push(`Duel : ${n} contre ${C[e.k2].nom} !`);
    if (e.t === 'poison') out.push(`${C[e.k2].nom} est empoisonné`);
    if (e.t === 'berceuse') out.push(`${C[e.k2].nom} s’endort…`);
    if (e.t === 'pillage') out.push(`${n} vole 2 à ${C[e.k2].nom}`);
    if (e.t === 'copie') out.push(`${n} imite le plus fort !`);
    if (e.t === 'evo') { out.push(`${C[e.de].nom} évolue en ${n} !`); snd('evo'); }
    if (e.t === 'horde') out.push(`Horde : ${e.n} ${n} !`);
    if (e.t === 'espion') out.push(vb(e.i, 'pioches', 'pioche') + ' 2 cartes');
    if (e.t === 'soin') out.push(`${n} est ranimé`);
    if (e.t === 'ko') { out.push(`${n} est K.O.`); snd('ko'); }
    if (e.t === 'statik') out.push(`Passif Électrik : ${n} gagne +5`);
    if (e.t === 'leader') { const L = LEAD[D.G.p[e.i].lead]; out.push(`${L.nom} : ${L.pw} !`); snd('lead'); }
  }
  for (const m of out) { toast(m); D.log.unshift(m); } D.log.length = Math.min(D.log.length, 40);
}
const wait = ms => new Promise(r => setTimeout(r, ms));
async function doAct(a, remote) {
  const G = D.G; if (D.busy || !E.legal(G, a)) return false;
  if (D.ctx.net && !remote) Net.send({ t: 'act', a });
  const who = G.turn, id = D.id, old = FX.snap(); E.act(G, a); D.sel = null; D.busy = true; keep(); snd('play');
  const ok = () => D?.id === id;
  if (FX.on && a.t === 'leader') await FX.splash(G.p[who]);
  else if (FX.on && a.t === 'play' && who !== D.me) await FX.reveal(G.ev.find(e => e.t === 'play').k);
  if (!ok()) return true;
  draw(); say(G.ev); if (FX.on) await FX.run(G.ev, old);
  if (!ok()) return true;
  D.busy = false; next(); flush(); return true;
}
function endRound() {
  const G = D.G; if (!G.fin) return; E.endRound(G); const e = G.ev.find(e => e.t === 'round'), me = D.me, id = D.id; keep();
  const w = e.w === me, pas = e.pas.map(x => { const own = x.i === me, n = x.k && C[x.k].nom; return `<p>${{ plante: `Passif Plante : ${n} reste sur le terrain ${own ? 'de ton côté' : 'adverse'}.`, eau: `Passif Eau : ${own ? 'tu pioches' : 'l’adversaire pioche'} 1 carte.`, feu: `Passif Feu : ${own ? 'l’adversaire perd' : 'tu perds'} ${n}.`, tresor: `Trésor : ${own ? 'tu pioches' : 'l’adversaire pioche'} 1 carte.`, automate: `${n} revient dans ${own ? 'ta main' : 'la main adverse'}.` }[x.t]}</p>`; }).join('');
  snd(w ? 'win' : 'lose');
  if (G.over) return over();
  popup(`<h2>${e.w < 0 ? 'Manche nulle' : w ? 'Manche gagnée !' : 'Manche perdue'}</h2><p class="gros">${e.s[me]} à ${e.s[1 - me]}</p>${e.w < 0 ? '<p>Vous perdez chacun une Poké Ball.</p>' : ''}${pas}<button class="btn red" data-x="cont">Manche suivante</button>`);
}
function over() {
  const G = D.G, me = D.me, w = G.over.w === me, c = D.ctx; let extra = '', acts = '<button class="btn red" data-go="home">Accueil</button>';
  if (c.mode === 'adv') {
    acts = `<button class="btn red" data-go="adv">Retour à l’aventure</button><button class="btn lite" data-foe="${c.foe}">${w ? 'Rejouer' : 'Réessayer'}</button>`;
    if (w) {
      const f = FOES[c.foe], first = c.foe === S.step, t = G.p[0].type; S.wins[t] = (S.wins[t] || 0) + 1;
      if (first) S.step++; const nl = leadsOf(t).find((k, i) => i && i * 3 === S.wins[t]);
      if (f.boss && unlock(f.t)) extra += `<p><strong>Type ${T[f.t].nom} débloqué :</strong> tu reçois son deck de départ.</p>`;
      if (nl) extra += `<p><strong>Nouveau leader :</strong> ${LEAD[nl].nom}.</p>`;
      const rw = rewards(S.own, t, f.boss && first);
      for (const k of rw) addCards({ [k]: 1 });
      const [mine, autres] = [rw.filter(k => C[k].t.includes(t)), rw.filter(k => !C[k].t.includes(t))];
      const lot = (n, L, z) => L.length ? `<div><p><strong>${n}</strong></p><div class="grid" style="margin-top:8px">${L.map((k, i) => `<div class="gain" style="--i:${i + z}">${card(k, { at: `data-rw="${k}"`, qt: `${S.own[k]}/${C[k].n}` })}<i></i></div>`).join('')}</div></div>` : '';
      extra += rw.length ? `<h3>Tu gagnes ${rw.length} carte${rw.length > 1 ? 's' : ''} !</h3><div class="lots">${lot('Ton type : ' + T[t].nom, mine, 0)}${lot('En plus', autres, mine.length)}</div><div id="rwi" style="max-width:480px">Touche une carte pour lire son effet.</div>` : '<p><strong>Ta collection est complète !</strong></p>';
      acts += '<button class="btn lite" data-go="decks">Mes decks</button>';
      save();
    }
  } else if (c.mode === 'quick') acts = '<button class="btn red" data-x="quick">Rejouer</button><button class="btn lite" data-go="quick">Changer de deck</button><button class="btn lite" data-go="home">Accueil</button>';
  popup(`<h2>${G.over.w < 0 ? 'Match nul' : w ? 'Victoire !' : 'Défaite'}</h2><div class="mans">${G.hist.map((h, i) => `<div class="${h.w === me ? 'g' : h.w < 0 ? '' : 'p'}"><span>Manche ${i + 1}</span><b>${h.s[me]}</b><b>${h.s[1 - me]}</b></div>`).join('')}</div>${extra}<div class="acts">${acts}</div>`);
}

let seen = new Set(), seenId = 0;
function draw() {
  const G = D.G, me = D.me, op = 1 - me, my = G.turn === me && !G.fin && !G.over && !D.mull, sc = [E.score(G, 0), E.score(G, 1)];
  if (seenId !== D.id) { seen = new Set(); seenId = D.id; }
  const pl = i => { const p = G.p[i], L = LEAD[p.lead], can = i === me && my && E.canLeader(G, i); return `<div class="pl ${i === me ? 'me' : ''} ${sc[i] > sc[1 - i] ? 'win' : ''}" style="--d:${T[p.type].deep}"><div class="who"><span>${esc(p.nom)}</span><span class="gems" aria-label="${p.gems} vies">${[1, 2].map(n => `<i class="${p.gems >= n ? '' : 'no'}"></i>`).join('')}</span></div><div class="sc" aria-label="Score">${sc[i]}</div>${i === op ? `<div class="backs" aria-hidden="true">${'<i></i>'.repeat(p.hand.length)}</div>` : ''}<button class="ldr ${p.used ? 'used' : ''} ${can ? 'can' : ''}" data-lead="${i}"><img src="${im(L.id, 'webp')}" alt=""><span><b>${L.nom}</b><br>${p.used ? 'Déjà utilisé' : L.pw}</span></button><div class="nb"><span>Main : ${p.hand.length}</span><span>Deck : ${p.deck.length}</span><button data-disc="${i}">Défausse : ${p.disc.length}</button></div><div class="st">${p.passed ? 'A passé' : G.turn === i && !D.mull && !G.fin ? i === me ? 'À toi de jouer' : 'Réfléchit…' : ''}</div></div>`; };
  const row = (i, r, n) => { const P = E.rowPow(G, i, r), p = G.p[i], w = G.weather[r]; return `<div class="row ${p.horn[r] ? 'horn' : ''}" style="--c:var(--${p.type});--r:var(--r${n})" data-row="${r}" data-side="${i}"><div class="rh" title="${ROW[r]}${p.horn[r] ? ', puissance doublée' : ''}"><span class="ricon">${IC[r]}</span><b>${E.rowSum(G, i, r)}</b></div><div class="cards">${p.rows[r].map(c => card(c.k, { pw: P[c.u], cls: [seen.has(c.u) ? '' : 'pop', c.psn ? 'psn' : '', c.slp ? 'slp' : ''].join(' '), at: `data-u="${c.u}"` })).join('')}</div>${w ? `<span class="wx ${r}"></span>` : ''}</div>`; };
  const W = Object.keys(G.weather).map(r => ({ c: 'grele', d: 'brume', s: 'sable' }[r]));
  const sx = $('.hand')?.scrollLeft || 0;
  app.innerHTML = `<div class="duel"><div class="left">${pl(op)}<div class="wea ${W.length ? '' : 'sec'}">${W.length ? W.map(k => `<img src="${im(k, 'webp')}" alt="${SPE[k].nom}" title="${SPE[k].nom}">`).join('') + (W.length === 1 ? SPE[W[0]].nom : '') : `Manche ${G.round}, ciel dégagé`}</div>${pl(me)}</div>
  <div class="board"><div class="rows">${['s', 'd', 'c'].map((r, n) => row(op, r, n)).join('')}${RS.map((r, n) => row(me, r, n + 3)).join('')}</div><span class="cadre"></span></div>
  <div class="hand">${[...G.p[me].hand].sort((a, b) => !!C[a.k].spe - !!C[b.k].spe || C[a.k].pow - C[b.k].pow || (a.k < b.k ? -1 : 1)).map(c => card(c.k, { at: `data-h="${c.u}"` })).join('')}</div>
  <div class="right"><button class="btn red" data-x="pass" ${my ? '' : 'disabled'}>Passer la manche</button><div class="info"></div><div class="log">${D.log.slice(0, 5).map(esc).join('<br>')}</div><div class="tools"><button class="btn" data-x="snd">Son : ${S.snd ? 'oui' : 'non'}</button><button class="btn" data-x="quit">Quitter</button></div></div></div>`;
  for (const p of G.p) for (const r of RS) for (const c of p.rows[r]) seen.add(c.u);
  if (small()) $('.pl.me').insertAdjacentHTML('beforeend', `<div class="tools"><span class="st">${my ? 'À toi de jouer' : G.p[me].passed ? 'Tu as passé' : 'L’adversaire joue…'}</span><button class="btn red" data-x="pass" ${my ? '' : 'disabled'}>Passer</button><button class="btn" data-x="menu">Menu</button></div>`);
  $('.hand').scrollLeft = sx; fit(); mark();
}
// met en avant la carte choisie et les rangées où elle peut aller, sans tout redessiner
const selCard = () => mine() && D.sel != null ? D.G.p[D.me].hand.find(c => c.u === D.sel) : null;
function mark() {
  const c = selCard(), d = c && C[c.k], me = D.me;
  $$('.hand .card').forEach(e => e.classList.toggle('sel', !!c && +e.dataset.h === c.u));
  $$('.row').forEach(e => { const i = +e.dataset.side, r = e.dataset.row, ok = !!c && c.k !== 'rappel' && (c.k === 'danse' ? i === me && !D.G.p[me].horn[r] : d.meteo ? d.meteo === r : d.spe ? true : r === d.row && i === (d.ab === 'espion' ? 1 - me : me)); e.classList.toggle('ok', ok); if (ok) { e.tabIndex = 0; e.setAttribute('role', 'button'); } else e.removeAttribute('tabindex'); });
  info(c ? c.k : null, c);
}
function fit() { for (const z of $$('.cards,.hand')) { const k = [...z.children], n = k.length; if (n < 2 || (z.className === 'hand' && innerWidth <= 760)) continue; const w = k[0].offsetWidth, s = getComputedStyle(z), W = z.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight), g = Math.min(z.className === 'hand' ? 8 : 5, (W - n * w) / (n - 1)); k.forEach((e, i) => { if (i) e.style.marginLeft = g + 'px'; }); } }
function info(k, sel, onBoard) {
  const z = $('.right .info'); if (!z) return;
  z.innerHTML = k ? card(k, { tag: 'div' }) + desc(k, onBoard) + (sel ? '<p><b>Clique encore la carte ou une zone jaune pour la jouer.</b></p>' : '') : `<p><b>Ton passif ${T[D.G.p[D.me].type].nom} :</b> ${T[D.G.p[D.me].type].pas}</p><p><b>Passif adverse ${T[D.G.p[1 - D.me].type].nom} :</b> ${T[D.G.p[1 - D.me].type].pas}</p><p>Glisse une carte sur le plateau pour la jouer, ou survole-la pour la lire.</p>`;
}
const mine = () => D && !D.mull && !D.busy && D.G.turn === D.me && !D.G.fin && !D.G.over;
// joue la carte u ; row / target viennent de l'endroit où elle est déposée
function tryPlay(u, row, target) {
  if (!mine()) return; const p = D.G.p[D.me], c = p.hand.find(c => c.u === u), d = C[c.k];
  if (c.k === 'danse' && !row) { D.sel = u; mark(); return toast('Choisis une de tes rangées'); }
  if (c.k === 'rappel' && target == null) { const L = RS.flatMap(r => p.rows[r]).filter(o => !C[o.k].hero); return L.length ? choose('Qui reprends-tu en main ?', L, t => doAct({ t: 'play', u, target: t })) : toast('Aucun Pokémon à rappeler'); }
  if (d.ab === 'soin' && target == null) { const L = E.revivable(p); if (L.length > 1) return choose('Qui veux-tu ranimer ?', L, t => doAct({ t: 'play', u, target: t })); }
  const a = { t: 'play', u, row, target }; if (E.legal(D.G, a)) doAct(a); else { D.sel = null; mark(); toast('Impossible ici'); }
}
let chCb; function choose(t, L, cb) { chCb = cb; popup(`<h3>${t}</h3><div class="grid">${L.map(c => card(c.k, { at: `data-ch="${c.u}"` })).join('')}</div><button class="btn lite" data-x="shut">Annuler</button>`); }
function useLead() { const G = D.G, L = E.leadPick(G, D.me); if (L) choose('Quel Pokémon choisis-tu ?', L, u => doAct({ t: 'leader', target: u })); else { shut(); doAct({ t: 'leader' }); } }

// fiche d'une carte de la main : lire, jouer, ou passer à la voisine
const handSorted = () => $$('.hand .card').map(e => +e.dataset.h);
function ficheMain(u) {
  const c = D.G.p[D.me].hand.find(c => c.u === u); if (!c) return shut(); D.sel = u; mark();
  const go = mine() ? c.k === 'danse' ? RS.filter(r => !D.G.p[D.me].horn[r]).map(r => `<button class="btn red" data-x="play:${u}:${r}">Doubler ${ROW[r]}</button>`).join('') : `<button class="btn red" data-x="play:${u}">Jouer cette carte</button>` : '';
  fiche(c.k, go + '<button class="btn" data-x="near:-1">Précédente</button><button class="btn" data-x="near:1">Suivante</button>');
}
// ---- duel à deux ----
let N = {};
function online(msg = '') {
  Net.close(); N = {};
  app.innerHTML = `<div class="page">${head('Duel à deux')}${msg ? `<p class="bad" style="margin-bottom:14px">${esc(msg)}</p>` : ''}<p style="margin-bottom:16px">Toutes les cartes du jeu sont débloquées pour les deux joueurs.</p>${choixDeck()}<div class="two"><div><h3>Inviter un ami</h3><p style="margin:10px 0">Tu obtiens un code à lui envoyer.</p><button class="btn red" data-x="host">Créer une partie</button></div><div><h3>Rejoindre</h3><p style="margin:10px 0">Entre le code de ton ami.</p><div class="top"><input id="code" maxlength="5" autocomplete="off" aria-label="Code de la partie"><button class="btn red" data-x="join">Rejoindre</button></div></div></div></div>`;
}
function connect(host) {
  const code = host ? Array.from({ length: 5 }, () => pick([...'ABCDEFGHJKMNPQRSTUVWXYZ23456789'])).join('') : $('#code').value.trim().toUpperCase(); if (code.length !== 5) return toast('Le code a 5 caractères');
  const z = monDeck(); N = { host, d: { type: z.t, lead: z.lead, cards: z.cards } };
  popup(host ? `<h3>Envoie ce code à ton ami</h3><p class="gros" style="letter-spacing:4px">${code}</p><p>Le duel démarre dès qu’il l’a entré. Garde cette page ouverte.</p><button class="btn lite" data-go="online">Annuler</button>` : `<h3>Connexion…</h3><button class="btn lite" data-go="online">Annuler</button>`);
  Net.open(code, host, { open: () => { if (!host) Net.send({ t: 'deck', d: N.d, v: VERSION }); }, msg: netMsg, fail: m => setTimeout(() => { if (D ? D.G.over : !N.d) return; D = null; shut(); online(m); }, D ? 2500 : 0) });
}
// le deck reçu vient d'un autre joueur : on vérifie tout avant de s'en servir
// à augmenter à chaque changement de cartes ou de règles (avec ?v= dans index.html)
const VERSION = 5;
const vieux = 'Vous n’avez pas la même version du jeu. Fermez et rouvrez la page tous les deux, puis réessayez.';
const okDeck = d => d && Object.hasOwn(T, d.type) && Object.hasOwn(LEAD, d.lead) && LEAD[d.lead].t === d.type && d.cards && typeof d.cards === 'object' && Object.entries(d.cards).every(([k, n]) => Object.hasOwn(C, k) && inType(k, d.type) && Number.isInteger(n) && n > 0 && n <= C[k].n) && cnt(d.cards).ok;
function netMsg(m) {
  if ((m.t === 'deck' || m.t === 'start') && !D && m.v !== VERSION) { if (m.t === 'deck') Net.send({ t: 'vieux' }); return setTimeout(() => { N = {}; shut(); online(vieux); }, 300); }
  if (m.t === 'vieux' && !D) { shut(); return online(vieux); }
  if (m.t === 'deck' && N.host && !D && okDeck(m.d)) { const seed = Math.random() * 2 ** 31 | 0; Net.send({ t: 'start', d: N.d, seed, v: VERSION }); netGo([N.d, m.d], seed, 0); }
  if (m.t === 'start' && !N.host && !D && okDeck(m.d)) netGo([m.d, N.d], m.seed, 1);
  if (m.t === 'mull' && D && Array.isArray(m.us)) { D.theirs = m.us; mullNet(); }
  if (m.t === 'act' && D) { if (D.mull) (D.wait ||= []).push(m); else netAct(m); }
  if (m.t === 'cont' && D) D.G.fin && endRound();
}
function netGo(ds, seed, me) { start(ds.map((d, i) => toPlay({ t: d.type, lead: d.lead, cards: d.cards }, i === me ? 'Toi' : 'Ton ami')), { mode: 'net', net: 1 }, seed, me); }
// un coup reçu pendant une animation ou avant la fin de manche attend son tour
function netAct(m) { (D.q ||= []).push(m); flush(); }
function flush() { if (!D?.q?.length || D.busy || D.G.fin || D.mull) return; const m = D.q.shift(); if (D.G.turn !== D.me) doAct(m.a, true); }

// ---- événements ----
const GO = { home, adv, quick, libres, decks: () => { B.i = null; decks(); }, rules, resume, online };
addEventListener('click', e => {
  const b = e.target.closest('button,[data-row].ok,[data-u]'); if (!b || b.disabled) return; const d = b.dataset;
  if (d.go) { if (D?.ctx.net) Net.close(); if (d.go !== 'resume') { shut(); D = null; } $('#toast').innerHTML = ''; GO[d.go](); if (d.go !== 'decks') scrollTo(0, 0); return; }
  if (d.start) { unlock(d.start); adv(); return; }
  if (d.foe) { D = null; adv(); return foePick(+d.foe); }
  if (d.pt) { pre.t = d.pt; return pre.again(); }
  if (d.q) { const [k, v] = d.q.split(':'); if (k === 'lv') Q.lv = +v; else if (k === 'd') Q.d = +v; else { if (k === 'a') Q.d = null; Q[k] = v; if (k.length === 1) Q['l' + k] = leadsOf(v)[0]; } return $('#code') ? online() : quick(); }
  if (d.bt) { B.t = d.bt; return decks(); } if (d.bf) { B.f = d.bf; return decks(); } if (d.ld) { cur().lead = d.ld; save(); return decks(); }
  if (d.rm && small()) d.add = d.rm;                 // au doigt : la même fiche, avec Ajouter et Retirer
  if (d.add && small()) { const h = have(d.add), n = cur().cards[d.add] || 0; return fiche(d.add, h ? `<p style="flex-basis:100%">${n} dans le deck, ${h} ${B.i != null ? 'au maximum' : h > 1 ? 'possédés' : 'possédé'}</p><button class="btn red" data-x="dk:${d.add}:1" ${n < h ? '' : 'disabled'}>Ajouter</button><button class="btn" data-x="dk:${d.add}:-1" ${n ? '' : 'disabled'}>Retirer</button>` : '<p style="flex-basis:100%">Pas encore dans ta collection.</p>'); }
  if (d.add) { const dk = cur().cards, k = d.add; if ((dk[k] || 0) < have(k)) { dk[k] = (dk[k] || 0) + 1; B.neuve = k; save(); decks(); } $('#bi').innerHTML = lire(k); return; }
  if (d.rm) { const dk = cur().cards; if (!--dk[d.rm]) delete dk[d.rm]; save(); return decks(); }
  if (d.rw) { $$('[data-rw]').forEach(x => x.classList.toggle('sel', x === b)); $('#rwi').innerHTML = `<strong>${C[d.rw].nom}</strong>${desc(d.rw)}`; return; }
  if (d.mu) { const u = +d.mu, s = D.ms; return mull(s.includes(u) ? s.filter(x => x !== u) : s.length < 2 ? [...s, u] : s, d.k); }
  if (d.ch) { shut(); return chCb(+d.ch); }
  if (d.disc) { const L = D.G.p[d.disc].disc; return popup(`<h3>Défausse</h3><div class="grid">${L.map(c => card(c.k, { tag: 'div', st: '--h:120px' })).join('') || 'Vide pour l’instant.'}</div><button class="btn lite" data-x="shut">Fermer</button>`); }
  if (d.lead) { const i = +d.lead, L = LEAD[D.G.p[i].lead], ok = i === D.me && mine() && E.canLeader(D.G, i); return popup(`<img src="${im(L.id, 'webp')}" alt="" style="height:300px;border-radius:10px"><h2>${L.nom}</h2><p><strong>${L.pw} :</strong> ${L.txt} Utilisable une fois par duel, à la place d’une carte.</p><div class="acts">${ok ? '<button class="btn red" data-x="lead">Utiliser</button>' : ''}<button class="btn lite" data-x="shut">Fermer</button></div>`); }
  if (d.h) { if (small() && D && !D.mull) ficheMain(+d.h); return; }                                   // main : gérée par le glisser ci-dessous
  if (b.closest('.board') && D) { const sel = D.sel, r = b.closest('.row'); if (sel != null) { const k = D.G.p[D.me].hand.find(c => c.u === sel)?.k; if (r.classList.contains('ok')) return tryPlay(sel, r.dataset.row); } if (d.u) { const i = +r.dataset.side, c = D.G.p[i].rows[r.dataset.row].find(c => c.u === +d.u); if (small()) fiche(d.k, '', { c, pw: E.rowPow(D.G, i, r.dataset.row)[c.u] }); else info(d.k, null, c); } return; }
  if (d.x?.includes(':')) {
    const [a, x, y] = d.x.split(':');
    if (a === 'play') { shut(); return tryPlay(+x, y); }
    if (a === 'near') { const h = handSorted(), i = h.indexOf(D.sel); return ficheMain(h[(i + +x + h.length) % h.length]); }
    if (a === 'cree') { S.free.push({ t: x, lead: leadsOf(x)[0], nom: `Deck ${T[x].nom}`, cards: autoDeck(x, pool(x, 3)) }); B.i = S.free.length - 1; save(); shut(); return decks(); }
    if (a === 'edit') { B.i = +x; B.f = 'type'; decks(); return scrollTo(0, 0); }
    if (a === 'copie') { S.free.splice(+x + 1, 0, { ...S.free[x], cards: { ...S.free[x].cards }, nom: (S.free[x].nom + ' bis').slice(0, 24) }); Q.d = null; save(); return libres(); }
    if (a === 'suppr') return popup(`<h3>Supprimer « ${esc(S.free[x].nom)} » ?</h3><div class="acts"><button class="btn red" data-x="efface:${x}">Supprimer</button><button class="btn lite" data-x="shut">Annuler</button></div>`);
    if (a === 'efface') { S.free.splice(+x, 1); Q.d = null; save(); shut(); return libres(); }
    if (a === 'dk') { const dk = cur().cards; dk[x] = (dk[x] || 0) + +y; if (+y > 0) B.neuve = x; if (!dk[x]) delete dk[x]; save(); shut(); return decks(); }
  }
  if (d.x) ({ menu: () => popup(`<h3>Menu</h3><p><b>Ton passif ${T[D.G.p[D.me].type].nom} :</b> ${T[D.G.p[D.me].type].pas}</p><p><b>Passif adverse ${T[D.G.p[1 - D.me].type].nom} :</b> ${T[D.G.p[1 - D.me].type].pas}</p><div class="acts"><button class="btn" data-x="snd">Son : ${S.snd ? 'oui' : 'non'}</button><button class="btn" data-x="quit">Quitter le duel</button><button class="btn red" data-x="shut">Continuer</button></div>`),
    shut, mull: mullOk, go: () => { shut(); pre.go(); }, lead: useLead,
    quick: () => { shut(); start([toPlay(monDeck(), 'Toi'), full(Q.b, Q.lb, 'Adversaire')], { mode: 'quick', lv: Q.lv }); },
    auto: () => { const z = cur(); z.cards = autoDeck(z.t, B.i != null ? pool(z.t, 3) : ownPool(z.t)); save(); decks(); }, neuf,
    cont: () => { shut(); draw(); if (D.G.fin) return next(); next(); flush(); },
    pass: () => { if (mine()) doAct({ t: 'pass' }); }, snd: () => { S.snd = !S.snd; save(); shut(); if (!D.busy) draw(); },
    quit: () => popup(`<h3>Quitter le duel ?</h3><p>${D.ctx.net ? 'La partie avec ton ami s’arrêtera.' : 'Tu pourras le reprendre depuis l’accueil.'}</p><div class="acts"><button class="btn red" data-x="bye">Quitter</button><button class="btn lite" data-x="shut">Continuer</button></div>`),
    bye: () => { Net.close(); home(); }, host: () => connect(true), join: () => connect(false) })[d.x]?.();
});
addEventListener('input', e => { if (e.target.id === 'nomd' && B.i != null) { S.free[B.i].nom = e.target.value.trim() || 'Sans nom'; save(); } });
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
  if (z.k === 'danse' && +r.dataset.side !== D.me) { D.sel = null; mark(); return toast('Choisis une de tes rangées'); }
  tryPlay(z.u, r.dataset.row, z.k === 'rappel' && c && +r.dataset.side === D.me && !C[c.dataset.k].hero ? +c.dataset.u : undefined);
});
addEventListener('pointercancel', () => { dr?.g?.remove(); dr = null; });
addEventListener('keydown', e => { const t = e.target; if (e.key !== 'Enter' && e.key !== ' ') return; if (t.dataset?.h && D) { if (small()) return; e.preventDefault(); const u = +t.dataset.h; if (D.sel === u) tryPlay(u); else { D.sel = u; mark(); } } else if (t.matches?.('.row.ok')) { e.preventDefault(); t.click(); } });
addEventListener('pointerover', e => { const l = e.pointerType === 'mouse' && !small() && e.target.closest('.build .grid .card,.bande .card'); if (l && $('#bi')) $('#bi').innerHTML = lire(l.dataset.k); const b = e.pointerType === 'mouse' && !dr && D && e.target.closest('.hand .card,.board .card'); if (b && !small()) { const c = b.dataset.u && D.G.p.flatMap(p => RS.flatMap(r => p.rows[r])).find(c => c.u === +b.dataset.u); info(b.dataset.k, null, c); } });
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => D && !dr && !D.busy && draw(), 150); });
// images de décor pour la feuille de style
for (const [v, n] of Object.entries({ bois: 'bois', taverne: 'taverne', dos: 'dos', cadre: 'cadre', tige: 'tige', barre: 'barre', r0: 'r0', r1: 'r1', r2: 'r2', r3: 'r3', r4: 'r4', r5: 'r5' })) document.documentElement.style.setProperty('--' + v, `url("${im(n, 'webp')}")`);
home();
