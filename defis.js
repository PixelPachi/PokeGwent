'use strict';
// Quêtes du jour, boss de la semaine, récompenses de collection (dos de cartes et plateaux exclusifs). Chargé avant ui.js.
// ---- quêtes : trois par jour ----
// S.qu = { j: jour, L: [{ id, t, n, ok }], ch: quête déjà changée, pr: booster du jour pris }. ok : récompense prise
const QPRIX = 60, qPl = (n, a, b = a + 's') => n > 1 ? b : a;
const QUETES = {
  win: { but: 2, ic: 'swords', txt: () => 'Gagne 2 duels' },
  wt: { but: 1, type: 1, txt: t => `Gagne un duel avec un deck ${T[t].nom}` },
  typ: { but: 10, type: 1, txt: t => `Pose 10 Pokémon ${T[t].nom}` },
  c: { but: 12, ic: 'c', txt: () => 'Pose 12 Pokémon en Contact' },
  d: { but: 10, ic: 'd', txt: () => 'Pose 10 Pokémon à Distance' },
  s: { but: 8, ic: 's', txt: () => 'Pose 8 Pokémon en Siège' },
  evo: { but: 4, ic: 'evo', txt: () => 'Fais évoluer 4 Pokémon' },
  ko: { but: 5, ic: 'defausse', txt: () => 'Mets 5 Pokémon adverses K.O.' },
  spe: { but: 5, ic: 'main', txt: () => 'Joue 5 cartes spéciales' },
  lead: { but: 1, ic: 'heros', txt: () => 'Gagne un duel en utilisant ton leader' },
  ecart: { but: 1, ic: 'explose', txt: () => 'Gagne une manche avec 20 points d’avance' },
  parf: { but: 1, ic: 'rempart', txt: () => 'Gagne un duel sans perdre de manche' }
};
function tireQ(deja) { const L = Object.keys(QUETES).filter(k => !deja.includes(k) && (!QUETES[k].type || !deja.some(x => QUETES[x].type))), id = pick(L); return { id, t: QUETES[id].type ? pick(S.types) : '', n: 0, ok: 0 }; }
function quetes() {
  if (!S.types.length) return []; const j = jour(); if (S.qu?.j === j) return S.qu.L;
  // ce qui était gagné hier sans être réclamé n'est pas perdu
  for (const q of S.qu?.L || []) if (!q.ok && q.n >= QUETES[q.id].but) { S.or += QPRIX; st('quete'); }
  const L = []; for (let i = 0; i < 3; i++) L.push(tireQ(L.map(q => q.id))); S.qu = { j, L, ch: 0, pr: 0 }; save(); return L;
}
function avanceQ(f) {
  const fait = []; for (const q of quetes()) { const b = QUETES[q.id].but; if (q.n >= b) continue; q.n = Math.min(b, q.n + (f(q) || 0)); if (q.n >= b) fait.push(q); }
  if (fait.length) { save(); setTimeout(() => { snd('evo'); toast(`Quête réussie : ${fait.map(q => QUETES[q.id].txt(q.t)).join(', ')}`); }, 900); }
}
// coups joués par moi, dans tous les modes
function qCoups(ev, moi) {
  const P = ev.filter(e => e.t === 'play' && e.i === moi), E2 = ev.filter(e => e.t === 'evo' && e.i === moi).length, KO = ev.filter(e => e.t === 'ko' && e.i !== moi).length; if (!P.length && !E2 && !KO) return;
  avanceQ(q => q.id === 'evo' ? E2 : q.id === 'ko' ? KO : P.filter(e => q.id === 'spe' ? C[e.k].spe : !C[e.k].spe && (q.id === 'typ' ? C[e.k].t.includes(q.t) : C[e.k].row === q.id)).length);
}
const qManche = ecart => avanceQ(q => q.id === 'ecart' && ecart >= 20 ? 1 : 0);
// parfait : aucune manche perdue
const qDuel = (w, p, parfait) => w && avanceQ(q => q.id === 'win' || q.id === 'wt' && p.type === q.t || q.id === 'lead' && p.used || q.id === 'parf' && parfait ? 1 : 0);
const qPrete = q => !q.ok && q.n >= QUETES[q.id].but, toutQ = () => S.qu?.L.every(q => q.ok);
const aPrendre = () => S.types.length ? quetes().filter(qPrete).length + (toutQ() && !S.qu.pr ? 1 : 0) : 0;
function prendreQ(i) { const q = quetes()[i]; if (!q || !qPrete(q)) return; q.ok = 1; S.or += QPRIX; st('quete'); save(); snd('win'); redefis(); toast(`+${QPRIX} écus${toutQ() ? '. Ton booster du jour est prêt !' : ''}`); }
function changeQ(i) { const q = quetes()[i]; if (!q || S.qu.ch || q.ok || qPrete(q)) return; S.qu.L[i] = tireQ(S.qu.L.map(x => x.id)); S.qu.ch = 1; save(); snd('play'); redefis(); }
function boosterQ() { if (!S.qu || !toutQ() || S.qu.pr) return; S.qu.pr = 1; ouvre('tout', 1, true); }

// ---- boss de la semaine : le même pour tout le monde, il change le lundi ----
const semaine = () => { const d = new Date(); return Math.floor((Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) + 3) / 7); };
const noBoss = () => semaine() % BOSS.length, bossBattu = () => S.bw?.s === semaine(), BPRIX = 200;
// en coop, l'étape « b3 » désigne le boss numéro 3
const estBoss = k => typeof k === 'string' && /^b\d+$/.test(k) && !!BOSS[+k.slice(1)];
const duoDe = k => estBoss(k) ? { ...BOSS[+k.slice(1)], dk: BOSS[+k.slice(1)].dk[1] } : DUOS[k];
const loiHtml = b => `<p class="loi">${IC.boss}<span><b>Règle spéciale :</b> ${b.txt}</span></p>`;
function bossPick() {
  const i = noBoss(), b = BOSS[i], n = b.f[0], f = DRS[n];
  deckPick('', d => start([d, { type: f.t, lead: f.lead, nom: f.nom, av: im('dr' + n, 'webp') ? 'dr' + n : String(f.img), cards: flat(deckDe(f, b.dk[0])) }], { mode: 'boss', b: i, lv: 3 }), `<div class="face" style="--c:var(--${f.t})"><img src="${portrait(n)}" alt=""><div><h2>${f.nom}</h2><p>« ${b.dit} »</p>${loiHtml(b)}<p><b>${LEAD[f.lead].nom} :</b> ${LEAD[f.lead].txt}</p><p><b>Passif :</b> ${T[f.t].pas}</p></div></div><h3>Avec quel deck ?</h3>`);
}
// première victoire de la semaine : des écus et un shiny du type du boss
function gainBoss(i, t) {
  let h = ''; if (!bossBattu()) {
    S.bw = { s: semaine() }; S.or += BPRIX; st('boss'); const b = DRS[BOSS[i].f[0]].t, L = Object.values(C).filter(c => !c.spe && c.rar !== 'ultra' && c.t.includes(b) && aSh(c.k) && (S.sh[c.k] || 0) < c.n), N = L.filter(c => !S.sh[c.k]), c = pick(N.length ? N : L);
    const r = c && gagne(c.k, true); save(); h = `<h3>Boss de la semaine vaincu !</h3><p class="gmon"><span>+ ${nEcu(BPRIX)} écus</span></p>${r ? `<div class="grid">${gainHtml(r, 0)}</div><p><b>${C[r.k].nom} shiny</b> rejoint ta collection.</p>` : ''}`;
  }
  return h + recompense(t, [], false);
}

// ---- page Défis ----
const reste = () => { const d = new Date(), h = Math.ceil((new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) - d) / 36e5); return h > 1 ? `dans ${h} heures` : 'dans moins d’une heure'; };
function defis() {
  D = null; if (!S.types.length) return adv(); exploits(); const L = quetes(), b = BOSS[noBoss()], f = DRS[b.f[0]], j = 8 - (new Date().getDay() || 7), ok = bossBattu(), pr = toutQ(), R = EXPL.filter(e => e.dos || e.pl);
  app.innerHTML = `<div class="page">${head('Défis', '', 'defis')}
  <h3 class="st3">Quêtes du jour</h3><p class="intro">Elles avancent dans tous les modes, même contre l’ordinateur. Nouvelles quêtes ${reste()}.</p>
  <div class="qus">${L.map((q, i) => { const Q = QUETES[q.id], p = qPrete(q); return `<article class="qu ${q.ok ? 'ok' : p ? 'prete' : ''}" style="--c:var(--${q.t || 'n'})"><i class="qic">${Q.type ? `<img src="${im(LEAD[leadsOf(q.t)[0]].id, 'webp')}" alt="">` : IC[Q.ic] || IC.c}</i><div><b>${Q.txt(q.t)}</b><i class="mqj"><i style="width:${q.n / Q.but * 100}%"></i></i><small>${q.ok ? 'Récompense prise' : `${q.n} / ${Q.but}`}</small></div>${q.ok ? `<em>${IC.coche}</em>` : p ? `<button class="btn red" data-x="qprend:${i}">Prendre ${nEcu(QPRIX)}</button>` : `<span class="qg">${nEcu(QPRIX)}${S.qu.ch ? '' : `<button class="btn ico" data-x="qchange:${i}" aria-label="Changer cette quête" title="Changer (une fois par jour)">${IC.hasard}</button>`}</span>`}</article>`; }).join('')}
  <article class="qu bonus ${S.qu.pr ? 'ok' : pr ? 'prete' : ''}">${sachet('tout')}<div><b>Les trois quêtes finies</b><small>${S.qu.pr ? 'Booster ouvert, à demain !' : 'Un booster Le Trésor du royaume offert'}</small></div>${S.qu.pr ? `<em>${IC.coche}</em>` : `<button class="btn ${pr ? 'red' : ''}" data-x="qboost:1" ${pr ? '' : 'disabled'}>${pr ? 'Ouvrir' : `${L.filter(q => q.ok).length} / 3`}</button>`}</article></div>
  <h3 class="st3">Boss de la semaine</h3><section class="suivant bosse" style="--c:var(--${f.t})"><img src="${portrait(b.f[0])}" alt=""><div><p>${ok ? 'Vaincu cette semaine, bravo !' : `Il part dans ${j} ${qPl(j, 'jour')}`}</p><h3>${b.nom}</h3><p><b>${f.nom}</b>, type ${T[f.t].nom}</p><q>${b.dit}</q>${loiHtml(b)}<p class="gmon">${ok ? 'Tu peux le rejouer pour 5 cartes et ' + nEcu(ECUS.victoire) : `<span>${nEcu(BPRIX)} écus</span><span>1 carte ${T[f.t].nom} shiny</span>`}</p><div class="acts"><button class="btn red" data-x="boss:1">Le défier seul</button>${Net.ok ? '<button class="btn" data-x="bossco:1">En coop</button>' : ''}</div>${Net.ok ? `<small>En coop, ${DRS[b.f[1]].nom} vient l’aider. Ton ami rejoint avec le code depuis l’Histoire en coop.</small>` : ''}</div></section>
  <h3 class="st3">Récompenses exclusives</h3><p class="intro">Elles ne s’achètent pas. Tu les choisis ensuite dans ton <button class="lien" data-go="profil">profil</button>.</p><div class="recs">${R.map(e => { const a = S.ex.includes(e.id), v = Math.min(e.v(), e.but); return `<article class="rec ${a ? 'ok' : ''} ${e.pl ? 'large' : ''}"><div style="background-image:url('${recIm(e)}')"></div><b>${e.dos ? DOS[e.dos] : PLEX[e.pl]}</b><small>${e.txt}</small>${a ? '<strong>Gagné</strong>' : `<i class="mqj"><i style="width:${v / e.but * 100}%"></i></i><small>${v}${e.pc ? ' %' : ''} / ${e.but}${e.pc ? ' %' : ''}</small>`}</article>`; }).join('')}</div><div class="acts"><button class="btn" data-go="exploits">Tous les exploits (${S.ex.length} / ${EXPL.length})</button></div></div>`;
}
const redefis = () => { const y = scrollY; defis(); scrollTo(0, y); };

// ---- récompenses de collection ----
const dosIm = k => im(k ? 'dos_' + k : 'dos', 'webp') || im('dos', 'webp'), recIm = e => e.dos ? dosIm(e.dos) : im('ter_' + e.pl, 'webp');
const aDos = k => EXPL.some(e => e.dos === k && S.ex.includes(e.id)), monDos = () => S.dos && aDos(S.dos) ? S.dos : '';
const metDos = () => document.documentElement.style.setProperty('--dos', `url("${dosIm(monDos())}")`);
const dosSt = k => `--dos:url(${dosIm(Object.hasOwn(DOS, k || '') ? k : '')})`;
const nbSh = () => Object.keys(S.sh).filter(k => S.sh[k] > 0).length, bCompl = t => { const b = bilanB(t); return b.tot - b.m; };
const LEGS = Object.values(C).filter(c => c.rar === 'legendaire'), totB = t => Object.values(C).filter(dePaq(t)).length;
const EXCOL = [
  ...[['forge', 'Maître de la Forge', 6], ['terres', 'Grand explorateur', 130], ['foret', 'Gardien du Bois', 3], ['minuit', 'Seigneur de la Nuit', 94], ['arene', 'Champion de l’Arène', 149]].map(([t, nom, img]) => ({ id: 'col_' + t, nom, img, txt: `Trouve toutes les cartes du booster ${PAQS[t].nom}.`, but: totB(t), v: () => bCompl(t), dos: t })),
  { id: 'sh10', nom: 'Chasseur d’étoiles', txt: 'Possède 10 cartes shiny différentes.', img: 'dr30', but: 10, v: nbSh, dos: 'etoile' },
  { id: 'sh50', nom: 'Constellation', txt: 'Possède 50 cartes shiny différentes.', img: 385, but: 50, v: nbSh, pl: 'constellation' },
  { id: 'leg', nom: 'Gardien des légendes', txt: 'Possède toutes les Légendaires.', img: 150, but: LEGS.length, v: () => LEGS.filter(c => S.own[c.k]).length, pl: 'legendes' },
  { id: 'col_temps', nom: 'Maître du temps', img: 344, txt: 'Trouve toutes les cartes du booster Les Brèches du temps, sauf les Ultra légendaires.', but: TEMPS.length - ULTRA.length, v: () => TEMPS.filter(k => S.own[k] && !ULTRA.includes(k)).length },
  { id: 'draft7', nom: 'Roi de la Draft', img: 1023, txt: 'Gagne 7 duels dans une même Draft.', but: 7, v: () => S.st.drmax || 0 },
  { id: 'ultra', nom: 'Hors du temps', img: 1009, txt: 'Trouve une carte Ultra légendaire.', but: 1, v: () => ULTRA.some(k => S.own[k]) ? 1 : 0 },
  { id: 'dex', nom: 'Roi des cartes', txt: 'Possède au moins un exemplaire de chaque carte, sauf les Ultra légendaires.', img: 151, but: totB('tout'), v: () => bCompl('tout'), dos: 'couronne' },
  { id: 'boss4', nom: 'Tueur de géants', txt: 'Bats 4 boss de la semaine.', img: 445, but: 4, v: () => S.st.boss || 0, dos: 'trophee' },
  { id: 'q30', nom: 'Toujours prêt', txt: 'Termine 30 quêtes du jour.', img: 25, but: 30, v: () => S.st.quete || 0, pl: 'fete' }
];
const DEFX = { qprend: i => prendreQ(+i), qchange: i => changeQ(+i), qboost: boosterQ, boss: bossPick, bossco: () => { Co = true; creer(true, 'b' + noBoss()); scrollTo(0, 0); }, dos: k => { S.dos = k && aDos(k) ? k : ''; save(); metDos(); const y = scrollY; profil(); scrollTo(0, y); } };
