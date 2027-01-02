'use strict';
// Échange de cartes entre deux joueurs. Chacun propose une carte ; rien ne bouge tant que les deux n'ont pas accepté.
// Tr = { hote, ami, own, sh, moi, lui, ok, okl, env, on, seul, q, t } ; une offre = { k, sh }.
// Messages : ici (profil et collection), offre, ok (accord sur les deux offres, sous forme de texte), go (l'hôte valide), veux (carte demandée).
let Tr = null;
function finTroc() { Tr = null; Net.close(); }
const offTxt = o => o ? o.k + (o.sh ? '*' : '') : '', accord = (h, i) => offTxt(h) + '|' + offTxt(i), monAccord = () => Tr.hote ? accord(Tr.moi, Tr.lui) : accord(Tr.lui, Tr.moi);
const libre = (own, sh, o) => !C[o.k].sai && (o.sh ? (sh[o.k] || 0) > 0 : (own[o.k] || 0) - (sh[o.k] || 0) > 0);
// un joueur a-t-il besoin de cette carte ?
const utile = (own, sh, o) => (own[o.k] || 0) < C[o.k].n || !!o.sh && (sh[o.k] || 0) < C[o.k].n;
const dansDeck = k => [...S.types.map(t => S.decks[t]), ...S.free.map(z => z.cards)].some(d => (d[k] || 0) >= (S.own[k] || 0) && d[k] > 0);
const okOffre = m => m && typeof m.k === 'string' && Object.hasOwn(C, m.k) ? { k: m.k, sh: !!m.sh } : null;
const okColl = o => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k, n]) => Object.hasOwn(C, k) && Number.isInteger(n) && n > 0).map(([k, n]) => [k, Math.min(n, C[k].n)]));
function troc(msg = '') {
  Net.close(); N = {}; Tr = null; surDeck = null;
  app.innerHTML = `<div class="page">${head('Échange', sousEnLigne(5), 'online')}${msg ? `<p class="bad" style="margin-bottom:14px">${esc(msg)}</p>` : ''}${badge(monProf())}${S.types.length ? `<p class="intro">Une carte contre une carte, shiny ou non. Vous voyez ce qui manque à l’autre, et rien ne bouge tant que vous n’avez pas accepté tous les deux.</p><div class="two"><div class="panneau parch"><h3>Inviter un ami</h3><p>Tu obtiens un code à lui envoyer.</p><button class="btn red" data-x="trouvre:1">Ouvrir un échange</button></div><div class="panneau parch"><h3>Rejoindre</h3><p>Entre le code de ton ami.</p><div class="ligne"><input id="codet" maxlength="5" autocomplete="off" aria-label="Code de l’échange" placeholder="CODE"><button class="btn red" data-x="trjoin:1">Rejoindre</button></div></div></div>` : '<p class="intro">Commence l’aventure pour avoir des cartes à échanger.</p><button class="btn red" data-go="adv">Commencer</button>'}</div>`;
}
function lanceTroc(hote) {
  const code = hote ? Array.from({ length: 5 }, () => pick([...'ABCDEFGHJKMNPQRSTUVWXYZ23456789'])).join('') : $('#codet').value.trim().toUpperCase(); if (code.length !== 5) return toast('Le code a 5 caractères');
  Tr = { hote, moi: null, lui: null, on: 'moi', seul: true, q: '', t: '', r: '' };
  popup(hote ? `<h3>Envoie ce code à ton ami</h3><p class="gros" style="letter-spacing:4px">${code}</p><p>Il doit aller dans En ligne, puis Échange. Garde cette page ouverte.</p><button class="btn lite" data-go="troc">Annuler</button>` : '<h3>Connexion…</h3><button class="btn lite" data-go="troc">Annuler</button>');
  Net.open('tr' + code, hote, { open: () => ici(), msg: trocMsg, fail: m => { if (!Tr) return; shut(); troc(Tr.ami ? `${Tr.ami.nom} a quitté l’échange.` : m.replace('partie', 'échange').replace('Aucune échange', 'Aucun échange')); } });
}
const ici = () => Net.send?.({ t: 'ici', v: VERSION, p: monProf(), own: S.own, sh: S.sh });
function trocMsg(m) {
  if (!Tr || !m) return;
  if (m.t === 'ici') {
    if (m.v !== VERSION) { Net.send({ t: 'vieux' }); return setTimeout(() => { shut(); troc(vieux); }, 300); }
    const neuf = !Tr.ami; Object.assign(Tr, { ami: okProf(m.p), own: okColl(m.own), sh: okColl(m.sh) }); if (neuf) { ici(); shut(); snd('evo'); scrollTo(0, 0); } return pageTroc();
  }
  if (m.t === 'vieux') { shut(); return troc(vieux); } if (!Tr.ami) return;
  if (m.t === 'offre') { const o = okOffre(m.o); Tr.lui = o && libre(Tr.own, Tr.sh, o) ? o : null; Tr.ok = false; Tr.okl = ''; snd('play'); return majTroc(); }
  if (m.t === 'ok' && typeof m.a === 'string') { Tr.okl = m.a; majTroc(); return conclure(); }
  if (m.t === 'non') { Tr.okl = ''; return majTroc(); }
  // l'hôte a validé : on applique exactement l'accord qu'on avait envoyé, même si une offre a changé entre-temps
  if (m.t === 'go' && !Tr.hote && Tr.env && m.a === Tr.env.a) { const { moi, lui } = Tr.env; Tr.env = null; return faire(moi, lui); }
  if (m.t === 'veux' && Object.hasOwn(C, m.k)) { Tr.veut = m.k; Tr.on = 'moi'; pageTroc(); toast(`${Tr.ami.nom} aimerait ${C[m.k].nom}`); }
}
function offrir(o) { if (!Tr) return; Tr.moi = o; Tr.ok = false; Tr.okl = ''; Net.send({ t: 'offre', o }); snd('play'); majTroc(); scrollTo({ top: 0, behavior: 'smooth' }); }
function accepte() {
  if (!Tr?.moi || !Tr.lui) return; if (Tr.ok) { Tr.ok = false; Tr.env = null; Net.send({ t: 'non' }); return majTroc(); }
  if (!libre(S.own, S.sh, Tr.moi)) return offrir(null); const a = monAccord(); Tr.ok = true; Tr.env = { a, moi: Tr.moi, lui: Tr.lui }; Net.send({ t: 'ok', a }); majTroc(); conclure();
}
function conclure() { if (!Tr.hote || !Tr.ok || !Tr.moi || !Tr.lui || Tr.okl !== monAccord()) return; Net.send({ t: 'go', a: monAccord() }); faire(Tr.moi, Tr.lui); }
function faire(a, b) {
  S.own[a.k]--; if (!S.own[a.k]) delete S.own[a.k]; if (a.sh) { S.sh[a.k]--; if (!S.sh[a.k]) delete S.sh[a.k]; } if (S.shu[a.k] > (S.sh[a.k] || 0)) S.shu[a.k] = S.sh[a.k] || 0;
  const r = gagne(b.k, b.sh); st('troc');
  // les decks d'histoire qui utilisaient la carte donnée sont complétés avec les autres cartes
  for (const t of S.types) { const d = S.decks[t]; if ((d[a.k] || 0) > (S.own[a.k] || 0)) { if (S.own[a.k]) d[a.k] = S.own[a.k]; else delete d[a.k]; remplir({ t, cards: d }); } }
  save(); Object.assign(Tr, { moi: null, lui: null, ok: false, okl: '', env: null, veut: '' }); ici(); pageTroc(); snd('win');
  popup(`<h2>Échange réussi !</h2><div class="grid">${gainHtml(r, 0)}</div><p>${C[b.k].nom}${b.sh ? ' shiny' : ''} rejoint ta collection${r.ecl ? `, mais tu l’avais déjà au maximum : +${r.ecl} éclats` : ''}. Tu as donné ${C[a.k].nom}${a.sh ? ' shiny' : ''}.</p>${exploits()}<button class="btn red" data-x="shut">Continuer</button>`); cri(C[b.k].id);
}
const fente = (o, n, vide) => `<div class="fente ${o ? '' : 'vide'}"><b>${n}</b>${o ? `${card(o.k, { tag: 'div', sh: o.sh })}<small>${C[o.k].nom}${o.sh ? ' shiny' : ''}<br>${RNOM[C[o.k].rar]}</small>` : `<i>${vide}</i>`}</div>`;
function hautTroc() {
  const a = esc(Tr.ami.nom), { moi, lui } = Tr, L = [];
  if (moi && dansDeck(moi.k)) L.push(`${C[moi.k].nom} est dans un de tes decks : il sera complété avec une autre carte.`); if (lui && !utile(S.own, S.sh, lui)) L.push(`Tu as déjà ${C[lui.k].nom} au maximum : elle deviendra des éclats.`); if (moi && !utile(Tr.own, Tr.sh, moi)) L.push(`${a} a déjà ${C[moi.k].nom} au maximum.`);
  return `<div class="table2">${fente(moi, 'Tu donnes', 'Choisis une carte plus bas')}<i class="fl">${IC.troc}</i>${fente(lui, `${a} donne`, 'Il choisit…')}</div>${L.map(x => `<p class="ntr">${x}</p>`).join('')}<div class="acts"><button class="btn ${Tr.ok ? '' : 'red'}" data-x="trok:1" ${moi && lui ? '' : 'disabled'}>${Tr.ok ? 'Annuler mon accord' : 'Accepter l’échange'}</button>${moi && !Tr.ok ? '<button class="btn lite" data-x="tret:1">Retirer ma carte</button>' : ''}</div><p class="etr">${Tr.ok ? `On attend ${a}…` : Tr.okl && Tr.okl === monAccord() ? `<b>${a} a accepté. À toi !</b>` : 'Changer une carte annule les accords.'}</p>`;
}
function majTroc() { const z = $('#trh'); if (z) z.innerHTML = hautTroc(); }
function pageTroc() {
  const a = esc(Tr.ami.nom), m = Tr.on === 'moi';
  app.innerHTML = `<div class="page">${head('Échange', '<button class="btn" data-go="troc">Quitter</button>', 'online')}<div class="avec">${rond(Tr.ami.av)}<span>Tu échanges avec <b>${a}</b></span></div><div id="trh">${hautTroc()}</div>
  <div class="seg large" role="group" aria-label="Collections"><button class="${m ? 'on' : ''}" data-x="tron:moi">Mes cartes</button><button class="${m ? '' : 'on'}" data-x="tron:lui">Ses cartes</button></div>
  <div class="trf"><input id="trq" placeholder="Chercher" aria-label="Chercher une carte" value="${esc(Tr.q)}"><select id="trt" aria-label="Type"><option value="">Tous les types</option>${[...Object.keys(T), 'n'].map(t => `<option value="${t}" ${t === Tr.t ? 'selected' : ''}>${nomT0(t)}</option>`).join('')}</select><select id="trr" aria-label="Rareté"><option value="">Toutes les raretés</option>${RARES.map(r => `<option value="${r}" ${r === Tr.r ? 'selected' : ''}>${RNOM[r]}</option>`).join('')}<option value="sh" ${Tr.r === 'sh' ? 'selected' : ''}>Shiny</option></select><button class="btn ${Tr.seul ? 'red' : ''}" data-x="trseul:1" aria-pressed="${Tr.seul}">${m ? 'Ce qui lui manque' : 'Ce qui me manque'}</button></div><p class="intro" style="margin:8px 0">${m ? 'Touche la carte que tu veux donner.' : `Touche une carte pour la demander à ${a}.`}</p><div class="trg" id="trg"></div></div>`; grilleTroc();
}
function grilleTroc() {
  const m = Tr.on === 'moi', [o, s, o2, s2] = m ? [S.own, S.sh, Tr.own, Tr.sh] : [Tr.own, Tr.sh, S.own, S.sh], q = sansAcc(Tr.q.trim());
  let L = Object.keys(o).filter(k => C[k]).flatMap(k => [{ k, sh: true }, { k, sh: false }]).filter(x => libre(o, s, x) && (!x.sh || aSh(x.k)) && (!q || sansAcc(C[x.k].nom).includes(q)) && (!Tr.t || C[x.k].t?.includes(Tr.t)) && (!Tr.r || (Tr.r === 'sh' ? x.sh : C[x.k].rar === Tr.r)) && (!Tr.seul || Tr.veut === x.k || utile(o2, s2, x)));
  L.sort((a, b) => (b.k === Tr.veut) - (a.k === Tr.veut) || b.sh - a.sh || RARES.indexOf(C[b.k].rar) - RARES.indexOf(C[a.k].rar) || a.k - b.k); const n = L.length; L = L.slice(0, 120);
  $('#trg').innerHTML = L.map(x => `<button class="trc ra-${C[x.k].rar} ${x.k === Tr.veut ? 'veut' : ''}" data-x="${m ? 'troff' : 'trveux'}:${x.k}:${x.sh ? 1 : 0}">${card(x.k, { tag: 'div', sh: x.sh, qt: x.sh ? `×${s[x.k]}` : `×${o[x.k] - (s[x.k] || 0)}` })}<small>${x.k === Tr.veut ? 'Demandée !' : !o2[x.k] ? m ? 'Il ne l’a pas' : 'Nouvelle' : `${m ? 'Il en a' : 'Tu en as'} ${o2[x.k]} / ${C[x.k].n}`}</small></button>`).join('') + (n > 120 ? `<p class="intro">${n - 120} autres cartes : utilise les filtres pour les voir.</p>` : '') || '<p class="intro">Aucune carte ne correspond. Essaie sans le filtre.</p>';
}
const TROCX = { trouvre: () => lanceTroc(true), trjoin: () => lanceTroc(false), trok: accepte, tret: () => offrir(null), tron: k => { Tr.on = k; const y = scrollY; pageTroc(); scrollTo(0, y); }, trseul: () => { Tr.seul = !Tr.seul; const y = scrollY; pageTroc(); scrollTo(0, y); },
  troff: (k, sh) => { const o = { k, sh: sh === '1' }; if (libre(S.own, S.sh, o)) offrir(o); }, trveux: k => { Net.send({ t: 'veux', k }); toast(`Tu as demandé ${C[k].nom}`); } };
addEventListener('input', e => { if (!Tr?.ami) return; const t = e.target; if (t.id === 'trq') Tr.q = t.value; else if (t.id === 'trt') Tr.t = t.value; else if (t.id === 'trr') Tr.r = t.value; else return; grilleTroc(); });
