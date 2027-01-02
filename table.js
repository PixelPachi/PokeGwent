'use strict';
// Table à quatre : accueil, salon, plateau en quatre quarts et déroulement. Le moteur est dans moteur4.js.
// L'hôte fait autorité : il vérifie chaque coup, le numérote et le renvoie à tous. Chacun rejoue la même partie.
// X = {hote, net, code, duo, lv, pl:[{nom, d, bot, id}], moi, G, me, log, sel, q:[], busy, foc}
const LIMITE = 90;                                // secondes pour jouer, en ligne
const BOTS = ['Ondine', 'Peter', 'Flo', 'Red', 'Sandra', 'Auguste'];
const monD4 = () => { const z = monDeck(); return { type: z.t, lead: z.lead, cards: z.cards, sh: mesSh(z.cards, z.lead) }; };
const hasardD4 = (lv = 3) => { const t = pick(Object.keys(T)); return { type: t, lead: pick(leadsOf(t)), cards: deckLv(t, lv) }; };
let quatreDuo = false;
function quitter4() { if (X?.net) Net.close(); clearTimeout(X?.tm); X = null; surDeck = null; }

// ---- accueil de la table ----
const retour4 = (m = '') => Co ? coop(m) : quatre(m);
function quatre(msg = '') {
  quitter4(); D = null; surDeck = quatre;
  app.innerHTML = `<div class="page">${head('Table à quatre', sousEnLigne(4), 'online')}${msg ? `<p class="bad" style="margin-bottom:14px">${esc(msg)}</p>` : ''}
  <div class="modes" role="group" aria-label="Mode de jeu">${[[0, 'Chacun pour soi', `3 manches. À chaque manche, tu marques ${PTS.join(', ').replace(/, (\d)$/, ' ou $1')} points selon ta place (0 si tu n’as aucune puissance). Le plus de points gagne.`], [1, '2 contre 2', 'Tu additionnes ta puissance avec celle de ton allié. La première équipe à 2 manches gagne.']].map(([k, n, t]) => `<button class="mode4 ${+quatreDuo === k ? 'on' : ''}" data-t4="mode:${k}" aria-pressed="${+quatreDuo === k}"><i class="qt4 ${k ? 'duo' : ''}"><u></u><u></u><u></u><u></u></i><span><b>${n}</b>${t}</span></button>`).join('')}</div>
  <div class="trois">${Net.ok ? `<div class="panneau parch"><h3>Créer une table</h3><p>Tu obtiens un code à envoyer à tes amis. L’ordinateur prend les places vides.</p><button class="btn red" data-t4="creer">Créer la table</button></div><div class="panneau parch"><h3>Rejoindre</h3><p>Entre le code reçu. Tu pourras encore changer de deck dans le salon.</p><div class="ligne"><input id="code4" maxlength="5" autocomplete="off" aria-label="Code de la table" placeholder="CODE"><button class="btn red" data-t4="rejoindre">Rejoindre</button></div></div>` : ''}<div class="panneau parch"><h3>S’entraîner</h3><p>Une partie contre trois ordinateurs, sans connexion.</p><button class="btn red" data-t4="seul">Jouer seul</button></div></div>
  ${badge(monProf())}${choixDeck()}</div>`;
}
const avBot = n => { const i = DRS.findIndex(f => f.nom === n); return im('dr' + i, 'webp') ? 'dr' + i : String(DRS[i].img); };
const vide4 = () => ({ nom: '', bot: true, d: null });
function creer(net, co) {
  X = { hote: true, net, duo: co != null || quatreDuo, lv: 3, co, pl: [{ ...monProf(), d: Co ? monDco() : monD4(), bot: false, moi: true, et: S.coop.step }, vide4(), vide4(), vide4()], moi: 0, q: [], pret: !net }; if (co != null) poserDresseurs();
  if (!net) return lancer4();
  X.code = Array.from({ length: 5 }, () => pick([...'ABCDEFGHJKMNPQRSTUVWXYZ23456789'])).join('');
  Net.salle((Co ? 'co' : '') + X.code, true, {
    pret: () => { if (X) { X.pret = true; salon(); } }, arrive: () => {},
    part: id => { const i = X?.pl.findIndex(p => p.id === id); if (!(i >= 0)) return; const nom = X.pl[i].nom; if (X.G && !X.G.over) { X.pl[i] = { ...X.pl[i], bot: true, id: null }; file4({ t: 'bot', i }); } else { X.pl[i] = vide4(); infoSalon(); } toast(`${nom} a quitté la table`); },
    muet: id => { const i = X?.pl.findIndex(p => p.id === id); if (i >= 0 && X.G && !X.G.over && !X.pl[i].bot) { if (X.mull) { if (!X.mus[i]) recuMull(i, []); } file4({ t: 'bot', i }); } },
    revient: id => { const i = X?.pl.findIndex(p => p.id === id); if (i >= 0 && X.G && !X.G.over && X.pl[i].bot) file4({ t: 'retour', i }); },
    msg: msgHote, fail: m => retour4(m)
  });
  salon();
}
function rejoindre() {
  const code = $('#code4').value.trim().toUpperCase(); if (code.length !== 5) return toast('Le code a 5 caractères');
  X = { hote: false, net: true, code, q: [], pl: [], moi: -1 }; popup('<h3>Connexion…</h3><button class="btn lite" data-t4="fuir">Annuler</button>');
  Net.salle((Co ? 'co' : '') + code, false, { pret: () => Net.send({ t: 'entre', v: VERSION, p: monProf(), d: Co ? monDco() : monD4(), et: S.coop.step }), msg: msgInvite, fail: m => {
    if (!X) return; if (X.G && !X.G.over) { popup('<h3>L’hôte a quitté la table</h3><p>Tu peux finir la partie contre l’ordinateur.</p><div class="acts"><button class="btn red" data-t4="finirseul">Finir la partie</button><button class="btn lite" data-t4="fuir">Quitter</button></div>'); return; } shut(); retour4(m); } });
}
// ---- messages ----
function msgHote(m, id) {
  if (!X) return; const i = X.pl.findIndex(p => p.id === id);
  if (m.t === 'entre') {
    if (m.v !== VERSION) return Net.a(id, { t: 'non', m: vieux }); if (X.G) return Net.a(id, { t: 'non', m: 'La partie a déjà commencé. Attends la prochaine.' });
    const k = X.pl.findIndex(p => p.bot && p.foe == null); if (k < 0) return Net.a(id, { t: 'non', m: 'La table est complète.' }); if (!okDeck(m.d)) return Net.a(id, { t: 'non', m: 'Ce deck n’est pas valable.' });
    X.pl[k] = { ...okProf(m.p), d: m.d, bot: false, id, et: Math.max(0, Math.min(DUOS.length, m.et | 0)) }; snd('evo'); return infoSalon();
  }
  if (i < 0) return;
  if (m.t === 'deck' && !X.G && okDeck(m.d)) { X.pl[i].d = m.d; X.pl[i].edit = false; return infoSalon(); }
  if (m.t === 'edit' && !X.G) { X.pl[i].edit = !!m.on; return infoSalon(); }
  if (m.t === 'place' && !X.G) return placer(i, m.k);
  if (m.t === 'mull' && Array.isArray(m.us)) return recuMull(i, m.us);
  if (m.t === 'act') return file4({ t: 'act', i, a: m.a });
  if (m.t === 'emo' && Object.hasOwn(EMO, m.n)) { Net.send({ t: 'emo', i, n: m.n }); emo4(i, m.n); }
}
function msgInvite(m) {
  if (!X) return;
  if (m.t === 'non') { quitter4(); shut(); return retour4(m.m); }
  if (m.t === 'salon' && (m.co == null || duoDe(m.co))) { const S4 = () => { Object.assign(X, { duo: m.duo, co: m.co, pl: m.pl, moi: m.moi, G: null, q: [], busy: false }); if (!X.edit) shut(); salon(); }; return X.G && !X.G.over ? null : S4(); }
  if (m.t === 'go' && (m.co == null || duoDe(m.co)) && m.js.every(j => okDeck(j.d, DRS[j.foe]))) { X.duo = m.duo; X.moi = m.moi; X.co = m.co; X.pl = m.js.map(j => ({ ...j, ...okProf(j), ...(DRS[j.foe] ? { nom: DRS[j.foe].nom } : {}) })); return debut4(m.seed); }
  if (m.t === 'mulls') return finMull(m.all);
  if (m.t === 'attente') return attente4(m.noms);
  if (m.t === 'act' || m.t === 'bot' || m.t === 'retour') { X.q.push(m); return tourne(); }
  if (m.t === 'emo' && Object.hasOwn(EMO, m.n) && m.i !== X.me) emo4(m.i, m.n);
}
const resume4 = () => X.pl.map(p => ({ nom: p.nom, av: p.av, ti: p.ti, bot: p.bot, foe: p.foe, et: p.et, edit: p.edit, d: p.d && { type: p.d.type, lead: p.d.lead } }));
function infoSalon() { X.pl.forEach((p, i) => p.id && Net.a(p.id, { t: 'salon', duo: X.duo, co: X.co, pl: resume4(), moi: i })); if (!X.G) salon(); }
function placer(i, k) { if (X.co != null || !(k >= 0 && k < 4) || !X.pl[k].bot) return; [X.pl[i], X.pl[k]] = [X.pl[k], X.pl[i]]; X.moi = X.pl.findIndex(p => p.moi); infoSalon(); }
// ---- salon ----
function salon() {
  if (!X || X.G || X.edit) return; if (X.co != null) return salonCo(); surDeck = () => { if (X.hote) { X.pl[X.moi].d = monD4(); infoSalon(); } else { Net.send({ t: 'deck', d: monD4() }); salon(); } };
  const siege = i => { const p = X.pl[i], moi = i === X.moi; return `<button class="siege ${p.bot ? 'libre' : ''} ${moi ? 'moi' : ''}" style="--c:var(--${p.d?.type || 'n'})" ${p.bot ? `data-t4="place:${i}"` : 'disabled'}>${p.d && !p.bot ? `<img src="${avatar(p.av)}" alt="">` : '<i>+</i>'}<span><b>${p.bot ? 'Place libre' : esc(p.nom)}${moi ? ' (toi)' : ''}</b>${p.bot ? 'Ordinateur. Touche pour t’asseoir ici.' : `<small>${titreDe(p.ti)}</small>${p.edit ? 'Modifie son deck…' : `${T[p.d.type].nom}, ${LEAD[p.d.lead].nom}`}`}</span></button>`; };
  const n = X.pl.filter(p => !p.bot).length;
  app.innerHTML = `<div class="page avecbarre">${head('Salon', '<button class="btn" data-t4="fuir">Quitter</button>', 'online')}
  <div class="codebox"><span>Code à envoyer à tes amis</span><b>${X.pret || !X.hote ? X.code : '…'}</b>${X.hote ? '<button class="btn" data-t4="copiercode">Copier</button>' : ''}</div>
  ${X.hote ? `<div class="reg4"><div class="seg" role="group" aria-label="Mode">${['Chacun pour soi', '2 contre 2'].map((t, k) => `<button class="${+X.duo === k ? 'on' : ''}" data-t4="smode:${k}">${t}</button>`).join('')}</div><div class="seg" role="group" aria-label="Niveau des ordinateurs">${['Facile', 'Normal', 'Difficile'].map((t, k) => `<button class="${X.lv === k + 1 ? 'on' : ''}" data-t4="lv:${k + 1}">${t}</button>`).join('')}</div></div>` : `<p class="intro"><b>${X.duo ? '2 contre 2' : 'Chacun pour soi'}.</b> L’hôte lance la partie quand tout le monde est prêt.</p>`}
  <div class="sieges ${X.duo ? 'duo' : ''}">${X.duo ? `<div><h3>Équipe rouge</h3>${siege(0)}${siege(2)}</div><div><h3>Équipe bleue</h3>${siege(1)}${siege(3)}</div>` : [0, 1, 2, 3].map(siege).join('')}</div>
  ${choixDeck()}
  <div class="barre">${X.hote ? `<button class="btn red" data-t4="lancer" ${occupe() ? 'disabled' : ''}>Lancer la partie${n < 4 ? ` avec ${4 - n} ordinateur${4 - n > 1 ? 's' : ''}` : ''}</button>` : '<strong class="attend">En attente de l’hôte…</strong>'}</div></div>`;
}
// ---- changer son deck depuis le salon, sans couper la connexion ----
const editSalon = on => { if (X.hote) { X.pl[X.moi].edit = on; infoSalon(); } else Net.send?.({ t: 'edit', on }); };
function finEdit() {
  if (!X) return; X.edit = false; B.i = null; const d = X.co != null || Co ? monDco() : monD4();
  if (X.hote) { Object.assign(X.pl[X.moi], { d, edit: false }); infoSalon(); } else { Object.assign(X.pl[X.moi] || {}, { d, edit: false }); Net.send({ t: 'deck', d }); salon(); } scrollTo(0, 0);
}
const occupe = () => X.pl.find(p => p.edit && !p.bot);
// ---- histoire en coop ----
let coEt = null;
// deck choisi pour la coop : S.cod = 't:type' (deck d'histoire) ou 'd:numéro' (deck libre)
const choixCo = () => { const [a, x] = String(S.cod || '').split(':'); return a === 'd' && S.free[+x] && freeOk(S.free[+x]) ? { d: +x } : { t: a === 't' && S.types.includes(x) ? x : S.types.includes(S.last) ? S.last : S.types[0] }; };
const monDco = () => { const q = choixCo(), z = q.d != null ? S.free[q.d] : { t: q.t, lead: S.leads[q.t], cards: cnt(S.decks[q.t], q.t).ok ? S.decks[q.t] : autoDeck(q.t, ownPool(q.t)) }; return { type: z.t, lead: z.lead, cards: z.cards, sh: mesSh(z.cards, z.lead) }; };
const allieCo = () => { const t = pick(['feu', 'eau', 'plante', 'elek']); return { type: t, lead: leadsOf(t)[0], cards: autoDeck(t, pool(t, Math.min(...duoDe(X.co).f.map(i => DRS[i].dk)))) }; };
function poserDresseurs() { duoDe(X.co).f.forEach((i, n) => { const f = DRS[i]; X.pl[1 + 2 * n] = { nom: f.nom, av: im('dr' + i, 'webp') ? 'dr' + i : String(f.img), ti: '', bot: true, foe: i, lv: f.lv, d: { type: f.t, lead: f.lead, cards: deckDe(f, duoDe(X.co).dk ?? f.dk) } }; }); }
const decksCo = () => { const q = choixCo(), L = monDco().lead; return `<div class="panneau"><h3>Ton deck</h3><div class="tuiles">${S.types.map(t => { const c = cnt(S.decks[t], t); return `<button class="tu ${t === q.t ? 'on' : ''}" style="--c:var(--${t})" data-t4="codk:t:${t}"><img src="${imL(S.leads[t])}" alt=""><b>${T[t].nom}</b><small>${c.ok ? `Puissance ${c.p}` : 'Composé pour toi'}</small></button>`; }).join('')}${S.free.map((f, i) => freeOk(f) ? `<button class="tu ${i === q.d ? 'on' : ''}" style="--c:var(--${f.t})" data-t4="codk:d:${i}"><img src="${imL(f.lead)}" alt=""><b>${esc(f.nom)}</b><small>Deck libre</small></button>` : '').join('')}</div><p class="ldt"><b>${LEAD[L].nom}, ${LEAD[L].pw} :</b> ${LEAD[L].txt}</p><button class="btn" data-x="${q.d != null ? 'edit:' + q.d : 'edith:' + q.t}">Modifier ce deck</button></div>`; };
const duoHtml = (k, c = '') => `<div class="duoco ${c}">${duoDe(k).f.map(i => `<img src="${portrait(i)}" alt="${DRS[i].nom}">`).join('')}</div>`;
const nomsDuo = k => duoDe(k).f.map(i => DRS[i].nom).join(' et ');
function coop(msg = '') {
  Co = true; quitter4(); D = null; const V = S.coop;
  if (!S.types.length) { app.innerHTML = `<div class="page">${head('Histoire en coop', sousAv(1), 'adv')}<p class="intro">Avec un ami, affronte les dresseurs deux par deux. Les cartes que tu gagnes servent aussi dans ton aventure en solo. Choisis ton premier type : le mieux est d’en prendre un différent de ton ami.</p><div class="choose">${['plante', 'feu', 'eau'].map(t => `<button class="starter" style="--c:var(--${t})" data-start="${t}"><img src="${im({ plante: 1, feu: 4, eau: 7 }[t], 'webp')}" alt=""><h3>${T[t].nom}</h3><p>${T[t].pas}</p></button>`).join('')}</div></div>`; return; }
  const fini = V.step >= DUOS.length, k = Math.min(coEt ?? V.step, V.step, DUOS.length - 1), Z = DUOS[k], [l, tot] = collec();
  app.innerHTML = `<div class="page">${head('Histoire en coop', sousAv(1), 'adv')}${msg ? `<p class="bad" style="margin-bottom:14px">${esc(msg)}</p>` : ''}
  <section class="suivant co">${duoHtml(k)}<div><p>${fini && coEt == null ? 'Histoire terminée, bravo !' : `Étape ${k + 1} sur ${DUOS.length}`}</p><h3>${Z.nom}</h3><q>${Z.dit}</q><p class="chips">${Z.f.map(i => `<span style="background:var(--${colT(DRS[i])})">${DRS[i].nom}, ${nomT(DRS[i])}</span>`).join('')}</p></div></section>
  <div class="trois" style="margin-top:18px"><div class="panneau parch"><h3>Jouer cette étape</h3><p>Tu crées la partie et tu envoies le code à ton ami.</p><button class="btn red" data-t4="cocreer">Créer la partie</button></div><div class="panneau parch"><h3>Rejoindre un ami</h3><p>Entre son code. C’est lui qui choisit l’étape.</p><div class="ligne"><input id="code4" maxlength="5" autocomplete="off" aria-label="Code de la partie" placeholder="CODE"><button class="btn red" data-t4="rejoindre">Rejoindre</button></div></div></div>
  ${decksCo()}
  <div class="jauges">${jauge(Math.min(V.step, DUOS.length), DUOS.length, 'Étapes')}${jauge(l, tot, 'Collection')}${jauge(S.types.length, Object.keys(T).length, 'Types')}</div>
  <h3 class="st3">Le chemin à deux</h3><div class="path co">${DUOS.map((z, i) => { const f = i > V.step; return `<button class="foe ${z.f.some(x => DRS[x].boss) ? 'boss' : ''} ${f ? 'lock' : i < V.step ? 'done' : ''} ${i === k ? 'now' : ''}" style="--c:var(--${colT(DRS[z.f[1]])})" ${f ? 'disabled' : ''} data-t4="coet:${i}">${f ? `<img src="${im('dos', 'webp')}" alt="">` : duoHtml(i)}<i class="no">${i + 1}</i><span><b>${f ? 'Étape ' + (i + 1) : z.nom}</b>${f ? 'À débloquer' : nomsDuo(i)}</span></button>`; }).join('')}</div></div>`;
}
function salonCo() {
  const k = X.co, Z = duoDe(k), bo = estBoss(k), h = X.hote, max = Math.min(S.coop.step, DUOS.length - 1), ami = X.pl[X.moi === 0 ? 2 : 0], siege = (p, moi) => `<div class="siege ${p.bot ? 'libre' : ''} ${moi ? 'moi' : ''}" style="--c:var(--${p.d?.type || 'n'})">${p.bot ? '<i>+</i>' : `<img src="${avatar(p.av)}" alt="">`}<span><b>${p.bot ? 'En attente de ton ami' : esc(p.nom)}${moi ? ' (toi)' : ''}</b>${p.bot ? 'Envoie-lui le code.' : `<small>${titreDe(p.ti)}, étape ${Math.min((p.et || 0) + 1, DUOS.length)}</small>${p.edit ? 'Modifie son deck…' : `${T[p.d.type].nom}, ${LEAD[p.d.lead].nom}`}`}</span></div>`;
  app.innerHTML = `<div class="page avecbarre">${head('Histoire en coop', '<button class="btn" data-t4="fuir">Quitter</button>', 'adv')}
  <div class="codebox"><span>${h ? 'Code à envoyer à ton ami' : 'Code de la partie'}</span><b>${X.pret || !h ? X.code : '…'}</b>${h ? '<button class="btn" data-t4="copiercode">Copier</button>' : ''}</div>
  <section class="suivant co">${duoHtml(k)}<div><p class="etapes">${h && !bo ? `<button class="btn ico" data-t4="coes:${k - 1}" ${k ? '' : 'disabled'} aria-label="Étape précédente">${sv('<path d="M15 4 7 12l8 8"/>')}</button>` : ''}<span>${bo ? 'Boss de la semaine' : `Étape ${k + 1} sur ${DUOS.length}`}</span>${h && !bo ? `<button class="btn ico" data-t4="coes:${k + 1}" ${k < max ? '' : 'disabled'} aria-label="Étape suivante">${sv('<path d="m9 4 8 8-8 8"/>')}</button>` : ''}</p><h3>${Z.nom}</h3><q>${Z.dit}</q><p class="chips">${Z.f.map(i => `<span style="background:var(--${colT(DRS[i])})">${DRS[i].nom}, ${nomT(DRS[i])}</span>`).join('')}</p>${bo ? loiHtml(Z) : ''}${!ami.bot && ami.et < k ? `<p><b>${esc(ami.nom)} en est à l’étape ${ami.et + 1} : il gagnera les cartes, mais n’avancera pas dans son histoire.</b></p>` : ''}</div></section>
  <div class="sieges" style="margin-top:16px">${siege(X.pl[X.moi], true)}${siege(ami)}</div>${decksCo()}
  <div class="barre">${h ? `<button class="btn red" data-t4="lancer" ${occupe() ? 'disabled' : ''}>${occupe() ? 'Ton ami modifie son deck…' : ami.bot ? 'Lancer avec un allié ordinateur' : 'Combattre ensemble'}</button>` : '<strong class="attend">Ton ami lance le combat…</strong>'}</div></div>`;
}
// fin d'un combat coop : chacun est récompensé dans sa propre partie coop
function finCo(w) {
  X.gagne = w; if (!w) return '<p>Changez de deck ou échangez vos idées, puis réessayez. Aucune carte n’est perdue.</p>';
  if (estBoss(X.co)) { st('coop'); return gainBoss(+X.co.slice(1), X.G.p[X.me].type); }
  const V = S.coop, first = V.step === X.co, c = Co; Co = true; if (first) V.step++; st('coop'); coEt = null;
  const h = (first ? `<p><strong>${V.step >= DUOS.length ? 'Vous avez terminé l’histoire !' : `Étape ${V.step + 1} débloquée : ${DUOS[V.step].nom}`}</strong></p>` : '') + recompense(X.G.p[X.me].type, [...new Set(duoDe(X.co).f.filter(i => DRS[i].boss && !DRS[i].norm).map(i => DRS[i].t))], first); Co = c; return h;
}
// ---- début : distribution et échange de cartes ----
function lancer4() {
  const noms = BOTS.filter(n => !X.pl.some(p => p.nom === n)).sort(() => Math.random() - .5);
  X.pl = X.pl.map(p => p.bot && p.foe == null ? { nom: noms[0], av: avBot(noms.shift()), ti: '', d: X.co != null ? allieCo() : hasardD4(X.lv), bot: true } : p); const seed = Math.random() * 2 ** 31 | 0, js = X.pl.map(p => ({ nom: p.nom, av: p.av, ti: p.ti, pl: p.pl, dos: p.dos, d: p.d, bot: p.bot, foe: p.foe, lv: p.lv }));
  if (X.net) X.pl.forEach((p, i) => p.id && Net.a(p.id, { t: 'go', js, seed, duo: X.duo, co: X.co, moi: i })); debut4(seed);
}
function debut4(seed) {
  surDeck = null; X.edit = false; X.amis = X.net && X.pl.filter(p => !p.bot).length > 1; X.pl.forEach(p => p.edit = false); X.me = X.moi; X.G = M4.create(X.pl.map(p => ({ type: p.d.type, lead: p.d.lead, nom: p.nom, cards: flat(p.d.cards) })), seed, X.duo); if (estBoss(X.co)) E.loi(X.G, duoDe(X.co).loi, [1, 3]); X.G.p.forEach((p, i) => p.dos = X.pl[i].dos); poseSh(X.G, X.pl.map(p => p.bot ? {} : okSh(p.d.sh, p.d.cards)));
  Object.assign(X, { log: [], sel: null, q: [], busy: false, mull: true, envoye: false, attend: false, pause: false, averti: null, foc: (X.me + 1) % 4, id: ++tk, mus: {} }); seen4 = new Set(); draw4(); mull4();
  if (X.hote) X.pl.forEach((p, i) => { if (p.bot) X.mus[i] = 'ia'; });
}
function mull4(s = [], last) {
  X.ms = s; popup(`${estBoss(X.co) ? loiHtml(duoDe(X.co)) : ''}<h3>Tu peux changer 2 cartes</h3><p>${X.duo ? `Ton allié : <b>${esc(X.pl[(X.me + 2) % 4].nom)}</b>. ` : ''}Touche celles que tu veux ${X.G.p[X.me].type === 'spectre' ? 'envoyer dans ta défausse (passif Spectre)' : 'remettre dans ton deck'}.</p><div class="grid">${X.G.p[X.me].hand.map(c => card(c.k, { cls: s.includes(c.u) ? 'sel' : '', at: `data-m4="${c.u}"`, sh: estSh(c) })).join('')}</div><div id="mi" style="max-width:480px;min-height:60px">${last ? `<strong>${C[last].nom}</strong>${desc(last)}` : ''}</div><button class="btn red" data-t4="mullok">${s.length ? `Changer ${s.length} carte${s.length > 1 ? 's' : ''}` : 'Garder ma main'}</button>`);
}
const attente4 = noms => { if (X?.mull && X.envoye) popup(`<h3>On attend encore</h3><p>${noms.map(esc).join(', ')}</p>`); };
function recuMull(i, us) {
  if (!X.mull || X.mus[i]) return; X.mus[i] = us.filter(Number.isInteger).slice(0, 2);
  const r = X.pl.filter((_, k) => !X.mus[k]).map(p => p.nom); if (r.length) { Net.send?.({ t: 'attente', noms: r }); return attente4(r); }
  // les ordinateurs changent leurs cartes les plus faibles
  const all = X.pl.map((p, k) => X.mus[k] !== 'ia' ? X.mus[k] : choixMull(X.G, k)); if (X.net) Net.send({ t: 'mulls', all }); finMull(all);
}
function finMull(all) { if (!X.mull) return; all.forEach((us, i) => E.mulligan(X.G, i, us)); X.mull = false; shut(); draw4(); say(X.G.ev); X.G.ev = []; titre4('Manche 1', X.duo ? '2 manches pour gagner' : '3 / 2 / 1 / 0 points'); tourne(); }
// ---- déroulement : une file de messages, traités un par un après les animations ----
function file4(m) { X.q.push(m); tourne(); }
async function tourne() {
  if (!X?.G || X.busy || X.mull || X.pause) return; const id = X.id, m = X.q.shift();
  if (!m) return attendre4();
  if (m.t === 'bot') { X.pl[m.i].bot = true; if (X.hote && X.net) Net.send({ t: 'bot', i: m.i }); if (X.mull) X.mus[m.i] = 'ia'; toast(`L’ordinateur remplace ${X.pl[m.i].nom}`); return tourne(); }
  if (m.t === 'retour') { X.pl[m.i].bot = false; if (X.hote && X.net) Net.send({ t: 'retour', i: m.i }); if (m.i === X.me) X.attend = false; toast(`${X.pl[m.i].nom} est de retour`); return tourne(); }
  if (m.i !== X.G.turn || !M4.legal(X.G, m.a)) { if (m.i === X.me) X.attend = false; return tourne(); }
  if (X.hote && X.net) Net.send({ t: 'act', i: m.i, a: m.a });
  clearTimeout(X.tm); X.busy = true; if (m.i === X.me) X.attend = false; await jouer4(m.i, m.a); if (X?.id !== id) return; X.busy = false;
  if (X.G.fin) return finManche4(); tourne();
}
function attendre4() {
  const G = X.G; if (G.fin || G.over) return; const i = G.turn, id = X.id; if (i === X.me) { draw4(); if (X.averti !== G.uid + ':' + G.p[i].hand.length) { X.averti = G.uid + ':' + G.p[i].hand.length; toast('À toi de jouer'); } }
  if (!X.hote) return; clearTimeout(X.tm);
  const ia = () => { if (X?.id === id && !X.busy && X.G.turn === i && !X.pause) file4({ t: 'act', i, a: M4.ia(X.G, X.pl[i].bot ? X.pl[i].lv || X.lv : 2) }); };
  if (X.pl[i].bot) X.tm = setTimeout(ia, 500); else if (X.net) X.tm = setTimeout(() => { toast(`Temps écoulé pour ${X.pl[i].nom}`); ia(); }, LIMITE * 1000);
}
async function jouer4(i, a) {
  const G = X.G, id = X.id, old = FX.snap(), ok = () => X?.id === id; M4.act(G, a); X.sel = null; if (i === X.me && $('.fiche')) shut();
  const cache = i !== X.me && G.ev.some(e => e.t === 'cache'), e = G.ev.find(e => e.t === 'play'), pk = cache ? null : e?.k, vs = (e || G.ev.find(e => e.t === 'leader'))?.vs, qui = vs != null ? `${esc(G.p[i].nom)} vise ${vs === X.me ? '<b>toi</b>' : esc(G.p[vs].nom)}` : e?.sur != null ? `Pour ${e.sur === X.me ? '<b>toi</b>' : esc(G.p[e.sur].nom)}` : '';
  if (a.t === 'leader') setTimeout(cri, 250, LEAD[G.p[i].lead].id); else if (pk && !C[pk].spe) cri(C[pk].id); else snd('play');
  if (FX.on && a.t === 'leader') await FX.splash(G.p[i], .75); else if (FX.on && pk && i !== X.me) await FX.reveal(pk, .72, qui); if (!ok()) return;
  X.foc = i !== X.me ? i : vs != null ? vs : X.foc; if (i !== X.me && vs != null && vs !== X.me && small()) X.foc = vs;
  draw4(); say(G.ev); if (FX.on) await FX.run(G.ev, old);
}
// ---- fin de manche et fin de partie ----
const coul = i => X.duo ? i % 2 ? 'eqb' : 'eqr' : '';
function tableau(L) { return `<div class="class4">${L.map(([rg, i, a, b]) => `<div class="${i === X.me ? 'moi' : ''} ${coul(i)}"><b>${rg}</b><img src="${avatar(X.pl[i].av)}" alt=""><span>${esc(X.G.p[i].nom)}</span><em>${a}</em><strong>${b}</strong></div>`).join('')}</div>`; }
const ordre = r => [0, 1, 2, 3].sort((a, b) => r[a] - r[b]), RG = ['1er', '2e', '3e', '4e'];
function finManche4() {
  const G = X.G; X.pause = true; M4.endRound(G); const e = G.ev.find(e => e.t === 'round'), me = X.me, bien = e.gagne[me]; if (bien) qManche(G.duo ? Math.abs(e.q[0] - e.q[1]) : e.s[me] - Math.max(...e.s.filter((_, i) => i !== me))); snd(bien ? 'win' : 'lose');
  const pas = e.pas.filter(x => x.t !== 'tresor' || x.i === me).map(x => { const n = x.k && C[x.k].nom, q = x.i === me ? 'Toi' : esc(G.p[x.i].nom), ty = T[x.t] ? x.t : 'n'; return `<div class="pasl" style="--c:var(--${ty})"><img src="${x.k ? im(C[x.k].id, 'webp') : imL(G.p[x.i].lead, G.p[x.i].ls)}" alt=""><p><b>${q} :</b> ${{ plante: `${n} reste sur le terrain.`, eau: '+1 carte pour avoir gagné.', feu: `brûle ${n} dans la main ${x.vs === me ? 'que tu tenais' : 'de ' + esc(G.p[x.vs ?? 0].nom)}.`, tresor: '+1 carte grâce à Trésor.', automate: `${n} revient en main.`, appel: `Illusion, ${x.n} ${n} de plus.`, revenant: `${n} revient d’entre les morts.`, roche: x.n > 1 ? `${x.n} Rochers restent.` : 'un Rocher reste.', fossile: `${n} se réveille !`, surgit: `${n} surgit de terre !`, sol: `passif Sol, ${n} surgit du deck.`, terrier: `Terrier, ${n} ressort sur le terrain.`, combat: 'la rangée Contact commence en rage.' }[x.t]}</p></div>`; }).join('');
  if (G.over) return fin4();
  const moiEq = me % 2, h = G.duo ? `<h2>${e.w < 0 ? 'Manche nulle' : e.w === moiEq ? 'Manche gagnée !' : 'Manche perdue'}</h2><p class="gros">${e.q[moiEq]} à ${e.q[1 - moiEq]}</p>${tableau([me, (me + 2) % 4, (me + 1) % 4, (me + 3) % 4].map(i => ['', i, '', e.s[i]]))}` : `<h2>${RG[e.rang[me]]} de la manche</h2>${tableau(ordre(e.rang).map(i => [RG[e.rang[i]], i, `${e.s[i]} de puissance`, `+${e.pts[i]}`]))}<p><b>Total :</b> ${ordre(G.p.map(p => -p.pts)).map(i => `${esc(G.p[i].nom)} ${G.p[i].pts}`).join(', ')}</p>`;
  popup(`${h}${pas}<button class="btn red" data-t4="suite">Manche suivante</button>`); const id = X.id; X.tm = setTimeout(() => X?.id === id && X.pause && suite4(), 25000);
}
function suite4() { if (!X?.pause) return; clearTimeout(X.tm); X.pause = false; shut(); draw4(); titre4('Manche ' + X.G.round, X.duo ? X.G.p[0].gems === 1 && X.G.p[1].gems === 1 ? 'La dernière !' : '' : X.G.round >= MANCHES4 ? 'La dernière !' : ''); if (FX.on) FX.manche(); if (X.G.fin) return finManche4(); tourne(); }
function fin4() {
  const G = X.G, me = X.me, w = G.duo ? G.over.eq === me % 2 : G.over.rang[me] === 0; st('duel'); qDuel(w, G.p[me], G.hist.every(h => h.gagne?.[me])); if (w) { st('win'); if (X.net) st('ami'); const t = G.p[me].type; if (!(S.st.types ||= []).includes(t)) S.st.types.push(t); } save(); const gain = X.co != null ? finCo(w) : X.amis ? gainNet(w, G.p[me].type) : '', ex = exploits();
  const h = G.duo ? `<h2>${G.over.eq < 0 ? 'Match nul' : w ? 'Victoire de ton équipe !' : 'Ton équipe a perdu'}</h2><div class="mans">${G.hist.map((x, n) => { const a = x.s[me] + x.s[(me + 2) % 4], b = x.s[(me + 1) % 4] + x.s[(me + 3) % 4]; return `<div class="${a > b ? 'g' : a < b ? 'p' : ''}"><span>Manche ${n + 1}</span><b>${a}</b><b>${b}</b></div>`; }).join('')}</div>${tableau([me, (me + 2) % 4, (me + 1) % 4, (me + 3) % 4].map(i => ['', i, 'puissance totale', G.hist.reduce((a, x) => a + x.s[i], 0)]))}` : `<h2>${w ? 'Tu gagnes la partie !' : `Tu finis ${RG[G.over.rang[me]]}`}</h2>${tableau(ordre(G.over.rang).map(i => [RG[G.over.rang[i]], i, G.hist.map(x => '+' + x.pts[i]).join('  '), `${G.p[i].pts} pts`]))}`;
  popup(`${h}${gain}${ex}<div class="acts">${X.hote && (X.net || X.co == null) ? `<button class="btn red" data-t4="${X.net ? 'resalon' : 'rejouer'}">${X.co != null ? w ? estBoss(X.co) ? 'Rejouer' : 'Continuer l’histoire' : 'Réessayer' : X.net ? 'Retour au salon' : 'Rejouer'}</button>` : X.net ? `<p><b>${X.co != null ? 'Ton ami lance la suite.' : 'L’hôte peut relancer une partie.'}</b></p>` : ''}<button class="btn lite" data-t4="fuir">Quitter</button></div>`);
}
function titre4(a, b) { if (!FX.on) return; const e = FX.add(`<b>${a}</b>${b ? `<span>${b}</span>` : ''}`, 'titre4'); FX.go(e, [{ opacity: 0, transform: 'translate(-50%,-50%) scale(1.5)' }, { opacity: 1, transform: 'translate(-50%,-50%)', offset: .2 }, { opacity: 1, transform: 'translate(-50%,-50%)', offset: .75 }, { opacity: 0, transform: 'translate(-50%,-50%) scale(.9)' }], 1700); }
function emo4(i, n) { const [t, k] = EMO[n], e = FX.add(`<img src="${im(k, 'webp')}" alt=""><b><small>${esc(X.G?.p[i].nom || X.pl[i].nom)}</small>${t}</b>`, 'emo ' + (i === X.me ? 'moi' : '')); setTimeout(() => e.remove(), 2800); }

// ---- plateau ----
let seen4 = new Set();
const mien4 = () => X?.G && !X.mull && !X.pause && !X.busy && !X.attend && X.G.turn === X.me && !X.G.fin && !X.G.over;
// places à l'écran : moi en bas à gauche ; en 2 contre 2 mon allié est en bas à droite, sinon on tourne dans le sens des aiguilles
const places = () => X.duo ? [(X.me + 1) % 4, (X.me + 3) % 4, X.me, (X.me + 2) % 4] : [(X.me + 1) % 4, (X.me + 2) % 4, X.me, (X.me + 3) % 4];
function draw4() {
  const G = X.G, me = X.me, my = mien4(), sc = G.p.map((_, i) => E.score(G, i)), rg = M4.rangs(sc, G.p.map(p => p.type === 'dragon')), sm = small();
  const row = (i, r, n) => { const P = E.rowPow(G, i, r), p = G.p[i]; return `<div class="row ${p.horn[r] ? 'horn' : ''} ${p.rage?.[r] ? 'rage' : ''} ${p.abri?.[r] ? 'abri' : ''} ${p.gel?.[r] ? 'gelee' : ''} ${p.inde?.[r] ? 'inde' : ''} ${G.dist?.[r] ? 'disto' : ''} ${p.pics?.[r] != null ? 'piegee' : ''} ${p.fert?.[r] ? 'fertile' : ''}" style="--c:var(--${p.type});--r:var(--r${n});${i === me ? '' : dosSt(p.dos)}" data-row="${r}" data-side="${i}"><div class="rh" title="${ROW[r]}"><span class="ricon">${IC[r]}</span><b>${E.rowSum(G, i, r)}</b></div><div class="cards">${p.rows[r].map(c => c.ca && i !== me ? dosHtml(c, seen4.has(c.u) ? '' : 'pop') : card(c.k, { pw: c.ca ? E.base(c) + c.b : P[c.u], rg: c.rg, co: c.co, mk: mkHtml(c), sh: estSh(c), cls: [seen4.has(c.u) ? '' : 'pop', ...marques(c).map(m => 'a-' + m[1]), c.psn ? 'psn' : '', c.slp ? 'slp' : ''].join(' '), at: `data-u="${c.u}"` })).join('')}</div>${G.weather[r] ? `<span class="wx ${r}"></span>` : ''}</div>`; };
  const quart = (i, haut) => { const p = G.p[i], L = LEAD[p.lead], tour = G.turn === i && !X.mull && !G.fin && !G.over && !p.passed;
    return `<section class="q4 ${i === me ? 'moi' : ''} ${tour ? 'tour' : ''} ${p.passed ? 'passe' : ''} ${coul(i)} ${i === X.foc ? 'foc' : ''}" style="--c:var(--${p.type});--d:${T[p.type].deep}" data-q4="${i}"><header><button class="l4 ${p.used ? 'used' : ''} ${i === me && my && M4.canLeader(G, i) ? 'can' : ''}" data-t4="lead:${i}" aria-label="Leader ${L.nom}"><img src="${imL(p.lead, p.ls)}" alt=""></button>${rond(X.pl[i].av)}<div class="n4"><b>${i === me ? 'Toi' : esc(p.nom)}</b><span>${p.passed ? '<u>A passé</u>' : tour ? '<u>Joue</u>' : ''}<i title="Cartes en main">${IC.main}${p.hand.length}</i>${G.duo ? '' : `<i class="pts" title="Points">${p.pts} pt${p.pts > 1 ? 's' : ''}</i>`}</span></div><button class="d4b" data-t4="disc:${i}" aria-label="Défausse de ${esc(p.nom)}">${IC.defausse}${p.disc.length}</button>${G.duo ? '' : `<em class="rg r${rg[i]}">${RG[rg[i]]}</em>`}<strong>${sc[i]}</strong>${tour && X.net && !X.pl[i].bot ? `<s style="animation-duration:${LIMITE}s"></s>` : ''}</header><div class="r3">${(haut ? ['s', 'd', 'c'] : RS).map((r, n) => row(i, r, haut ? n : n + 3)).join('')}${terrain(X.pl[i].pl || p.type, haut ? 'haut' : 'bas')}</div></section>`; };
  const pl = places(), W = Object.keys(G.weather).map(r => SPE[{ c: 'grele', d: 'brume', s: 'sable' }[r]].nom), eq = k => sc[k] + sc[k + 2], moiEq = me % 2;
  const centre = `<div class="centre4">${G.duo ? `<b class="eq${moiEq ? 'b' : 'r'}">${eq(moiEq)}</b><span>Manche ${G.round}<small>${'●'.repeat(G.p[me].gems)}${'○'.repeat(2 - G.p[me].gems)} contre ${'●'.repeat(G.p[(me + 1) % 4].gems)}${'○'.repeat(2 - G.p[(me + 1) % 4].gems)}</small></span><b class="eq${moiEq ? 'r' : 'b'}">${eq(1 - moiEq)}</b>` : `<span>Manche ${Math.min(G.round, MANCHES4)} sur ${MANCHES4}</span>`}${W.length ? `<em>${W.join(', ')}</em>` : ''}</div>`;
  const sx = $('.hand')?.scrollLeft || 0, moi = G.p[me], etat = my ? 'À toi de jouer' : X.pause || G.over ? '' : moi.passed ? 'Tu as passé' : `${esc(G.p[G.turn].nom)} joue…`;
  const tours = sm ? `<div class="onglets">${pl.filter(i => i !== me).map(i => { const p = G.p[i]; return `<button class="${i === X.foc ? 'on' : ''} ${G.turn === i ? 'tour' : ''} ${p.passed ? 'passe' : ''} ${coul(i)}" style="--c:var(--${p.type})" data-t4="foc:${i}" data-q4="${i}"><b>${rond(X.pl[i].av)}${esc(p.nom)}</b><strong>${sc[i]}</strong><small>${p.passed ? 'A passé' : `${p.hand.length} cartes`}${G.duo ? i === M4.allie(G, me) ? ', allié' : '' : `, ${p.pts} pt${p.pts > 1 ? 's' : ''}`}</small></button>`; }).join('')}</div>` : '';
  app.innerHTML = `<div class="d4 ${G.duo ? 'duo' : ''}">${tours}<div class="board b4"><div class="rows tout">${sm ? quart(X.foc, true) + quart(me, false) : pl.map((i, n) => quart(i, n < 2)).join('')}</div>${sm ? '' : '<span class="cadre"></span>'}${centre}</div>
  <div class="bas4"><div class="act4"><span class="st">${etat}</span><button class="btn red" data-t4="pass" ${my ? '' : 'disabled'}>Passer</button><button class="btn" data-t4="menu">Menu</button></div><div class="hand">${[...moi.hand].sort((a, b) => !!C[a.k].spe - !!C[b.k].spe || C[a.k].pow - C[b.k].pow || (a.k < b.k ? -1 : 1)).map(c => card(c.k, { at: `data-h4="${c.u}"`, sh: estSh(c) })).join('')}</div></div>
  <div class="right"><div class="info"></div><div class="log">${X.log.slice(0, 5).map(esc).join('<br>')}</div></div></div>`;
  for (const p of G.p) for (const r of RS) for (const c of p.rows[r]) seen4.add(c.u);
  $('.hand').scrollLeft = sx; fit(); marque4(); if (touche1) ambiance();
  if (S.snd) for (const id of [...moi.hand.map(c => C[c.k].id), ...G.p.map(p => LEAD[p.lead].id)]) if (id) charge(id);
}
// ---- jouer une carte ----
const carte4 = u => X.G.p[X.me].hand.find(c => c.u === u);
const vise4 = u => M4.doitViser(X.G, X.me, { t: 'play', u });
// ce que donnerait un coup : différence de puissance de chaque joueur
function previ4(a) { const G = X.G; if (!mien4() || !M4.legal(G, a)) return null; const H = JSON.parse(JSON.stringify(G)); H.sim = 1; M4.act(H, a); return G.p.map((_, i) => E.score(H, i) - E.score(G, i)); }
const txtPrevi = (p, vs) => p ? `toi ${signe(p[X.me])}${vs != null && vs !== X.me ? `, lui ${signe(p[vs])}` : ''}` : '';
function marque4() {
  const c = mien4() && X.sel != null ? carte4(X.sel) : null, d = c && C[c.k], v = c && vise4(c.u); $$('.hand .card').forEach(e => e.classList.toggle('sel', !!c && +e.dataset.h4 === c.u)); $$('.gt4').forEach(e => e.remove());
  $$('[data-q4]').forEach(e => { const i = +e.dataset.q4, ok = !!c && c.k !== 'rappel' && (v ? M4.rivaux(X.G, X.me).includes(i) && (!d.coeur || E.charmables(X.G, i).length) : d.boost ? [X.me, M4.allie(X.G, X.me)].includes(i) && !X.G.p[i].horn[d.boost] : d.meteo || d.spe && !d.choix ? i === X.me : i === X.me); e.classList.toggle('ok', ok);
    if (ok && !d.choix && !d.coeur) { const p = previ4({ t: 'play', u: c.u, vs: i }); if (p) e.insertAdjacentHTML('beforeend', `<em class="gt4">${i === X.me ? signe(p[i]) : d.boost ? signe(p[i]) : txtPrevi(p, i)}</em>`); } });
  info4(c ? c.k : null, c);
}
function info4(k, sel, c) {
  const z = $('.right .info'); if (!z) return; const t = X.G.p[X.me].type;
  z.innerHTML = k ? (sel ? `<p style="font-size:17px"><b>${vise4(sel.u) ? 'Clique sur le quart de l’adversaire à viser.' : C[k].boost && X.duo ? 'Clique sur ton quart ou celui de ton allié.' : C[k].choix || k === 'rappel' || k === 'rite' ? 'Reclique la carte pour choisir.' : 'Reclique la carte ou ton quart pour la jouer.'}</b></p>` : '') + card(k, { tag: 'div', rg: c?.rg, sh: estSh(c || sel) }) + desc(k, c) : `<p><b>Ton passif ${T[t].nom} :</b> ${T[t].pas}</p>${X.duo ? `<p><b>Ton allié :</b> ${esc(X.G.p[M4.allie(X.G, X.me)].nom)}. Vos puissances s’additionnent, et tes boosts peuvent l’aider.</p>` : `<p><b>Points par manche :</b> ${PTS.map((n, i) => `${RG[i]} ${n}`).join(', ')}.</p>`}<p>Clique une carte, puis le quart où la jouer.</p>`;
}
// demande tour à tour ce qui manque (adversaire, rangée, Pokémon), puis envoie le coup
function boutons(t, L) { popup(`<h3>${t}</h3><div class="acts col">${L.map(([k, n, s, c]) => `<button class="btn red vs4" style="--c:var(--${c || 'n'})" data-ch="${k}"><b>${n}</b>${s ? `<span>${s}</span>` : ''}</button>`).join('')}</div><button class="btn lite" data-x="shut">Annuler</button>`); }
function demande4(t, L, cb) { chCb = cb; boutons(t, L); }
const choixVs = (t, f, cb) => { const L = M4.rivaux(X.G, X.me).filter(f || (() => true)); return demande4(t, L.map(i => [i, esc(X.G.p[i].nom), `${E.score(X.G, i)} de puissance`, X.G.p[i].type]), cb); };
function tente4(u, vs, row, target) {
  if (!mien4()) return; const G = X.G, me = X.me, p = G.p[me], c = carte4(u); if (!c) return; const d = C[c.k], suite = o => tente4(u, 'vs' in o ? o.vs : vs, 'row' in o ? o.row : row, 'target' in o ? o.target : target);
  if (c.k === 'rite' && target == null) return p.deck.length ? rite(p, s => envoie4({ t: 'play', u, target: s[0], t2: s[1] })) : toast('Ton deck est vide');
  if (c.k === 'rappel' && target == null) { const L = RS.flatMap(r => p.rows[r]).filter(o => !C[o.k].hero); return L.length ? choose('Qui reprends-tu en main ?', L, t => suite({ target: t })) : toast('Aucun Pokémon à rappeler'); }
  if (d.choix && !row) { const L = RS.filter(r => E.peutChoix(G, me, c.k, r)); return demande4(c.k === 'distorsion' ? 'Quelle rangée renverses-tu, chez tout le monde ?' : 'Quelle rangée mets-tu en rage ?', L.map((r, i) => [i, ROW[r], signe(previ4({ t: 'play', u, row: r })?.[me] || 0), G.p[me].type]), i => suite({ row: L[i] })); }
  if (d.boost && X.duo && vs == null) { const L = [me, M4.allie(G, me)].filter(i => !G.p[i].horn[d.boost]); if (!L.length) return toast(`La rangée ${ROW[d.boost]} est déjà doublée`); return demande4('Quelle rangée doubles-tu ?', L.map(i => [i, i === me ? 'La tienne' : `Celle de ${esc(G.p[i].nom)}`, `${ROW[d.boost]} : ${signe(E.rowSum(G, i, d.boost) ? previ4({ t: 'play', u, vs: i })?.[i] || 0 : 0)}`, G.p[i].type]), i => suite({ vs: i })); }
  if (!row && E.agile(p, c.k) && (!vise4(u) || M4.rivaux(G, me).includes(vs))) return demande4('Dans quelle rangée ?', RS.map((r, i) => [i, ROW[r], txtPrevi(previ4({ t: 'play', u, vs, row: r }), vs), G.p[me].type]), i => suite({ row: RS[i] }));
  if (d.ab === 'vision' && target == null && p.deck.length) return choose('Quelle carte prends-tu ?', p.deck.slice(0, 3), t => suite({ target: t }));
  if (d.ab === 'soin' && target == null) { const L = E.revivable(p); if (L.length > 1) return choose('Qui veux-tu ranimer ?', L, t => suite({ target: t })); if (L.length) target = L[0].u; }
  const ran = d.ab === 'soin' && target != null && p.disc.find(o => o.u === target), vise = vise4(u) || ran && VISE.includes(C[ran.k].ab);
  if (vise && !M4.rivaux(G, me).includes(vs)) return choixVs(ran && !vise4(u) ? `${C[ran.k].nom} vise qui ?` : `${d.nom} vise qui ?`, d.coeur ? i => E.charmables(G, i).length : null, i => suite({ vs: i }));
  if ((d.coeur || d.ab === 'charme') && !E.charmables(G, vs).some(z => z.c.u === target)) { const L = E.charmables(G, vs); if (!L.length && d.coeur) return toast('Aucun Pokémon à charmer chez lui'); if (L.length === 1) target = L[0].c.u; else if (L.length) return choose('Qui reçoit un cœur ?', L.map(z => ({ ...z.c, pw: z.v })), t => suite({ target: t }), 'Le cœur rose montre ceux qui en ont déjà un : ils te rejoindront.'); }
  envoie4({ t: 'play', u, vs: vs === me ? undefined : vs, row, target });
}
function leader4() {
  if (!mien4()) return; const G = X.G, me = X.me, L = LEAD[G.p[me].lead], va = (vs, row, target) => envoie4({ t: 'leader', vs, row, target });
  if (['glaciation', 'cauchemar', 'souffle', 'formes', 'typhon'].includes(L.fx)) return choixVs(`${L.nom} vise qui ?`, i => E.canLeader(M4.vue(G, me, i), 0), vs => { const V = M4.vue(G, me, vs), R = RS.filter(r => E.peutLead(V, 0, r)); demande4({ cauchemar: 'Quelle rangée endors-tu ?', souffle: 'Quelle rangée souffles-tu ?', typhon: 'Quelle rangée balaies-tu ?', formes: 'Quelle forme prend Deoxys ?' }[L.fx] || 'Quelle rangée gèles-tu ?', R.map((r, i) => [i, nomRow(r, L), (z => L.fx === 'formes' ? txtPrevi(z, vs) : signe(z?.[vs] || 0))(previ4({ t: 'leader', vs, row: r })), G.p[me].type]), i => va(vs, R[i])); });
  if (L.rang) { const R = RS.filter(r => E.peutLead(G, me, r)); return demande4('Quelle rangée ?', R.map((r, i) => [i, ROW[r], signe(previ4({ t: 'leader', row: r })?.[me] || 0), G.p[me].type]), i => va(undefined, R[i])); }
  const cible = vs => { const P = E.leadPick(M4.vue(G, me, vs), 0); if (P) choose('Quel Pokémon choisis-tu ?', P, t => va(vs, undefined, t)); else va(vs); };
  if (VISEFX.includes(L.fx)) choixVs(`${L.nom} vise qui ?`, i => E.canLeader(M4.vue(G, me, i), 0), cible); else { shut(); cible(M4.tete(G, me)); }
}
function envoie4(a) { a = JSON.parse(JSON.stringify(a)); if (!mien4()) return; if (!M4.legal(X.G, a)) { X.sel = null; marque4(); return toast('Impossible ici'); } shut(); X.sel = null; X.attend = true; if (X.hote) file4({ t: 'act', i: X.me, a }); else { Net.send({ t: 'act', a }); marque4(); } }
function fiche4(u) {
  const c = carte4(u); if (!c) return; X.sel = u; marque4(); const ids = $$('.hand .card').map(e => +e.dataset.h4), k = ids.indexOf(u), p = !vise4(u) && !C[c.k].choix && c.k !== 'rappel' && c.k !== 'rite' ? previ4({ t: 'play', u }) : null;
  fiche(c.k, mien4() ? `<button class="btn red" data-t4="jouer:${u}">${vise4(u) ? 'Choisir qui viser' : 'Jouer cette carte'}</button>` : '', { sh: estSh(c), prev: p ? `<div class="previ"><span>Toi <b>${signe(p[X.me])}</b></span></div>` : '' });
  if (ids.length > 1) $('.fiche .vue').insertAdjacentHTML('afterbegin', `<button class="fl" data-t4="voisine:${ids[(k + ids.length - 1) % ids.length]}" aria-label="Carte précédente">${sv('<path d="M15 4 7 12l8 8"/>')}</button>`), $('.fiche .vue').insertAdjacentHTML('beforeend', `<button class="fl" data-t4="voisine:${ids[(k + 1) % ids.length]}" aria-label="Carte suivante">${sv('<path d="m9 4 8 8-8 8"/>')}</button>`);
}
// ---- événements de la table ----
addEventListener('click', e => {
  const m = e.target.closest('[data-m4]'); if (m && X?.mull) { const u = +m.dataset.m4, s = X.ms; return mull4(s.includes(u) ? s.filter(x => x !== u) : s.length < 2 ? [...s, u] : s, m.dataset.k); }
  const h = e.target.closest('[data-h4]'); if (h && X?.G) { const u = +h.dataset.h4; if (small()) return fiche4(u); if (X.sel === u && mien4()) { if (vise4(u)) return toast('Clique sur l’adversaire à viser'); return tente4(u); } X.sel = u; return mien4() ? marque4() : info4(h.dataset.k); }
  const b = e.target.closest('[data-t4]');
  if (b && !b.disabled) {
    const [a, x] = b.dataset.t4.split(':'), n = +x;
    ({ mode: () => { quatreDuo = !!n; quatre(); }, creer: () => creer(true), seul: () => creer(false), rejoindre, fuir: () => { shut(); retour4(); }, cocreer: () => creer(true, Math.min(coEt ?? S.coop.step, S.coop.step, DUOS.length - 1)), coet: () => { coEt = n; coop(); }, coes: () => { X.co = n; poserDresseurs(); infoSalon(); }, codk: () => { S.cod = b.dataset.t4.slice(5); save(); if (!X) return coop(); if (X.hote) { X.pl[X.moi].d = monDco(); infoSalon(); } else { X.pl[X.moi].d = monDco(); Net.send({ t: 'deck', d: monDco() }); salonCo(); } }, copiercode: () => (navigator.clipboard?.writeText(X.code) || Promise.reject()).then(() => toast('Code copié'), () => toast(X.code)),
      smode: () => { X.duo = !!n; infoSalon(); }, lv: () => { X.lv = n; salon(); }, place: () => X.hote ? placer(X.moi, n) : Net.send({ t: 'place', k: n }), lancer: () => X.hote && !X.G && !occupe() && lancer4(), finedit: finEdit,
      mullok: () => { X.envoye = true; if (X.hote) recuMull(X.me, X.ms); else { Net.send({ t: 'mull', us: X.ms }); popup('<h3>On attend les autres joueurs…</h3>'); } }, suite: suite4,
      resalon: () => { X.pl = X.pl.map(p => p.bot && !p.id ? vide4() : { ...p, bot: false }); X.G = null; if (X.co != null) { X.pl.forEach(p => { if (p.moi) p.et = S.coop.step; else if (p.id && X.gagne && p.et === X.co) p.et++; }); if (X.gagne && !estBoss(X.co)) X.co = Math.min(DUOS.length - 1, S.coop.step, X.co + 1); X.gagne = false; poserDresseurs(); } X.pause = X.busy = X.envoye = false; X.q = []; X.moi = X.pl.findIndex(p => p.moi); shut(); infoSalon(); }, rejouer: () => { shut(); quatreDuo = X.duo; creer(false); },
      finirseul: () => { shut(); X.hote = true; X.net = false; X.lv ||= 3; X.pl = X.pl.map((p, i) => ({ ...p, bot: i !== X.me })); X.attend = false; draw4(); if (X.mull) { X.mus = Object.fromEntries([0, 1, 2, 3].filter(i => i !== X.me).map(i => [i, 'ia'])); if (X.envoye) recuMull(X.me, X.ms); else mull4(X.ms); } else tourne(); },
      foc: () => { if (n === X.foc && X.sel != null && b.classList.contains('ok')) return tente4(X.sel, n); X.foc = n; draw4(); }, voisine: () => fiche4(n), jouer: () => { shut(); tente4(n); },
      pass: () => { if (mien4()) popup(`<h3>Passer la manche ?</h3><p>Tu ne joueras plus jusqu’à la prochaine manche. ${X.duo ? `Ton équipe a ${M4.camp(X.G, X.me)}, l’autre ${M4.camp(X.G, (X.me + 1) % 4)}.` : `Tu es ${RG[M4.rangs(X.G.p.map((_, i) => E.score(X.G, i)), X.G.p.map(p => p.type === 'dragon'))[X.me]]} pour l’instant.`}</p><div class="acts"><button class="btn red" data-t4="passe">Passer</button><button class="btn lite" data-x="shut">Continuer à jouer</button></div>`); }, passe: () => envoie4({ t: 'pass' }),
      lead: () => { const p = X.G.p[n], L = LEAD[p.lead], ok = n === X.me && mien4() && M4.canLeader(X.G, n); popup(`<img src="${imL(p.lead, p.ls)}" alt="" class="gleader" data-id="${L.id}"><h2>${L.nom}</h2><p><strong>${L.pw} :</strong> ${L.txt}</p><p><b>Passif ${T[p.type].nom} :</b> ${T[p.type].pas}</p><div class="pasf" style="--c:var(--${p.type})">${pasEtat(p)}</div><p>${p.used ? 'Déjà utilisé.' : 'Utilisable une fois par partie.'}</p><div class="acts">${ok ? '<button class="btn red" data-t4="leadgo">Utiliser</button>' : ''}<button class="btn lite" data-x="shut">Fermer</button></div>`); }, leadgo: leader4,
      disc: () => popup(`<h3>Défausse de ${esc(X.G.p[n].nom)}</h3><div class="grid">${X.G.p[n].disc.map(c => card(c.k, { tag: 'div', st: '--h:120px', sh: estSh(c) })).join('') || 'Vide pour l’instant.'}</div><button class="btn lite" data-x="shut">Fermer</button>`),
      menu: () => popup(`<h3>Menu</h3><p><b>Ton passif ${T[X.G.p[X.me].type].nom} :</b> ${T[X.G.p[X.me].type].pas}</p><p>${X.duo ? 'Première équipe à 2 manches. Les puissances des deux alliés s’additionnent.' : `3 manches. Points selon la place : ${PTS.join(', ')}. À égalité de points, la puissance totale décide.`}</p>${X.net ? `<div class="emos">${Object.entries(EMO).map(([k, [t, i]]) => `<button data-t4="emo:${k}"><img src="${im(i, 'webp')}" alt=""><b>${t}</b></button>`).join('')}</div>` : ''}<div class="acts"><button class="btn" data-x="mus">Musique : ${S.mus ? 'oui' : 'non'}</button><button class="btn" data-t4="son">Son : ${S.snd ? 'oui' : 'non'}</button><button class="btn" data-t4="sortir">Quitter la table</button><button class="btn red" data-x="shut">Continuer</button></div>`),
      son: () => { S.snd = !S.snd; save(); b.textContent = `Son : ${S.snd ? 'oui' : 'non'}`; }, sortir: () => popup(`<h3>Quitter la table ?</h3><p>${X.net ? X.hote ? 'Tu es l’hôte : la partie s’arrêtera pour tout le monde.' : 'L’ordinateur jouera à ta place.' : 'Cette partie sera perdue.'}</p><div class="acts"><button class="btn red" data-t4="fuir">Quitter</button><button class="btn lite" data-x="shut">Rester</button></div>`),
      emo: () => { shut(); const t = Date.now(); if (t - (X.te || 0) < 1500) return; X.te = t; Net.send(X.hote ? { t: 'emo', i: X.me, n: x } : { t: 'emo', n: x }); emo4(X.me, x); } })[a]?.(); return;
  }
  if (!X?.G || !e.target.closest('.b4')) return; const c = e.target.closest('[data-u]'), q = e.target.closest('[data-q4]'); if (!q) return;
  if (X.sel != null && q.classList.contains('ok') && mien4()) { const i = +q.dataset.q4, k = C[carte4(X.sel).k]; return tente4(X.sel, i === X.me && !k.boost ? undefined : i, undefined, c && (k.coeur || k.ab === 'charme') ? +c.dataset.u : undefined); }
  if (c) { const i = +q.dataset.q4, r = c.closest('.row').dataset.row, o = X.G.p[i].rows[r].find(o => o.u === +c.dataset.u); if (o?.ca && i !== X.me) return toast('Carte cachée : elle se retournera quand un adversaire passera'); if (o) small() ? fiche(o.k, '', { c: o, pw: E.rowPow(X.G, i, r)[o.u] }) : info4(o.k, null, o); }
});
addEventListener('pointerover', e => { if (!X?.G || e.pointerType !== 'mouse' || small() || X.sel != null) return; const b = e.target.closest('.hand .card,.b4 .card'); if (b) { const c = b.dataset.u && X.G.p.flatMap(p => RS.flatMap(r => p.rows[r])).find(c => c.u === +b.dataset.u); info4(b.dataset.k, null, c || null); } });
addEventListener('resize', () => { if (X?.G && !X.busy) draw4(); });
