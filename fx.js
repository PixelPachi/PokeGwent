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
  async splash(p) {
    const L = LEAD[p.lead], e = this.add(`<img src="${im(L.id, 'webp')}" alt=""><section><div>${L.pw}</div><p>${L.nom} : ${L.txt}</p></section>`, 'splash', `--c:var(--${p.type})`); snd('lead');
    this.go(e, [{ opacity: 0, transform: 'translate(-60%,-50%) skewY(-3deg)' }, { opacity: 1, transform: 'translate(0,-50%) skewY(-3deg)', offset: .16 }, { opacity: 1, transform: 'translate(1%,-50%) skewY(-3deg)', offset: .86 }, { opacity: 0, transform: 'translate(60%,-50%) skewY(-3deg)' }], 2000); await wait(1850);
  },
  // l'adversaire montre sa carte en grand avant de la poser
  async reveal(k) {
    const d = C[k], e = this.add(card(k, { tag: 'div' }) + (d.spe ? `<p>${d.txt}</p>` : d.ab ? `<p>${AB[d.ab][0]} : ${AB[d.ab][1]}</p>` : ''), 'revele'), ms = d.ab || d.spe ? 1700 : 950;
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
      if (e.t === 'poison' && a && b) { for (let i = 0; i < 6; i++) this.shoot(a, { left: b.left + i * b.width / 6, top: b.top, width: 1, height: b.height }, '<div style="height:14px;border-radius:50% 50% 50% 4px;background:#7be04a"></div>', 14, 480, i * 50); setTimeout(() => this.ring(b, '#7be04a'), 560); ms = 760; }
      if (e.t === 'berceuse' && a && b) { for (let i = 0; i < 5; i++) this.shoot(a, b, `<div style="color:#d9ceff;text-shadow:0 2px 4px #000">${IC.berceuse}</div>`, 34, 700, i * 110, false); setTimeout(() => this.ring(b, '#b9a7ff'), 1000); ms = 1100; }
      if (e.t === 'pillage' && a && b) { for (let i = 0; i < 7; i++) this.shoot(b, a, this.COIN, 20, 480, i * 60, false); ms = 860; }
      if (e.t === 'copie' && a) { for (const c of ['#d58bff', '#a35cff']) this.ring(a, c); ms = 500; }
      if (e.t === 'evo' && a && e.esp && old.m.get(e.esp)) { const o = old.m.get(e.esp), [x, y] = this.mid(o.r), [X, Y] = this.mid(a), g = this.add(o.h, '', `left:${o.r.left}px;top:${o.r.top}px;z-index:5`), c = g.firstElementChild; c.style.marginLeft = 0; c.style.setProperty('--h', o.r.height + 'px'); c.classList.remove('pop');
        this.go(g, [{ transform: 'none', opacity: 1 }, { transform: 'scale(1.3)', opacity: 1, offset: .25 }, { transform: `translate(${X - x}px,${Y - y}px) scale(.8)`, opacity: .2 }], 700, 0, 'ease-in-out'); setTimeout(() => { this.rays(a, '#ffe48a'); this.ring(a, '#fff'); }, 620); ms = 1400; }
      else if (e.t === 'evo' && a) { this.rays(a, '#ffe48a'); this.ring(a, '#fff'); ms = 900; }
      if (e.t === 'soin' && a) { this.rays(a, '#ffd0ec'); const g = this.add('', '', `left:${a.left}px;top:0;width:${a.width}px;height:${a.bottom}px;background:linear-gradient(#fff0,#ffe9b3cc)`); this.go(g, [{ opacity: 0 }, { opacity: 1, offset: .3 }, { opacity: 0 }], 900); ms = 800; }
      if (e.t === 'rage') { const r = at(e.u), el = document.querySelector(`.board [data-u="${e.u}"]`), dl = 120 + nr++ * 130; if (r) { setTimeout(() => { this.rays(r, '#ff4a3a'); this.ring(r, '#ff2a1a'); const [x, y] = this.mid(r); this.burst(x, y, '#ff6a4a', 14, 80); this.shake(6); snd('ko'); }, dl + 260); el?.animate([0, 1, -1, 1, -1, 1, 0].map((x, i) => ({ transform: `translateX(${x * 5}px) scale(${1 + i * .03}) rotate(${x * 3}deg)`, filter: `brightness(${1 + i * .15}) sepia(${i * .15}) hue-rotate(-30deg)` })), { duration: 420, delay: dl }); } ms = Math.max(ms, 760 + nr * 130); }
      if (e.t === 'coeur') { const o = old.m.get(e.to)?.r || b, dl = nr++ * 150; if (o) { const s = a || { left: bd.left + bd.width / 2, top: e.i === D.me ? bd.bottom : bd.top, width: 1, height: 1 }; for (let i = 0; i < 4; i++) this.shoot(s, o, this.COEUR, 30 - i * 4, 560, dl + i * 70, false); setTimeout(() => { this.ring(o, '#ff8cc6'); const [x, y] = this.mid(o); this.burst(x, y, '#ffb3d9', 10, 55); }, dl + 560); } ms = Math.max(ms, 820 + dl); }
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
