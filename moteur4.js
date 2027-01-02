// Table à quatre : chacun pour soi, ou 2 contre 2. On réutilise le moteur à deux : pour chaque coup,
// on fabrique une « vue » entre le joueur et l'adversaire qu'il vise, qui partage les vraies cartes.
if (typeof require !== 'undefined' && typeof E === 'undefined') Object.assign(globalThis, require('./engine.js'));
const PTS = [3, 2, 1, 0], MANCHES4 = 3;
// capacités et pouvoirs qui demandent de choisir un adversaire
const VISE = ['tir', 'triple', 'duel', 'poison', 'berceuse', 'pillage', 'gel', 'charme', 'voix', 'explose', 'espion', 'racket', 'telek', 'dard', 'gaz', 'choc', 'pics', 'seisme', 'eboulement', 'transfert'], VISEFX = ['brule', 'vol', 'vortex', 'foudre', 'lame', 'permu', 'coeurs', 'ame', 'glaciation', 'cauchemar', 'absorbe', 'echange', 'temps', 'formes', 'souffle', 'typhon', 'infini', 'aspire', 'injecte', 'pangee', 'sainte', 'masse'];
const M4 = {
  // js : [{type, lead, cards (liste), nom}] ; duo : les places 0 et 2 jouent contre 1 et 3
  create(js, seed, duo) {
    const G = { seed, uid: 1, round: 1, turn: 0, weather: {}, over: null, hist: [], ev: [], p: [], duo: !!duo };
    for (const d of js) G.p.push({ type: d.type, lead: d.lead, nom: d.nom, used: false, deck: d.cards.map(k => ({ u: G.uid++, k, b: 0, st: [] })), hand: [], disc: [], rows: { c: [], d: [], s: [] }, horn: {}, gems: 2, pts: 0, tot: 0, passed: false, first: true });
    for (const p of G.p) { E.shuffle(G, p.deck); p.hand = p.deck.splice(0, 10); }
    G.turn = Math.floor(E.rnd(G) * 4); return G;
  },
  allie: (G, i) => G.duo ? (i + 2) % 4 : -1,
  rivaux: (G, i) => [1, 2, 3].map(n => (i + n) % 4).filter(j => j !== M4.allie(G, i)),
  camp: (G, i) => E.score(G, i) + (G.duo ? E.score(G, (i + 2) % 4) : 0),
  // le rival le plus haut : cible par défaut
  tete: (G, i) => M4.rivaux(G, i).reduce((a, b) => E.score(G, b) > E.score(G, a) ? b : a),
  vue(G, i, j) { const h = G.hist[G.hist.length - 1]; return { seed: G.seed, uid: G.uid, round: G.round, turn: 0, weather: G.weather, ciel: G.ciel, dist: (G.dist ||= {}), over: null, ev: [], hist: h ? [{ w: h.perd[i] ? 1 : 0 }] : [], p: [G.p[i], G.p[j]], vue: { i, tous: G.p, g: G } }; },
  doitViser(G, i, a) { if (a.t === 'leader') return VISEFX.includes(LEAD[G.p[i].lead].fx); const c = G.p[i].hand.find(c => c.u === a.u), d = c && C[c.k]; return !!d && (!!d.coeur || VISE.includes(d.ab)); },
  canLeader: (G, i) => !G.over && M4.rivaux(G, i).some(j => E.canLeader(M4.vue(G, i, j), 0)),
  cible(G, i, a) { return M4.rivaux(G, i).includes(a.vs) ? a.vs : M4.tete(G, i); },
  legal(G, a) {
    if (G.over || G.fin || !a) return false; const i = G.turn, p = G.p[i]; if (p.passed) return false; if (a.t === 'pass') return true;
    if (a.t === 'play' && G.duo && a.vs === M4.allie(G, i)) { const c = p.hand.find(c => c.u === a.u), b = c && C[c.k].boost; return !!b && !G.p[a.vs].horn[b]; }
    return E.legal(M4.vue(G, i, M4.cible(G, i, a)), a);
  },
  act(G, a) {
    if (!M4.legal(G, a)) return false; const i = G.turn, p = G.p[i], al = M4.allie(G, i); G.ev = [];
    if (a.t === 'pass') { M4.futur(G, i); p.passed = true; G.ev.push({ t: 'pass', i }); for (const j of M4.rivaux(G, i)) E.revele(G, j); }
    else if (a.t === 'play' && G.duo && a.vs === al) {       // un boost offert à son allié
      const [c] = p.hand.splice(p.hand.findIndex(c => c.u === a.u), 1); G.p[al].horn[C[c.k].boost] = 1; p.disc.push(c); G.ev.push({ t: 'play', i, k: c.k, sur: al });
    } else {
      const j = M4.cible(G, i, a), V = M4.vue(G, i, j); E.act(V, a);
      G.seed = V.seed; G.uid = V.uid; G.weather = V.weather; const loin = G.ev;
      G.ev = [...V.ev.map(e => e.i == null ? e : { ...e, i: e.i ? j : i, ...(e.o != null && { o: e.o ? j : i }) }), ...loin]; const e = G.ev.find(e => e.t === 'play' || e.t === 'leader'); if (e && M4.doitViserK(e, p)) e.vs = j;
    }
    G.p.forEach((q, k) => { if (!q.passed && !q.hand.length && !M4.canLeader(G, k)) { M4.futur(G, k); q.passed = true; G.ev.push({ t: 'pass', i: k, vide: 1 }); for (const j of M4.rivaux(G, k)) E.revele(G, j); } });
    if (G.p.every(q => q.passed)) G.fin = true; else do G.turn = (G.turn + 1) % 4; while (G.p[G.turn].passed);
    return true;
  },
  // passer déclenche les Presciences encore en attente, sur le rival le plus haut
  futur(G, i) { const j = M4.tete(G, i), V = M4.vue(G, i, j); E.futur(V, 0, 1); G.seed = V.seed; G.ev.push(...V.ev.map(e => e.i == null ? e : { ...e, i: e.i ? j : i })); },
  doitViserK: (e, p) => e.t === 'leader' ? VISEFX.includes(LEAD[p.lead].fx) : !!C[e.k].coeur || VISE.includes(C[e.k].ab),
  // classement : rang de chaque joueur (0 = premier) ; à égalité, un deck Dragon passe devant
  rangs(s, dr) { return s.map((x, i) => s.filter((y, j) => j !== i && (y > x || y === x && dr[j] && !dr[i])).length); },
  endRound(G) {
    G.fin = false; G.ev = []; const s = G.p.map((_, i) => E.score(G, i)), dr = G.p.map(p => p.type === 'dragon'), e = { t: 'round', n: G.round, s, pas: [] };
    if (G.duo) {
      const q = [s[0] + s[2], s[1] + s[3]], d = [dr[0] || dr[2], dr[1] || dr[3]], w = q[0] > q[1] ? 0 : q[1] > q[0] ? 1 : d[0] !== d[1] ? (d[0] ? 0 : 1) : -1;
      e.q = q; e.w = w; e.gagne = s.map((_, i) => i % 2 === w); e.perd = e.gagne.map(g => !g); G.p.forEach((p, i) => { if (e.perd[i]) p.gems--; });
      const m = [G.p[0].gems <= 0, G.p[1].gems <= 0]; if (m[0] || m[1]) G.over = { eq: m[0] && m[1] ? -1 : m[0] ? 1 : 0 };
    } else {
      e.rang = M4.rangs(s, dr); e.pts = e.rang.map((r, i) => s[i] > 0 ? PTS[r] : 0);   // sans puissance, pas de points
      e.gagne = e.rang.map(r => r === 0); e.perd = e.rang.map(r => r >= 2); G.p.forEach((p, i) => { p.pts += e.pts[i]; p.tot += s[i]; });
      // le total des points décide ; à égalité, la puissance cumulée
      if (G.round >= MANCHES4) G.over = { rang: G.p.map(p => G.p.filter(o => o.pts > p.pts || o.pts === p.pts && o.tot > p.tot).length) };
    }
    G.hist.push({ s, perd: e.perd, gagne: e.gagne, pts: e.pts, w: e.w }); G.ev.push(e); if (G.over) return;
    const tr = G.p.map((p, i) => E.range(G, i, e.gagne[i], e.perd[i], e));
    G.p.forEach((p, i) => {
      if (tr[i] && p.deck.length) { E.draw(G, i, tr[i]); e.pas.push({ i, t: 'tresor' }); }
      if (p.type === 'eau' && e.gagne[i] && p.deck.length) { E.draw(G, i, 1); e.pas.push({ i, t: 'eau' }); }
      if (p.type === 'feu' && e.perd[i]) {                 // le Feu brûle la main du vainqueur
        const V = M4.rivaux(G, i).filter(j => e.gagne[j]).sort((a, b) => s[b] - s[a]), o = V.length && G.p[V[0]], L = o ? o.hand.filter(c => !C[c.k].spe && !C[c.k].hero) : [];
        if (L.length) { const c = L.reduce((a, b) => C[b.k].pow < C[a.k].pow ? b : a); o.hand.splice(o.hand.indexOf(c), 1); o.disc.push(c); e.pas.push({ i, k: c.k, t: 'feu', vs: V[0] }); E.chute(G, V[0], c, x => e.pas.push(x)); }
      }
    });
    G.weather = {}; G.dist = {}; G.round++; E.tour(G);
    const deb = G.duo ? e.w < 0 ? (G.turn + 1) % 4 : (e.w + 2 * (G.round % 2)) % 4 : e.rang.indexOf(0); G.turn = deb;
    G.p.forEach((q, k) => { if (!q.hand.length && !M4.canLeader(G, k)) q.passed = true; });
    if (G.p.every(q => q.passed)) G.fin = true; else while (G.p[G.turn].passed) G.turn = (G.turn + 1) % 4;
  },
  // l'ordinateur raisonne en duel contre le rival le plus haut, en tenant compte des alliés
  ia(G, lv) {
    const i = G.turn, R = M4.rivaux(G, i), j = M4.tete(G, i), dernier = G.duo ? 0 : G.round >= MANCHES4 ? 1 : 2, h = G.hist[G.hist.length - 1];
    const V = { seed: G.seed, uid: G.uid, round: G.round, turn: 0, weather: G.weather, ciel: G.ciel, dist: (G.dist ||= {}), over: null, ev: [], hist: h ? [{ w: h.perd[i] ? 1 : 0 }] : [], bonus: G.duo ? [E.score(G, (i + 2) % 4), E.score(G, (j + 2) % 4)] : [0, 0],
      p: [{ ...G.p[i], gems: dernier || G.p[i].gems }, { ...G.p[j], gems: dernier || G.p[j].gems, passed: R.every(r => G.p[r].passed) }] };
    let a = aiMove(V, lv); if (a.t !== 'pass') a = { ...a, vs: j };
    if (!M4.legal(G, a)) a = { t: 'pass' };
    // chacun pour soi : avant de passer, on regarde si une carte modeste fait gagner une place
    if (a.t === 'pass' && !G.duo && lv > 1 && G.p[i].hand.length > [5, 3, 0][G.round - 1]) {
      const dr = G.p.map(p => p.type === 'dragon'), rg = g => { const s = g.p.map((_, k) => E.score(g, k)); return s[i] > 0 ? M4.rangs(s, dr)[i] : 4; }, r0 = rg(G); let m = null;
      for (const c of G.p[i].hand) { const d = C[c.k]; if (d.spe || d.hero && G.round < MANCHES4 || d.ab === 'espion') continue; const b = { t: 'play', u: c.u, vs: j }; if (!M4.legal(G, b)) continue; const H = JSON.parse(JSON.stringify(G)); M4.act(H, b); const v = (r0 - rg(H)) * 10 - d.pow; if (rg(H) < r0 && (!m || v > m.v)) m = { v, b }; }
      if (m) return m.b;
    }
    return a;
  }
};
if (typeof module !== 'undefined') module.exports = { M4 };
