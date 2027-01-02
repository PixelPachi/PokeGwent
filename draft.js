'use strict';
// Mode Draft : on choisit un leader, puis 20 fois une carte parmi trois, et on enchaîne les duels jusqu'à 3 défaites ou 12 victoires. Chargé avant ui.js.
// S.dr = { ph : 'chef' | 'choix' | 'jeu' | 'fin', off : proposition en cours, t, lead, deck : { carte: nombre }, n : choix faits, w, l, adv : prochain adversaire, jeu : 1 quand un duel est lancé, or, bo : boosters à ouvrir, leg }
// La proposition est gardée : recharger la page ne la change pas. Les cartes prêtées ne rejoignent pas la collection.
const DRN = 20, DRMAX = 12, DRVIES = 3, DRPRIX = 100, DRSPE = [5, 10, 15, 20];
const DRLV = w => w < 2 ? 2 : w < 5 ? 3 : 4, drGratuit = () => S.drj !== jour();
const melange = L => { L = [...L]; for (let i = L.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [L[i], L[j]] = [L[j], L[i]]; } return L; };
// une carte qui en appelle d'autres arrive avec elles : sinon elle ne servirait à rien
function lotD(k) {
  const c = C[k], o = {}, met = (k, n = 1) => { if (C[k]) o[k] = Math.min(C[k].n, (o[k] || 0) + n); };
  met(k, ['horde', 'lien', 'appel'].includes(c.ab) ? c.n : 1); if (c.ral) { met(c.ral); if (C[c.ral]?.ab === 'horde') met(c.ral, 9); }
  if (c.ab === 'cocon') for (const z of Object.values(C)) if (z.evo === k) met(z.k); if (c.ab === 'assemblage' && c.evo) met(c.evo); if (c.ab === 'trio') { met('722'); met('723'); } return o;
}
const DRBON = { espion: 7, soin: 6, tir: 3, duel: 2, poison: 3, appetit: 4, sommeil: 5, copie: 6, berceuse: 4, automate: 5, tresor: 2, orage: 1, pillage: 4, vengeur: 3, rempart: 1, royal: 3, triple: 5, alerte: 2, chasse: 1, gel: 3, explose: 3, moral: 2, revenant: 6, armure: 4, forge: 5, telek: 4, futur: 4, vision: 3, teleport: 2, riposte: 3, formation: 4, altitude: 1, bourrasque: 1, dard: 3, gaz: 4, choc: 1, pics: 3, enfoui: 4, mouvant: 4, seisme: 4, fouille: 1, ponte: 3, nuee: 1, ordre: 3, rocher: 3, eboulement: 3, fossile: 6, fermete: 3, tetegel: 5, sediment: 5, racket: 4, embuscade: 4, elan: 2, revanche: 2, ancien: 2, avenir: 1, patience: 3, charme: 4, voix: 4, cri: 5, berserk: 3 };
const valD = (k, D) => { const c = C[k]; if (c.spe) return { explo: 6, rappel: 7, danse: 6, verrou: 6, main: 6, zenith: 3, rite: 4, hydromel: 4, attrait: 5, distorsion: 4 }[k] ?? 3; let v = Object.entries(lotD(k)).reduce((a, [x, n]) => a + C[x].pow * n, 0) + (c.hero ? 5 : 0) + (DRBON[c.ab] || 0); if (c.evo && D[c.evo]) v += 4; if (Object.keys(D).some(z => C[z].evo === k)) v += 4; return v; };
// trois cartes de la même rareté, pour que le choix soit serré. Une fois sur deux, l'une d'elles complète une lignée du deck
function offreD(t, D, n, nb = 3) {
  const libre = c => inType(c.k, t) && (D[c.k] || 0) < c.n && resteG(D, c.k, t) > 0;
  if (DRSPE.includes(n)) return melange(Object.values(C).filter(c => c.spe && libre(c) && (!c.ami || c.ami.includes(t)) && (c.k !== 'grele' || t === 'glace'))).slice(0, nb).map(c => c.k);
  const P = Object.values(C).filter(c => !c.spe && libre(c)), rars = [['normal', .2], ['rare', .44], ['epique', .24], ['legendaire', .1], ['ultra', .02]]; let x = Math.random(), r = rars.find(([, p]) => (x -= p) <= 0)?.[0] || 'rare', L = P.filter(c => c.rar === r); if (L.length < nb) L = P.filter(c => c.rar === 'rare');
  // les cartes Normal sont nombreuses : elles prennent au plus une place sur trois
  const own = melange(L.filter(c => !c.t.includes('n'))), neu = melange(L.filter(c => c.t.includes('n'))), out = Math.random() < .5 && neu.length ? [neu.pop(), ...own.slice(0, nb - 1)] : own.slice(0, nb); while (out.length < nb && neu.length) out.push(neu.pop());
  const suite = melange(P.filter(c => !out.includes(c) && !c.hero && (c.evo && D[c.evo] || Object.keys(D).some(z => C[z].evo === c.k)))); if (suite.length && !out[0].hero && Math.random() < .5) out[out.length - 1] = suite[0];
  return melange(out).map(c => c.k);
}
const prendD = (D, k) => { for (const [x, n] of Object.entries(lotD(k))) D[x] = Math.min(C[x].n, (D[x] || 0) + n); return D; };
// le deck de l'adversaire est drafté de la même façon ; à partir de 8 victoires, il choisit parmi quatre cartes
function autoD(t, nb = 3) { const D = {}; for (let n = 1; n <= DRN; n++) { const L = offreD(t, D, n, nb); if (L.length) prendD(D, L.reduce((a, b) => valD(b, D) > valD(a, D) ? b : a)); } return D; }
function adversD(w) { const L = DRS.map((f, i) => [f, i]).filter(([f]) => !f.norm && T[f.t]), [f, i] = pick(L); return { i, t: f.t, lead: pick(leadsOf(f.t)), cards: autoD(f.t, w >= 8 ? 4 : 3) }; }
const nbD = D => Object.entries(D).reduce((a, [, n]) => a + n, 0);

// ---- déroulement ----
function lanceD() {
  if (S.dr && S.dr.ph !== 'fin') return draft(); if (S.dr && restD()) return toast('Ouvre d’abord tes boosters'); const g = drGratuit(); if (!g && S.or < DRPRIX) return toast('Il te manque des écus'); if (g) S.drj = jour(); else S.or -= DRPRIX;
  S.dr = { ph: 'chef', off: melange(Object.keys(T)).slice(0, 3).map(t => pick(leadsOf(t))), deck: {}, n: 0, w: 0, l: 0 }; st('draft'); save(); snd('lead'); draft(); scrollTo(0, 0);
}
function chefD(k) { const d = S.dr; if (d?.ph !== 'chef' || !d.off.includes(k)) return; d.lead = k; d.t = LEAD[k].t; d.ph = 'choix'; d.off = offreD(d.t, d.deck, 1); Ds = null; save(); snd('lead'); cri(LEAD[k].id); draft(); scrollTo(0, 0); }
let Ds = null;   // carte regardée
function prendsD(k) {
  const d = S.dr; if (d?.ph !== 'choix' || !d.off.includes(k)) return; prendD(d.deck, k); d.n++; Ds = null; snd('play'); if (!C[k].spe) cri(C[k].id, .4);
  if (d.n >= DRN) { d.ph = 'jeu'; delete d.off; d.adv = adversD(0); } else d.off = offreD(d.t, d.deck, d.n + 1); save(); const y = scrollY; draft(); scrollTo(0, d.ph === 'jeu' ? 0 : y);
}
function duelD() {
  const d = S.dr; if (d?.ph !== 'jeu') return; if (S.duel?.ctx.mode === 'draft') return resume(); const a = d.adv, f = DRS[a.i]; d.jeu = 1; save();
  start([{ type: d.t, lead: d.lead, nom: 'Toi', cards: flat(d.deck), sh: mesSh(d.deck, d.lead) }, { type: a.t, lead: a.lead, nom: f.nom, av: 'dr' + a.i, cards: flat(a.cards) }], { mode: 'draft', lv: DRLV(d.w) });
}
// résultat d'un duel : w = 1, 0, ou -1 pour un match nul (il ne compte pas)
function noteD(w) {
  const d = S.dr; if (!d || d.ph !== 'jeu') return; d.jeu = 0; if (w > 0) d.w++; else if (!w) d.l++; S.st.drmax = Math.max(S.st.drmax || 0, d.w); if (d.w >= DRMAX || d.l >= DRVIES) clotD(); else d.adv = adversD(d.w); save();
}
// une Draft finie avant le changement de récompense garde ses boosters Les Brèches du temps (bo.temps)
function clotD() {
  const d = S.dr; d.ph = 'fin'; d.jeu = 0; delete d.adv; d.or = 50 * Math.max(1, d.w); S.or += d.or; d.gb = Math.floor(d.w / 3); d.bo = { tout: d.gb };
  if (d.w >= DRMAX) { const L = Object.values(C).filter(c => c.rar === 'legendaire'), m = L.filter(c => !S.own[c.k]); d.leg = tirage([pick(m.length ? m : L).k])[0]; } if (S.duel?.ctx.mode === 'draft') S.duel = null; save();
}
const restD = () => (S.dr?.bo?.tout || 0) + (S.dr?.bo?.temps || 0);
function ouvreD(t) { const d = S.dr, n = d?.bo?.[t]; if (d?.ph !== 'fin' || !n) return; d.bo[t] = 0; ouvre(t, n, true); }
function finDraft(w) {
  noteD(w); const d = S.dr, f = d.ph === 'fin'; return [`<p class="gros">${d.w} ${qPl(d.w, 'victoire')}</p>${viesD(d)}${f ? `<p>${d.w >= DRMAX ? 'Douze victoires : ta Draft est parfaite !' : 'C’était ta troisième défaite. Ta Draft est terminée.'}</p>` : w < 0 ? '<p>Un match nul ne compte pas.</p>' : ''}`, `<button class="btn red" data-go="draft">${f ? 'Voir ma récompense' : 'Continuer la Draft'}</button><button class="btn lite" data-go="home">Accueil</button>`];
}

// ---- pages ----
const viesD = d => `<p class="drv" aria-label="${DRVIES - d.l} vies">${Array.from({ length: DRVIES }, (_, i) => `<i class="${i < DRVIES - d.l ? '' : 'no'}"></i>`).join('')}</p>`;
const sousDuel = k => `<div class="seg large" role="group" aria-label="Duels"><button class="${k === 'quick' ? 'on' : ''}" data-go="quick">Duel rapide</button><button class="${k === 'draft' ? 'on' : ''}" data-go="draft">Draft</button></div>`;
function deckD(d) {
  const E0 = Object.keys(d.deck).sort((a, b) => !!C[a].spe - !!C[b].spe || C[b].pow - C[a].pow || C[a].id - C[b].id), U = E0.filter(k => !C[k].spe), tot = r => U.filter(k => C[k].row === r).reduce((a, k) => a + d.deck[k], 0);
  return `<h3 class="st3">Ton deck : ${nbD(d.deck)} ${qPl(nbD(d.deck), 'carte')}</h3>${E0.length ? `<p class="drr">${RS.map(r => `<span><i class="ri r">${IC[r]}</i>${ROW[r]} ${tot(r)}</span>`).join('')}</p><div class="drdeck">${E0.map(k => card(k, { at: `data-x="drvoir:${k}"`, qt: d.deck[k] > 1 ? '×' + d.deck[k] : '', sh: !!mesSh({ [k]: 9 })[k] })).join('')}</div>` : '<p class="intro">Il est encore vide.</p>'}`;
}
const lotTxt = k => { const o = lotD(k), L = Object.entries(o).filter(([x, n]) => x !== k || n > 1); return L.length ? L.map(([x, n]) => x === k ? `×${n}` : `+ ${C[x].nom}${n > 1 ? ' ×' + n : ''}`).join(' ') : ''; };
const suiteTxt = (k, D) => { const c = C[k], p = c.evo && D[c.evo] ? c.evo : 0, s = Object.keys(D).find(z => C[z].evo === k); return p ? `Évolue depuis ton ${C[p].nom}` : s ? `Évolue en ton ${C[s].nom}` : ''; };
function draft() {
  D = null; if (S.dr?.ph === 'jeu' && S.dr.jeu && S.duel?.ctx.mode !== 'draft') { noteD(0); toast('Duel abandonné : il compte comme une défaite'); }
  const d = S.dr, P = {
    rien: () => `<section class="panneau parch drin"><h3>Construis un deck, et va le plus loin possible</h3><ol><li>Choisis un leader parmi trois.</li><li>Choisis ${DRN} fois une carte parmi trois. Toutes les cartes du jeu peuvent sortir, même celles que tu n’as pas.</li><li>Enchaîne les duels : la Draft s’arrête à ${DRVIES} défaites, ou à ${DRMAX} victoires.</li></ol><p>Plus tu gagnes, plus les adversaires sont forts.</p><button class="btn red" data-x="drgo:1" ${drGratuit() || S.or >= DRPRIX ? '' : 'disabled'}>${drGratuit() ? 'Commencer, gratuit aujourd’hui' : `Commencer ${nEcu(DRPRIX)}`}</button>${drGratuit() ? '' : '<p>La première Draft de chaque jour est gratuite.</p>'}</section>
      <h3 class="st3">Récompenses</h3><div class="drlots"><div><b>Chaque victoire</b><span>50 écus</span></div><div><b>Toutes les 3 victoires</b><span>1 booster Le Trésor du royaume</span></div><div><b>${DRMAX} victoires</b><span>1 carte Légendaire, d’abord une que tu n’as pas</span></div></div>${S.st.drmax ? `<p class="intro">Ton record : <b>${S.st.drmax} ${qPl(S.st.drmax, 'victoire')}</b>.</p>` : ''}`,
    chef: () => `<h3 class="st3">Choisis ton leader</h3><div class="drch">${d.off.map(k => { const L = LEAD[k]; return `<article class="panneau" style="--c:var(--${L.t})"><img src="${imL(k)}" alt=""><div><h3>${L.nom}</h3><p><b>Type ${T[L.t].nom}</b></p><p><b>${L.pw} :</b> ${L.txt}</p><p><b>Passif :</b> ${T[L.t].pas}</p></div><button class="btn red" data-x="drchef:${k}">Choisir</button></article>`; }).join('')}</div>`,
    choix: () => { const s = d.off.includes(Ds) ? Ds : null; return `<div class="drh"><b>Choix ${d.n + 1} sur ${DRN}</b><i class="mqj"><i style="width:${d.n / DRN * 100}%"></i></i></div><div class="dr3">${d.off.map(k => { const u = suiteTxt(k, d.deck), l = lotTxt(k); return `<div class="ra-${C[k].rar} ${k === s ? 'sel' : ''}">${card(k, { at: `data-x="drsel:${k}"`, sh: !!mesSh({ [k]: 9 })[k] })}<small class="rar ra-${C[k].rar}"><i></i>${RNOM[C[k].rar]}</small>${l ? `<em>${l}</em>` : ''}${u ? `<em class="evo">${u}</em>` : ''}</div>`; }).join('')}</div><div class="panneau parch drlu">${s ? `<h3>${C[s].nom}</h3>${desc(s)}<button class="btn red" data-x="drprend:${s}">Prendre ${C[s].nom}</button>` : '<p>Touche une carte pour lire son effet, puis prends celle que tu préfères.</p>'}</div>${chefMini(d)}${deckD(d)}<div class="acts"><button class="btn lite" data-x="drstop:1">Abandonner la Draft</button></div>`; },
    jeu: () => { const a = d.adv, f = DRS[a.i], en = d.jeu && S.duel?.ctx.mode === 'draft'; return `<section class="panneau parch drsc"><div><b class="gros">${d.w}</b><span>${qPl(d.w, 'victoire')} sur ${DRMAX}</span></div>${viesD(d)}</section><section class="suivant" style="--c:var(--${a.t})"><img src="${portrait(a.i)}" alt=""><div><p>Duel ${d.w + d.l + 1}</p><h3>${f.nom}</h3><p class="chips"><span>${T[a.t].nom}</span><span>Leader ${LEAD[a.lead].nom}</span><span>${NIV[DRLV(d.w)]}</span></p><button class="btn red" data-x="drduel:1">${en ? 'Reprendre le duel' : 'Lancer le duel'}</button></div></section><p class="intro">Si tu lances un autre duel contre l’ordinateur avant d’avoir fini celui-ci, il comptera comme une défaite.</p>${chefMini(d)}${deckD(d)}<div class="acts"><button class="btn lite" data-x="drstop:1">Terminer ma Draft</button></div>`; },
    fin: () => { const b = d.bo || {}, B = [['tout', d.gb ?? d.w], ['temps', b.temps || 0]].filter(x => x[1]); return `<section class="panneau parch drfin"><h2>${d.w} ${qPl(d.w, 'victoire')}</h2><p>${d.w >= DRMAX ? 'Draft parfaite !' : d.w >= 7 ? 'Superbe parcours !' : d.w >= 3 ? 'Beau parcours.' : 'La prochaine ira plus loin.'}</p>${gainsTxt(d.or)}${d.leg ? `<h3>Ta carte Légendaire</h3><div class="grid">${gainHtml(d.leg, 0)}</div>` : ''}${B.length ? `<div class="drbo">${B.map(([t, n]) => `<div>${sachet(t)}<b>${titreB(t)} ×${n}</b><button class="btn ${b[t] ? 'red' : ''}" data-x="drouv:${t}" ${b[t] ? '' : 'disabled'}>${b[t] ? `Ouvrir${n > 1 ? ' les ' + n : ''}` : 'Ouvert'}</button></div>`).join('')}</div>` : ''}${restD() ? '' : `<button class="btn red" data-x="drfini:1">Terminé</button>`}</section>${chefMini(d)}${deckD(d)}`; }
  };
  app.innerHTML = `<div class="page drp">${head('Draft', sousDuel('draft'), 'quick')}${bourse()}${P[d?.ph || 'rien']()}</div>`;
}
const chefMini = d => `<div class="drcm" style="--c:var(--${d.t})"><img src="${imL(d.lead)}" alt=""><p><b>${LEAD[d.lead].nom}, ${LEAD[d.lead].pw} :</b> ${LEAD[d.lead].txt}</p></div>`;
const DRAFTX = { drgo: lanceD, drchef: chefD, drsel: k => { if (Ds === k && !small()) return; Ds = k; const y = scrollY; draft(); scrollTo(0, y); }, drprend: prendsD, drvoir: k => fiche(k, '', { sh: !!mesSh({ [k]: 9 })[k] }), drduel: duelD, drouv: ouvreD, drfini: () => { S.dr = null; save(); draft(); scrollTo(0, 0); },
  drstop: () => popup(`<h3>${S.dr.ph === 'jeu' ? 'Terminer ta Draft ?' : 'Abandonner ta Draft ?'}</h3><p>${S.dr.ph === 'jeu' ? `Tu reçois la récompense de tes ${S.dr.w} ${qPl(S.dr.w, 'victoire')}, et ce deck disparaît.` : 'Tu perds tes choix, sans récompense.'}</p><div class="acts"><button class="btn red" data-x="drstopok:1">${S.dr.ph === 'jeu' ? 'Terminer' : 'Abandonner'}</button><button class="btn lite" data-x="shut">Continuer</button></div>`),
  drstopok: () => { shut(); if (S.dr.ph === 'jeu') clotD(); else S.dr = null; save(); draft(); scrollTo(0, 0); } };
// code de sauvegarde : on ne garde qu'une Draft cohérente
function okDraft(d, nb) {
  if (!d || !['chef', 'choix', 'jeu', 'fin'].includes(d.ph)) return null; const o = { ph: d.ph, n: nb(d.n, DRN), w: nb(d.w, DRMAX), l: nb(d.l, DRVIES), deck: Object.fromEntries(Object.entries(d.deck || {}).filter(([k]) => Object.hasOwn(C, k)).map(([k, n]) => [k, nb(n, C[k].n)]).filter(e => e[1])) };
  if (d.ph !== 'chef') { if (!Object.hasOwn(LEAD, d.lead || '')) return null; o.lead = d.lead; o.t = LEAD[d.lead].t; } if (d.ph === 'chef' || d.ph === 'choix') { o.off = (Array.isArray(d.off) ? d.off : []).filter(k => Object.hasOwn(d.ph === 'chef' ? LEAD : C, k)).slice(0, 3); if (!o.off.length) return null; }
  if (d.ph === 'jeu') o.adv = adversD(o.w); if (d.ph === 'fin') { o.or = nb(d.or, 600); if (d.gb != null) o.gb = nb(d.gb, 4); o.bo = { tout: nb(d.bo?.tout, o.w), temps: nb(d.bo?.temps, Math.floor(o.w / 3)) }; if (Object.hasOwn(C, d.leg?.k || '')) o.leg = { k: d.leg.k, sh: !!d.leg.sh, ecl: nb(d.leg.ecl, 50), n: nb(d.leg.n, 3), neuf: !!d.leg.neuf }; } return o;
}
