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
  }
};
