'use strict';
// Ouverture d'un booster : sachet à déchirer, cartes révélées une à une avec des effets selon leur rareté.
// O = { t, L, i, p, ph } ; ph : sac, rupture, dos (carte face cachée), flip, face, fin. Les cartes sont déjà dans la collection.
let O = null;
const COUL = { normal: '#d8cfbb', rare: '#4aa3ff', epique: '#c46bff', legendaire: '#ffc53d', ultra: '#ff4f86' };
const grosse = r => r.sh || ['epique', 'legendaire', 'ultra'].includes(C[r.k].rar), rangC = r => RARES.indexOf(C[r.k].rar) + (r.sh ? 5 : 0);
const colR = r => r.sh ? '#aef3ff' : COUL[C[r.k].rar];

// ---- sons, fabriqués sur place ----
function souffle(d, f0, f1, v = .25, q = 1) {
  if (!S.snd) return; try { const a = audio(), n = a.sampleRate * d | 0, b = a.createBuffer(1, n, a.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1;
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime; s.buffer = b; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(.001, t); g.gain.linearRampToValueAtTime(v, t + d * .25); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f).connect(g).connect(a.destination); s.start(); } catch {}
}
function notes(L, type = 'triangle', v = .11) {
  if (!S.snd) return; try { const a = audio(), t = a.currentTime; for (const [f, d, l] of L) { const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(.001, t + d); g.gain.linearRampToValueAtTime(v, t + d + .015); g.gain.exponentialRampToValueAtTime(.001, t + d + l); o.connect(g).connect(a.destination); o.start(t + d); o.stop(t + d + l); } } catch {}
}
const SONS = {
  normal: () => notes([[392, 0, .12]]), rare: () => notes([[523, 0, .14], [784, .07, .22]]), epique: () => notes([[440, 0, .2], [554, .08, .2], [659, .16, .25], [880, .24, .5]]),
  legendaire: () => { notes([[262, 0, 1.4], [392, 0, 1.4], [523, .06, 1.4], [659, .12, 1.4], [784, .18, 1.4], [1047, .3, 1.6], [1319, .42, 1.6]]); souffle(.9, 300, 5000, .2, .7); },
  ultra: () => { SONS.legendaire(); setTimeout(() => notes([[1568, 0, 1], [2093, .12, 1], [2637, .24, 1.4], [3136, .36, 1.6]], 'sine', .08), 500); },
  shiny: () => notes([[1047, 0, .2], [1319, .08, .2], [1568, .16, .2], [2093, .24, .5], [1568, .36, .2], [2093, .44, .6]], 'sine', .1)
};
const vibre = m => { try { navigator.vibrate?.(m); } catch {} };

// ---- particules, sur une seule toile ----
const PA = {
  L: [], on: false, amb: 0,
  start() { const c = this.c = $('#ouv canvas'); this.x = c.getContext('2d'); this.r = Math.min(1.5, devicePixelRatio || 1); this.taille(); this.L = []; if (!this.on) { this.on = true; this.t = performance.now(); requestAnimationFrame(t => this.pas(t)); } },
  taille() { this.w = innerWidth; this.h = innerHeight; this.c.width = this.w * this.r; this.c.height = this.h * this.r; },
  // gerbe de n particules depuis (x, y)
  jet(x, y, n, o = {}) { if (!FX.on || !this.on) return; for (let i = 0; i < n && this.L.length < 420; i++) { const a = o.a == null ? Math.random() * 6.283 : o.a + (Math.random() - .5) * (o.ev ?? 1), v = (o.v || 260) * (.25 + Math.random() * .9); this.L.push({ x: x + (Math.random() - .5) * (o.lx || 0), y: y + (Math.random() - .5) * (o.ly || 0), vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: o.g ?? 240, f: o.f ?? .985, d: 0, l: (o.l || 1) * (.5 + Math.random() * .8), s: (o.s || 3) * (.5 + Math.random()), c: Array.isArray(o.c) ? pick(o.c) : o.c || '#fff', k: o.k || 'pt', r: Math.random() * 6, vr: (Math.random() - .5) * 9 }); } },
  pas(t) {
    if (!O || !this.c.isConnected) { this.on = false; return; } const dt = Math.min(.05, (t - this.t) / 1000), x = this.x; this.t = t;
    // poussière lumineuse qui monte doucement
    if (FX.on && (this.amb += dt) > .09) { this.amb = 0; this.L.push({ x: Math.random() * this.w, y: this.h + 8, vx: (Math.random() - .5) * 20, vy: -30 - Math.random() * 60, g: 0, f: 1, d: 0, l: 5 + Math.random() * 4, s: 1 + Math.random() * 2, c: O.coul, k: 'pt', r: 0, vr: 0 }); }
    x.setTransform(this.r, 0, 0, this.r, 0, 0); x.clearRect(0, 0, this.w, this.h); x.globalCompositeOperation = 'lighter';
    this.L = this.L.filter(p => (p.d += dt) < p.l && p.y < this.h + 40);
    for (const p of this.L) {
      p.vx *= p.f; p.vy = p.vy * p.f + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; const q = 1 - p.d / p.l; x.globalAlpha = Math.min(1, q * 1.6) * (p.k === 'et' ? .6 + .4 * Math.sin(p.d * 18 + p.r) : 1); x.fillStyle = p.c;
      if (p.k === 'pt') { x.beginPath(); x.arc(p.x, p.y, p.s * (.4 + q * .6), 0, 6.283); x.fill(); }
      else { x.save(); x.translate(p.x, p.y); x.rotate(p.r); const s = p.s * 2.2; if (p.k === 'et') { x.beginPath(); for (let i = 0; i < 8; i++) { const a = i * .785, R = i % 2 ? s * .3 : s * 1.3; x.lineTo(Math.cos(a) * R, Math.sin(a) * R); } x.fill(); } else x.fillRect(-s / 2, -s / 4, s, s / 2); x.restore(); }
    }
    requestAnimationFrame(t => this.pas(t));
  }
};
addEventListener('resize', () => O && PA.c && PA.taille());
const milieu = e => { const b = e.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2, b]; };
const eclair = (c, f = .9) => { if (!FX.on) return; const e = document.createElement('div'); e.className = 'eclair'; e.style.background = `radial-gradient(circle at 50% 42%,#fff,${c} 35%,#0000 75%)`; $('#ouv').append(e); e.animate([{ opacity: f }, { opacity: 0 }], { duration: 650, easing: 'ease-out' }).onfinish = () => e.remove(); };
const onde = (x, y, c, n = 1) => { if (!FX.on) return; for (let i = 0; i < n; i++) { const e = document.createElement('div'); e.className = 'onde'; e.style.cssText = `left:${x}px;top:${y}px;border-color:${c};box-shadow:0 0 24px ${c},inset 0 0 24px ${c}`; $('#ouv').append(e); e.animate([{ transform: 'translate(-50%,-50%) scale(.1)', opacity: 1 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 0 }], { duration: 850, delay: i * 160, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'backwards' }).onfinish = () => e.remove(); } };
const secousse = (f, d) => FX.on && $('#ouv .scene')?.animate(Array.from({ length: 9 }, (_, i) => ({ transform: i === 8 ? 'none' : `translate(${(Math.random() - .5) * f}px,${(Math.random() - .5) * f}px) rotate(${(Math.random() - .5) * f * .12}deg)` })), { duration: d });

// ---- le sachet ----
// nb : boosters ouverts à la suite (1, 5 ou 10). O.L met leurs cartes bout à bout, 5 par booster
function ouvre(t, nb = 1, offert = false) {
  if (!offert && ![1, 5, 10].includes(nb) || !offert && S.or < prixB(t) * nb) return; if (!dispoB(t)) { finPaq(); shut(); shop(); return toast('Ce booster n’est plus en vente aujourd’hui'); } if (!offert) S.or -= prixB(t) * nb; const L = Array.from({ length: nb }, () => tirage(paquet(t)).sort((a, b) => rangC(a) - rangC(b))).flat(); save(); shut();
  for (const r of L) if (r.sh) new Image().src = `shiny/${imSh(C[r.k])}.webp`;
  const best = L.reduce((a, b) => rangC(b) > rangC(a) ? b : a), coul = getComputedStyle(document.documentElement).getPropertyValue('--' + t).trim() || '#c8ad7a', i = im('sachet_' + t, 'webp'); O = { t, nb, L, best, i: -1, p: 0, ph: 'sac', coul, lum: colR(best) };
  // ligne de déchirure irrégulière, la même pour les deux morceaux
  const Z = Array.from({ length: 27 }, (_, n) => [n / 26 * 100, 9 + (n % 2 ? .55 : -.55) + (Math.random() - .5) * .7]), ligne = Z.map(([x, y]) => `${x.toFixed(1)}% ${y.toFixed(2)}%`);
  O.bas = `polygon(${ligne.join(',')},102% 102%,-2% 102%)`; O.haut = `polygon(-2% -2%,102% -2%,${[...ligne].reverse().join(',')})`;
  $('#ouv')?.remove(); document.body.insertAdjacentHTML('beforeend', `<div id="ouv" class="o2" role="dialog" aria-modal="true" aria-label="Ouverture : ${titreB(t)}" style="--c:var(--${t});--lum:${O.lum}"><canvas aria-hidden="true"></canvas><div class="scene"><div class="arrive"><div class="flotte"><div class="tilt">${nb > 1 ? '<i class="pile p2"></i><i class="pile p1"></i>' : ''}${sachet(t, 'grand')}${nb > 1 ? `<b class="xn">×${nb}</b>` : ''}</div></div></div><p class="guide"><i></i>Glisse de gauche à droite</p></div><div class="acts"><button class="btn lite" data-x="ouvrir">Ouvrir</button></div></div>`);
  const s = $('#ouv .sachet'); s.insertAdjacentHTML('beforeend', `<div class="fuite"></div>${i ? `<i class="reflet" style="-webkit-mask-image:url(${i});mask-image:url(${i})"></i>` : ''}`);
  document.body.classList.add('fige'); PA.start(); souffle(.5, 900, 200, .12);
  setTimeout(() => { if (O?.ph !== 'sac') return; const [x, y, b] = milieu(s); PA.jet(x, y + b.height / 2, 26, { c: ['#fff', O.coul], v: 200, a: -1.57, ev: 2.8, l: .7 }); vibre(15); }, 480);
}
function avance(p) {   // déchirure, de 0 à 1
  if (O.ph !== 'sac') return; const s = $('#ouv .sachet'), d = p - O.p; O.p = p; s.style.setProperty('--p', p); const g = p > .015; if (g !== s.classList.contains('glisse')) { s.classList.toggle('glisse', g); s.querySelector('.bas').style.clipPath = g ? O.bas : ''; s.querySelector('.haut').style.clipPath = g ? O.haut : ''; }
  if (d > .004) { const b = s.getBoundingClientRect(); PA.jet(b.left + b.width * p, b.top + b.height * .09, 3 + d * 60, { c: ['#fff', O.lum, '#ffe9a8'], v: 210, a: -1.2, ev: 2, l: .6, s: 2.2 }); if ((O.cran = (O.cran || 0) + d) > .07) { O.cran = 0; souffle(.07, 2600 + p * 1800, 1500, .22, .8); vibre(6); } }
}
function dechire() {
  if (!O || O.ph !== 'sac') return; if (FX.on && O.p < .9) { const p0 = O.p, t0 = performance.now(), f = t => { if (O?.ph !== 'sac') return; const q = Math.min(1, (t - t0) / 380); avance(p0 + (1 - p0) * q); q < 1 ? requestAnimationFrame(f) : rompt(); }; return requestAnimationFrame(f); } rompt();
}
function rompt() {
  if (O.ph !== 'sac') return; avance(1); O.ph = 'rupture'; const s = $('#ouv .sachet'), [x, , b] = milieu(s), y = b.top + b.height * .09; s.classList.add('ouvert'); $('#ouv .guide')?.remove(); $('#ouv > .acts').innerHTML = '';
  souffle(.45, 3500, 500, .4, .6); notes([[130, 0, .35], [196, .03, .35]]); vibre([30, 40, 60]); eclair(O.lum); secousse(10, 350);
  PA.jet(x, y, 90, { c: ['#fff', O.lum, O.coul], v: 520, a: -1.57, ev: 3, lx: b.width, l: 1.1, s: 3 }); PA.jet(x, y, 26, { c: ['#e3bd62', '#fff3cf', '#b98a2c'], v: 420, a: -1.57, ev: 2.6, lx: b.width, l: 1.6, k: 'ec', g: 520, s: 3.5 });
  setTimeout(() => { if (O) { O.i = 0; table(); montre(); } }, FX.on ? 720 : 0);
}

// ---- les cartes ----
function table() {
  $('#ouv .scene').innerHTML = '<div class="pose"></div>'; $('#ouv > .acts').outerHTML = `<div class="leg4" aria-live="polite"></div><div class="acts"><button class="btn red" data-x="suiv"></button><button class="btn lite" data-x="toutv">Tout voir</button><span class="sauts"><button class="btn" data-x="sautep" aria-label="Passer à la prochaine carte Épique, Légendaire ou shiny">${sv('<path d="M4 5l8 7-8 7zM13 5l8 7-8 7z" fill="currentColor"/>')}Épique</button><button class="btn" data-x="sautsh" aria-label="Passer à la prochaine carte shiny">${sv('<path d="M4 5l8 7-8 7zM13 5l8 7-8 7z" fill="currentColor"/>')}Shiny</button></span></div><p class="nbo" ${O.nb > 1 ? '' : 'hidden'}></p><div class="rang5" aria-hidden="true"></div>`;
}
function montre() {
  if (!O) return; if (O.i >= O.L.length) return bilanPaq(); const r = O.L[O.i], d = C[r.k], g = grosse(r), n = O.i; O.ph = 'dos'; rangee5();
  $('#ouv').dataset.ra = g ? '' : d.rar; $('#ouv .pose').innerHTML = `<div class="tas">${O.L.slice(O.i + 1, O.i - O.i % 5 + 5).map((_, i) => `<i style="--n:${i + 1}"></i>`).join('')}</div><button class="rv ra-${d.rar} ${r.sh ? 'gsh' : ''} ${g ? 'attend' : ''}" data-x="suiv" aria-label="Révéler la carte" style="--lu:${colR(r)}"><span class="ray"></span><span class="colonne"></span><span class="tilt"><span class="flip"><span class="fdos"></span><span class="fface">${card(r.k, { tag: 'span', sh: r.sh })}${g ? '<i class="holo"></i>' : ''}</span></span></span></button>`;
  $('#ouv .leg4').innerHTML = g ? '<b class="myst">Quelque chose brille…</b><small>Touche la carte</small>' : ''; $('#ouv [data-x=suiv].btn').textContent = g ? 'Révéler' : '…'; souffle(.18, 700, 1800, .1);
  if (!g) setTimeout(() => O?.i === n && retourne(), FX.on ? 300 : 0); else vibre(20);
}
const SUSP = { epique: 520, legendaire: 1350, ultra: 2000 };
function retourne() {
  if (!O || O.ph !== 'dos') return; O.ph = 'flip'; const n = O.i, r = O.L[n], d = C[r.k], e = $('#ouv .rv'), ok = () => O?.i === n && O.ph === 'flip', T0 = FX.on ? r.sh ? Math.max(900, SUSP[d.rar] || 0) : SUSP[d.rar] || 0 : 0; e.classList.remove('attend');
  if (T0) {   // montée en tension avant les grosses cartes
    e.classList.add('charge'); e.style.setProperty('--d', T0 + 'ms'); souffle(T0 / 1000, 200, 3200, .2, 2); let k = 0; const it = setInterval(() => { if (!ok() || (k += 60) > T0) return clearInterval(it); const [x, y, b] = milieu(e), a = Math.random() * 6.283, R = b.height * .7; PA.jet(x + Math.cos(a) * R, y + Math.sin(a) * R, 2, { c: ['#fff', colR(r)], v: 420, a: a + Math.PI, ev: .1, g: 0, l: .55, s: 2.4 }); if (k % 240 < 60) vibre(8 + k / 90); }, 60);
  }
  setTimeout(() => { if (!ok()) return; e.classList.remove('charge'); e.classList.add('tourne'); setTimeout(() => ok() && effet(r, e), FX.on ? 230 : 0); setTimeout(() => { if (ok()) O.ph = 'face'; }, FX.on ? 430 : 0); }, T0);
}
function effet(r, e) {
  const d = C[r.k], c = colR(r), [x, y, b] = milieu(e), bord = { lx: b.width * .9, ly: b.height * .9 }; e.classList.add('vue'); $('#ouv').dataset.ra = r.sh ? 'shiny' : d.rar;
  SONS[r.sh ? 'shiny' : d.rar](); if (!d.spe) setTimeout(() => O && cri(d.id, .45), d.hero ? 500 : 160);
  if (d.rar === 'normal' && !r.sh) PA.jet(x, y, 12, { ...bord, c: '#fff6dd', v: 110, l: .6, s: 2 });
  if (d.rar === 'rare' && !r.sh) { PA.jet(x, y, 34, { ...bord, c: ['#fff', c], v: 240, l: .8 }); onde(x, y, c); }
  if (d.rar === 'epique' && !r.sh) { eclair(c, .7); PA.jet(x, y, 80, { ...bord, c: ['#fff', c, '#ff9bf0'], v: 420, l: 1.1 }); PA.jet(x, y, 16, { c: '#fff', v: 300, k: 'et', l: 1.3, s: 4, g: 60 }); onde(x, y, c, 2); secousse(8, 300); vibre([20, 30, 40]); }
  if (d.hero) { eclair('#ffd76a', 1); onde(x, y, '#ffe9a8', 3); secousse(18, 550); vibre([60, 40, 60, 40, 140]); PA.jet(x, y, 150, { c: ['#fff', '#ffc53d', '#ffe9a8', '#ff9d2e'], v: 680, l: 1.6, s: 3.6 }); PA.jet(x, y, 40, { c: ['#fff', '#ffe9a8'], v: 430, k: 'et', l: 2, s: 5, g: 90 }); setTimeout(() => { for (let i = 0; i < 3; i++) setTimeout(() => O?.L[O.i] === r && PA.jet(innerWidth * (.15 + Math.random() * .7), innerHeight * (.12 + Math.random() * .3), 46, { c: ['#ffc53d', '#fff', '#ff9d2e'], v: 300, l: 1.2 }), i * 260); }, 420); titreO(d.rar === 'ultra' ? 'Ultra légendaire !' : 'Légendaire !', d.rar === 'ultra' ? '#ff4f86' : '#ffc53d'); if (d.rar === 'ultra') for (let i = 0; i < 4; i++) setTimeout(() => O?.L[O.i] === r && (onde(x, y, pick(['#ff8a3d', '#8f6bff', '#ff4f86']), 2), PA.jet(x, y, 70, { c: ['#ff8a3d', '#ffc53d', '#8f6bff', '#6fd3ff', '#ff4f86'], v: 620, k: 'et', l: 2, s: 5, g: 30 })), 300 + i * 380); }
  if (r.sh) { eclair('#aef3ff', 1); onde(x, y, '#aef3ff', 3); PA.jet(x, y, 70, { c: ['#ff9bd2', '#ffe27a', '#9dffb0', '#8fd8ff', '#d3a6ff'], v: 480, k: 'et', l: 1.9, s: 5, g: 40 }); vibre([30, 30, 30, 30, 90]); titreO('Shiny !', '#aef3ff'); }
  const sous = r.ecl ? `En double : ${nEcl('+' + r.ecl)} éclats` : r.neuf ? '<em>Nouvelle carte !</em>' : `${r.n} sur ${d.n} dans ta collection`;
  $('#ouv .leg4').innerHTML = `<b>${d.nom}</b><span class="ra-${d.rar}">${r.sh ? 'Shiny, ' : ''}${RNOM[d.rar]}</span><small>${sous}</small>`; $('#ouv [data-x=suiv].btn').textContent = O.i + 1 >= O.L.length ? 'Voir le résumé' : O.i % 5 < 4 ? `Carte suivante (${O.i % 5 + 1} / 5)` : 'Booster suivant';
}
function titreO(t, c) { if (!FX.on) return; const e = document.createElement('div'); e.className = t.length > 13 ? 'titreo long' : 'titreo'; e.textContent = t; e.style.setProperty('--lu', c); $('#ouv').append(e); e.animate([{ opacity: 0, transform: 'translate(-50%,-50%) scale(3)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: .16 }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1.05)', offset: .75 }, { opacity: 0, transform: 'translate(-50%,-90%) scale(1.05)' }], { duration: 1700, easing: 'ease-out', fill: 'both' }).onfinish = () => e.remove(); }
// les 5 emplacements du booster en cours : on n'y touche que si on change de booster, ou après un saut
const caseO = (z, r) => { z.innerHTML = `<img src="${r.sh ? `shiny/${imSh(C[r.k])}.webp` : src(C[r.k])}" alt="">`; z.style.setProperty('--ra', colR(r)); z.className = 'plein'; };
function rangee5(force) {
  const p = Math.floor(O.i / 5), e = $('#ouv .rang5'); if (!force && O.pq === p) return; O.pq = p; e.innerHTML = '<i></i>'.repeat(5); [...e.children].slice(0, O.i % 5).forEach((z, i) => caseO(z, O.L[p * 5 + i])); $('#ouv .nbo').textContent = `Booster ${p + 1} sur ${O.nb}`;
}
// saute à la prochaine carte voulue, ou au résumé s'il n'y en a plus. Les cartes passées sont déjà dans la collection
function saute(ok) {
  if (!O || !['dos', 'flip', 'face', 'vol'].includes(O.ph)) return; const la = ['dos', 'flip'].includes(O.ph); if (la && ok(O.L[O.i])) return retourne();
  const j = O.L.findIndex((r, i) => i > O.i && ok(r)); if (j < 0) return bilanPaq(); $$('#ouv .vole, #ouv .titreo').forEach(e => e.remove()); O.i = j; rangee5(true); souffle(.25, 600, 3000, .15); montre();
}
// bouton ou carte : révèle, ou passe à la suivante
function suite() {
  if (!O) return; if (O.ph === 'dos') return grosse(O.L[O.i]) ? retourne() : null; if (O.ph !== 'face') return; const r = O.L[O.i], e = $('#ouv .rv .fface .card'), z = $$('#ouv .rang5 i')[O.i % 5]; O.ph = 'vol';
  const pose = () => caseO(z, r), va = () => { if (!O || O.ph !== 'vol') return; O.i++; montre(); };
  if (!FX.on) { pose(); return va(); } const a = e.getBoundingClientRect(), b = z.getBoundingClientRect(), f = document.createElement('img'); f.src = e.querySelector('img').src; f.className = 'vole'; f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`; $('#ouv').append(f); $('#ouv .rv').style.visibility = 'hidden'; souffle(.2, 1500, 500, .1);
  f.animate([{ transform: 'none' }, { transform: `translate(${b.left - a.left}px,${b.top - a.top}px) scale(${b.width / a.width},${b.height / a.height})` }], { duration: 300, easing: 'cubic-bezier(.5,0,.8,.6)', fill: 'forwards' }).onfinish = () => { f.remove(); if (O) pose(); }; setTimeout(va, 190);
}
function bilanPaq() {
  const { L, t, nb, best } = O, V = [...L].sort((a, b) => rangC(b) - rangC(a)), neufs = L.filter(r => r.neuf).length, nR = RARES.map(q => [q, L.filter(r => C[r.k].rar === q).length]).reverse().filter(x => x[1]), nS = L.filter(r => r.sh).length; O.i = 99; O.ph = 'fin'; $('#ouv').dataset.ra = ''; notes([[523, 0, .14], [659, .1, .14], [784, .2, .3]]);
  $$('#ouv > :not(canvas)').forEach(e => e.remove()); $('#ouv').insertAdjacentHTML('beforeend', `<div class="bilp ${nb > 1 ? 'lot' : ''}"><h2>${nb > 1 ? `${nb} boosters : ` : ''}${titreB(t)}</h2>${nb > 1 ? `<p class="taux">${nS ? `<span><i style="background:#aef3ff"></i>${nS} shiny</span>` : ''}${nR.map(([q, n]) => `<span class="ra-${q}"><i></i>${RNOM[q]} ${n}</span>`).join('')}<span>${neufs} nouvelle${neufs > 1 ? 's' : ''}</span></p>` : ''}<div class="grid">${V.map((r, i) => `<div class="finale ${r === best && grosse(r) ? 'star' : ''}" style="--i:${nb > 1 ? Math.min(i, 24) / 2.5 : i}">${r.neuf ? '<em class="neuve">Nouveau</em>' : ''}${gainHtml(r, 0)}</div>`).join('')}</div><div id="rwi">Touche une carte pour lire son effet.</div>${gainsTxt(0, L)}<div class="acts">${[1, 5, 10].includes(nb) && !$('.drp') ? `<button class="btn red" data-x="paqok:${t}:${nb}" ${S.or < prixB(t) * nb ? 'disabled' : ''}>Encore ${nb > 1 ? nb : 'un'} ${nEcu(prixB(t) * nb)}</button>` : ''}<button class="btn lite" data-x="finp">Terminé</button></div>${bourse()}</div>`);
  if (grosse(best)) setTimeout(() => { const e = $('#ouv .star'); if (e) { const [x, y] = milieu(e); PA.jet(x, y, 50, { c: ['#fff', colR(best)], v: 320, l: 1.1 }); } }, 450);
}
function finPaq() { O = null; $('#ouv')?.remove(); document.body.classList.remove('fige'); if ($('.paqs')) reshop(); else if ($('.drp')) draft(); }
// ---- doigt ou souris : déchirer, et incliner le sachet ou la carte ----
let gli = null;
addEventListener('pointerdown', e => { if (O?.ph === 'sac' && e.target.closest('#ouv') && !e.target.closest('.btn')) { const b = $('#ouv .sachet').getBoundingClientRect(); gli = { x: e.clientX, w: b.width * .85, id: e.pointerId }; } });
addEventListener('pointermove', e => {
  if (!O) return; const t = FX.on && $('#ouv .tilt'); if (t) { const [x, y, b] = milieu(t), u = Math.max(-1, Math.min(1, (e.clientX - x) / b.width)), v = Math.max(-1, Math.min(1, (e.clientY - y) / b.height)); t.style.setProperty('--ry', u * 16 + 'deg'); t.style.setProperty('--rx', -v * 12 + 'deg'); t.style.setProperty('--mx', 50 + u * 50 + '%'); t.style.setProperty('--my', 50 + v * 50 + '%'); }
  if (!gli || e.pointerId !== gli.id || O.ph !== 'sac') return; const p = Math.max(O.p, Math.min(1, (e.clientX - gli.x) / gli.w)); avance(p); if (p >= .95) { gli = null; rompt(); }
});
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { if (!gli) return; gli = null; if (O?.ph === 'sac' && O.p > .6) dechire(); else if (O) O.p < .12 && O.ph === 'sac' && avance(0); });
// sans cela, l'ordinateur prend l'image du sachet pour la déplacer et coupe le geste de déchirure
addEventListener('dragstart', e => { if (e.target.closest?.('#ouv')) e.preventDefault(); });
