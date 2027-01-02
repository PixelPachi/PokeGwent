'use strict';
// Mode classé : chacun amène 5 decks (5 leaders différents), en bannit 2 à l'autre, puis il faut gagner avec 2 decks différents. Un deck qui a gagné ne peut plus servir.
// R = { bot (niveau de l'ordinateur), clas (match de ligue contre l'ordinateur), mm (adversaire trouvé au hasard), hote, op, ph: 'ban'|'choix'|'jeu'|'fin', moi, lui : les 5 decks ; banL / banM : decks bannis chez l'adversaire / chez moi ;
//       gM, gL : decks qui ont déjà gagné ; cM, cL : decks choisis pour le duel n ; n, sel, fini }. Chargé avant ui.js.
// Messages : rici (profil et decks), rban, rpris (deck choisi), rgo (l'hôte lance, avec la graine), rre (revanche), forf (abandon).
let R = null;
const LIGUES = [[0, 'Poké Ball', '#d8443a'], [100, 'Super Ball', '#3d83d8'], [250, 'Hyper Ball', '#e0ab2c'], [450, 'Master Ball', '#9a55cf'], [700, 'Légende', '#e9e3d0']];
const RGAIN = 30, RPERTE = 15, RPRIX = 100, ligue = p => LIGUES.findLastIndex(l => p >= l[0]), ptsR = () => S.rk ? rkS().p : 0;
const ecusson = (p, c = '') => { const i = ligue(p); return `<span class="ligue ${c}" style="--l:${LIGUES[i][2]}"><i></i>Ligue ${LIGUES[i][1]}</span>`; };
const entr = () => R.bot && !R.clas;   // entraînement : ni points ni gains

// ---- saisons : une par mois ---- s : numéro du mois, m : record de points, H : bilans [{ s, m, p, w, l }], nv : bilan à annoncer
const SAI0 = 2027 * 12, saisonNow = () => { const d = new Date(); return Math.max(SAI0, d.getFullYear() * 12 + d.getMonth()); };
const moisS = s => { const t = new Date(Math.floor(s / 12), s % 12, 1).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }); return t[0].toUpperCase() + t.slice(1); };
const nomS = s => `Saison ${s - SAI0 + 1}`, resteS = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate() - d.getDate() + 1; };
const departS = p => LIGUES[Math.max(0, ligue(p) - 1)][0];
function rkS() {
  const r = S.rk ||= { p: 0, w: 0, l: 0, L: [] }, s = saisonNow(); r.H ||= []; r.s ||= s; r.m = Math.max(r.m || 0, r.p);
  if (s > r.s) {
    const b = { s: r.s, m: r.m, p: r.p, w: r.w, l: r.l }, joue = r.w + r.l > 0; if (joue) r.H = [b, ...r.H].slice(0, 12);
    r.p = r.m = departS(r.p); r.w = r.l = 0; r.s = s; if (joue && SAISONS[b.s]) b.g = donneS(b); if (joue || b.p) r.nv = b; save();
  }
  return r;
}
// fin de saison : ses cartes rejoignent la collection, dans la couleur de la meilleure ligue. Renvoie false s'il manque des matchs
function donneS(b) {
  if (b.w + b.l < SMIN) return false; S.rs ||= {};
  for (const [k, n] of Object.entries(SAISONS[b.s].L)) { S.own[k] = S.sh[k] = S.shu[k] = n; S.rs[k] = ligue(b.m); } return true;
}
const lotS = z => Object.entries(z.L).sort((a, b) => a[1] - b[1]);   // la carte vedette d'abord
// les cartes à gagner ce mois-ci, dans la couleur déjà atteinte
function panneauS(r) {
  const z = SAISONS[r.s]; if (!z) return `<section class="rsai"><p>La récompense de cette saison arrive bientôt.</p></section>`;
  const i = ligue(r.m), m = r.w + r.l, K = lotS(z).map(e => e[0]);
  return `<section class="rsai" style="--l:${LIGUES[i][2]}"><h3>À gagner : ${z.nom}</h3><div class="rsac">${K.map(k => card(k, { sh: 10 + i, qt: '×' + z.L[k], at: `data-x="rgcarte:${k}:${i}"` })).join('')}<div><p>Ta meilleure ligue de la saison choisit la couleur. Pour l’instant : <b>${LIGUES[i][1]}</b>.</p><p>${m < SMIN ? `Joue encore ${SMIN - m} ${qPl(SMIN - m, 'match')} classé${SMIN - m > 1 ? 's' : ''} pour les gagner à la fin du mois.` : 'C’est gagné : tu les reçois à la fin du mois.'}</p></div></div><div class="rsal">${LIGUES.map((l, n) => `<button class="${n === i ? 'on' : ''}" style="--l:${l[2]}" data-x="rgcarte:${K[0]}:${n}"><img src="shiny/${K[0]}r${n}.webp" alt=""><small>${l[1]}</small></button>`).join('')}</div></section>`;
}
const saisonOk = (r, nb) => ({ s: nb(r.s, 99999), m: nb(r.m, 99999), H: (Array.isArray(r.H) ? r.H : []).slice(0, 12).filter(h => h && h.s >= SAI0).map(h => ({ s: nb(h.s, 99999), m: nb(h.m, 99999), p: nb(h.p, 99999), w: nb(h.w, 1e6), l: nb(h.l, 1e6) })) });
const bilanS = h => `<div class="bils" style="--l:${LIGUES[ligue(h.m)][2]}"><i class="rkb"></i><div><b>${nomS(h.s)}</b><small>${moisS(h.s)}</small></div><p>Ligue ${LIGUES[ligue(h.m)][1]}<small>${h.m} points au mieux, ${h.w} ${qPl(h.w, 'victoire')}, ${h.l} ${qPl(h.l, 'défaite')}</small></p></div>`;
function annonceS() {
  const r = S.rk, b = r?.nv; if (!b) return; delete r.nv; save();
  popup(`<h2>${nomS(r.s)}</h2><p>Une nouvelle saison classée commence : ${moisS(r.s).toLowerCase()}.</p>${bilanS(b)}<p>${r.p < b.p ? `Tu finis la ${nomS(b.s).toLowerCase()} avec ${b.p} points, et tu repars à ${r.p} points, en ligue ${LIGUES[ligue(r.p)][1]}.` : `Tu repars à ${r.p} points.`}</p>${b.g ? `<h3>Tu gagnes ${SAISONS[b.s].nom} !</h3><div class="grid">${lotS(SAISONS[b.s]).map(([k, n]) => card(k, { tag: 'div', sh: 10 + ligue(b.m), qt: '×' + n })).join('')}</div><p>Coloris ${LIGUES[ligue(b.m)][1]}. L’étoile sur la carte, dans tes decks, met ou retire ce skin.</p>` : b.g === false ? `<p>Il fallait ${SMIN} matchs classés pour gagner les cartes de la saison.</p>` : ''}<button class="btn red" data-x="shut">C’est parti</button>`);
}

// ---- les 5 decks ---- s : h = deck d'histoire, d = deck libre, a = deck de départ
function deckR(z) {
  if (!z) return null;
  if (z.s === 'h') return S.types.includes(z.k) && cnt(S.decks[z.k], z.k).ok ? { t: z.k, lead: S.leads[z.k], cards: S.decks[z.k], nom: T[z.k].nom } : null;
  if (z.s === 'd') { const f = S.free[z.k]; return f && f.nom === z.nom && freeOk(f) ? f : null; }
  return T[z.k] && LEAD[z.lead]?.t === z.k && leadOpen(z.lead) ? { t: z.k, lead: z.lead, cards: STARTER[z.k], nom: `${T[z.k].nom}, départ` } : null;
}
// ne garde que les decks encore jouables, sans leader en double
function equipe() { const vu = new Set(); return rkS().L = rkS().L.filter(z => { const d = deckR(z); return d && !vu.has(d.lead) && vu.add(d.lead); }).slice(0, 5); }
function ajouteR(s, k) {
  const L = equipe(), pris = L.map(z => deckR(z).lead), i = L.findIndex(z => z.s === s && String(z.k) === k && s !== 'a'); if (i >= 0) { L.splice(i, 1); return fini(); }
  if (L.length >= 5) return toast('Tu as déjà 5 decks. Touche-en un en haut pour le retirer.');
  if (s === 'a') { const l = leadsOf(k).find(l => leadOpen(l) && !pris.includes(l)); if (!l) return toast(`Tu as déjà pris ${leadsOf(k).filter(leadOpen).length > 1 ? 'tous tes leaders' : 'ton leader'} ${T[k].nom}`); L.push({ s, k, lead: l }); }
  else { const z = s === 'd' ? { s, k: +k, nom: S.free[k]?.nom } : { s, k }, d = deckR(z); if (!d) return; if (pris.includes(d.lead)) return toast(`${LEAD[d.lead].nom} mène déjà un de tes decks. Il faut 5 leaders différents.`); L.push(z); }
  fini(); function fini() { save(); snd('play'); const y = scrollY; rang(); scrollTo(0, y); }
}
const plein = () => equipe().map(deckR).map(d => ({ type: d.t, lead: d.lead, cards: d.cards, sh: mesSh(d.cards, d.lead), nom: d.nom }));

function rang(msg = '') {
  finRang(); surDeck = null; const r = rkS(), L = equipe(), i = ligue(r.p), suiv = LIGUES[i + 1], ok = L.length === 5, a = (s, k) => L.some(z => z.s === s && z.k === k), grp = (n, x) => x.length ? `<h4 class="grpd">${n}</h4><div class="tuiles">${x.join('')}</div>` : '';
  app.innerHTML = `<div class="page">${head('Classé', Net.ok ? sousEnLigne(6) : '', 'online')}${msg ? `<p class="bad" style="margin-bottom:14px">${esc(msg)}</p>` : ''}
  <div class="sais"><b>${nomS(r.s)}</b><span>${moisS(r.s)}</span><em>${resteS() > 1 ? `Encore ${resteS()} jours` : 'Dernier jour'}</em></div>
  <section class="rkc" style="--l:${LIGUES[i][2]}"><i class="rkb"></i><div><h3>Ligue ${LIGUES[i][1]}</h3><i class="mqj"><i style="width:${suiv ? (r.p - LIGUES[i][0]) / (suiv[0] - LIGUES[i][0]) * 100 : 100}%"></i></i><p>${r.p} points${suiv ? `, encore ${suiv[0] - r.p} pour la ligue ${suiv[1]}` : ''}. ${r.w} ${qPl(r.w, 'victoire')}, ${r.l} ${qPl(r.l, 'défaite')} cette saison.${r.m > r.p ? ` Ton record : ${r.m} points.` : ''}</p></div></section>
  ${panneauS(r)}
  <p class="intro">Amène 5 decks avec 5 leaders différents. Chacun en bannit 2 à l’autre, puis le premier qui gagne avec 2 decks différents remporte le match.</p>
  <h3 class="st3">Tes decks : ${L.length} / 5</h3><div class="cinqd">${Array.from({ length: 5 }, (_, n) => { const d = deckR(L[n]); return d ? caseR({ type: d.t, lead: d.lead, sh: mesSh(d.cards, d.lead), nom: d.nom }, { at: `data-x="rgote:${n}" title="Retirer"`, sous: 'Retirer' }) : '<div class="cdr vide"><i>+</i></div>'; }).join('')}</div>
  <div class="panneau">${grp('Mes decks d’histoire', S.types.map(t => tuile({ t, on: a('h', t), img: 1, src: imL(S.leads[t]), nom: T[t].nom, sous: cnt(S.decks[t], t).ok ? LEAD[S.leads[t]].nom : 'À revoir', at: `data-x="rgaj:h:${t}" ${cnt(S.decks[t], t).ok ? '' : 'disabled'}` })))}${grp('Mes decks libres', S.free.map((f, n) => tuile({ t: f.t, on: a('d', n), img: 1, src: imL(f.lead), nom: f.nom, sous: freeOk(f) ? LEAD[f.lead].nom : 'À revoir', at: `data-x="rgaj:d:${n}" ${freeOk(f) ? '' : 'disabled'}` })))}${grp('Decks de départ', Object.keys(T).map(t => { const n = L.filter(z => z.s === 'a' && z.k === t).length; return tuile({ t, on: n, img: 1, src: imL(leadsOf(t)[0]), nom: T[t].nom, sous: n ? `Pris${n > 1 ? ' ×' + n : ''}` : 'Départ', at: `data-x="rgaj:a:${t}"` }); }))}</div>
  ${ok ? '' : `<p class="bad" style="margin:14px 0">Choisis encore ${5 - L.length} ${qPl(5 - L.length, 'deck')} pour jouer.</p>`}
  <div class="two" style="margin-top:18px">${Net.ok ? `<div class="panneau parch cherche"><h3>Trouver un adversaire</h3><p>Le jeu cherche un autre joueur. Après 1 min 30, l’ordinateur le remplace, avec le niveau de ta ligue : <b>${RNIV[i][2]}</b>. Le gagnant prend ${RGAIN} points et ${RPRIX} écus, le perdant perd ${RPERTE} points.</p><button class="btn red" data-x="rgmm:1" ${ok ? '' : 'disabled'}>Chercher un match</button></div><div class="panneau parch"><h3>Inviter un ami</h3><p>Le match compte aussi pour la ligue.</p><button class="btn red" data-x="rghost:1" ${ok ? '' : 'disabled'}>Créer un match</button></div><div class="panneau parch"><h3>Rejoindre</h3><p>Entre le code de ton ami.</p><div class="ligne"><input id="coder" maxlength="5" autocomplete="off" aria-label="Code du match" placeholder="CODE"><button class="btn red" data-x="rgjoin:1" ${ok ? '' : 'disabled'}>Rejoindre</button></div></div>` : ''}<div class="panneau parch"><h3>S’entraîner</h3><p>Le même match contre l’ordinateur, sans points ni récompense.</p><div class="ligne"><button class="btn" data-x="rgbot:3" ${ok ? '' : 'disabled'}>Difficile</button><button class="btn" data-x="rgbot:4" ${ok ? '' : 'disabled'}>Maître</button></div></div></div>${r.H.length ? `<h3 class="st3">Mes saisons passées</h3><div class="bilss">${r.H.map(bilanS).join('')}</div>` : ''}</div>`;
  annonceS();
}
// un deck vu par son leader. o : at, sous, c (classes)
function caseR(d, o = {}) { return `<button class="cdr ${o.c || ''}" style="--c:var(--${d.type})" ${o.at || 'disabled'}><img src="${imL(d.lead, d.sh?.L === 1)}" alt=""><b>${LEAD[d.lead].nom}</b><small>${T[d.type].nom}</small>${o.sous ? `<em>${o.sous}</em>` : ''}</button>`; }

// ---- connexion ----
function finRang() { if (!R) return; const net = !R.bot; R = null; D = null; if (net) { Net.close(); N = {}; } }
function matchR(hote) {
  const code = hote ? Array.from({ length: 5 }, () => pick([...'ABCDEFGHJKMNPQRSTUVWXYZ23456789'])).join('') : $('#coder').value.trim().toUpperCase(); if (code.length !== 5) return toast('Le code a 5 caractères'); const moi = plein(); if (moi.length !== 5) return;
  Net.close(); R = { hote, moi, ph: 'lien' }; N = { host: hote };
  popup(hote ? `<h3>Envoie ce code à ton ami</h3><p class="gros" style="letter-spacing:4px">${code}</p><p>Il doit aller dans En ligne, puis Classé. Garde cette page ouverte.</p><button class="btn lite" data-go="rang">Annuler</button>` : '<h3>Connexion…</h3><button class="btn lite" data-go="rang">Annuler</button>');
  Net.open('rk' + code, hote, { open: () => iciR(), msg: rgMsg, fail: coupeR });
}
const iciR = () => Net.send?.({ t: 'rici', v: VERSION, p: monProf(), rk: ptsR(), L: R.moi });
const cinq = L => Array.isArray(L) && L.length === 5 && L.every(d => okDeck(d)) && new Set(L.map(d => d.lead)).size === 5;
function rgMsg(m) {
  if (!R || !m) return;
  if (m.t === 'rici') {
    if (m.v !== VERSION) { Net.send({ t: 'vieux' }); return setTimeout(() => { shut(); rang(vieux); }, 300); } if (R.op || !cinq(m.L)) return;
    R.op = okProf(m.p); R.rkL = Math.max(0, Math.min(99999, Math.floor(+m.rk) || 0)); R.lui = m.L.map(d => ({ type: d.type, lead: d.lead, cards: d.cards, sh: okSh(d.sh, d.cards) })); N.op = R.op; N.d = 1; iciR(); return debutR();
  }
  if (m.t === 'vieux') { shut(); return rang(vieux); } if (!R.op) return;
  if (m.t === 'rban' && !R.banM && Array.isArray(m.b) && m.b.length === 2 && m.b[0] !== m.b[1] && m.b.every(i => Number.isInteger(i) && i >= 0 && i < 5)) { R.banM = m.b; return finBan(); }
  // il a choisi alors que mon duel n'est pas encore fini à l'écran : on garde son choix pour après
  if (m.t === 'rpris' && m.n === R.n + 1) { R.avance = m; return; }
  if (m.t === 'rpris' && m.n === R.n && dispoL(m.i)) { R.cL = m.i; if (R.ph === 'choix' && !D) pageR(); return lanceR(); }
  if (m.t === 'rgo' && !R.hote && m.n === R.n && R.cM != null && dispoL(m.i)) { R.cL = m.i; return duelR(m.g); }
  if (m.t === 'rre') { R.reL = true; toast('Ton adversaire veut une revanche !'); return revR(); }
  if (m.t === 'forf' && R.ph !== 'fin' && R.ph !== 'bilan') { D = null; return finR(true, `${R.op.nom} a abandonné.`); }
  if (['mull', 'act', 'emo', 'cont'].includes(m.t)) netMsg(m);
}
// ---- recherche au hasard ----
// niveau de l'ordinateur selon la ligue : [IA, decks complets ?, texte]
const RNIV = [[1, 0, 'Facile'], [2, 0, 'Normal'], [3, 1, 'Difficile'], [4, 1, 'Maître'], [4, 2, 'Maître, avec les types les plus forts']], RATT = 90e3;
function chercheR() {
  const moi = plein(); if (moi.length !== 5) return; finRang(); Net.close(); const r = R = { moi, mm: true, ph: 'lien', t0: Date.now() }, att = Net.att || RATT; N = {};
  popup('<h3>Recherche d’un adversaire…</h3><i class="cherb"></i><p class="gros" id="rgt">0:00</p><p id="rgm">Garde cette page ouverte.</p><button class="btn lite" data-go="rang">Annuler</button>');
  Net.hall('hall-' + VERSION, { msg: rgMsg, open: hote => { if (R !== r) return; r.hote = hote; N = { host: hote }; $('#rgm') && ($('#rgm').textContent = 'Adversaire trouvé !'); snd('lead'); r.lie = Date.now(); iciR(); }, fail: coupeR });
  r.tic = setInterval(() => {
    if (R !== r || r.ph !== 'lien') return clearInterval(r.tic); const d = Date.now() - r.t0, s = Math.floor(d / 1000), e = $('#rgt'); if (e) e.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    // un joueur trouvé mais muet ne doit pas bloquer la recherche
    if (r.lie ? Date.now() - r.lie > 15e3 : d >= att) { clearInterval(r.tic); Net.close(); botR(RNIV[ligue(ptsR())][0], true); }
  }, 500);
}
// connexion perdue pendant un match
function coupeR(m = '') {
  if (!R || R.ph === 'bilan') return; if (R.ph === 'fin') { N.parti = true; const b = $('[data-x^=rgre]'); if (b) { b.disabled = true; b.textContent = 'Il est parti'; } return; }
  const op = R.op; setTimeout(() => { if (!R || R.ph === 'fin' || R.ph === 'bilan') return; if (!op && R.mm) return chercheR(); shut(); rang(op ? 'La connexion avec ton adversaire est coupée. Le match est annulé, sans points gagnés ni perdus.' : m.replace('Aucune partie', 'Aucun match')); }, 600);
}
// contre l'ordinateur : 5 types au hasard. clas : match de ligue, avec un dresseur connu et le niveau de la ligue
function botR(lv, clas = false) {
  const moi = plein(); if (moi.length !== 5) return; const nv = RNIV[ligue(ptsR())], forts = clas && nv[1] > 1, A = (forts ? ['plante', 'eau', 'poison', 'spectre', 'roche', 'glace', 'elek'] : Object.keys(T)).sort(() => Math.random() - .5).slice(0, 5); Net.close(); N = {};
  const n = pick(DRS.map((d, i) => i).filter(i => im('dr' + i, 'webp') && DRS[i].nom !== 'Prof. Chen')), dr = clas ? DRS[n].nom : 'Ordinateur';
  R = { bot: lv, clas, hote: true, moi, rkL: ptsR(), op: { nom: dr, av: clas ? 'dr' + n : AV0, ti: '', pl: '', dos: '' }, lui: A.map(t => { const l = pick(leadsOf(t)); return { type: t, lead: l, flat: clas && !nv[1] ? flat(STARTER[t]) : flat(deckLv(t, 3)), sh: {} }; }) }; debutR(); if (clas) toast(`Personne en ligne : l’ordinateur joue à la place, avec ${dr}`);
}
function debutR() { Object.assign(R, { ph: 'ban', banL: null, banM: null, gM: [], gL: [], cM: null, cL: null, n: 1, sel: [], vu: null, avance: null, moiR: false, reL: false }); shut(); snd('evo'); pageR(); scrollTo(0, 0); }

// ---- bannissement puis choix du deck ----
const dispoL = i => Number.isInteger(i) && i >= 0 && i < 5 && !R.banL?.includes(i) && !R.gL.includes(i), dispoM = i => !R.banM?.includes(i) && !R.gM.includes(i);
function banOk() {
  if (R.ph !== 'ban' || R.banL || R.sel.length !== 2) return; R.banL = [...R.sel]; snd('ko');
  if (R.bot) { const P = R.moi.map((d, i) => [cnt(d.cards).p * (.9 + Math.random() * .2), i]).sort((a, b) => b[0] - a[0]); R.banM = [P[0][1], P[1][1]]; } else Net.send({ t: 'rban', b: R.banL }); pageR(); finBan();
}
function finBan() { if (!R.banL || !R.banM) return; R.ph = 'choix'; R.vu = null; snd('round'); pageR(); scrollTo(0, 0); }
function prisOk() {
  if (R.ph !== 'choix' || R.cM != null || !(R.sel.length === 1 && dispoM(R.sel[0]))) return; R.cM = R.sel[0];
  if (R.bot) R.cL = pick([0, 1, 2, 3, 4].filter(dispoL)); else Net.send({ t: 'rpris', n: R.n, i: R.cM }); pageR(); lanceR();
}
function lanceR() { if (!R.hote || R.ph !== 'choix' || R.cM == null || R.cL == null) return; const g = Math.random() * 2 ** 31 | 0; if (!R.bot) Net.send({ t: 'rgo', n: R.n, i: R.cM, g }); duelR(g); }
function duelR(g) {
  const a = R.moi[R.cM], b = R.lui[R.cL]; R.ph = 'jeu'; shut(); scrollTo(0, 0); $('#toast').innerHTML = '';
  if (R.bot) start([toPlay({ t: a.type, lead: a.lead, cards: a.cards }, 'Toi'), { type: b.type, lead: b.lead, nom: R.op.nom, av: R.op.av, cards: b.flat }], { mode: 'rang', lv: R.bot }, g); else { D = null; netGo(R.hote ? [a, b] : [b, a], g, R.hote ? 0 : 1); }
}
function pageR() {
  const ban = R.ph === 'ban', att = ban ? !!R.banL : R.cM != null, s = R.sel, nom = esc(R.op.nom), vu = R.vu;
  const lig = (L, moi) => L.map((d, i) => { const b = (moi ? R.banM : R.banL)?.includes(i) && !ban, g = (moi ? R.gM : R.gL).includes(i), act = !att && (ban ? !moi : moi && dispoM(i)), on = ban ? !moi && (R.banL || s).includes(i) : moi && (R.cM ?? s[0]) === i; return caseR(d, { c: `${b ? 'banni' : ''} ${g ? 'gagne' : ''} ${on ? ban ? 'viseb' : 'vise' : ''} ${act ? '' : 'fixe'}`, at: `data-x="rgvu:${moi ? 'm' : 'l'}:${i}"`, sous: b ? 'Banni' : g ? 'A gagné' : on ? ban ? 'À bannir' : 'Choisi' : '' }); }).join('');
  const d = vu && (vu[0] === 'm' ? R.moi : R.lui)[vu[1]];
  app.innerHTML = `<div class="page rgp"><div class="rgt"><h2>${ban ? 'Bannis 2 decks' : `Duel ${R.n}`}</h2><button class="btn" data-x="rgquit:1">Abandonner</button></div>
  <div class="rgs"><span>${rond(monProf().av)}<b>Toi</b>${entr() ? '' : ecusson(ptsR())}</span><strong>${R.gM.length} – ${R.gL.length}</strong><span>${rond(R.op.av)}<b>${nom}</b>${entr() ? '' : R.bot ? `<small>Ordinateur, ${RNIV[ligue(R.rkL)][2].split(',')[0]}</small>` : ecusson(R.rkL)}</span></div>
  <h3 class="st3">Decks de l’adversaire</h3><div class="cinqd">${lig(R.lui, false)}</div><h3 class="st3">Tes decks</h3><div class="cinqd">${lig(R.moi, true)}</div>
  <div class="rgi">${d ? `<p><b>${LEAD[d.lead].nom}, ${LEAD[d.lead].pw} :</b> ${LEAD[d.lead].txt}</p><p><b>Passif ${T[d.type].nom} :</b> ${T[d.type].pas}</p>` : `<p>${ban ? 'Touche 2 decks de ton adversaire. Il ne pourra pas les jouer.' : `Choisis un deck. ${nom} ne verra ton choix qu’au début du duel. Un deck qui gagne ne peut plus servir.`}</p>`}</div>
  <div class="barre"><button class="btn red" data-x="${ban ? 'rgban' : 'rgpris'}:1" ${att || s.length !== (ban ? 2 : 1) ? 'disabled' : ''}>${att ? `On attend ${nom}…` : ban ? `Bannir ces decks (${s.length} / 2)` : 'Jouer ce deck'}</button>${!ban && !att && R.cL != null ? `<small>${nom} a déjà choisi.</small>` : ''}</div></div>`;
}
function vuR(c, i) {
  i = +i; R.vu = [c, i]; const ban = R.ph === 'ban';
  if (ban && c === 'l' && !R.banL) { const k = R.sel.indexOf(i); if (k >= 0) R.sel.splice(k, 1); else { if (R.sel.length === 2) R.sel.shift(); R.sel.push(i); } snd('play'); }
  if (!ban && c === 'm' && R.cM == null && dispoM(i)) { R.sel = [i]; snd('play'); } const y = scrollY; pageR(); scrollTo(0, y);
}

// ---- fin d'un duel, fin du match ----
// appelé par over() : w = 1 gagné, 0 perdu, -1 nul. Renvoie [texte, boutons]
function rgDuel(w, t) {
  if (w > 0) R.gM.push(R.cM); else if (w === 0) R.gL.push(R.cL); R.n++; R.cM = R.cL = null; R.sel = []; R.vu = null; const f = R.gM.length > 1 || R.gL.length > 1, h = `<p class="gros">${R.gM.length} – ${R.gL.length}</p><p>${w < 0 ? 'Égalité : aucun deck n’est retiré, on rejoue.' : f ? 'Le match est terminé.' : w ? 'Ce deck a gagné, il ne peut plus servir. Gagne encore avec un autre deck.' : 'Tu peux reprendre ce deck ou en choisir un autre.'}</p>`;
  R.ph = f ? 'bilan' : 'choix'; if (R.avance) { const m = R.avance; R.avance = null; rgMsg(m); } return [h + (entr() ? '' : gainNet(w > 0, t)), `<button class="btn red" data-x="rgsuite:1">${f ? 'Voir le résultat' : 'Duel suivant'}</button>`];
}
function suiteR() { if (!R) return; D = null; shut(); scrollTo(0, 0); if (R.ph === 'bilan') return finR(R.gM.length > 1); if (R.ph === 'choix') pageR(); }
function finR(w, pourquoi = '') {
  const r = rkS(), a = r.p; if (!entr()) { r.p = Math.max(0, r.p + (w ? RGAIN : -RPERTE)); r.m = Math.max(r.m, r.p); r[w ? 'w' : 'l']++; if (w) S.or += RPRIX; } R.ph = 'fin'; save(); snd(w ? 'win' : 'lose'); const monte = ligue(r.p) > ligue(a), tombe = ligue(r.p) < ligue(a); shut();
  app.innerHTML = `<div class="page rgp fin"><h2>${w ? 'Match gagné !' : 'Match perdu'}</h2>${pourquoi ? `<p>${esc(pourquoi)}</p>` : ''}<p class="gros">${R.gM.length} – ${R.gL.length}</p>${entr() ? '<p>Entraînement : ta ligue ne bouge pas.</p>' : `<div class="rkc" style="--l:${LIGUES[ligue(r.p)][2]}"><i class="rkb"></i><div><h3>Ligue ${LIGUES[ligue(r.p)][1]}</h3><p>${monte ? '<b>Tu montes de ligue !</b> ' : tombe ? 'Tu descends d’une ligue. ' : ''}${r.p} points (${r.p - a >= 0 ? '+' : '−'}${Math.abs(r.p - a)})</p></div></div>${w ? `<p class="gmon"><span>+ ${nEcu(RPRIX)} écus</span></p>` : ''}`}
  <div class="acts">${R.mm || R.clas ? '<button class="btn red" data-x="rgmm:1">Nouveau match</button>' : ''}${pourquoi || R.clas ? '' : `<button class="btn ${R.mm ? '' : 'red'}" data-x="rgre:1">Revanche</button>`}<button class="btn" data-go="rang">Changer mes decks</button><button class="btn lite" data-go="home">Accueil</button></div></div>`;
}
function revR(moi) { if (!R || R.ph !== 'fin') return; if (moi) { if (R.clas) return; if (R.bot) { const b = R.bot; return botR(b); } R.moiR = true; Net.send({ t: 'rre' }); const b = $('[data-x^=rgre]'); if (b) { b.disabled = true; b.textContent = 'On attend ton adversaire…'; } } if (R.moiR && R.reL) debutR(); }
const quitR = () => popup(`<h3>Abandonner le match ?</h3><p>${entr() ? 'C’est un entraînement, tu ne perds rien.' : `Ton adversaire gagne le match, et tu perds ${RPERTE} points.`}</p><div class="acts"><button class="btn red" data-x="rgforf:1">Abandonner</button><button class="btn lite" data-x="shut">Continuer</button></div>`);
// le message d'abandon doit partir avant qu'on coupe la connexion : finR la garde ouverte
function forfR() { if (!R || R.ph === 'fin') return; if (!R.bot) Net.send({ t: 'forf' }); D = null; $('#toast').innerHTML = ''; finR(false, 'Tu as abandonné.'); }
const RANGX = { rgcarte: (k, n) => fiche(k, '', { sh: 10 + +n }), rgmm: chercheR, rgaj: ajouteR, rgote: i => { equipe().splice(+i, 1); save(); const y = scrollY; rang(); scrollTo(0, y); }, rghost: () => matchR(true), rgjoin: () => matchR(false), rgbot: l => botR(+l), rgvu: vuR, rgban: banOk, rgpris: prisOk, rgsuite: suiteR, rgre: () => revR(true), rgquit: quitR, rgforf: forfR };
