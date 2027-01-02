// Duel à deux. Le moteur est déterministe : on échange seulement decks, graine, cartes changées et coups.
// Canal réel : PeerJS 1.5.4 (WebRTC, licence MIT, copie locale peerjs.min.js). « ?test » dans l'adresse : BroadcastChannel entre deux onglets du même navigateur.
const Net = {
  // les pages claude.ai bloquent WebRTC : le bouton n'apparaît que sur un hébergement classique
  ok: !/claude/.test(location.hostname) && self === top, send: null, close() { this.stop?.(); this.send = this.stop = null; },
  id: c => 'pokegwent-' + c.toLowerCase(),
  lib() { return window.Peer ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'peerjs.min.js'; s.onload = ok; s.onerror = no; document.head.append(s); }); },
  async open(code, host, on) {                     // on = {open, msg, fail}
    if (/[?&]test/.test(location.search)) {
      const b = new BroadcastChannel(this.id(code)), moi = Math.random(); let up = false;
      this.send = m => b.postMessage({ moi, m }); this.stop = () => { b.postMessage({ moi, m: { t: 'bye' } }); b.close(); };
      b.onmessage = e => { if (e.data.moi === moi) return; const m = e.data.m; if (m.t === 'hi') { if (!up) { up = true; this.send({ t: 'hi' }); on.open(); } } else if (m.t === 'bye') on.fail('Ton adversaire a quitté le duel.'); else on.msg(m); };
      this.send({ t: 'hi' }); return;
    }
    try { await this.lib(); } catch { return on.fail('Le service de connexion ne répond pas. Réessaie dans un instant.'); }
    const P = host ? new Peer(this.id(code)) : new Peer(); let fini = false;
    this.stop = () => { fini = true; P.destroy(); };
    const lie = c => { c.on('open', () => { this.send = m => c.send(m); on.open(); }); c.on('data', on.msg); c.on('close', () => fini || on.fail('Ton adversaire a quitté le duel.')); };
    let pris = false;
    if (host) P.on('connection', c => { if (pris) return c.close(); pris = true; lie(c); }); else P.on('open', () => lie(P.connect(this.id(code), { reliable: true })));
    P.on('error', e => fini || on.fail(e.type === 'peer-unavailable' ? 'Aucune partie avec ce code. Vérifie-le avec ton ami.' : 'La connexion a échoué. Réessaie.'));
  },
  // Recherche d'un inconnu, sans code : le premier arrivé prend un nom connu de tous (le hall) et attend, le suivant voit que le nom est pris et s'y connecte.
  // Une fois la paire formée, l'hôte rend le nom pour les suivants. Trois halls, au cas où un nom resterait bloqué ; on revient toujours vers le premier.
  // on = { open(hôte), msg, fail } ; Net.opt : réglages PeerJS, seulement pour les tests
  async hall(nom, on) {
    let stop = false, P = null, t = null, pris = false; const H = 3, lache = () => { clearTimeout(t); P?.destroy(); P = null; }, plus = (f, ms) => { clearTimeout(t); t = setTimeout(() => stop || pris || f(), ms); }, ici = i => this.id(nom + '-' + i), peer = id => id ? new Peer(id, this.opt) : new Peer(this.opt);
    this.stop = () => { stop = true; lache(); };
    try { await this.lib(); } catch { return; } if (stop) return;
    const lie = (c, hote) => { pris = true; clearTimeout(t); this.send = m => c.send(m); c.on('close', () => stop || on.fail('Ton adversaire a quitté le match.')); on.open(hote); };
    const attend = i => {
      lache(); const p = P = peer(ici(i));
      p.on('open', () => { if (i) plus(() => attend(0), 12000 + Math.random() * 8000); });
      p.on('connection', c => c.on('open', () => { if (pris || stop) return c.close(); c.on('data', m => on.msg(m)); c.send({ t: '_ok' }); lie(c, true); p.disconnect(); }));
      p.on('error', e => { if (stop || pris || P !== p) return; if (e.type === 'unavailable-id') rejoint(i); else plus(() => attend(0), 4000); });
    };
    const rejoint = i => {
      lache(); const p = P = peer(), rate = () => { if (!stop && !pris && P === p) plus(() => attend((i + 1) % H), 200 + Math.random() * 900); };
      p.on('open', () => { const c = p.connect(ici(i), { reliable: true }); let ok = false; c.on('data', m => { if (ok) return on.msg(m); if (m?.t === '_ok' && !stop && P === p) { ok = true; lie(c, false); } }); c.on('close', () => ok || rate()); });
      p.on('error', () => P === p && !pris && plus(() => attend(i), 200 + Math.random() * 900)); plus(() => attend((i + 1) % H), 8000);
    };
    attend(0);
  },
  // Table à quatre : l'hôte est relié à chaque invité. on = {pret, arrive(id), part(id), msg(m, id), fail, muet(id), revient(id)}
  // Net.send(m) : l'hôte écrit à tous, un invité écrit à l'hôte. Net.a(id, m) : l'hôte écrit à un seul.
  async salle(code, host, on) {
    const nom = this.id('t4' + code);
    if (/[?&]test/.test(location.search)) {
      const b = new BroadcastChannel(nom), moi = Math.random().toString(36).slice(2), vus = new Set(); let lie = false;
      const env = (m, a) => b.postMessage({ de: moi, a, m, host }); this.send = m => env(m, host ? 'tous' : 'hote'); this.a = (id, m) => env(m, id); this.stop = () => { env({ t: '_bye' }, host ? 'tous' : 'hote'); b.close(); };
      b.onmessage = ({ data: { de, a, m } }) => {
        if (a !== moi && a !== (host ? 'hote' : 'tous')) return;
        if (host) { if (m.t === '_bye') { if (vus.delete(de)) on.part(de); } else if (m.t === '_hi') { vus.add(de); this.a(de, { t: '_ok' }); on.arrive(de); } else if (vus.has(de)) on.msg(m, de); }
        else if (m.t === '_ok') { lie = true; on.pret(); } else if (m.t === '_bye') on.fail('L’hôte a quitté la table.'); else if (lie) on.msg(m);
      };
      if (host) on.pret(); else { this.send({ t: '_hi' }); setTimeout(() => lie || on.fail('Aucune table avec ce code. Vérifie-le avec ton ami.'), 2500); } return;
    }
    try { await this.lib(); } catch { return on.fail('Le service de connexion ne répond pas. Réessaie dans un instant.'); }
    const P = host ? new Peer(nom) : new Peer(), L = new Map(), vu = new Map(), muets = new Set(); let fini = false, tic = Date.now(); const fin = m => { if (fini) return; this.stop(); on.fail(m); };
    // signe de vie toutes les 4 secondes ; si notre propre page a été mise en veille, on remet les compteurs à zéro
    const vie = setInterval(() => { const t = Date.now(), gel = t - tic > 9000; tic = t; if (gel) for (const k of vu.keys()) vu.set(k, t); this.send?.({ t: '_p' });
      for (const [k, x] of vu) if (!host) { if (t - x > 16000) fin('L’hôte a quitté la table.'); } else if (t - x > 25000 && !muets.has(k)) { muets.add(k); on.muet?.(k); } }, 4000);
    this.stop = () => { fini = true; clearInterval(vie); P.destroy(); };
    if (host) {
      this.send = m => L.forEach(c => c.open && c.send(m)); this.a = (id, m) => L.get(id)?.open && L.get(id).send(m); P.on('open', () => on.pret());
      P.on('connection', c => { const id = c.connectionId, perdu = () => { vu.delete(id); muets.delete(id); if (L.delete(id) && !fini) on.part(id); }; c.on('open', () => { L.set(id, c); vu.set(id, Date.now()); on.arrive(id); }); c.on('data', m => { if (!L.has(id)) return; vu.set(id, Date.now()); if (muets.delete(id)) on.revient?.(id); if (m.t !== '_p') on.msg(m, id); }); c.on('close', perdu); c.on('error', perdu); });
    } else P.on('open', () => { const c = P.connect(nom, { reliable: true }); c.on('open', () => { this.send = m => c.open && c.send(m); vu.set(0, Date.now()); on.pret(); }); c.on('data', m => { vu.set(0, Date.now()); if (m.t !== '_p') on.msg(m); }); c.on('close', () => fin('L’hôte a quitté la table.')); });
    P.on('error', e => { if (fini) return; if (host && L.size && e.type !== 'unavailable-id') return; on.fail(e.type === 'peer-unavailable' ? 'Aucune table avec ce code. Vérifie-le avec ton ami.' : 'La connexion a échoué. Réessaie.'); });
  }
};
