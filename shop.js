'use strict';
// Collection, monnaies (écus et éclats), boutique et ouverture des paquets. Chargé avant ui.js, qui s'en sert.
const ICM = {
  ecu: '<svg class="mo" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="#8a5a12"/><circle cx="12" cy="12" r="9" fill="#f2c14b"/><path d="M3 12h18" stroke="#8a5a12" stroke-width="2.4"/><circle cx="12" cy="12" r="3.4" fill="#fff3cf" stroke="#8a5a12" stroke-width="2.2"/></svg>',
  eclat: '<svg class="mo" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1 20 9 12 23 4 9z" fill="#3aa8d8" stroke="#0d3a55" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 1 9 9l3 14 3-14zM4 9h16" fill="#a9ecff" stroke="#0d3a55" stroke-width="1.2" stroke-linejoin="round"/></svg>'
};
const nEcu = n => `<span class="mon">${ICM.ecu}<b>${n}</b></span>`, nEcl = n => `<span class="mon">${ICM.eclat}<b>${n}</b></span>`;
const bourse = () => `<div class="bourse"><span aria-label="${S.or} écus">${nEcu(S.or)} écus</span><span aria-label="${S.ec} éclats">${nEcl(S.ec)} éclats</span></div>`;
// ---- collection ----
const imSh = d => d.spe ? d.k : +d.id;   // clé de l'image shiny d'une carte ou d'une forme
const aSh = k => !!C[k] && SHINY.has(imSh(C[k]));
// ajoute une carte gagnée ou achetée. Un exemplaire de trop devient des éclats ; un shiny prend la place d'un exemplaire normal
function gagne(k, sh = false) {
  const m = C[k].n, a = S.own[k] || 0, s = S.sh[k] || 0, r = { k, sh: !!sh, ecl: 0, neuf: !a };
  if (sh && s < m) { S.sh[k] = s + 1; S.shu[k] = (S.shu[k] || 0) + 1; }
  if (a < m) S.own[k] = a + 1; else { r.ecl = DOUBLON(C[k]); S.ec += r.ecl; }
  r.n = S.own[k]; return r;
}
const tirage = L => L.filter(Boolean).map(k => gagne(k, aSh(k) && Math.random() < TAUX_SHINY));
// deck de départ d'un type : ses cartes rejoignent la collection
function debloque(t) { let e = 0; for (const [k, n] of Object.entries(STARTER[t])) for (let i = 0; i < n; i++) e += gagne(k).ecl; return e; }
// exemplaires shiny que le joueur met dans ses decks : { clé: nombre }
const mesSh = (D, lead) => ({ ...Object.fromEntries(Object.entries(D).map(([k, n]) => [k, aSh(k) ? Math.min(n, S.shu[k] || 0, S.sh[k] || 0) : 0]).filter(e => e[1])), ...(lead && monL(lead) ? { L: 1 } : {}) });
const okSh = (sh, D) => sh && typeof sh === 'object' ? Object.fromEntries(Object.entries(sh).filter(([k, n]) => k === 'L' ? n === 1 : Object.hasOwn(D, k) && aSh(k) && Number.isInteger(n) && n > 0 && n <= D[k])) : {};
// leaders shiny achetés : S.lsh = { clé: 1 utilisé, 0 rangé }. En duel, l'information voyage dans sh.L
const monL = k => S.lsh?.[k] === 1, imL = (k, sh = monL(k)) => sh && SHINY.has(+LEAD[k].id) ? `shiny/${LEAD[k].id}.webp` : im(LEAD[k].id, 'webp');
// en duel, les premiers exemplaires de chaque carte portent le skin : G.sh = { numéro de la carte: 1 }
function poseSh(G, L) { G.sh = {}; G.p.forEach((p, i) => { const r = { ...L[i] }; p.ls = r.L === 1; for (const c of [...p.hand, ...p.deck].sort((a, b) => a.u - b.u)) if (r[c.k] > 0) { r[c.k]--; G.sh[c.u] = 1; } }); }
const estSh = c => !!(typeof D !== 'undefined' && (D || X)?.G?.sh?.[c?.u]);
// ---- gains ----
// une carte gagnée, retournée avec un effet selon sa rareté
const gainHtml = (r, i) => `<div class="gain ra-${C[r.k].rar} ${r.sh ? 'gsh' : ''}" style="--i:${i}">${card(r.k, { at: `data-rw="${r.k}"`, qt: r.ecl ? `${ICM.eclat}+${r.ecl}` : `${r.n}/${C[r.k].n}`, sh: r.sh })}<i></i><small>${r.sh ? 'Shiny !' : RNOM[C[r.k].rar]}</small></div>`;
const totEcl = L => L.reduce((a, r) => a + r.ecl, 0);
const gainsTxt = (or, L) => { const e = totEcl(L); return `<p class="gmon">${or ? `<span>+ ${nEcu(or)} écus</span>` : ''}${e ? `<span>+ ${nEcl(e)} éclats de doublons</span>` : ''}</p>`; };
function lots(L, t) {
  const a = L.filter(r => C[r.k].t.includes(t)), b = L.filter(r => !C[r.k].t.includes(t)), lot = (n, L, z) => L.length ? `<div><p><strong>${n}</strong></p><div class="grid" style="margin-top:8px">${L.map((r, i) => gainHtml(r, i + z)).join('')}</div></div>` : '';
  return `<h3>Tu gagnes ${L.length} cartes !</h3><div class="lots">${lot('Ton type : ' + T[t].nom, a, 0)}${lot('En plus', b, a.length)}</div><div id="rwi" style="max-width:480px">Touche une carte pour lire son effet.</div>`;
}
// fin d'un duel en ligne : 5 cartes pour le gagnant, 3 pour les autres
function gainNet(w, t) { const or = w ? ECUS.victoire : ECUS.defaite, L = tirage(rewards(t, w ? 5 : 3)); S.or += or; if (w) S.wins[t] = (S.wins[t] || 0) + 1; save(); return gainsTxt(or, L) + lots(L, t); }

// ---- créer une carte avec des éclats ----
function creerCarte(k) {
  const p = CREER(C[k]), h = S.own[k] || 0, ok = S.ec >= p && h < C[k].n;
  popup(`<h3>Créer ${C[k].nom} ?</h3>${card(k, { tag: 'div', st: '--h:210px' })}<p>${RNOM[C[k].rar]}. Tu en as ${h} sur ${C[k].n}.</p><p>Prix : ${nEcl(p)} éclats. Il t’en reste ${nEcl(S.ec)}.</p>${S.ec < p ? '<p>Il te manque des éclats : tu en gagnes avec les cartes en double.</p>' : ''}<div class="acts"><button class="btn red" data-x="creerok:${k}" ${ok ? '' : 'disabled'}>Créer</button><button class="btn lite" data-x="shut">Annuler</button></div>`);
}
function creerOk(k) { const p = CREER(C[k]); if (S.ec < p || (S.own[k] || 0) >= C[k].n) return; S.ec -= p; S.own[k] = (S.own[k] || 0) + 1; save(); shut(); snd('evo'); if ($('#grille')) majNb(); toast(`${C[k].nom} rejoint ta collection`); }

// ---- boutique ----
let Bq = 'paquets';
const jour = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-'); };
// la vitrine du jour est tirée à la première visite, shiny compris, puis gardée jusqu'au lendemain
function vitrine() {
  const j = jour(); if (S.vit?.j === j && Array.isArray(S.vit.L)) return S.vit.L;
  const L = [], prend = (rar, n) => { for (let i = 0; i < n; i++) { const R = Object.values(C).filter(c => c.rar === rar && !L.some(x => x.k === c.k)), m = R.filter(c => (S.own[c.k] || 0) < c.n), c = pick(m.length ? m : R), sh = aSh(c.k) && Math.random() < TAUX_SHINY; L.push({ k: c.k, sh, p: ECUS.vitrine[rar] * (sh ? ECUS.shiny : 1), v: 0 }); } };
  prend('legendaire', 1); prend('epique', 3); prend('rare', 4); prend('normal', 2); S.vit = { j, L }; save(); return L;
}
// chances réelles d'un paquet : un type sans carte d'une rareté répartit sa part sur les autres
const tauxDe = t => { const a = RARES.map(r => Object.values(C).some(c => duType(t)(c) && c.rar === r) ? TAUX[r] : 0), s = a.reduce((x, y) => x + y); return RARES.map((r, i) => [r, Math.round(a[i] / s * 100)]).filter(x => x[1]); };
const nomPaq = t => t === 'n' ? 'Normal' : T[t].nom;
// sachet : image sachet_<type> quand elle existe, sinon dessiné avec le leader du type
const sachet = (t, c = '') => { const i = im('sachet_' + t, 'webp'); return `<div class="sachet ${i ? 'img' : ''} ${c}" style="--c:var(--${t})"><div class="sq bas">${i ? `<img src="${i}" alt="">` : `<img src="${im(t === 'n' ? 143 : LEAD[leadsOf(t)[0]].id, 'webp')}" alt=""><b>${nomPaq(t)}</b>`}</div><div class="sq haut" aria-hidden="true">${i ? `<img src="${i}" alt="">` : ''}</div></div>`; };
const nomPl = k => T[k] ? 'Terrain ' + T[k].nom : PLATEAUX[k];
const prixPl = k => PLRARE.includes(k) ? ECUS.plateauRare : ECUS.plateau;
const lesPl = () => [...Object.keys(T), ...Object.keys(PLATEAUX)].filter(k => im('ter_' + k, 'webp'));
function shop() {
  D = null; const o = Bq, P = {
    paquets: () => `<p class="intro">5 cartes du type choisi, dont au moins une Rare. Une carte que tu as déjà au maximum devient des éclats.</p><div class="paqs">${[...Object.keys(T), 'n'].map(t => `<button class="paq" data-x="paq:${t}" aria-label="Paquet ${nomPaq(t)}, ${ECUS.paquet} écus">${sachet(t)}<span><b>${nomPaq(t)}</b>${nEcu(ECUS.paquet)}</span></button>`).join('')}</div>`,
    vitrine: () => `<p class="intro">10 cartes choisies pour aujourd’hui, dont une Légendaire. La vitrine change demain.</p><div class="vits">${vitrine().map((v, i) => { const h = S.own[v.k] || 0, m = C[v.k].n, plein = h >= m && !(v.sh && (S.sh[v.k] || 0) < m); return `<article class="vit ra-${C[v.k].rar} ${v.v ? 'vendu' : ''}">${card(v.k, { at: `data-x="vit:${i}"`, sh: v.sh })}<small>${v.sh ? 'Shiny, ' : ''}${RNOM[C[v.k].rar]}</small><span class="poss">${h} / ${m} dans ta collection</span><button class="btn ${v.v || plein ? '' : 'red'}" data-x="vit:${i}" ${v.v || plein ? 'disabled' : ''}>${v.v ? 'Achetée' : plein ? 'Au maximum' : nEcu(v.p)}</button></article>`; }).join('')}</div>`,
    plateaux: () => `<p class="intro">Un plateau acheté s’utilise avec n’importe quel type. Choisis le tien dans ton <button class="lien" data-go="profil">profil</button>.</p>${[['Plateaux rares', PLRARE], ['Décors', Object.keys(PLATEAUX).filter(k => !PLRARE.includes(k))], ['Terrains des types', Object.keys(T)]].map(([n, L]) => `<h3 class="sep">${n}</h3><div class="pls">${L.filter(k => lesPl().includes(k)).map(k => { const a = S.plx.includes(k); return `<article class="ppl ${a ? 'ok' : ''} ${PLRARE.includes(k) ? 'rare' : ''}"><div style="background-image:url('${im('ter_' + k, 'webp')}')"></div><b>${nomPl(k)}</b><button class="btn ${a ? '' : 'red'}" data-x="${a ? 'plat' : 'plac'}:${k}" ${a && S.plat === k ? 'disabled' : ''}>${a ? S.plat === k ? 'Utilisé' : 'Utiliser' : nEcu(prixPl(k))}</button></article>`; }).join('')}</div>`).join('')}`
  };
  P.leaders = () => `<p class="intro">Un leader shiny a les mêmes pouvoirs que le normal&nbsp;: seul son portrait change. Tes adversaires en ligne le voient aussi.</p>${Object.keys(T).map(t => `<h3 class="sep">${T[t].nom}</h3><div class="vits lsh">${leadsOf(t).filter(k => SHINY.has(+LEAD[k].id)).map(k => { const a = k in S.lsh, on = monL(k); return `<article class="vit ra-legendaire ${on ? 'on' : ''}"><img src="${imL(k, true)}" alt="" loading="lazy"><small>${LEAD[k].nom}</small><span class="poss">${a ? on ? 'Version shiny utilisée' : 'Version normale utilisée' : 'Shiny'}</span><button class="btn ${a ? '' : 'red'}" data-x="${a ? 'lmet' : 'lac'}:${k}">${a ? on ? 'Remettre le normal' : 'Utiliser le shiny' : nEcu(ECUS.leader)}</button></article>`; }).join('')}</div>`).join('')}`;
  app.innerHTML = `<div class="page">${head('Boutique', `<div class="seg large" role="group" aria-label="Rayons">${[['paquets', 'Paquets'], ['vitrine', 'Vitrine'], ['plateaux', 'Plateaux'], ['leaders', 'Leaders']].map(([k, n]) => `<button class="${k === o ? 'on' : ''}" data-x="rayon:${k}">${n}</button>`).join('')}</div>`, 'shop')}${bourse()}${P[o]()}</div>`;
}
const reshop = () => { const y = scrollY; shop(); scrollTo(0, y); };
const manque = p => S.or < p ? `<p class="bad">Il te manque ${p - S.or} écus. Tu en gagnes dans l’histoire et dans les duels en ligne.</p>` : '';
function demandePaq(t) { const L = Object.values(C).filter(duType(t)), h = L.filter(c => S.own[c.k]).length; popup(`<h3>Paquet ${nomPaq(t)}</h3>${sachet(t)}<p>5 cartes. Tu connais ${h} des ${L.length} cartes de ce type.</p><p class="taux">${tauxDe(t).map(([r, n]) => `<span class="ra-${r}"><i></i>${RNOM[r]} ${n} %</span>`).join('')}</p>${manque(ECUS.paquet)}<div class="acts"><button class="btn red" data-x="paqok:${t}" ${S.or < ECUS.paquet ? 'disabled' : ''}>Acheter ${nEcu(ECUS.paquet)}</button><button class="btn lite" data-x="shut">Annuler</button></div>`); }
function demandeVit(i) { const v = vitrine()[i], h = S.own[v.k] || 0; if (v.v) return; popup(`<h3>${C[v.k].nom}</h3>${card(v.k, { tag: 'div', st: '--h:210px', sh: v.sh })}<div class="txt">${desc(v.k)}</div><p>${RNOM[C[v.k].rar]}. Tu en as ${h} sur ${C[v.k].n}.</p>${manque(v.p)}<div class="acts"><button class="btn red" data-x="vitok:${i}" ${S.or < v.p || h >= C[v.k].n && !(v.sh && (S.sh[v.k] || 0) < C[v.k].n) ? 'disabled' : ''}>Acheter ${nEcu(v.p)}</button><button class="btn lite" data-x="shut">Annuler</button></div>`); }
function acheteVit(i) { const v = vitrine()[i]; if (v.v || S.or < v.p) return; S.or -= v.p; v.v = 1; const r = gagne(v.k, v.sh); save(); shut(); snd('win'); reshop(); toast(`${C[v.k].nom} rejoint ta collection${r.ecl ? `, +${r.ecl} éclats` : ''}`); }
function demandePl(k) { popup(`<h3>${nomPl(k)}</h3><div class="gpl" style="background-image:url('${im('ter_' + k, 'webp')}')"></div><p>Il remplacera ton côté du plateau, quel que soit ton type. Tes adversaires en ligne le verront aussi.</p>${manque(prixPl(k))}<div class="acts"><button class="btn red" data-x="placok:${k}" ${S.or < prixPl(k) ? 'disabled' : ''}>Acheter ${nEcu(prixPl(k))}</button><button class="btn lite" data-x="shut">Annuler</button></div>`); }
function achetePl(k) { if (S.or < prixPl(k) || S.plx.includes(k)) return; S.or -= prixPl(k); S.plx.push(k); S.plat = k; save(); shut(); snd('win'); reshop(); toast('Plateau acheté et choisi'); }

function demandeL(k) { popup(`<h3>${LEAD[k].nom} shiny</h3><div class="avap"><img src="${im(LEAD[k].id, 'webp')}" alt="Version normale"><b>→</b><img src="${imL(k, true)}" alt="Version shiny"></div><p>Il remplacera le portrait de ce leader dans tous tes decks. ${leadOpen(k) ? '' : 'Tu n’as pas encore débloqué ce leader : son shiny t’attendra.'}</p>${manque(ECUS.leader)}<div class="acts"><button class="btn red" data-x="lacok:${k}" ${S.or < ECUS.leader ? 'disabled' : ''}>Acheter ${nEcu(ECUS.leader)}</button><button class="btn lite" data-x="shut">Annuler</button></div>`); }
function acheteL(k) { if (S.or < ECUS.leader || k in S.lsh) return; S.or -= ECUS.leader; S.lsh[k] = 1; save(); shut(); snd('win'); cri(LEAD[k].id); reshop(); toast(`${LEAD[k].nom} shiny est à toi`); }

// ---- ouverture d'un paquet ----
// O = { t, L, i, p } : les cartes sont déjà dans la collection, l'animation ne fait que les montrer
let O = null;
function ouvre(t) {
  if (S.or < ECUS.paquet) return; S.or -= ECUS.paquet; const L = tirage(paquet(t)).sort((a, b) => a.sh - b.sh || RARES.indexOf(C[a.k].rar) - RARES.indexOf(C[b.k].rar)); save(); shut();
  O = { t, L, i: -1, p: 0 }; $('#ouv')?.remove(); document.body.insertAdjacentHTML('beforeend', `<div id="ouv" role="dialog" aria-modal="true" aria-label="Ouverture du paquet ${nomPaq(t)}" style="--c:var(--${t})"><div class="scene">${sachet(t, 'grand')}<p class="guide"><i></i>Glisse de gauche à droite pour ouvrir</p></div><button class="btn lite" data-x="ouvrir">Ouvrir</button></div>`); document.body.classList.add('fige');
}
function dechire() {
  if (!O || O.i >= 0) return; O.i = 0; const s = $('#ouv .sachet'); s.style.setProperty('--p', 1); s.classList.add('ouvert'); snd('roc'); if (navigator.vibrate) try { navigator.vibrate(40); } catch {}
  setTimeout(montre, FX.on ? 650 : 0);
}
// carte suivante : face cachée, puis retournée toute seule
function montre() {
  if (!O) return; if (O.i >= O.L.length) return bilanPaq(); const r = O.L[O.i], d = C[r.k];
  $('#ouv').innerHTML = `<div class="scene"><div class="tas">${O.L.slice(O.i + 1).map((_, i) => `<i style="--n:${i + 1}"></i>`).join('')}</div><button class="rev ra-${d.rar} ${r.sh ? 'gsh' : ''}" data-x="suiv" aria-label="${d.nom}, ${RNOM[d.rar]}. Carte suivante"><span class="ray"></span>${card(r.k, { tag: 'div', sh: r.sh })}<i class="dosr"></i></button></div><div class="leg4"><b>${d.nom}</b><span class="ra-${d.rar}">${r.sh ? 'Shiny ! ' : ''}${RNOM[d.rar]}</span><small>${r.ecl ? `Tu l’as déjà au maximum : +${r.ecl} éclats` : r.neuf ? 'Nouvelle carte !' : `${r.n} sur ${d.n}`}</small></div><div class="acts"><button class="btn red" data-x="suiv">${O.i + 1 < O.L.length ? `Carte suivante (${O.i + 1} / ${O.L.length})` : 'Terminer'}</button></div>`;
  const i = O.i; setTimeout(() => { if (O?.i !== i) return; snd(r.sh || d.hero ? 'win' : d.rar === 'epique' ? 'evo' : 'play'); if (!d.spe) cri(d.id, .45); }, FX.on ? 380 : 0);
}
function bilanPaq() { const { L, t } = O; O.i = 99; snd('lead'); $('#ouv').innerHTML = `<div class="bilp"><h2>Paquet ${nomPaq(t)}</h2><div class="grid">${L.map(gainHtml).join('')}</div><div id="rwi">Touche une carte pour lire son effet.</div>${gainsTxt(0, L)}<div class="acts"><button class="btn red" data-x="paqok:${t}" ${S.or < ECUS.paquet ? 'disabled' : ''}>Encore un ${nEcu(ECUS.paquet)}</button><button class="btn lite" data-x="finp">Terminé</button></div>${bourse()}</div>`; }
function finPaq() { O = null; $('#ouv')?.remove(); document.body.classList.remove('fige'); if (Bq && $('.paqs')) reshop(); }
let gli = null;
addEventListener('pointerdown', e => { const s = O && O.i < 0 && e.target.closest('#ouv .scene'); if (s) { const b = $('#ouv .sachet').getBoundingClientRect(); gli = { x: e.clientX, w: b.width * .85, id: e.pointerId }; } });
addEventListener('pointermove', e => { if (!gli || e.pointerId !== gli.id || !O || O.i >= 0) return; O.p = Math.max(0, Math.min(1, (e.clientX - gli.x) / gli.w)); const s = $('#ouv .sachet'); s.style.setProperty('--p', O.p); s.classList.toggle('glisse', O.p > .02); if (O.p >= .96) { gli = null; dechire(); } });
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { if (!gli) return; gli = null; if (O && O.i < 0) { if (O.p > .7) return dechire(); const s = $('#ouv .sachet'); s.style.setProperty('--p', 0); s.classList.remove('glisse'); } });
// boutons de la boutique : appelés par ui.js
const SHOPX = { rayon: k => { Bq = k; shop(); scrollTo(0, 0); }, paq: demandePaq, paqok: t => { ouvre(t); }, vit: i => demandeVit(+i), vitok: i => acheteVit(+i), plac: demandePl, placok: achetePl, plat: k => { S.plat = k; save(); if ($('.pls')) reshop(); else { const y = scrollY; profil(); scrollTo(0, y); } }, lac: demandeL, lacok: acheteL, lmet: k => { if (!(k in S.lsh)) return; S.lsh[k] = +!S.lsh[k]; save(); reshop(); }, creer: creerCarte, creerok: creerOk };
