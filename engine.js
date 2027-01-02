// Moteur : aucune dépendance à la page. Tout est déterministe (graine) et chaque coup
// est un petit objet JSON, pour pouvoir envoyer les coups à un autre joueur plus tard.
if (typeof require !== 'undefined' && typeof C === 'undefined') Object.assign(globalThis, require('./cards.js'));
const RS = ['c', 'd', 's'], EVO_BONUS = 2;
const E = {
  rnd(G) { G.seed = (G.seed + 0x6D2B79F5) | 0; let t = Math.imul(G.seed ^ G.seed >>> 15, 1 | G.seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; },
  shuffle(G, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(E.rnd(G) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
  // decks : [{type, cards:[clés], nom}, ...]
  create(decks, seed) {
    const G = { seed, uid: 1, round: 1, turn: 0, weather: {}, over: null, hist: [], ev: [], p: [] };
    for (const d of decks) G.p.push({ type: d.type, lead: d.lead, nom: d.nom, used: false, deck: d.cards.map(k => ({ u: G.uid++, k, b: 0, st: [] })), hand: [], disc: [], rows: { c: [], d: [], s: [] }, horn: {}, gems: 2, passed: false, first: true });
    for (const p of G.p) { E.shuffle(G, p.deck); p.hand = p.deck.splice(0, 10); }
    G.turn = E.rnd(G) < .5 ? 0 : 1;
    return G;
  },
  // boss de la semaine : sa règle spéciale. L : {ciel, plus, nid (ou), double, main, leader} ; I : les places du boss et de son allié
  // ciel : météo qui ne s'arrête jamais ; les autres ne servent qu'au camp du boss
  loi(G, L, I) { if (L.ciel) G.ciel = L.ciel; for (const i of I) { const p = G.p[i]; p.loi = { ...L }; if (L.main) E.draw(G, i, L.main); } E.tour(G); },
  // début de chaque manche : la règle du boss se remet en place
  tour(G) {
    G.p.forEach((p, i) => { const L = p.loi; if (!L) return; if (L.double) p.horn[L.double] = 1; if (L.leader) p.used = false; if (L.nid) for (const r of RS) if (!L.ou || L.ou.includes(r)) E.jeton(G, i, r, L.nid); });
    E.temps(G);
  },
  temps(G) { if (G.ciel) G.weather[G.ciel] = 1; },
  // Offrande : n Pokémon passent du deck à la défausse, sans Légendaire
  creuse(G, i, n, us) {
    const p = G.p[i], f = c => ({ revenant: 0, terrier: 0, appel: 1, hantise: 2, cortege: 3 })[C[c.k].ab] ?? 4, out = [];
    // us : les cartes choisies par le joueur (Rite Funèbre)
    for (const c of us?.length ? p.deck.filter(c => us.includes(c.u)).sort((a, b) => us.indexOf(a.u) - us.indexOf(b.u)) : p.deck.filter(c => !C[c.k].spe && !C[c.k].hero).sort((a, b) => f(a) - f(b))) { const x = p.deck.indexOf(c); if (out.length >= n || x < 0) continue; p.deck.splice(x, 1); p.disc.push(c); out.push(c); E.chute(G, i, c); }
    return out;
  },
  // c vient de rejoindre la défausse du joueur i : un Revenant en ressort la première fois, Illusion appelle ses copies du deck
  chute(G, i, c, note = e => G.ev.push(e), terrain) {
    const p = G.p[i], ab = C[c.k].ab, L = p.rows[C[c.k].row || 'c'];
    if (ab === 'revenant' && !c.rv) { const x = p.disc.findIndex(o => o.u === c.u); if (x < 0) return; const [o] = p.disc.splice(x, 1); o.rv = 1; L.push(o); note({ t: 'revenant', i, k: o.k, u: o.u }); }
    if (ab === 'terrier' && !terrain) { const x = p.disc.findIndex(o => o.u === c.u); if (x < 0) return; const [o] = p.disc.splice(x, 1); L.push(o); note({ t: 'terrier', i, k: o.k, u: o.u }); }
    if (ab === 'appel') { const M = p.deck.filter(o => o.k === c.k); if (!M.length) return; p.deck = p.deck.filter(o => o.k !== c.k); L.push(...M); note({ t: 'appel', i, k: c.k, n: M.length, U: M.map(o => o.u) }); }
  },
  mulligan(G, i, us) {
    const p = G.p[i], out = [];
    for (const u of us.slice(0, 2)) { const x = p.hand.findIndex(c => c.u === u); if (x < 0 || !p.deck.length) continue; const [c] = p.hand.splice(x, 1); p.hand.push(p.deck.shift()); if (p.type === 'spectre') out.push(c); else p.deck.push(c); }
    E.shuffle(G, p.deck);
    // passif Spectre : les cartes changées rejoignent la défausse
    for (const c of out) { p.disc.push(c); E.chute(G, i, c); }
    return out;
  },
  // Ronflex passe de 2 à 8 en se réveillant, ou à 12 s'il a évolué depuis Goinfrex
  reveil(c) { return c.st.length ? 10 : 6; },
  // Embuscade : quand l'autre camp passe, les cartes cachées du joueur i se retournent. sim : aperçu d'un joueur, on ne dévoile rien
  revele(G, i) { if (!G.sim) for (const r of RS) for (const c of G.p[i].rows[r]) if (c.ca) { c.ca = 0; c.b += 4; G.ev.push({ t: 'embuscade', i, k: c.k, u: c.u }); } },
  rivaux(G, i) { return G.vue ? G.vue.tous.filter((q, x) => x !== G.vue.i && !(G.vue.g.duo && x === (G.vue.i + 2) % 4)) : [G.p[1 - i]]; },
  // fait apparaître n jetons (Larve, Rocher) dans une rangée
  jeton(G, i, r, k, n = 1, b = 0) { const U = []; while (n-- > 0) { const c = { u: G.uid++, k, b, st: [] }; G.p[i].rows[r].push(c); U.push(c.u); } G.ev.push({ t: 'jeton', i, k, rg: r, U }); },
  // Cocon : à terme, l'évolution arrive du deck
  eclore(G, i) { for (const r of RS) for (const c of [...G.p[i].rows[r]]) if (c.ec && !--c.ec) { const D = G.p[i].deck, x = D.findIndex(o => C[o.k].evo === c.k); if (x < 0) { c.b += 3; continue; } const [o] = D.splice(x, 1); G.ev.push({ t: 'eclot', i, k: c.k, k2: o.k }); E.put(G, i, o); } },
  // rangée où se trouve un Pokémon : le passif Vol permet d'en choisir une autre que la sienne
  rang(c) { return c.ro || C[c.k].row; },
  agile(p, k) { return p.type === 'vol' && !C[k].spe && C[k].t.includes('vol') && C[k].ab !== 'espion'; },
  // n doses de poison pour le Pokémon c du joueur i. par : celui qui empoisonne ; à la 3e dose, K.O. (contagion : passif Poison)
  dose(G, i, c, n, par) {
    if (C[c.k].hero || c.ca || !RS.some(r => G.p[i].rows[r].includes(c)) || E.pare(G, i, c)) return;
    n = Math.min(n, 3 - (c.do || 0)); c.do = (c.do || 0) + n; const R = RS.find(r => G.p[i].rows[r].includes(c)), av = E.rowPow(G, i, R)[c.u]; c.b -= 2 * n; G.ev.push({ t: 'dose', i, to: c.u, k: c.k, n: c.do, vr: av - E.rowPow(G, i, R)[c.u] }); if (c.do < 3 && E.base(c) + c.b + (c.e || 0) > 0) return;
    const r = RS.find(r => G.p[i].rows[r].includes(c)), L = G.p[i].rows[r].filter(o => o !== c && !C[o.k].hero); E.kill(G, i, r, c.u);
    if (par?.type === 'poison' && !par.venin && par.deck.length) { par.venin = 1; par.hand.push(par.deck.shift()); G.ev.push({ t: 'venin', i }); }
    if (par?.type === 'poison' && L.length) { G.ev.push({ t: 'contagion', i, rg: r }); for (const o of L) E.dose(G, i, o, 1, par); }
  },
  // y aura-t-il encore une manche après celle-ci ?
  encore(G) { const g = G.vue?.g || G; return g.p.length > 2 && !g.duo ? g.round < 3 : g.p.some(p => p.gems > 1); },
  // Prescience : l'attaque préparée part à la 2e carte jouée ensuite, ou quand on passe (force)
  futur(G, i, force) { for (const r of RS) for (const c of [...G.p[i].rows[r]]) if (c.fu) { c.fu = force ? 0 : c.fu - 1; if (c.fu) continue; const t = E.best(G, 1 - i); if (t) { G.ev.push({ t: 'tir', i, from: c.u, to: t.c.u, k: c.k, k2: t.c.k, n: 5, futur: 1 }); E.hit(G, 1 - i, t, 5); } } },
  // Clairvoyance : prend une des 3 prochaines cartes, et remet le Pokémon le plus faible de la main sous le deck
  vois(G, i, u) { const p = G.p[i], L = p.deck.slice(0, 3); if (!L.length) return; const val = c => C[c.k].spe ? 5 : C[c.k].pow, c = L.find(c => c.u === u) || L.reduce((a, b) => val(b) > val(a) ? b : a); p.deck.splice(p.deck.indexOf(c), 1); p.hand.push(c); E.rend(G, i); },
  rend(G, i) { const p = G.p[i], M = p.hand.filter(c => !C[c.k].spe); if (!M.length) return; const c = M.reduce((a, b) => C[b.k].pow < C[a.k].pow ? b : a); p.hand.splice(p.hand.indexOf(c), 1); p.deck.push(c); G.ev.push({ t: 'rend', i, k: c.k }); },
  // déplace un Pokémon d'une rangée à l'autre, dans son camp
  bouge(G, i, c, r, r2) { const p = G.p[i], x = p.rows[r].indexOf(c); if (x < 0) return false; p.rows[r].splice(x, 1); p.rows[r2].push(c); return true; },
  // adversaire touché par une Riposte : celui d'en face, ou à quatre le rival le plus haut
  face(G, i) { if (G.p.length === 2) return 1 - i; return [0, 1, 2, 3].filter(j => j !== i && !(G.duo && j === (i + 2) % 4)).reduce((a, b) => E.score(G, b) > E.score(G, a) ? b : a); },
  // puissance écrite sur la carte, en tenant compte de sa forme enragée
  base(c) { const d = C[c.k]; return c.rg ? d.rage[c.rg - 1].pow : d.pow; },
  peutRage(c) { const d = C[c.k]; return !!d.rage && d.ab !== 'tetegel' && (c.rg || 0) < d.rage.length; },
  enrage(G, i, c) { if (!E.peutRage(c)) return; c.rg = (c.rg || 0) + 1; G.ev.push({ t: 'rage', i, k: c.k, u: c.u, n: c.rg }); },
  // met une rangée en rage pour toute la manche
  rageRow(G, i, r) { const p = G.p[i]; (p.rage ||= {})[r] = 1; for (const c of p.rows[r]) E.enrage(G, i, c); },
  // rangées où une carte spéciale à choix peut aller
  peutChoix(G, i, k, r) { return k === 'distorsion' ? !G.dist?.[r] : E.peutRow(G.p[i], r); },
  peutRow(p, r) { return !p.rage?.[r] || p.rows[r].some(E.peutRage); },
  rowPow(G, i, r) {
    const p = G.p[i], L = p.rows[r], out = {}, abri = p.type === 'dragon' || !!p.abri?.[r] || L.some(c => C[c.k].ab === 'rempart'), orage = Object.keys(G.weather).length > 0, nh = p.disc.filter(o => C[o.k].ab === 'hantise' && C[o.k].row === r).length, hante = nh && nh + 1;
    for (const c of L) {
      const d = C[c.k]; if (d.hero) { out[c.u] = d.pow + (c.ub || 0) + (d.ab === 'orage' && orage ? 4 : 0); continue; }
      if (c.ca) { out[c.u] = 0; continue; }   // face cachée : ne compte pas encore
      const ba = G.dist?.[r] ? Math.max(1, 11 - E.base(c)) : E.base(c), froid = G.weather[r] && r === 'c' && p.type === 'glace' && d.t.includes('glace'); let v = Math.max(0, ba + c.b);
      if (d.ab === 'sommeil' && p.passed) v += E.reveil(c);
      if (d.ab === 'vengeur') v += Math.min(6, p.disc.filter(o => !C[o.k].spe).length);
      if (d.ab === 'paresse' && c.rac) v += 8;
      if (d.ab === 'royal') v += L.length - 1;
      if (d.ab === 'nuee') v += Math.floor((RS.reduce((s, r) => s + p.rows[r].length, 0) - 1) / 2);
      if (d.ab === 'formation') v += 2 * RS.filter(r => p.rows[r].length).length;
      if (d.ab === 'orage' && orage) v += 4;
      if (d.ab === 'chasse' && G.weather.c) v += 4;
      if (froid) v += 2;   // passif Glace
      if (c.slp) v = Math.ceil(v / 2);
      const gele = G.weather[r] && !abri && d.ab !== 'orage' && !froid && !(r === 'c' && c.rg && d.ab !== 'tetegel'); if (gele) v = Math.min(1, v);   // enragé en Contact : la météo ne compte pas
      if (c.gl) { out[c.u] = Math.min(v, ba); continue; }   // gelé : plus aucun bonus
      if (d.ab === 'lien') v *= L.filter(o => C[o.k].ab === 'lien' && C[o.k].grp === d.grp).length;
      if (d.ab === 'cortege') v *= 1 + p.disc.filter(o => o.k === c.k).length;
      v += L.filter(o => o !== c && C[o.k].ab === 'moral').length + hante;
      if (p.horn[r]) v *= 2;
      if (c.e && !gele) { const e = Math.max(0, c.e + Math.min(0, ba + c.b)); v += c.slp ? Math.floor(e / 2) : e; }   // passif Électrik : ajouté à la fin, jamais multiplié, mais affaibli comme le reste
      out[c.u] = v;
    }
    return out;
  },
  rowSum(G, i, r) { return Object.values(E.rowPow(G, i, r)).reduce((a, b) => a + b, 0); },
  score(G, i) { return RS.reduce((a, r) => a + E.rowSum(G, i, r), 0); },
  toDisc(p, c) { if (C[c.k].jeton) return; for (const s of c.st) p.disc.push({ u: s.u, k: s.k, b: 0, st: [] }); const o = { u: c.u, k: c.k, b: 0, st: [] }; if (c.rv) o.rv = 1; p.disc.push(o); },
  draw(G, i, n) { const p = G.p[i]; while (n-- > 0 && p.deck.length) p.hand.push(p.deck.shift()); },
  // bouclier de Diancie : annule une attaque, puis se brise
  pare(G, i, c) { if (C[c.k].ab === 'altitude' && RS.some(r => G.p[i].rows[r].length === 1 && G.p[i].rows[r][0] === c)) { G.ev.push({ t: 'pare', i, u: c.u, k: c.k, haut: 1 }); return true; } if (Object.keys(G.p[i].inde || {}).some(r => G.p[i].rows[r].includes(c))) { G.ev.push({ t: 'pare', i, u: c.u, k: c.k }); return true; } if (!c.bo && C[c.k].ab === 'tetegel' && !c.rg) { c.rg = 1; G.ev.push({ t: 'degel', i, u: c.u, k: c.k }); return true; } if (!c.bo) return false; c.bo = 0; G.ev.push({ t: 'pare', i, u: c.u, k: c.k }); return true; },
  kill(G, i, r, u) { const p = G.p[i], x = p.rows[r].findIndex(c => c.u === u); if (x < 0 || E.pare(G, i, p.rows[r][x])) return; if (C[p.rows[r][x].k].ab === 'fermete' && !p.rows[r][x].fm) { const c = p.rows[r][x]; c.fm = 1; c.b = 1 - E.base(c); c.e = 0; c.do = 0; G.ev.push({ t: 'fermete', i, k: c.k, u }); return; }
    const [c] = p.rows[r].splice(x, 1);
    if (C[c.k].ab === 'teleport') { for (const s of c.st) p.disc.push({ u: s.u, k: s.k, b: 0, st: [] }); p.hand.push({ u: c.u, k: c.k, b: 0, st: [] }); G.ev.push({ t: 'teleport', i, k: c.k, u }); return; }
    E.toDisc(p, c); G.ev.push({ t: 'ko', i, k: c.k, u, rg: c.rg }); for (const o of [...c.st, c]) E.chute(G, i, o, undefined, 1);
    // Ultra-Boost : le camp d'en face profite de chaque K.O. (les Larves et les Rochers ne comptent pas)
    if (!C[c.k].jeton) for (const z of RS) for (const o of G.p[1 - i].rows[z]) if (C[o.k].ab === 'ultraboost') { if (C[o.k].hero) o.ub = (o.ub || 0) + 2; else o.b += 2; G.ev.push({ t: 'ultraboost', i: 1 - i, k: o.k, u: o.u, n: 2 }); }
    // passif Combat : la chute d'un allié enrage le berserker de la rangée qui y gagne le plus
    if (p.type === 'combat') { const L = p.rows[r].filter(E.peutRage), g = o => C[o.k].rage[o.rg || 0].pow - E.base(o); if (L.length) E.enrage(G, i, L.reduce((a, b) => g(b) > g(a) ? b : a)); }
    if (C[c.k].ab === 'riposte') { const j = E.face(G, i), t = E.best(G, j); if (t) { G.ev.push({ t: 'tir', i, to: t.c.u, k: c.k, k2: t.c.k, n: 6 }); E.hit(G, j, t, 6); } }
  },
  // ---- charme : au 2e cœur, le Pokémon change de camp ----
  charmables(G, i) { return RS.flatMap(r => { const P = E.rowPow(G, i, r); return G.p[i].rows[r].filter(c => !C[c.k].hero && !c.ca).map(c => ({ c, r, v: P[c.u] })); }).sort((a, b) => b.v - a.v || a.c.u - b.c.u); },
  coeur(G, i, u, from, n = 1) {
    const o = G.p[1 - i], p = G.p[i], r = RS.find(r => o.rows[r].some(c => c.u === u)); if (!r) return;
    const x = o.rows[r].findIndex(c => c.u === u), c = o.rows[r][x]; if (E.pare(G, 1 - i, c)) return; c.co = (c.co || 0) + n;
    G.ev.push({ t: 'coeur', i, from, to: u, k: c.k, rg: c.rg, n: c.co }); if (c.co < 2) return;
    o.rows[r].splice(x, 1); c.co = 0; c.slp = 0; if (p.type === 'fee') { c.b += 2; c.ch = 1; } p.rows[r].push(c); G.ev.push({ t: 'charme', i, u, k: c.k, rg: c.rg });
  },
  revivable(p) { return p.disc.filter(c => !C[c.k].spe && !C[c.k].hero); },
  // le plus puissant (hors Légendaire) dans ces rangées du joueur i : {c, r, v} ou null
  best(G, i, rows = RS) { let o = null; for (const r of rows) { const P = E.rowPow(G, i, r); for (const c of G.p[i].rows[r]) if (!C[c.k].hero && !c.ca && (!o || P[c.u] > o.v)) o = { c, r, v: P[c.u] }; } return o; },
  // inflige n dégâts ; K.O. à 0
  // et note dans l'événement la vraie perte à l'écran (vr) : un Pokémon doublé perd le double. pv : paré, ko : mis K.O.
  hit(G, i, t, n) {
    const e = G.ev.findLast(e => e.to === t.c.u || ['seisme', 'ruse'].includes(e.t) && e.o === i), L = G.p[i].rows[t.r], v = E.rowPow(G, i, t.r)[t.c.u], P = E.frappe(G, i, t, n), ici = L.includes(t.c), vr = v - (ici ? E.rowPow(G, i, t.r)[t.c.u] : 0);
    if (!e) return; if (e.t === 'seisme' || e.t === 'ruse') return void (e.L ||= []).push([t.c.u, vr]); e.vr = vr; if (P) e.pv = 1; if (!ici) e.ko = 1;
  },
  frappe(G, i, t, n) { if (E.pare(G, i, t.c)) return true; const ar = Math.min(n, t.c.ar || 0); if (ar) { t.c.ar -= ar; n -= ar; if (!n) return; } t.c.b -= n; if (E.base(t.c) + t.c.b + (t.c.e || 0) <= 0) E.kill(G, i, t.r, t.c.u); },
  // capacités qui visent l'adversaire dès la pose
  strike(G, i, c) {
    if (C[c.k].ab === 'triple') {
      const all = RS.flatMap(r => { const P = E.rowPow(G, 1 - i, r); return G.p[1 - i].rows[r].filter(x => !C[x.k].hero && !x.ca).map(x => ({ c: x, r, v: P[x.u] })); }).sort((a, b) => b.v - a.v || a.c.u - b.c.u).slice(0, 3);
      for (const t of all) { G.ev.push({ t: 'tir', i, from: c.u, to: t.c.u, k: c.k, k2: t.c.k, n: 2 }); E.hit(G, 1 - i, t, 2); }
      return;
    }
    const d = C[c.k], o = 1 - i, R = E.rang(c), t = d.ab === 'choc' ? E.charmables(G, o).sort((a, b) => (b.c.do || 0) - (a.c.do || 0))[0] : E.best(G, o, d.ab === 'tir' ? RS : [R]); if (!t) return;
    const ev = { t: d.ab, i, from: c.u, to: t.c.u, k: c.k, k2: t.c.k };
    if (d.ab === 'tir') { G.ev.push({ ...ev, n: 3 }); E.hit(G, o, t, 3); }
    if (d.ab === 'poison') { G.ev.push(ev); if (!E.pare(G, o, t.c)) t.c.psn = G.vue ? G.vue.i + 1 : 1; }
    if (d.ab === 'berceuse') { G.ev.push(ev); if (!E.pare(G, o, t.c)) t.c.slp = 1; }
    if (d.ab === 'gel') { G.ev.push(ev); if (!E.pare(G, o, t.c)) t.c.gl = 1; }
    if (d.ab === 'telek') {
      G.ev.push({ ...ev, n: 2 }); if (t.c.bo || Object.keys(G.p[o].inde || {}).includes(t.r)) return E.pare(G, o, t.c); E.hit(G, o, t, 2); if (!G.p[o].rows[t.r].includes(t.c)) return;
      // la rangée où son camp vaut le moins ; à égalité, la première
      let m = null; for (const r of RS) if (r !== t.r && !G.p[o].inde?.[r]) { E.bouge(G, o, t.c, t.r, r); const v = E.score(G, o); E.bouge(G, o, t.c, r, t.r); if (!m || v < m.v) m = { r, v }; }
      if (m) { E.bouge(G, o, t.c, t.r, m.r); G.ev[G.ev.findLastIndex(e => e.t === 'telek')].rg = m.r; }
    }
    if (d.ab === 'dard') E.dose(G, o, t.c, 1, G.p[i]);
    if (d.ab === 'gaz') for (const x of G.p[o].rows[R].filter(x => !C[x.k].hero && !x.ca)) E.dose(G, o, x, 1, G.p[i]);
    if (d.ab === 'choc') { const n = 2 + 3 * (t.c.do || 0); G.ev.push({ ...ev, t: 'tir', n, an: 'choc' }); E.hit(G, o, t, n); }
    if (d.ab === 'seisme') { G.ev.push({ t: 'seisme', i, k: c.k, rg: R, o }); for (const x of G.p[o].rows[R].filter(x => !C[x.k].hero && !x.ca && !C[x.k].t.includes('vol') && !C[x.k].prevu?.includes('vol'))) E.hit(G, o, { c: x, r: R }, 2); }
    if (d.ab === 'eboulement') { const n = 1 + G.p[i].rows[R].length; G.ev.push({ ...ev, t: 'tir', n, an: 'eboulement' }); E.hit(G, o, t, n); }
    if (d.ab === 'pillage') { G.ev.push({ ...ev, n: 2 }); c.b += 2; E.hit(G, o, t, 2); }
    if (d.ab === 'duel') { const v = E.rowPow(G, i, R)[c.u]; G.ev.push(ev); if (v >= t.v) E.kill(G, o, t.r, t.c.u); if (v <= t.v) E.kill(G, i, R, c.u); }
  },
  // pose un Pokémon sur le terrain et applique sa capacité
  put(G, i, c, target, quiet, row) {
    const d = C[c.k], p = G.p[i], side = d.ab === 'espion' ? 1 - i : i, q = G.p[side], R = row && E.agile(p, c.k) ? row : d.row; if (R !== d.row) c.ro = R;
    if (side === i && d.evo) {
      // s'il y a plusieurs pré-évolutions sur le terrain, c'est la plus forte qui évolue
      let r = null, x = -1; for (const z of RS) p.rows[z].forEach((o, y) => { if (o.k === d.evo && (x < 0 || o.b > p.rows[r][x].b)) { r = z; x = y; } });
      if (x >= 0) { const [o] = p.rows[r].splice(x, 1); c.b = d.ab === 'sommeil' ? 0 : E.base(o) + o.b + EVO_BONUS; c.e = o.e || 0; c.st = [...o.st, { u: o.u, k: o.k }]; G.ev.push({ t: 'evo', i, k: c.k, de: o.k, from: c.u }); }
      // Assemblage : la pré-évolution vient du deck, ou sinon de la main
      else if (d.ab === 'assemblage' && (p.deck.some(o => o.k === d.evo) || p.hand.some(o => o.k === d.evo))) { const z = p.deck.some(o => o.k === d.evo) ? p.deck : p.hand, [o] = z.splice(z.findIndex(o => o.k === d.evo), 1); c.b = C[o.k].pow + EVO_BONUS; c.st = [{ u: o.u, k: o.k }]; G.ev.push({ t: 'evo', i, k: c.k, de: o.k, from: c.u }); }
      // pré-évolution espionne partie chez l'adversaire : elle quitte son camp, et l'évolution gagne seulement le bonus
      else if (C[d.evo].ab === 'espion') {
        espion: for (const w of G.vue ? G.vue.tous.filter(q => q !== p) : [G.p[1 - i]]) for (const z of RS) { const y = w.rows[z].findIndex(o => o.k === d.evo && (!G.vue || o.par === G.vue.i)); if (y >= 0) { const [o] = w.rows[z].splice(y, 1); c.b = EVO_BONUS; c.st = [{ u: o.u, k: o.k }]; G.ev.push({ t: 'evo', i, k: c.k, de: o.k, from: c.u, esp: o.u }); break espion; } }
      }
    }
    // un Légendaire qui évolue garde la puissance reçue à part (ub) : ensuite, plus rien ne la change
    if (d.hero && d.evo && c.st?.length) { c.ub = Math.max(0, c.b + (c.e || 0)); c.b = c.e = 0; }
    if (p.loi?.plus && side === i && !d.hero) c.b += p.loi.plus;
    if (p.type === 'elek' && (p.first || p.charge) && !d.hero && side === i) { const n = (p.first ? 5 : 0) + (p.charge ? 5 : 0), ch = !!p.charge; if (ch) p.charge--; c.e = (c.e || 0) + n; G.ev.push({ t: 'statik', i, k: c.k, u: c.u, n, ch }); }
    if (p.type === 'dragon' && side === i && !d.hero && d.t.includes('dragon') && !p.drac) { p.drac = 1; c.b += 3; G.ev.push({ t: 'fierte', i, k: c.k, u: c.u }); }
    if (p.type === 'acier' && p.first && !d.hero && side === i) { c.bo = 1; c.b += 3; G.ev.push({ t: 'blinde', i, k: c.k, u: c.u, n: 3 }); }
    if (side === i && (d.ab === 'elan' && p.first || d.ab === 'revanche' && G.hist.length && G.hist[G.hist.length - 1].w !== i)) { const n = 4; c.b += n; G.ev.push({ t: d.ab, i, k: c.k, u: c.u, n }); }
    // Passé, Futur et Patience. Un Légendaire garde son bonus à part (ub), car il ignore tous les autres
    { const n = side !== i ? 0 : d.ab === 'ancien' ? p.hand.length <= 4 ? 4 : 0 : d.ab === 'avenir' ? p.hand.length >= 7 ? 4 : 0 : d.ab === 'patience' ? 3 * (G.round - 1) : 0; if (n) { if (d.hero) c.ub = n; else c.b += n; G.ev.push({ t: d.ab, i, k: c.k, u: c.u, n }); } }
    // passif Psy : le premier Pokémon posé en face à chaque manche perd 5
    if (side === i && !d.hero) for (const q of E.rivaux(G, i)) if (q.type === 'psy' && (q.premo || 0) < 2) { q.premo = (q.premo || 0) + 1; c.b -= 5; G.ev.push({ t: 'premo', i, k: c.k, u: c.u }); }
    if (d.ab === 'futur') c.fu = 2;
    p.first = false;
    if (d.ab === 'copie') { let m = 0; for (const z of G.vue?.tous || G.p) for (const r of RS) for (const x of z.rows[r]) if (!C[x.k].hero && !x.ca) m = Math.max(m, E.base(x) + x.b); if (m > d.pow + c.b) { c.b = m - d.pow; G.ev.push({ t: 'copie', i, from: c.u, k: c.k }); } }
    if (G.vue && side !== i) c.par = G.vue.i;
    if (d.ab === 'armure' && !d.hero) c.ar = 4;
    if (d.ab === 'embuscade' && E.rivaux(G, i).some(o => !o.passed)) { c.ca = 1; G.ev = G.ev.filter(e => e.from !== c.u && e.u !== c.u); G.ev.push({ t: 'cache', i, u: c.u }); }
    if (side === i) p.der = c.u;
    if (side === i && !d.hero && p.envol) c.b += 4;
    // passif Vol : +2 dans une rangée vide
    if (side === i && !d.hero && p.type === 'vol' && d.t.includes('vol') && !p.rows[R].length && d.ab !== 'enfoui') { c.b += 2; G.ev.push({ t: 'vent', i, k: c.k, u: c.u }); }
    // Enfoui : sous terre jusqu'à la manche suivante
    if (d.ab === 'enfoui' && E.encore(G)) { (p.sous ||= []).push(c); G.ev.push({ t: 'enfoui', i, k: c.k, u: c.u }); return; }
    // Sables Mouvants et Pics Toxik de la rangée d'en face
    const pieges = side === i && !d.hero ? E.rivaux(G, i) : []; for (const z of pieges) { const n = z.rows[R].filter(o => C[o.k].ab === 'mouvant').length; if (n) { c.b -= 3 * n; G.ev.push({ t: 'mouvant', i, k: c.k, u: c.u, n: 3 * n }); } }
    q.rows[R].push(c); if (q.gel?.[R] && !d.hero) c.gl = 1;   // rangée gelée par Regice
    if (['tir', 'triple', 'duel', 'poison', 'berceuse', 'pillage', 'gel', 'telek', 'dard', 'gaz', 'choc', 'seisme', 'eboulement'].includes(d.ab)) E.strike(G, i, c);
    if (d.ab === 'charme') { const L = E.charmables(G, 1 - i), t = L.find(z => z.c.u === target) || L.find(z => z.c.co) || L[0]; if (t) E.coeur(G, i, t.c.u, c.u); }
    if (d.ab === 'voix') for (const u of G.p[1 - i].rows[R].filter(z => !C[z.k].hero).map(z => z.u)) E.coeur(G, i, u, c.u);
    if (d.rage && q.rage?.[R]) E.enrage(G, side, c);
    if (d.ab === 'alerte') { const n = G.weather.c ? 1 : 0; if (n) E.draw(G, i, 1); G.weather.c = 1; G.ev.push({ t: 'alerte', i, k: c.k, n }); }
    if (d.ab === 'voile') { const n = G.weather.d ? 1 : 0; if (n) E.draw(G, i, 1); G.weather.d = 1; G.ev.push({ t: 'voile', i, k: c.k, n }); }
    if (d.ab === 'tempete') { const n = G.weather.s ? 1 : 0; if (n) E.draw(G, i, 1); G.weather.s = 1; G.ev.push({ t: 'tempete', i, k: c.k, n }); }
    if (d.ab === 'transfert') { let n = 1; for (const z of RS) for (const o of p.rows[z]) if (o.do) { n += o.do; o.b += 2 * o.do; o.do = 0; } const t = E.best(G, 1 - i); G.ev.push({ t: 'transfert', i, k: c.k, n }); if (t) E.dose(G, 1 - i, t.c, n, p); }
    // un Légendaire ne craint rien : il donne son armure à un autre
    if (d.ab === 'armure' && d.hero) { const t = E.charmables(G, i).find(t => t.c !== c); if (t) { t.c.ar = (t.c.ar || 0) + 4; G.ev.push({ t: 'garde', i, k: c.k, from: c.u, to: t.c.u, k2: t.c.k }); } }
    if (d.ab === 'forge') { const t = E.charmables(G, i).find(t => t.c !== c); if (t) { const n = t.c.bo || t.c.ar ? 5 : 3; t.c.b += n; G.ev.push({ t: 'forge', i, k: c.k, from: c.u, to: t.c.u, k2: t.c.k, n }); } }
    if (d.ab === 'racket') {
      const o = G.p[1 - i], M = p.hand.filter(x => !C[x.k].spe);
      if (o.hand.length && M.length) { const don = M.reduce((a, b) => C[b.k].pow < C[a.k].pow ? b : a), [pris] = o.hand.splice(Math.floor(E.rnd(G) * o.hand.length), 1); p.hand.splice(p.hand.indexOf(don), 1, pris); o.hand.push(don); G.ev.push({ t: 'racket', i, o: 1 - i, k: c.k, k2: pris.k, k3: don.k }); }
    }
    if (d.ab === 'vision') E.vois(G, i, target);
    // passif Poison : chaque Pokémon Poison posé donne 1 dose au plus fort de l'adversaire
    if (p.type === 'poison' && side === i && d.t.includes('poison')) { const t = E.best(G, 1 - i); if (t) E.dose(G, 1 - i, t.c, 1, p); }
    if (d.ab === 'cocon') c.ec = 2;
    if (d.ab === 'gourdin') for (const z of RS) E.jeton(G, i, z, 'rocher');
    else if (d.ab === 'rocher') E.jeton(G, i, R, 'rocher');
    // passif Roche : le premier Pokémon Roche d'une rangée y dresse un Rocher
    else if (side === i && p.type === 'roche' && d.t.includes('roche') && !p.rows[R].some(o => o.k === 'rocher')) E.jeton(G, i, R, 'rocher');
    if (side === i) { const n = (p.type === 'insecte' && d.t.includes('insecte') && !d.hero ? 1 : 0) + (d.ab === 'ponte' ? 1 : 0); if (n) E.jeton(G, i, R, 'larve', n); }
    if (d.ab === 'ordre') { const L = E.charmables(G, i).filter(t => t.c !== c && t.v <= 4); for (const n of [2, 1]) { const M = L.filter(t => !!C[t.c.k].jeton === (n < 2)); for (const t of M) t.c.b += n; if (M.length) G.ev.push({ t: 'ordre', i, k: c.k, U: M.map(t => t.c.u), n }); } }
    if (d.ab === 'bourrasque') { const n = Object.keys(G.weather).length; if (n) { for (const r in G.weather) delete G.weather[r]; if (d.hero) c.ub = (c.ub || 0) + 4 * n; else c.b += 4 * n; G.ev.push({ t: 'bourrasque', i, k: c.k, u: c.u, n: 4 * n }); } }
    if (d.ab === 'pics') { const o = G.p[1 - i]; (o.pics ||= {})[R] = i; G.ev.push({ t: 'pics', i, k: c.k, rg: R }); if (G.vue) o.pics[R] = G.vue.i; }
    if (d.ab === 'fouille') { const x = p.disc.findLastIndex(o => C[o.k].spe && o.k !== 'rappel'); if (x >= 0) { const [o] = p.disc.splice(x, 1); p.hand.push(o); G.ev.push({ t: 'fouille', i, k: c.k, k2: o.k }); } }
    if (side === i && !d.hero && p.pics?.[R] != null) { const z = (G.vue?.tous || G.p)[p.pics[R]]; delete p.pics[R]; G.ev.push({ t: 'piege', i, k: c.k, u: c.u }); E.dose(G, i, c, 2, z); }
    if (d.ab === 'cri') for (const o of p.rows[R]) E.enrage(G, i, o);
    if (d.ab === 'espion') {
      E.draw(G, i, 2); G.ev.push({ t: 'espion', i, k: c.k });
      // passif Ténèbres : l'espion fait 2 dégâts à toute la rangée où il arrive, lui compris
      if (p.type === 'tenebres') { G.ev.push({ t: 'ruse', i, k: c.k, rg: R, o: 1 - i }); for (const x of q.rows[R].filter(x => !C[x.k].hero && !x.ca)) E.hit(G, 1 - i, { c: x, r: R }, 2); }
    }
    if (d.ab === 'offrande') { const L = E.creuse(G, i, 3); if (L.length) G.ev.push({ t: 'offrande', i, k: c.k, n: L.length, L: L.map(o => o.k) }); }
    if (d.ab === 'ralli') { const z = p.deck.some(o => o.k === d.ral) ? p.deck : p.hand, x = z.findIndex(o => o.k === d.ral); if (x >= 0) { const [o] = z.splice(x, 1); G.ev.push({ t: 'ralli', i, k: c.k, k2: o.k, from: c.u, to2: o.u }); E.put(G, i, o); } }
    if (d.ab === 'trio') { const L = RS.flatMap(r => p.rows[r]).map(o => o.k); if (L.includes('722') && L.includes('723') && !L.includes('archeduc')) { const o = { u: G.uid++, k: 'archeduc', b: 0, st: [] }; G.ev.push({ t: 'trio', i, k: o.k, u: o.u }); E.put(G, i, o); } }
    if (d.ab === 'horde' && !quiet) {
      let n = 0;
      const M = []; for (const z of [p.hand, p.deck]) for (let x = z.length - 1; x >= 0; x--) if (z[x].k === c.k) M.push(...z.splice(x, 1));
      for (const o of M) { E.put(G, i, o, null, true); n++; }
      if (n) G.ev.push({ t: 'horde', i, k: c.k, n: n + 1 });
    }
    if (d.ab === 'explose' && E.rowSum(G, 1 - i, 'c') >= 10) E.burn(G, [[1 - i, 'c']]);
    if (d.ab === 'soin') {
      const L = E.revivable(p); if (!L.length) return;
      const o = L.find(o => o.u === target) || L.reduce((a, b) => C[b.k].pow > C[a.k].pow ? b : a);
      p.disc.splice(p.disc.indexOf(o), 1); G.ev.push({ t: 'soin', i, k: o.k, from: o.u }); E.put(G, i, o);
    }
  },
  burn(G, zones) {
    let m = 0, L = [];
    for (const [i, r] of zones) { const P = E.rowPow(G, i, r); for (const c of G.p[i].rows[r]) if (!C[c.k].hero && !c.ca) { if (P[c.u] > m) { m = P[c.u]; L = []; } if (P[c.u] === m) L.push([i, r, c.u]); } }
    for (const [i, r, u] of L) E.kill(G, i, r, u);
    return L.length;
  },
  canLeader(G, i) {
    const p = G.p[i]; if (p.used) return false;
    const L = LEAD[p.lead], all = j => RS.some(r => G.p[j].rows[r].some(c => !C[c.k].hero && !c.ca));
    if (L.fx === 'brule') return all(1 - i);
    if (['victoire', 'diamant', 'ascension'].includes(L.fx)) return all(i);
    if (['vortex', 'foudre', 'lame'].includes(L.fx)) return all(1 - i);
    if (L.fx === 'permu') return all(i) && E.renforce(G, 1 - i) > 0;
    if (L.fx === 'masque') return RS.some(r => E.peutLead(G, i, r));
    if (L.fx === 'charge') return !p.charge && p.hand.some(c => !C[c.k].spe);
    if (L.fx === 'pioche') return p.deck.length > 0;
    if (L.fx === 'reprise') return E.revivable(p).length > 0;
    if (L.fx === 'vol') return E.revivable(G.p[1 - i]).length > 0;
    if (L.fx === 'rage') return RS.some(r => E.peutLead(G, i, r));
    if (L.fx === 'fureur') return RS.some(r => p.rows[r].some(E.peutRage));
    if (L.fx === 'reviens') return E.revivable(p).length > 0;
    if (L.fx === 'coeurs') return all(1 - i);
    if (L.fx === 'ame') return E.leadPick(G, i).length > 0;
    if (L.fx === 'rayon') return E.petits(p).length > 0;
    if (L.fx === 'funebre') return E.funebre(p).length > 1 && p.deck.length > 0;
    if (L.fx === 'trou') return p.deck.length > 0;
    if (L.fx === 'blizzard') return !G.weather.c;
    if (L.fx === 'lance') return p.rows.c.some(c => !C[c.k].hero);
    if (L.fx === 'glaciation') return RS.some(r => E.peutLead(G, i, r));
    if (L.fx === 'cauchemar' || L.fx === 'egide' || L.fx === 'indes' || L.fx === 'formes' || L.fx === 'distord' || L.fx === 'souffle' || L.fx === 'typhon' || L.fx === 'fertile') return RS.some(r => E.peutLead(G, i, r));
    if (L.fx === 'absorbe') return E.charmables(G, i).length > 0 && all(1 - i);
    if (['essaim', 'cellules'].includes(L.fx)) return all(i);
    if (L.fx === 'muraille' || L.fx === 'couvee') return true;
    if (L.fx === 'papillon') return E.charmables(G, i).some(t => t.v <= 4);
    if (L.fx === 'sainte') return all(1 - i);
    if (L.fx === 'masse') return all(i) && all(1 - i);
    if (L.fx === 'pile') return RS.some(r => E.peutLead(G, i, r));
    if (L.fx === 'envol') return !p.envol && p.hand.some(c => !C[c.k].spe);
    if (L.fx === 'infini' || L.fx === 'pangee') return all(1 - i);
    if (L.fx === 'aspire') return all(i) && RS.some(r => G.p[1 - i].rows[r].some(c => c.do));
    if (L.fx === 'injecte') return E.leadPick(G, i).length > 0;
    if (L.fx === 'echange') return E.leadPick(G, i).length > 0;
    if (L.fx === 'temps') return !!E.dernier(G, i);
    if (L.fx === 'gel') return !(G.weather.c && G.weather.d);
    return false;
  },
  // Hurle-Temps : le dernier Pokémon posé par l'adversaire dans son camp, s'il y est encore
  dernier(G, i) { const o = G.p[1 - i]; for (const r of RS) { const c = o.rows[r].find(c => c.u === o.der); if (c) return C[c.k].hero ? null : { c, r }; } return null; },
  petits(p) { return E.revivable(p).filter(c => C[c.k].pow <= 5).sort((a, b) => C[b.k].pow - C[a.k].pow || a.u - b.u).slice(0, 2); },
  // Chevauchée Funèbre : les 2 Pokémon de la main à défausser
  funebre(p) { const f = c => ({ revenant: 0, terrier: 0, appel: p.deck.some(o => o.k === c.k) ? 0 : 3, hantise: 1, cortege: 2 })[C[c.k].ab] ?? 3; return p.hand.filter(c => !C[c.k].spe && !C[c.k].hero).sort((a, b) => f(a) - f(b) || C[a.k].pow - C[b.k].pow || a.u - b.u).slice(0, 2); },
  // rangées que le leader peut viser, quand il en fait choisir une
  peutLead(G, i, r) { const p = G.p[i], o = G.p[1 - i], fx = LEAD[p.lead].fx, v = q => RS.some(r => q.rows[r].some(c => !C[c.k].hero && !c.ca));
    if (fx === 'pile') return p.rows[r].filter(c => !C[c.k].hero).length > 1;
    if (fx === 'formes') return r === 'c' ? !!o && v(o) : r === 'd' ? p.deck.length > 0 : v(p); if (fx === 'distord') return !G.dist?.[r] && (p.rows[r].length > 0 || !!o && o.rows[r].length > 0); if (fx === 'fertile') return !p.fert?.[r] && p.rows[r].some(c => !C[c.k].hero); if (fx === 'souffle' || fx === 'typhon') return !!o && o.rows[r].some(c => !C[c.k].hero && !c.ca);
    if (LEAD[p.lead].fx === 'cauchemar') return !!o && o.rows[r].some(c => !C[c.k].hero && !c.ca && !c.slp); if (LEAD[p.lead].fx === 'glaciation') return !!o && !o.gel?.[r] && o.rows[r].some(c => !C[c.k].hero && !c.gl); return LEAD[p.lead].fx === 'rage' ? E.peutRow(p, r) : p.rows[r].some(c => !C[c.k].hero); },
  // bonus du Pokémon le plus renforcé d'un camp
  renforce(G, i) { return Math.max(0, ...RS.flatMap(r => G.p[i].rows[r].filter(c => !C[c.k].hero && !c.ca).map(c => c.b))); },
  // défausse dans laquelle le leader fait choisir une carte (ou null)
  leadPick(G, i) { const f = LEAD[G.p[i].lead].fx; return f === 'reprise' || f === 'reviens' ? E.revivable(G.p[i]) : f === 'fureur' ? RS.flatMap(r => G.p[i].rows[r]).filter(E.peutRage) : f === 'vol' ? E.revivable(G.p[1 - i]) : f === 'lame' || f === 'injecte' ? E.charmables(G, 1 - i).map(z => z.c) : f === 'echange' ? E.charmables(G, i).length ? E.charmables(G, 1 - i).filter(z => z.v <= 8).map(z => z.c) : [] : f === 'ame' ? E.charmables(G, 1 - i).filter(z => z.v <= 6).map(z => z.c) : null; },
  legal(G, a) {
    const p = G.p[G.turn]; if (G.over || G.fin) return false;
    if (a.t === 'pass') return true;
    if (a.t === 'leader') return E.canLeader(G, G.turn) && (!E.leadPick(G, G.turn) || E.leadPick(G, G.turn).some(c => c.u === a.target)) && (!LEAD[p.lead].rang || RS.includes(a.row) && E.peutLead(G, G.turn, a.row));
    const c = p.hand.find(c => c.u === a.u); if (!c) return false;
    if (a.row && !C[c.k].choix && !C[c.k].spe && !(RS.includes(a.row) && (a.row === C[c.k].row || E.agile(p, c.k)))) return false;
    if (C[c.k].choix) return RS.includes(a.row) && E.peutChoix(G, G.turn, c.k, a.row);
    if (C[c.k].coeur) return E.charmables(G, 1 - G.turn).some(z => z.c.u === a.target);
    if (C[c.k].boost) return !p.horn[C[c.k].boost];
    if (c.k === 'rite') return p.deck.length > 0;
    if (c.k === 'rappel') return RS.some(r => p.rows[r].some(o => o.u === a.target && !C[o.k].hero && !C[o.k].jeton));
    return true;
  },
  act(G, a) {
    if (!E.legal(G, a)) return false;
    const i = G.turn, p = G.p[i]; G.ev = [];
    if (a.t === 'pass') { p.passed = true; E.futur(G, i, 1); G.ev.push({ t: 'pass', i }); E.revele(G, 1 - i); }
    else {
      // effets qui durent : le poison ronge, l'appétit grandit
      for (const r of RS) { for (const q of G.vue ? G.vue.tous : [G.p[1 - i]]) for (const c of q.rows[r]) if ((G.vue ? c.psn === G.vue.i + 1 : c.psn) && E.base(c) + c.b + (c.e || 0) > 1) c.ar ? c.ar-- : c.b--; if (a.t === 'play') for (const c of p.rows[r]) { if (C[c.k].ab === 'appetit') c.b++; if (p.fert?.[r] && !C[c.k].hero && !c.ca) c.b++; } }
      if (a.t === 'play') { E.futur(G, i); E.eclore(G, i); for (const q of E.rivaux(G, i)) for (const r of RS) for (const c of q.rows[r]) if (C[c.k].ab === 'sediment' && !c.ca) c.b++; }
    }
    if (a.t === 'leader') {
      p.used = true; G.ev.push({ t: 'leader', i });
      const L = LEAD[p.lead], o = G.p[1 - i];
      if (L.fx === 'brule') E.burn(G, RS.map(r => [1 - i, r]));
      const miens = () => E.charmables(G, i), siens = () => E.charmables(G, 1 - i), touche = (t, n) => { G.ev.push({ t: 'tir', i, to: t.c.u, k2: t.c.k, n, lead: L.fx }); E.hit(G, 1 - i, t, n); };
      if (L.fx === 'victoire') { const h = G.hist[G.hist.length - 1]; for (const t of miens()) t.c.b += h && h.w !== i ? 4 : 2; }
      if (L.fx === 'vortex') { const nb = r => o.rows[r].filter(c => !C[c.k].hero).length * 1000 + E.rowSum(G, 1 - i, r), r = RS.reduce((a, b) => nb(b) > nb(a) ? b : a); for (const t of siens().filter(t => t.r === r)) touche(t, 3); }
      if (L.fx === 'foudre') for (let n = 0; n < 3; n++) { const S = siens(); if (S.length) touche(S[Math.floor(E.rnd(G) * S.length)], 3); }
      if (L.fx === 'lame') touche(siens().find(t => t.c.u === a.target), 6);
      if (L.fx === 'permu') { const v = siens().reduce((a, b) => b.c.b > a.c.b ? b : a), m = miens()[0], n = Math.min(8, v.c.b); if (!E.pare(G, 1 - i, v.c)) { v.c.b -= n; m.c.b += n; G.ev.push({ t: 'permu', i, from: v.c.u, to: m.c.u, n }); } }
      if (L.fx === 'masque') { (p.abri ||= {})[a.row] = 1; for (const t of miens()) if (t.r === a.row) t.c.b += 2; }
      if (L.fx === 'charge') p.charge = 2;
      if (L.fx === 'formes') { if (a.row === 'c') touche(siens()[0], 7); if (a.row === 'd') { E.draw(G, i, 2); E.rend(G, i); } if (a.row === 's') for (const t of miens().slice(0, 3)) { t.c.b += 2; t.c.bo = 1; } }
      if (L.fx === 'distord') { (G.dist ||= {})[a.row] = 1; G.ev.push({ t: 'distord', i, rg: a.row }); const t = E.best(G, i, [a.row]); if (t) t.c.b += 6; }
      if (L.fx === 'souffle') { const r2 = { c: 'd', d: 's', s: 'c' }[a.row]; for (const c of o.rows[a.row].filter(c => !C[c.k].hero && !c.ca)) { if (E.pare(G, 1 - i, c)) continue; G.ev.push({ t: 'telek', i, to: c.u, k2: c.k, rg: r2, vent: 1 }); E.hit(G, 1 - i, { c, r: a.row }, 3); E.bouge(G, 1 - i, c, a.row, r2); } }
      if (L.fx === 'typhon') { const T0 = siens().filter(t => t.r === a.row), n = Math.min(4, o.rows[a.row].length); for (const t of T0) touche(t, n); }
      if (L.fx === 'essaim') { const n = RS.filter(r => p.rows[r].length).length; for (const t of miens()) t.c.b += n; }
      if (L.fx === 'envol') p.envol = 1;
      if (L.fx === 'infini') for (const t of siens()) E.dose(G, 1 - i, t.c, 1, p);
      if (L.fx === 'aspire') { let n = 0; for (const r of RS) for (const c of o.rows[r]) n += c.do || 0; const m = miens()[0]; m.c.b += 4 * n; G.ev.push({ t: 'aspire', i, to: m.c.u, n: 4 * n }); }
      if (L.fx === 'injecte') E.dose(G, 1 - i, siens().find(t => t.c.u === a.target).c, 2, p);
      if (L.fx === 'pangee') { G.ev.push({ t: 'seisme', i, o: 1 - i }); for (const t of siens()) if (!C[t.c.k].t.includes('vol') && !C[t.c.k].prevu?.includes('vol')) E.hit(G, 1 - i, t, 2); }
      if (L.fx === 'fertile') { (p.fert ||= {})[a.row] = 1; for (const t of miens()) if (t.r === a.row) t.c.b += 2; }
      if (L.fx === 'cellules') { const n = Math.min(14, 2 * RS.reduce((s, r) => s + p.rows[r].length, 0)), m = miens()[0]; m.c.b += n; G.ev.push({ t: 'ascension', i, to: m.c.u, n }); }
      if (L.fx === 'muraille') { for (const r of RS) E.jeton(G, i, r, 'rocher'); for (const r of RS) for (const c of p.rows[r]) if (c.k === 'rocher') c.b += 2; }
      if (L.fx === 'couvee') { const g = RS.reduce((a, b) => p.rows[b].length > p.rows[a].length ? b : a); for (const r of RS) E.jeton(G, i, r, 'larve', r === g ? 2 : 1); }
      if (L.fx === 'sainte') for (const r of RS) { const t = E.best(G, 1 - i, [r]); if (t) touche(t, 5); }
      if (L.fx === 'masse') touche(siens()[0], Math.min(14, 3 + RS.reduce((s, r) => s + p.rows[r].length, 0)));
      if (L.fx === 'papillon') { const M = miens().filter(t => t.v <= 4); for (const t of M) t.c.b += 3; G.ev.push({ t: 'ordre', i, U: M.map(t => t.c.u), n: 3 }); }
      if (L.fx === 'pile') { const n = Math.min(5, p.rows[a.row].length - 1); for (const t of miens()) if (t.r === a.row) t.c.b += n; }
      if (L.fx === 'cauchemar') for (const c of [...o.rows[a.row]]) if (!C[c.k].hero && !c.ca && !E.pare(G, 1 - i, c)) { c.slp = 1; G.ev.push({ t: 'cauchemar', i, to: c.u, rg: a.row }); }
      if (L.fx === 'absorbe') { const S = siens().slice(0, 3), m = miens()[0]; for (const t of S) touche(t, 2); m.c.b += S.length; }
      if (L.fx === 'egide' || L.fx === 'indes') { for (const t of miens()) if (t.r === a.row) { t.c.b += 5; if (L.fx === 'egide') t.c.bo = 1; } if (L.fx === 'indes') { (p.inde ||= {})[a.row] = 1; (p.abri ||= {})[a.row] = 1; } }
      if (L.fx === 'temps') { const t = E.dernier(G, i); E.draw(G, i, 1); if (!E.pare(G, 1 - i, t.c)) { o.rows[t.r].splice(o.rows[t.r].indexOf(t.c), 1); for (const s of [t.c, ...t.c.st]) o.deck.push({ u: s.u, k: s.k, b: 0, st: [] }); G.ev.push({ t: 'temps', i, u: t.c.u, k: t.c.k, ca: t.c.ca ? 1 : 0 }); } }
      if (L.fx === 'echange') { const m = miens().pop(), t = siens().find(t => t.c.u === a.target); if (!E.pare(G, 1 - i, t.c)) { const x = p.rows[m.r].indexOf(m.c), y = o.rows[t.r].indexOf(t.c); p.rows[m.r].splice(x, 1); o.rows[t.r].splice(y, 1); p.rows[t.r].push(t.c); o.rows[m.r].push(m.c); G.ev.push({ t: 'echange', i, u: t.c.u, k: t.c.k, u2: m.c.u, k2: m.c.k }); } }
      if (L.fx === 'diamant') for (const t of miens().slice(0, 3)) { t.c.b += 2; t.c.bo = 1; }
      if (L.fx === 'ascension') { const t = miens()[0], n = Math.min(15, Math.max(1, E.base(t.c) + t.c.b)); t.c.b += n; G.ev.push({ t: 'ascension', i, to: t.c.u, n }); }
      if (L.fx === 'pioche') E.draw(G, i, 1);
      if (L.fx === 'reprise') { const x = p.disc.findIndex(c => c.u === a.target); p.hand.push(p.disc.splice(x, 1)[0]); }
      if (L.fx === 'vol') { const x = o.disc.findIndex(c => c.u === a.target); E.put(G, i, o.disc.splice(x, 1)[0]); }
      if (L.fx === 'rage') E.rageRow(G, i, a.row);
      if (L.fx === 'fureur') for (const r of RS) for (const c of p.rows[r]) if (c.u === a.target) { E.enrage(G, i, c); c.b += 6; }
      if (L.fx === 'reviens') { const x = p.disc.findIndex(c => c.u === a.target), c = p.disc.splice(x, 1)[0]; E.put(G, i, c); if (RS.some(r => p.rows[r].includes(c))) E.enrage(G, i, c); }
      if (L.fx === 'coeurs') for (const r of RS) { const t = E.best(G, 1 - i, [r]); if (t) E.coeur(G, i, t.c.u); }
      if (L.fx === 'ame') E.coeur(G, i, a.target, undefined, 2);
      if (L.fx === 'rayon') for (const c of E.petits(p)) { const x = p.disc.indexOf(c); if (x < 0) continue; p.disc.splice(x, 1); G.ev.push({ t: 'soin', i, k: c.k, from: c.u }); E.put(G, i, c); }
      if (L.fx === 'funebre') { const D = E.funebre(p); for (const c of D) { p.hand.splice(p.hand.indexOf(c), 1); p.disc.push(c); } G.ev.push({ t: 'offrande', i, k: D[0].k, n: D.length, L: D.map(o => o.k) }); for (const c of D) E.chute(G, i, c); E.draw(G, i, 3); }
      if (L.fx === 'trou') { const D = E.creuse(G, i, 3); if (D.length) G.ev.push({ t: 'offrande', i, k: D[0].k, n: D.length, L: D.map(o => o.k) }); E.draw(G, i, 1); }
      if (L.fx === 'blizzard') G.weather.c = 1;
      if (L.fx === 'lance') for (const c of p.rows.c) if (!C[c.k].hero) c.b += 4;
      if (L.fx === 'glaciation') { (o.gel ||= {})[a.row] = 1; for (const c of o.rows[a.row]) if (!C[c.k].hero && !c.gl) { G.ev.push({ t: 'gel', i, to: c.u, k2: c.k, rg: a.row }); if (!E.pare(G, 1 - i, c)) c.gl = 1; } }
      if (L.fx === 'gel') G.weather.c = G.weather.d = 1;
      if (L.clear) G.weather = {};
    } else if (a.t === 'play') {
      const [c] = p.hand.splice(p.hand.findIndex(c => c.u === a.u), 1), d = C[c.k];
      G.ev.push({ t: 'play', i, k: c.k });
      if (!d.spe) E.put(G, i, c, a.target, undefined, a.row);
      else {
        if (d.meteo) G.weather[d.meteo] = 1;
        if (c.k === 'zenith') G.weather = {};
        if (d.boost) p.horn[d.boost] = 1;
        if (d.coeur) E.coeur(G, i, a.target);
        if (c.k === 'distorsion') { (G.dist ||= {})[a.row] = 1; G.ev.push({ t: 'distord', i, rg: a.row }); } else if (d.choix) E.rageRow(G, i, a.row);
        if (c.k === 'rite') { const D = E.creuse(G, i, 2, [a.target, a.t2].filter(Number.isInteger)); if (D.length) G.ev.push({ t: 'offrande', i, k: D[0].k, n: D.length, L: D.map(o => o.k) }); }
        if (c.k === 'explo') { const g = G.vue?.g || G; E.burn(g, g.p.flatMap((_, j) => RS.map(r => [j, r]))); }
        if (c.k === 'rappel') for (const r of RS) { const x = p.rows[r].findIndex(o => o.u === a.target); if (x >= 0) { const [o] = p.rows[r].splice(x, 1); for (const s of o.st) p.disc.push({ u: s.u, k: s.k, b: 0, st: [] }); p.hand.push({ u: o.u, k: o.k, b: 0, st: [] }); break; } }
        p.disc.push(c);
      }
    }
    E.temps(G); if (G.vue) return true;   // à quatre, la suite du tour est gérée par moteur4.js
    for (const q of [0, 1]) { const z = G.p[q]; if (!z.passed && !z.hand.length && !E.canLeader(G, q)) { E.futur(G, q, 1); z.passed = true; G.ev.push({ t: 'pass', i: q, vide: 1 }); E.revele(G, 1 - q); } }
    if (G.p[0].passed && G.p[1].passed) G.fin = true;   // l'interface montre le résultat puis appelle endRound
    else if (!G.p[1 - i].passed) G.turn = 1 - i;
    return true;
  },
  // range le terrain d'un joueur en fin de manche ; renvoie ses cartes gagnées par Trésor
  range(G, i, gagne, perd, e) {
    const p = G.p[i]; let tr = 0;
    let keep = null; const all = RS.flatMap(r => p.rows[r]);
    if (p.type === 'plante' && all.length) { const nl = all.filter(c => !C[c.k].hero), pa = nl.filter(c => C[c.k].ab === 'paresse'), z = E.rnd(G); keep = pa[0] || nl[Math.floor(z * nl.length)]; if (keep) e.pas.push({ i, k: keep.k, t: 'plante' }); }
    const murs = p.type === 'roche' ? RS.map(r => [r, p.rows[r].filter(c => c.k === 'rocher').length]).filter(m => m[1]) : [];
    const part = RS.flatMap(r => p.rows[r]).filter(c => c !== keep && C[c.k].ab !== 'automate');
    for (const r of RS) { for (const c of p.rows[r]) if (c !== keep) { if (C[c.k].ab === 'automate') { for (const x of c.st) p.disc.push({ u: x.u, k: x.k, b: 0, st: [] }); p.hand.push({ u: c.u, k: c.k, b: 0, st: [] }); e.pas.push({ i, k: c.k, t: 'automate' }); } else { if (C[c.k].ab === 'tresor' && gagne) tr++; E.toDisc(p, c); } } p.rows[r] = []; }
    if (keep) { for (const x of keep.st) p.disc.push({ u: x.u, k: x.k, b: 0, st: [] }); if (C[keep.k].ab === 'tresor' && gagne) tr++; keep.st = []; keep.b = 0; keep.psn = keep.slp = keep.e = keep.co = keep.bo = keep.ch = keep.ar = keep.ca = keep.fu = keep.do = keep.ec = 0; keep.ro = 0; keep.rac = 1; p.rows[C[keep.k].row].push(keep); }
    p.horn = {}; p.abri = {}; p.gel = {}; p.inde = {}; p.der = null; p.premo = 0; p.venin = 0; p.drac = 0; p.envol = 0; p.fert = {}; p.pics = {}; p.charge = 0; p.rage = p.type === 'combat' ? { c: 1 } : {}; if (p.rage.c) e.pas.push({ i, t: 'combat' }); p.passed = false; p.first = true;
    for (const c of part) for (const o of [...c.st, c]) E.chute(G, i, o, x => e.pas.push(x), 1);
    // Fossiles : une fois par duel, ils reviennent de la défausse. Passif Roche : les Rochers restent
    for (const c of p.disc.filter(c => C[c.k].ab === 'fossile' && !c.rv)) { p.disc.splice(p.disc.indexOf(c), 1); c.rv = 1; p.rows[C[c.k].row].push(c); e.pas.push({ i, k: c.k, t: 'fossile' }); }
    if (murs.length) { for (const [r, n] of murs) for (let x = 0; x < n; x++) p.rows[r].push({ u: G.uid++, k: 'rocher', b: 0, st: [] }); e.pas.push({ i, t: 'roche', n: murs.reduce((a, m) => a + m[1], 0) }); }
    // les Pokémon enfouis surgissent, puis passif Sol : le plus faible du deck
    for (const c of p.sous || []) { c.b += 5; c.e = 0; p.rows[E.rang(c)].push(c); e.pas.push({ i, k: c.k, t: 'surgit' }); } p.sous = [];
    if (p.type === 'sol') { const S = p.deck.filter(c => C[c.k].t.includes('sol') && !C[c.k].hero && C[c.k].ab !== 'espion'); if (S.length) { const c = S.reduce((a, b) => C[b.k].pow < C[a.k].pow ? b : a); p.deck.splice(p.deck.indexOf(c), 1); c.b = 4; p.rows[C[c.k].row].push(c); e.pas.push({ i, k: c.k, t: 'sol' }); } }
    return tr;
  },
  endRound(G) {
    G.fin = false; G.ev = [];
    const s = [E.score(G, 0), E.score(G, 1)], dr = G.p.map(p => p.type === 'dragon');
    let w = s[0] > s[1] ? 0 : s[1] > s[0] ? 1 : dr[0] !== dr[1] ? (dr[0] ? 0 : 1) : -1;
    G.hist.push({ s, w });
    for (const i of [0, 1]) if (w !== i) G.p[i].gems--;
    const e = { t: 'round', n: G.round, w, s, pas: [] }; G.ev.push(e);
    if (w >= 0 && s[0] === s[1]) e.pas.push({ i: w, t: 'dragon' });
    const dead = G.p.map(p => p.gems <= 0);
    if (dead[0] || dead[1]) { G.over = { w: dead[0] && dead[1] ? -1 : dead[0] ? 1 : 0 }; return; }
    const tr = G.p.map((p, i) => E.range(G, i, w === i, w !== i, e));
    G.p.forEach((p, i) => {
      if (tr[i] && p.deck.length) { E.draw(G, i, tr[i]); e.pas.push({ i, t: 'tresor' }); }
      if (p.type === 'eau' && w === i && p.deck.length) { E.draw(G, i, 1); e.pas.push({ i, t: 'eau' }); }
      if (p.type === 'feu' && w !== i) {
        const o = G.p[1 - i], L = o.hand.filter(c => !C[c.k].spe && !C[c.k].hero);
        if (L.length) { const c = L.reduce((a, b) => C[b.k].pow < C[a.k].pow ? b : a); o.hand.splice(o.hand.indexOf(c), 1); o.disc.push(c); e.pas.push({ i, k: c.k, t: 'feu' }); E.chute(G, 1 - i, c, x => e.pas.push(x)); }
      }
    });
    G.weather = {}; G.dist = {}; G.round++; G.turn = w >= 0 ? w : 1 - G.turn; E.tour(G);
    for (const q of [0, 1]) if (!G.p[q].hand.length && !E.canLeader(G, q)) G.p[q].passed = true;
    if (G.p[0].passed && G.p[1].passed) G.fin = true; else if (G.p[G.turn].passed) G.turn = 1 - G.turn;
  }
};

// ---- Decks automatiques ----
// pool : {clé: nombre d'exemplaires}. Renvoie {clé: nombre} valable pour ce type.
const MIN_U = 22, MAX_S = 10;
// limites par deck : Soin, espions (un de plus en Ténèbres), Légendaires, Ultra légendaires. Chaque carte compte dans un seul groupe
const LIMN = { soin: ['Soin', 'Soins'], espion: ['espion', 'espions'], legendaire: ['Légendaire', 'Légendaires'], ultra: ['Ultra légendaire', 'Ultra légendaires'] };
const grpD = k => C[k].spe ? '' : C[k].rar === 'ultra' ? 'ultra' : C[k].hero ? 'legendaire' : ['soin', 'espion'].includes(C[k].ab) ? C[k].ab : '';
const maxD = (g, t) => g === 'ultra' ? 1 : g === 'espion' && t === 'tenebres' ? 3 : 2;
const nbG = (D, g) => Object.keys(D).reduce((a, k) => a + (grpD(k) === g ? D[k] : 0), 0);
// place qu'il reste dans le deck pour cette carte, et groupes qui dépassent : [[groupe, nombre, maximum]]
const resteG = (D, k, t) => { const g = grpD(k); return g ? Math.max(0, maxD(g, t) - nbG(D, g)) : 99; };
const tropD = (D, t) => Object.keys(LIMN).map(g => [g, nbG(D, g), maxD(g, t)]).filter(x => x[1] > x[2]);
const inType = (k, t) => C[k].t.includes('n') || C[k].t.includes(t);
// decks de départ : une carte à deux types n'est offerte qu'avec son premier type
const premier = c => c.t.find(t => t !== 'n') || 'n';
// les dresseurs gardent leurs decks d'origine : ils ne jouent pas les cartes des Brèches du temps
let POOLT = false; const avecTemps = b => { POOLT = b; };
function pool(t, lv) { const o = {}; for (const k in C) if (inType(k, t) && (POOLT || C[k].paq !== 'temps')) { const c = C[k]; let n = lv < 2 ? c.spe || c.t.length < 2 || premier(c) === t ? c.s : 0 : c.n; if (!lv && (c.pow >= 7 || ['espion', 'soin', 'explose'].includes(c.ab) || k === 'explo')) n = 0; if (lv === 2) n = c.hero ? 0 : Math.max(c.s, Math.ceil(c.n / 2)); if (n) o[k] = n; } return o; }
function autoDeck(t, P, force = []) {
  const val = k => { const c = C[k]; const ami = c.ami?.includes(t); let v = c.rage && t === 'combat' ? c.rage[0].pow + (c.rage.length > 1 ? 4 : 0) + (c.row === 'c' ? 1 : -3) : c.pow; if (c.hero) v += 6; if (c.ab === 'espion') v = 12; v += { tir: 3, duel: 2, poison: 3, appetit: 4, sommeil: 5, copie: 6, berceuse: 4, automate: 6, tresor: 2, orage: 1, pillage: 4, vengeur: 3, rempart: 1, royal: 4, triple: 5, cri: 7, charme: 8, voix: 6, alerte: 6, chasse: 2, gel: 3, hantise: 8, cortege: 6, revenant: 8, appel: 6, offrande: 5, revanche: 2, elan: 2, paresse: 1, terrier: 1, voile: 2, embuscade: 4, racket: 4, tempete: 2, armure: 4, forge: 5, assemblage: 7, telek: 4, futur: 4, vision: 3, teleport: 2, riposte: 3, formation: 5, altitude: 1, bourrasque: 1, dard: 3, gaz: 5, choc: 4, pics: 4, enfoui: 4, mouvant: 5, seisme: 4, fouille: 4, ponte: 7, cocon: 6, nuee: 5, ordre: 4, rocher: 5, eboulement: 4, fossile: 7, fermete: 3, tetegel: 6, sediment: 6, ultraboost: 4, gourdin: 6, transfert: 4, ancien: 2, avenir: 2, patience: 3, trio: P[722] && P[723] ? 7 : 0, ralli: P[c.ral] ? 1 + C[c.ral].pow * .8 : 0 }[c.ab] || 0; if (Object.keys(P).some(z => C[z].ral === k)) v += .4; if (ami) v += 3; if ((t === 'insecte' || t === 'roche') && c.t.includes(t) && !c.hero) v += 2;
    // pouvoirs qui ne valent vraiment que dans leur type
    const chez = { charme: ['fee', 7], voix: ['fee', 4], cri: ['combat', 7], terrier: ['spectre', 2], paresse: ['plante', 2], hantise: ['spectre', 5], cortege: ['spectre', 4], revenant: ['spectre', 3], dard: ['poison', 1], choc: ['poison', 2], nuee: ['insecte', 4], ponte: ['insecte', 4] }[c.ab]; if (chez && chez[0] !== t) v -= chez[1]; if (t === 'fee' && c.ab === 'berceuse') v -= 5; if (c.ab === 'soin') v += 6; if (c.ab === 'horde') v += 5; if (c.ab === 'lien') v += P[k] > 1 || c.grp === 'pm' ? 3 : 0; if (c.ab === 'moral') v += 2; if (c.ab === 'explose') v += 3; if (c.evo && P[c.evo]) v += 1.5; if (Object.keys(P).some(z => C[z].evo === k)) v += 2.5; if (!c.t.includes('n')) v += .5; if (t === 'glace' && c.t.includes('glace') && c.row === 'c') v += .5; return v; };
  // un petit Pokémon sans capacité ne sert en plusieurs exemplaires que s'il a de quoi évoluer
  const utile = k => { const s = Object.keys(P).filter(z => C[z].evo === k); return C[k].ab || !s.length ? P[k] : Math.min(P[k], Math.max(1, s.reduce((a, z) => a + P[z], 0))); };
  const D = {}, U = Object.keys(P).filter(k => !C[k].spe).sort((a, b) => val(b) - val(a)); let n = 0;
  for (const k of force) { const q = Math.min(C[k].n, resteG(D, k, t)); if (q) { D[k] = q; n += q; } }
  for (const k of U) { if (D[k]) continue; if (n >= MIN_U) break; const q = Math.min(utile(k), resteG(D, k, t)); if (q) { D[k] = q; n += q; } }
  // il manque du monde : on complète avec les exemplaires laissés de côté
  for (const k of U) while (n < MIN_U && (D[k] || 0) < P[k] && resteG(D, k, t)) { D[k] = (D[k] || 0) + 1; n++; }
  // les deux boosts des rangées les plus fournies du deck
  const poids = r => Object.keys(D).reduce((a, k) => a + (C[k].row === r && !C[k].hero ? C[k].pow * D[k] : 0), 0);
  const bo = Object.keys(C).filter(k => C[k].boost).sort((a, b) => poids(C[b].boost) - poids(C[a].boost)).filter(k => P[k]).slice(0, 2);
  const sert = k => ({ hydromel: Object.keys(D).filter(k => C[k].rage && C[k].ab === 'berserk').reduce((a, k) => a + D[k], 0) > 3, attrait: t === 'fee', rite: t === 'spectre', distorsion: t === 'psy' })[k] ?? true;
  let s = 0; for (const k of ['hydromel', 'attrait', 'rite', 'distorsion', ...(t === 'glace' ? ['grele'] : []), ...bo, 'rappel', 'explo', 'zenith', 'grele', 'brume']) if (P[k] && !D[k] && s < 6 && sert(k)) { D[k] = Math.min(P[k], k === 'rappel' || k === 'attrait' || k === 'rite' || k === 'distorsion' ? 2 : 1, 6 - s); s += D[k]; }
  return D;
}
// deck d'un dresseur de l'histoire (norm : seulement des Pokémon et des cartes spéciales neutres, sans Légendaire)
function deckDe(f, dk = f.dk) {
  let P = pool(f.t, dk); if (f.norm) P = Object.fromEntries(Object.entries(dk < 2 ? Object.fromEntries(Object.keys(C).filter(k => C[k].spe ? P[k] : C[k].pow <= (dk ? 5 : 4) && !['espion', 'soin', 'automate'].includes(C[k].ab)).map(k => [k, C[k].spe ? 1 : C[k].n])) : P).filter(([k]) => C[k].t[0] === 'n' && !C[k].hero && !(C[k].id >= 10000) && k !== '151'));
  // ses Pokémon fétiches y sont toujours
  const D = autoDeck(f.t, P, f.plus ? Object.keys(f.plus) : [...new Set([String(f.img), ...(f.fort || [])])].filter(k => C[k] && !C[k].hero && inType(k, f.t)));
  // les exemplaires en plus prennent la place des Pokémon les plus faibles
  for (const k in f.plus) for (let n = f.plus[k] - (D[k] || 0); n > 0; n--) {
    const L = Object.keys(D).filter(z => !C[z].spe && !f.plus[z] && !['horde', 'soin', 'charme'].includes(C[z].ab)).sort((a, b) => C[a].pow - C[b].pow || (a < b ? -1 : 1));
    D[k] = (D[k] || 0) + 1; if (L.length && !--D[L[0]]) delete D[L[0]];
  }
  return D;
}
// liste triée : les deux joueurs d'un duel en ligne doivent obtenir exactement le même ordre
const flat = D => Object.keys(D).sort().flatMap(k => Array(D[k]).fill(k));
// ---- cartes gagnées ----
// une carte au hasard parmi celles qui passent le filtre : d'abord sa rareté, puis la carte. On peut retomber sur une carte déjà possédée
// poids de chaque rareté pour ces cartes. La part d'une rareté absente (ou sous le minimum) va à la plus commune qui reste : une Légendaire ne devient jamais plus fréquente
const poidsR = (L, min = 0) => { const a = RARES.map((r, i) => i >= min && L.some(c => c.rar === r)), p = a.indexOf(true); return RARES.map((r, i) => a[i] ? TAUX[r] + (i === p ? RARES.reduce((s, q, k) => s + (a[k] ? 0 : TAUX[q]), 0) : 0) : 0); };
const tire = (ok, min = 0, rnd = Math.random) => {
  const L = Object.values(C).filter(ok); if (!L.length) return null; let w = poidsR(L, min); if (!w.some(Boolean)) w = poidsR(L); let x = rnd(), i = RARES.findIndex((_, i) => w[i] && (x -= w[i]) <= 0); if (i < 0) i = w.findIndex(Boolean);
  const N = L.filter(c => c.rar === RARES[i]); return N[Math.floor(rnd() * N.length)].k;
};
const duType = t => { const f = duType0(t); return c => c.rar !== 'ultra' && f(c); };
const duType0 = t => t === 'n' ? c => !c.spe && c.t.includes('n') && c.k !== '150' && c.k !== '151' : c => !c.spe && c.t.includes(t);
// victoire : 3 cartes du type joué et 2 autres (ou 2 et 1 pour une défaite en ligne). rare : la première est au moins Épique
function rewards(t, n = 5, rare = false) { const a = Math.ceil(n / 2), out = []; for (let i = 0; i < n; i++) out.push(i < a ? tire(duType(t), !i && rare ? 2 : 0) : tire(c => c.rar !== 'ultra' && !duType(t)(c))); return out; }
// paquet de la boutique : 5 cartes du type, dont au moins une Rare
const dePaq = t => t === 'tout' ? c => c.rar !== 'ultra' : PAQS[t] ? c => c.paq === t : duType(t);
const paquet = t => Array.from({ length: 5 }, (_, i) => tire(dePaq(t), i === 4 ? 1 : 0));

// ---- Adversaire ordinateur ----
// lv 1 à 3 : plus le niveau est bas, plus il se trompe.
// les 2 cartes que l'ordinateur change au début
function choixMull(G, i) { const h = G.p[i].hand, seen = {}, bad = []; for (const c of h) { const d = C[c.k]; seen[c.k] = (seen[c.k] || 0) + 1; if (d.ab === 'horde' && seen[c.k] > 1) bad.push([0, c.u]); else if (!d.spe && d.pow <= 3 && !d.ab) bad.push([d.pow, c.u]); } if (G.p[i].type === 'spectre') { const n = k => G.p[i].deck.filter(c => c.k === k).length, f = c => ({ revenant: 6, terrier: 6, appel: n(c.k) ? 7 : 0, hantise: 4, cortege: seen[c.k] > 1 || n(c.k) ? 3 : 1 })[C[c.k].ab] || 0, L = h.filter(f).sort((a, b) => f(b) - f(a)).map(c => c.u); if (L.length) return [...L, ...bad.map(b => b[1])].slice(0, 2); }
 return bad.sort((a, b) => a[0] - b[0]).map(b => b[1]).slice(0, 2);
}
const aiMull = (G, i) => E.mulligan(G, i, choixMull(G, i));
// cartes cachées : l'ordinateur connaît les siennes, et compte 8 pour chacune de celles d'en face
const cachees = (G, i, miennes) => RS.reduce((a, r) => a + G.p[i].rows[r].reduce((s, c) => s + (c.ca ? miennes ? E.base(c) + c.b + 4 : 8 : 0) + (c.fu ? 4 : 0), 0), 0);
const estime = (G, i) => E.score(G, i) + cachees(G, i, true) - E.score(G, 1 - i) - cachees(G, 1 - i);
function aiMove(G, lv, tout) {   // tout : renvoie les coups classés au lieu du meilleur
  const i = G.turn, p = G.p[i], o = G.p[1 - i], me = E.score(G, i) + cachees(G, i, true) + (G.bonus?.[i] || 0), op = E.score(G, 1 - i) + cachees(G, 1 - i) + (G.bonus?.[1 - i] || 0), lead = me - op, tie = p.type === 'dragon' && o.type !== 'dragon' ? 0 : 1;
  const dodo = RS.reduce((a, r) => a + p.rows[r].filter(c => C[c.k].ab === 'sommeil').reduce((s, c) => s + E.reveil(c), 0), 0);
  if (o.passed && lead + dodo >= tie) return tout ? [] : { t: 'pass' };
  const acts = [], proies = E.charmables(G, 1 - i).filter((z, x) => x < 4 || z.c.co);
  for (const c of p.hand) {
    if ((C[c.k].coeur || C[c.k].ab === 'charme') && proies.length) { for (const z of proies) acts.push({ t: 'play', u: c.u, target: z.c.u }); continue; }
    if (C[c.k].choix) RS.forEach(row => acts.push({ t: 'play', u: c.u, row }));
    else if (c.k === 'rappel') RS.forEach(r => p.rows[r].forEach(x => acts.push({ t: 'play', u: c.u, target: x.u })));
    else if (E.agile(p, c.k)) RS.forEach(row => acts.push({ t: 'play', u: c.u, row }));
    else acts.push({ t: 'play', u: c.u });
  }
  if (E.canLeader(G, i) && LEAD[p.lead].rang) RS.forEach(row => acts.push({ t: 'leader', row }));
  else if (E.canLeader(G, i)) { const L = E.leadPick(G, i); acts.push({ t: 'leader', target: L ? L.reduce((a, b) => C[b.k].pow > C[a.k].pow ? b : a).u : undefined }); }
  const must = p.gems === 1, last = must && o.gems === 1, best = [];
  for (const a of acts) {
    if (!E.legal(G, a)) continue;
    const H = JSON.parse(JSON.stringify(G)); H.p[1 - i].passed = false; H.p[1 - i].hand.push({ u: -1, k: 'zenith', b: 0, st: [] }); H.p[i].hand.push({ u: -2, k: 'zenith', b: 0, st: [] });
    E.act(H, a);
    if (o.passed) for (const r of RS) for (const c of H.p[i].rows[r]) if (c.ca) { c.ca = 0; }
    const gain = estime(H, i) - lead + (G.bonus ? G.bonus[i] - G.bonus[1 - i] : 0), c = a.t === 'play' ? p.hand.find(c => c.u === a.u) : null, d = c && C[c.k];
    const doses = g => RS.reduce((s, r) => s + g.p[1 - i].rows[r].reduce((z, c) => z + (c.do || 0), 0), 0);
    let v = gain;
    if (p.type === 'poison' || ['dard', 'gaz', 'transfert'].includes(d?.ab)) v += 1.5 * (doses(H) - doses(G));
    if (d) {
      if (d.ab === 'espion') v = 12 + gain * .5;
      if (d.ab === 'soin' && !E.revivable(p).length) v -= 6;
      v += { poison: d.row && E.best(G, 1 - i, [d.row]) ? 4 : -2, appetit: p.hand.length * .7, tresor: 3, automate: 4, sommeil: 4 + (RS.some(r => p.rows[r].some(o => o.k === d.evo)) ? 6 : 0), rempart: 1, pillage: gain > d.pow ? 0 : -2, tir: gain > d.pow ? 0 : -3, triple: gain > d.pow + 3 ? 0 : -3, royal: p.rows[d.row || 'c'].length ? 0 : 2, berceuse: gain > d.pow ? 0 : -3, offrande: Math.min(3, p.deck.length), revenant: 3, alerte: G.weather.c ? 6 : 1, voile: G.weather.d ? 6 : 1, vision: p.deck.length ? 2 : 0, cocon: p.deck.some(h => C[h.k].evo === c.k) && p.hand.length > 2 ? 6 : 0, sediment: o.passed ? 0 : o.hand.length * .6, fossile: E.encore(G) ? 3 : 0, fermete: 1, tetegel: o.passed ? 0 : 3, nuee: 1, trio: p.hand.some(h => h !== c && C[h.k].ab === 'trio' && h.k !== c.k) ? 5 : 0, enfoui: E.encore(G) ? d.pow + (o.passed ? 0 : 3) : 0, mouvant: o.passed ? 0 : 4, pics: o.passed ? 0 : 5, fouille: p.disc.some(o => C[o.k].spe && o.k !== 'rappel') ? 5 : -2, formation: 1, telek: gain > d.pow ? 0 : -3, riposte: 2, teleport: 1, futur: E.best(G, 1 - i) ? 0 : -1, tempete: G.weather.s ? 6 : 1, racket: p.hand.length > 1 ? 3 : -1, embuscade: 1, forge: gain > d.pow ? 0 : -3, ultraboost: 3, gourdin: 0, transfert: gain > d.pow ? 0 : -2, ancien: p.hand.length <= 5 ? 1 : -3, avenir: p.hand.length >= 8 ? 2 : 0, patience: G.round < 2 ? -2 : 1, elan: p.first ? 2 : -1, paresse: p.type === 'plante' ? 3 : 0, appel: p.deck.some(h => h.k === c.k) ? 3 : 0, hantise: 1, cortege: p.hand.filter(h => h.k === c.k).length > 1 && gain <= d.pow ? 1 : 0 }[d.ab] || 0;
      if (d.ab === 'duel' && gain <= 0) v = -9;
      if (d.hero && !must) v -= 5;
      if (d.spe) v -= 5;
      if (d.meteo && gain < 6 && !must) v -= 8;
      if (c.k === 'zenith' && !Object.keys(G.weather).length) v = -20;
      if (c.k === 'rite') { const n = p.deck.filter(o => ['revenant', 'terrier', 'appel', 'hantise', 'cortege'].includes(C[o.k].ab)).length; v = gain + (n ? 1 : -9); }
      if (c.k === 'rappel') { const x = RS.flatMap(r => p.rows[r]).find(x => x.u === a.target); v = C[x.k].ab === 'espion' ? 14 : C[x.k].ab === 'soin' ? 3 : -8; }
      if (!d.spe && p.hand.some(h => C[h.k].evo === c.k)) v += 3;
      if (!d.spe && d.evo && gain === d.pow && p.hand.some(h => h.k === d.evo)) v -= 4;
    } else v = { pioche: 5, reprise: 6, trou: 7, temps: gain + 1, envol: 9 + Math.min(6, p.hand.filter(h => !C[h.k].spe && !C[h.k].hero).length) * 2 - 8, fertile: gain + (p.hand.length - 3) * 1.5 * (a.row ? p.rows[a.row].length : 1) - 5, aspire: gain - 7, papillon: gain - 7, masse: gain - 6, pile: gain - 6, muraille: gain - 8, egide: gain - 6, indes: gain - 6, funebre: 8 + gain * .5 }[LEAD[p.lead].fx] ?? gain - 4;
    // charme : un 1er cœur prépare un vol, surtout s'il reste de quoi donner le 2e
    if (d?.ab === 'charme' || d?.coeur) {
      const z = proies.find(z => z.c.u === a.target), suite = p.hand.filter(h => h !== c && (C[h.k].coeur || C[h.k].ab === 'charme')).length;
      if (z && !z.c.co) v += (suite ? .9 : .35) * Math.min(12, z.v) - (proies.some(o => o.c.co) ? 5 : 0); else if (z && z.v < 5 && !o.passed) v -= 3;
      if (!z) v -= 5;
    }
    if (d?.ab === 'voix') { const n = G.p[1 - i].rows[d.row].filter(z => !C[z.k].hero).length; v += n * 3 - (n ? 0 : 5); }
    if (!d && LEAD[p.lead].fx === 'coeurs') v = gain - 7 + 2 * RS.filter(r => E.best(G, 1 - i, [r])).length;
    // rage : elle vaut aussi pour les berserkers encore en main ; et un berserker vaut plus si une rage est possible
    const suite = r => p.hand.filter(h => C[h.k].rage && C[h.k].row === r).reduce((s, h) => s + (C[h.k].rage[0].pow - C[h.k].pow) * .75, 0);
    if (!d) v = { charge: () => 5 + Math.min(2, p.hand.filter(h => !C[h.k].spe && !C[h.k].hero).length) * 2 - (p.hand.length < 3 ? 9 : 0), diamant: () => gain, victoire: () => gain - 5, permu: () => gain - 3, ascension: () => gain - 3 }[LEAD[p.lead].fx]?.() ?? v;
    if (c?.k === 'distorsion') v = gain - 7;
    else if (a.row && (d?.choix || !d && LEAD[p.lead].fx === 'rage')) v = gain - 3 + (p.rage?.[a.row] ? 0 : suite(a.row)) - (gain + suite(a.row) < 9 ? 12 : 0);
    if (d?.rage && !p.rage?.[d.row] && (p.hand.some(h => h.k === 'hydromel' || C[h.k].ab === 'cri') || LEAD[p.lead].fx === 'rage' && !p.used)) v += 4;
    if (d?.ab === 'cri' && gain - d.pow < 5 && p.hand.some(h => C[h.k].rage)) v -= 5;
    // jamais un coup qui l'affaiblit lui-même (exploser son Pokémon, une météo contre lui…), sauf s'il prépare la suite
    const mal = d ? c.k === 'rappel' ? !['espion', 'soin'].includes(C[RS.flatMap(r => p.rows[r]).find(x => x.u === a.target).k].ab) : (d.spe && c.k !== 'rite' || ['duel', 'explose'].includes(d.ab)) && gain <= 0 : gain < 0;
    best.push({ a, gain, mal, v: v + (Math.random() - .5) * [0, 10, 4, .5, .5][lv] - (mal ? 60 : 0) });
  }
  if (!best.length) return tout ? best : { t: 'pass' };
  best.sort((a, b) => b.v - a.v); if (tout) return best;
  // il ne reste que de mauvais coups : mieux vaut passer, sauf si passer fait perdre le duel
  if (best[0].mal && !(must && lead < tie && !o.passed)) return { t: 'pass' };
  if (o.passed) {                                   // il suffit de dépasser : la carte la moins chère qui gagne
    const need = -lead + tie, w = best.filter(b => b.gain >= need).sort((a, b) => a.gain - b.gain);
    if (w.length) return w[0].a;
    const tot = best.filter(b => b.gain > 0 && b.a.t === 'play').sort((a, b) => b.gain - a.gain).slice(0, must ? 10 : 2).reduce((s, b) => s + b.gain, 0);
    return must || tot >= need ? best[0].a : { t: 'pass' };
  }
  if (!last) {
    const adv = p.hand.length - o.hand.length;
    if (!must) {
      if (lead > 22 - (lv === 1 ? 6 : 0) && p.hand.length <= 7) return { t: 'pass' };
      if (lead < -26 && best[0].gain < -lead) return { t: 'pass' };
      if (p.hand.length <= 4 && adv <= 0) return { t: 'pass' };
      if (o.gems === 1 && lead < -12) return { t: 'pass' };
    } 
  }
  if (best[0].mal) return best.reduce((a, b) => b.gain > a.gain ? b : a).a;
  return best[0].v < -3 && !must ? { t: 'pass' } : best[0].a;
}
// ---- niveau Maître : il imagine plusieurs fois la suite de la manche avant de choisir ----
// Il ne triche pas : la main adverse est tirée au sort parmi les cartes qu'il n'a pas vues.
const clone = G => JSON.parse(JSON.stringify(G));
function aiPlan(G) {
  const i = G.turn, o = G.p[1 - i], base = aiMove(G, 3), L = aiMove(G, 3, true).filter(b => !b.mal), cle = a => JSON.stringify(a), M = [base];
  if (o.passed) return null;
  for (const b of L) { if (M.length >= 4) break; if (!M.some(a => cle(a) === cle(b.a))) M.push(b.a); }
  if (base.t !== 'pass') M.push({ t: 'pass' });
  return M.length < 2 ? null : { G, i, M, s: M.map(() => 0), n: 0, base };
}
// valeur d'une fin de manche pour le joueur i : la manche, puis les cartes qui restent
function bilanManche(H, i) {
  const s = E.score(H, i) - E.score(H, 1 - i), p = H.p[i], o = H.p[1 - i], w = s > 0 || !s && p.type === 'dragon' && o.type !== 'dragon' ? 1 : s < 0 || !s && o.type === 'dragon' && p.type !== 'dragon' ? 0 : .5;
  const a = p.gems - (w < 1), b = o.gems - (w > 0), m = (p.hand.length - o.hand.length) * .075; if (b <= 0 && a > 0) return 1; if (a <= 0 && b > 0) return 0; if (a <= 0) return .5;
  return Math.max(.04, Math.min(.96, .5 + (a - b) * .2 + m * (a === 1 && b === 1 ? 1.25 : 1)));
}
function aiEssai(P) {   // un tour d'essais : chaque coup candidat, avec la même main adverse imaginée
  const { G, i } = P, z = clone(G), q = z.p[1 - i], U = [...q.hand, ...q.deck]; for (let x = U.length - 1; x > 0; x--) { const y = Math.floor(Math.random() * (x + 1)); [U[x], U[y]] = [U[y], U[x]]; }
  const vu = (G.p[i].vu || []), H0 = U.filter(c => vu.includes(c.u) && q.hand.some(h => h.u === c.u)), R = U.filter(c => !H0.includes(c)); q.hand = [...H0, ...R.splice(0, q.hand.length - H0.length)]; q.deck = R; E.shuffle(z, z.p[i].deck); z.seed = Math.random() * 2 ** 31 | 0;
  P.M.forEach((a, k) => { const H = clone(z); if (!E.act(H, a)) { P.s[k] -= 9; return; } let c = 0; while (!H.fin && !H.over && c++ < 40) { H.ev = []; E.act(H, aiMove(H, 3)); } P.s[k] += bilanManche(H, i); });
  P.n++;
}
// le coup de départ garde un petit avantage : on n'en change que si un autre fait nettement mieux
const aiChoix = P => { const m = P.s.map((x, k) => x / P.n + (k ? 0 : .02)); return P.M[m.indexOf(Math.max(...m))]; };
function aiMaitre(G, n = 12) { const P = aiPlan(G); if (!P) return aiMove(G, 3); for (let x = 0; x < n; x++) aiEssai(P); return aiChoix(P); }
if (typeof module !== 'undefined') module.exports = { LIMN, grpD, maxD, nbG, resteG, tropD, avecTemps, dePaq, poidsR, tire, duType, paquet, inType, MIN_U, MAX_S, aiMaitre, aiPlan, aiEssai, aiChoix, E, rewards, deckDe, autoDeck, flat, pool, aiMove, aiMull, choixMull, RS };
