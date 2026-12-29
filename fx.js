// Effets visuels. Le moteur annonce ce qui s'est passé (G.ev), FX le met en scène par-dessus le plateau.
const FX = {
  on: !matchMedia('(prefers-reduced-motion: reduce)').matches,
  get z() { return document.getElementById('fx'); },
  add(html, cls = '', st = '') { const e = document.createElement('div'); e.className = cls; e.style.cssText = st; e.innerHTML = html; this.z.append(e); return e; },
  // anime puis retire l'élément (minuterie plutôt que promesse d'animation : un onglet caché ne bloque pas la partie)
  go(e, k, ms, delay = 0, easing = 'ease-out') { e.animate(k, { duration: ms, delay, easing, fill: 'both' }); setTimeout(() => e.remove(), ms + delay + 30); },
  mid: r => [r.left + r.width / 2, r.top + r.height / 2],
  // photo du plateau avant le coup : position et image de chaque carte, total de chaque rangée
  snap() { const m = new Map(), s = {}; document.querySelectorAll('.board [data-u]').forEach(e => m.set(+e.dataset.u, { r: e.getBoundingClientRect(), h: e.outerHTML })); document.querySelectorAll('.row').forEach(e => s[e.dataset.side + e.dataset.row] = +e.querySelector('.rh b').textContent); return { m, s }; },
  async splash(p, vite = 1) {
    const L = LEAD[p.lead], e = this.add(`<img src="${im(L.id, 'webp')}" alt=""><section><div>${L.pw}</div><p>${L.nom} : ${L.txt}</p></section>`, 'splash', `--c:var(--${p.type})`); snd('lead');
    this.go(e, [{ opacity: 0, transform: 'translate(-60%,-50%) skewY(-3deg)' }, { opacity: 1, transform: 'translate(0,-50%) skewY(-3deg)', offset: .16 }, { opacity: 1, transform: 'translate(1%,-50%) skewY(-3deg)', offset: .86 }, { opacity: 0, transform: 'translate(60%,-50%) skewY(-3deg)' }], 2000 * vite); await wait(1850 * vite);
  },
  // l'adversaire montre sa carte en grand avant de la poser
  async reveal(k, vite = 1, qui = '') {
    const d = C[k], e = this.add(card(k, { tag: 'div' }) + (d.spe ? `<p>${d.txt}</p>` : d.ab ? `<p>${AB[d.ab][0]} : ${AB[d.ab][1]}</p>` : '') + (qui ? `<p>${qui}</p>` : ''), 'revele'), ms = (d.ab || d.spe ? 1700 : 950) * vite;
    this.go(e, [{ opacity: 0, transform: 'translate(-50%,-120%) rotateY(180deg)' }, { opacity: 1, transform: 'translate(-50%,-50%)', offset: .2 }, { opacity: 1, transform: 'translate(-50%,-50%)', offset: .88 }, { opacity: 0, transform: 'translate(-50%,-50%) scale(.35)' }], ms); await wait(ms - 80);
  },
  shake(n = 9) { document.querySelector('.board')?.animate([0, 1, -1, .7, -.6, .3, 0].map(x => ({ transform: `translate(${x * n}px,${-x * n * .6}px)` })), 420); },
  burst(x, y, col, n = 12, d = 70) { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + Math.random() * .4, l = d * (.6 + Math.random() * .6), e = this.add('', '', `left:${x}px;top:${y}px;width:9px;height:9px;border-radius:50%;background:${col}`); this.go(e, [{ transform: 'translate(-50%,-50%) scale(1.4)' }, { transform: `translate(${Math.cos(a) * l}px,${Math.sin(a) * l}px) scale(0)` }], 520); } },
  ring(r, col) { const e = this.add('', '', `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:10px;border:5px solid ${col};box-shadow:0 0 30px ${col},inset 0 0 30px ${col}`); this.go(e, [{ transform: 'scale(.8)', opacity: 1 }, { transform: 'scale(2)', opacity: 0 }], 650); },
  rays(r, col) { const [x, y] = this.mid(r), s = r.height * 2.6, e = this.add('', '', `left:${x - s / 2}px;top:${y - s / 2}px;width:${s}px;height:${s}px;border-radius:50%;background:repeating-conic-gradient(${col} 0 9deg,#0000 9deg 24deg);-webkit-mask:radial-gradient(#000 20%,#0000 68%);mask:radial-gradient(#000 20%,#0000 68%)`); this.go(e, [{ transform: 'scale(.2) rotate(0)', opacity: 1 }, { transform: 'scale(1) rotate(50deg)', opacity: 0 }], 950); },
  // projectile en cloche de a vers b
  shoot(a, b, html, size, ms, delay = 0, turn = true) {
    const [x, y] = this.mid(a), [X, Y] = this.mid(b), h = -Math.min(120, Math.hypot(X - x, Y - y) * .3), K = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12, px = x + (X - x) * t, py = y + (Y - y) * t + h * 4 * t * (1 - t), an = turn ? Math.atan2(Y - y + h * 4 * (1 - 2 * t), X - x) : t * 4; K.push({ transform: `translate(${px}px,${py}px) translate(-50%,-50%) rotate(${an}rad)`, opacity: 1 }); }
    const e = this.add(html, '', `left:0;top:0;width:${size}px;opacity:0`); this.go(e, K, ms, delay, 'linear');
  },
  ARROW: '<svg viewBox="0 0 60 16" style="display:block;filter:drop-shadow(0 2px 2px #000)"><path d="M4 8h44" stroke="#8a5a2b" stroke-width="3"/><path d="m46 2 13 6-13 6z" fill="#e9eef2"/><path d="M2 2l8 6-8 6M8 2l8 6-8 6" stroke="#fff" stroke-width="2" fill="none"/></svg>',
  COIN: '<svg viewBox="0 0 20 20" style="display:block"><circle cx="10" cy="10" r="9" fill="#ffd45e" stroke="#9a6810" stroke-width="2"/><circle cx="10" cy="10" r="4" fill="none" stroke="#9a6810" stroke-width="2"/></svg>',
  COEUR: '<svg viewBox="0 0 24 24" style="display:block;filter:drop-shadow(0 2px 3px #4a0030)"><path d="M12 21C5 15 2 12 2 8a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 4-3 7-10 13z" fill="#ff6fb5" stroke="#fff" stroke-width="1.6"/></svg>',
  // éclair en zigzag de haut en bas jusqu'à la carte
  eclair(r, delay = 0) {
    const [x, y] = this.mid(r), h = y + 40, P = []; for (let i = 0; i <= 9; i++) P.push(`${60 + (i && i < 9 ? (Math.random() - .5) * 74 : 0)},${h * i / 9}`);
    const e = this.add(`<svg width="120" height="${h}" style="overflow:visible"><polyline points="${P.join(' ')}" fill="none" stroke="#ffe34d" stroke-width="12" stroke-linejoin="round" opacity=".55"/><polyline points="${P.join(' ')}" fill="none" stroke="#fffbe0" stroke-width="4.5" stroke-linejoin="round"/></svg>`, '', `left:${x - 60}px;top:-40px;opacity:0;filter:drop-shadow(0 0 10px #ffd400)`);
    this.go(e, [{ opacity: 0 }, { opacity: 1, offset: .08 }, { opacity: .25, offset: .3 }, { opacity: 1, offset: .42 }, { opacity: 0 }], 460, delay); setTimeout(() => { this.burst(x, y, '#fff27a', 14, 75); this.ring(r, '#ffe34d'); this.shake(5); snd('ko'); }, delay + 60);
  },
  // début de manche : ce que les passifs ont laissé sur le terrain
  manche() { document.querySelectorAll('.board .a-rac').forEach(e => { const r = e.getBoundingClientRect(), [x, y] = this.mid(r); this.rays(r, '#7be07a'); this.burst(x, y, '#8be36a', 16, 80); e.animate([{ transform: 'translateY(14px) scale(.8)', filter: 'brightness(2)' }, { transform: 'none', filter: 'none' }], 700); }); document.querySelectorAll('.board .row.rage').forEach(e => this.ring(e.getBoundingClientRect(), '#ff3b28')); },
  num(r, n) { const [x, y] = this.mid(r), e = this.add((n > 0 ? '+' : '−') + Math.abs(n), 'num' + (n < 0 ? ' m' : ''), `left:${x}px;top:${y}px`); this.go(e, [{ transform: 'translate(-50%,-50%) scale(.4)', opacity: 0 }, { transform: 'translate(-50%,-70%) scale(1.25)', opacity: 1, offset: .25 }, { transform: 'translate(-50%,-150%)', opacity: 0 }], 1250); },
  async run(ev, old) {
    let ms = 260, nr = 0; const at = u => document.querySelector(`.board [data-u="${u}"]`)?.getBoundingClientRect() || old.m.get(u)?.r, bd = document.querySelector('.rows')?.getBoundingClientRect(); if (!bd) return;
    const strike = ev.find(e => ['tir', 'duel'].includes(e.t)), hit = strike ? 480 : 60, big = ev.some(e => e.t === 'play' && e.k === 'explo') || ev.some(e => e.t === 'leader') && ev.some(e => e.t === 'ko');
    for (const e of ev) {
      const a = e.from != null && at(e.from), b = e.to != null && at(e.to);
      if (e.t === 'tir' && a && b) { this.shoot(a, b, this.ARROW, 74, 440); setTimeout(() => { const [x, y] = this.mid(b); this.burst(x, y, '#ffb36b', 10, 50); this.shake(4); }, 440); ms = 700; }
      if (e.t === 'duel' && a && b) {
        const cx = (this.mid(a)[0] + this.mid(b)[0]) / 2, cy = (this.mid(a)[1] + this.mid(b)[1]) / 2;
        for (const [r, k, s] of [[a, e.k, -1], [b, e.k2, 1]]) { const [x, y] = this.mid(r), g = this.add(card(k, { tag: 'div', st: '--h:170px' }), '', `left:${cx}px;top:${cy}px`); this.go(g, [{ transform: `translate(${x - cx}px,${y - cy}px) translate(-50%,-50%) scale(.5)` }, { transform: `translate(${s * 190}px,0) translate(-50%,-50%) rotate(${s * 9}deg)`, offset: .42 }, { transform: `translate(${s * 60}px,0) translate(-50%,-50%) rotate(${s * -7}deg)`, offset: .6 }, { transform: `translate(${s * 120}px,0) translate(-50%,-50%)`, opacity: 1, offset: .8 }, { transform: `translate(${s * 120}px,0) translate(-50%,-50%)`, opacity: 0 }], 1150); }
        setTimeout(() => { this.burst(cx, cy, '#fff2b0', 20, 120); this.shake(7); snd('ko'); }, 680); ms = 1200;
      }
      // pouvoirs de leader : foudre, lave, lame
      if (e.t === 'tir' && e.lead && b) { const dl = nr++ * (e.lead === 'vortex' ? 70 : 330); if (e.lead === 'foudre') this.eclair(b, dl); else if (e.lead === 'vortex') setTimeout(() => { const [x, y] = this.mid(b); this.burst(x, y, '#ff7a1f', 14, 60); this.ring(b, '#ff4a12'); this.shake(4); }, dl); else { const [x, y] = this.mid(b), g = this.add('', '', `left:${x - 170}px;top:${y - 5}px;width:340px;height:10px;border-radius:50%;background:linear-gradient(90deg,#0000,#dff6ff,#fff,#dff6ff,#0000);box-shadow:0 0 22px #6fd0ff`); this.go(g, [{ transform: 'rotate(-38deg) scaleX(0)', opacity: 1 }, { transform: 'rotate(-38deg) scaleX(1)', opacity: 1, offset: .35 }, { transform: 'rotate(-38deg) scaleX(1.2) scaleY(.2)', opacity: 0 }], 520); this.shake(9); } ms = Math.max(ms, 760 + dl); }
      if (e.t === 'revenant' || e.t === 'terrier') { const r = at(e.u), el = document.querySelector(`.board [data-u="${e.u}"]`); if (r) { this.rays(r, '#7ff0e4'); this.ring(r, '#35c9bd'); el?.animate([{ opacity: 0, transform: 'translateY(40px) scale(.8)', filter: 'brightness(3)' }, { opacity: 1, transform: 'none', filter: 'none' }], { duration: 800, easing: 'ease-out' }); } ms = Math.max(ms, 900); }
      if (e.t === 'appel') { for (const [n, u] of e.U.entries()) { const r = at(u); if (r) setTimeout(() => { this.rays(r, '#7ff0e4'); this.ring(r, '#ff8a8a'); }, n * 140); } ms = Math.max(ms, 900); }
      if (e.t === 'embuscade') { const r = at(e.u), el = document.querySelector(`.board [data-u="${e.u}"]`), dl = nr++ * 160; if (r) setTimeout(() => { this.rays(r, '#c9a2ff'); this.ring(r, '#8a5cc4'); const [x, y] = this.mid(r); this.burst(x, y, '#3a2a55', 14, 80); this.shake(6); }, dl + 200); el?.animate([{ transform: 'rotateY(180deg) scale(1.2)', filter: 'brightness(.2)' }, { transform: 'rotateY(0) scale(1.15)', filter: 'brightness(1.6)', offset: .7 }, { transform: 'none', filter: 'none' }], { duration: 620, delay: dl, fill: 'backwards' }); ms = Math.max(ms, 950 + dl); }
      if (e.t === 'blinde') { const r = at(e.u); if (r) this.ring(r, '#dfe9f2'); ms = Math.max(ms, 600); }
      if (e.t === 'forge' && b) { const [x, y] = this.mid(b); this.burst(x, y, '#ffb03a', 16, 70); this.ring(b, '#ff8a2a'); this.num(b, e.n); ms = Math.max(ms, 800); }
      if (e.t === 'cauchemar' && b) { this.ring(b, '#8a5cc4'); this.burst(...this.mid(b), '#2a1a44', 9, 60); ms = Math.max(ms, 800); }
      if (e.t === 'echange') { for (const u of [e.u, e.u2]) { const r = at(u); if (r) { this.rays(r, '#ff9ed0'); this.ring(r, '#c04aa0'); } } ms = Math.max(ms, 950); }
      if (e.t === 'temps' && old.m.get(e.u)) { const o = old.m.get(e.u), g = this.add(o.h, '', `left:${o.r.left}px;top:${o.r.top}px;z-index:5`), c = g.firstElementChild; c.style.marginLeft = 0; c.style.setProperty('--h', o.r.height + 'px'); c.classList.remove('pop'); this.go(g, [{ transform: 'none', opacity: 1 }, { transform: 'rotate(-360deg) scale(.1)', opacity: 0 }], 900, 0, 'ease-in'); this.ring(o.r, '#8fc4ff'); ms = Math.max(ms, 950); }
      if (e.t === 'elan' || e.t === 'revanche') { const r = at(e.u); if (r) { this.rays(r, '#ffe08a'); this.ring(r, '#f0b93a'); } ms = Math.max(ms, 700); }
      if (e.t === 'statik') { const r = at(e.u); if (r) this.eclair(r, 180); ms = Math.max(ms, 760); }
      if (e.t === 'pare') { const r = old.m.get(e.u)?.r || at(e.u); if (r) setTimeout(() => { const [x, y] = this.mid(r); this.ring(r, '#bff3ff'); for (const c of ['#e8fbff', '#9fe4ff', '#ffc6ec']) this.burst(x, y, c, 8, 85); }, 420); ms = Math.max(ms, 900); }
      if (e.t === 'ascension' && b) { this.rays(b, '#8dffb0'); this.ring(b, '#4be08a'); this.num(b, e.n); this.shake(7); ms = 1000; }
      if (e.t === 'permu' && a && b) { for (let i = 0; i < 7; i++) this.shoot(a, b, '<div style="height:18px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#5cc8ff 60%,#2a7fd0)"></div>', 18, 620, i * 65, false); setTimeout(() => this.num(b, e.n), 700); ms = 1150; }
      if (e.t === 'leader' && ['masque', 'diamant', 'victoire', 'egide', 'indes'].includes(LEAD[(D || X).G.p[e.i].lead].fx)) { const c = { masque: '#6fd06a', diamant: '#c9f4ff', victoire: '#ffb03a', egide: '#ffd98a', indes: '#dfe9f2' }[LEAD[(D || X).G.p[e.i].lead].fx]; document.querySelectorAll(`.row[data-side="${e.i}"] .cards .card`).forEach((z, i) => { const r = z.getBoundingClientRect(); setTimeout(() => this.ring(r, c), i * 60); }); ms = Math.max(ms, 800); }
      if (e.t === 'poison' && a && b) { for (let i = 0; i < 6; i++) this.shoot(a, { left: b.left + i * b.width / 6, top: b.top, width: 1, height: b.height }, '<div style="height:14px;border-radius:50% 50% 50% 4px;background:#7be04a"></div>', 14, 480, i * 50); setTimeout(() => this.ring(b, '#7be04a'), 560); ms = 760; }
      if (e.t === 'gel') { const r = at(e.to) || b; if (r) { this.ring(r, '#dff6ff'); const [x, y] = this.mid(r); for (const c of ['#e8fbff', '#9fdcff']) this.burst(x, y, c, 9, 70); } ms = Math.max(ms, 760); }
      if (e.t === 'berceuse' && a && b) { for (let i = 0; i < 5; i++) this.shoot(a, b, `<div style="color:#d9ceff;text-shadow:0 2px 4px #000">${IC.berceuse}</div>`, 34, 700, i * 110, false); setTimeout(() => this.ring(b, '#b9a7ff'), 1000); ms = 1100; }
      if (e.t === 'pillage' && a && b) { for (let i = 0; i < 7; i++) this.shoot(b, a, this.COIN, 20, 480, i * 60, false); ms = 860; }
      if (e.t === 'copie' && a) { for (const c of ['#d58bff', '#a35cff']) this.ring(a, c); ms = 500; }
      if (e.t === 'evo' && a && e.esp && old.m.get(e.esp)) { const o = old.m.get(e.esp), [x, y] = this.mid(o.r), [X, Y] = this.mid(a), g = this.add(o.h, '', `left:${o.r.left}px;top:${o.r.top}px;z-index:5`), c = g.firstElementChild; c.style.marginLeft = 0; c.style.setProperty('--h', o.r.height + 'px'); c.classList.remove('pop');
        this.go(g, [{ transform: 'none', opacity: 1 }, { transform: 'scale(1.3)', opacity: 1, offset: .25 }, { transform: `translate(${X - x}px,${Y - y}px) scale(.8)`, opacity: .2 }], 700, 0, 'ease-in-out'); setTimeout(() => { this.rays(a, '#ffe48a'); this.ring(a, '#fff'); }, 620); ms = 1400; }
      else if (e.t === 'evo' && a) { this.rays(a, '#ffe48a'); this.ring(a, '#fff'); ms = 900; }
      if (e.t === 'soin' && a) { this.rays(a, '#ffd0ec'); const g = this.add('', '', `left:${a.left}px;top:0;width:${a.width}px;height:${a.bottom}px;background:linear-gradient(#fff0,#ffe9b3cc)`); this.go(g, [{ opacity: 0 }, { opacity: 1, offset: .3 }, { opacity: 0 }], 900); ms = 800; }
      if (e.t === 'rage') { const r = at(e.u), el = document.querySelector(`.board [data-u="${e.u}"]`), dl = 120 + nr++ * 130; if (r) { setTimeout(() => { this.rays(r, '#ff4a3a'); this.ring(r, '#ff2a1a'); const [x, y] = this.mid(r); this.burst(x, y, '#ff6a4a', 14, 80); this.shake(6); snd('ko'); }, dl + 260); el?.animate([0, 1, -1, 1, -1, 1, 0].map((x, i) => ({ transform: `translateX(${x * 5}px) scale(${1 + i * .03}) rotate(${x * 3}deg)`, filter: `brightness(${1 + i * .15}) sepia(${i * .15}) hue-rotate(-30deg)` })), { duration: 420, delay: dl }); } ms = Math.max(ms, 760 + nr * 130); }
      if (e.t === 'coeur') { const o = old.m.get(e.to)?.r || b, dl = nr++ * 150; if (o) { const s = a || { left: bd.left + bd.width / 2, top: e.i === (D || X).me ? bd.bottom : bd.top, width: 1, height: 1 }; for (let i = 0; i < 4; i++) this.shoot(s, o, this.COEUR, 30 - i * 4, 560, dl + i * 70, false); setTimeout(() => { this.ring(o, '#ff8cc6'); const [x, y] = this.mid(o); this.burst(x, y, '#ffb3d9', 10, 55); }, dl + 560); } ms = Math.max(ms, 820 + dl); }
      // charmé : la carte s'envole d'un camp à l'autre
      if (e.t === 'charme') { const o = old.m.get(e.u), r = at(e.u), el = document.querySelector(`.board [data-u="${e.u}"]`), dl = 500 + nr * 150; if (o && r && el) {
        el.animate([{ opacity: 0 }, { opacity: 0, offset: .97 }, { opacity: 1 }], { duration: dl + 760 });
        const [x, y] = this.mid(o.r), [X, Y] = this.mid(r), g = this.add(o.h, '', `left:${o.r.left}px;top:${o.r.top}px;z-index:5`), c = g.firstElementChild; c.style.marginLeft = 0; c.style.setProperty('--h', o.r.height + 'px'); c.classList.remove('pop');
        this.go(g, [{ transform: 'none' }, { transform: 'scale(1.25) rotate(-6deg)', offset: .2 }, { transform: `translate(${(X - x) / 2}px,${(Y - y) / 2}px) scale(1.7) rotate(8deg)`, offset: .6 }, { transform: `translate(${X - x}px,${Y - y}px)` }], 760, dl, 'ease-in-out');
        setTimeout(() => { this.rays(r, '#ff9ed0'); this.burst(X, Y, '#ff6fb5', 16, 90); snd('evo'); }, dl + 740); } ms = Math.max(ms, dl + 1050); }
      if (e.t === 'horde') { this.shake(5); ms = Math.max(ms, 420); }
      if (e.t === 'play' && C[e.k].meteo) { const c = { c: '#cfeeff', d: '#e6ebee', s: '#e3b25a' }[C[e.k].meteo], g = this.add('', '', `left:${bd.left}px;top:${bd.top}px;width:${bd.width}px;height:${bd.height}px;background:linear-gradient(100deg,#0000,${c},#0000)`); this.go(g, [{ transform: 'translateX(-90%)', opacity: .95 }, { transform: 'translateX(90%)', opacity: .95 }], 800, 0, 'linear'); ms = 760; }
      if (e.t === 'play' && e.k === 'zenith') { this.rays({ left: bd.left, top: bd.top, width: bd.width, height: bd.height / 2 }, '#fff3b0'); ms = 700; }
      if (e.t === 'play' && C[e.k].boost) { const r = document.querySelector(`.row[data-side="${e.i}"][data-row="${C[e.k].boost}"]`)?.getBoundingClientRect() || bd; this.ring(r, '#ffd45e'); for (let i = 0; i < 9; i++) this.shoot({ left: r.left, top: r.bottom + 60, width: 1, height: 1 }, { left: r.left + r.width * (i + 1) / 10, top: r.top, width: 1, height: r.height }, this.ARROW, 60, 420, i * 45); ms = 800; }
    }
    if (big) { const g = this.add('', '', `left:${bd.left}px;top:${bd.top}px;width:${bd.width}px;height:${bd.height}px;background:radial-gradient(#fff6c8,#ff8a1fcc 35%,#c2200a00 70%)`); this.go(g, [{ transform: 'scale(.1)', opacity: 1 }, { transform: 'scale(1.5)', opacity: 0 }], 650); this.shake(16); ms = Math.max(ms, 750); }
    // les K.O. : la carte se brise en deux
    for (const e of ev) if (e.t === 'ko') {
      const o = old.m.get(e.u); if (!o) continue; ms = Math.max(ms, hit + 520);
      for (const s of [0, 1]) { const g = this.add(o.h, '', `left:${o.r.left}px;top:${o.r.top}px;clip-path:polygon(${s ? '100% 0,100% 100%,0 100%' : '0 0,100% 0,0 100%'})`), c = g.firstElementChild; c.style.marginLeft = 0; c.style.setProperty('--h', o.r.height + 'px'); c.classList.remove('pop'); this.go(g, [{ transform: 'none', opacity: 1 }, { transform: 'none', opacity: 1, filter: 'brightness(2.4)', offset: .25 }, { transform: `translate(${s ? 34 : -34}px,${s ? 40 : 14}px) rotate(${s ? 16 : -16}deg)`, opacity: 0 }], 700, hit - 60); }
    }
    document.querySelectorAll('.row').forEach(e => { const n = +e.querySelector('.rh b').textContent - (old.s[e.dataset.side + e.dataset.row] || 0); if (n) this.num(e.querySelector('.rh').getBoundingClientRect(), n); });
    await wait(ms);
  }
};
