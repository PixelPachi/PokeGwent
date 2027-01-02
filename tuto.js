'use strict';
// Le duel contre le Prof. Chen, guidé pas à pas : mains, pioches et coups de Chen sont fixés d'avance. Chargé avant ui.js.
// L'avancée est D.ctx.tu (numéro de l'étape), gardée avec le duel. Étapes : { i : cible, x } une explication, { m : carte | 'leader' | 'pass', x } un coup à faire, { l : carte | 'pass' } un coup de Chen.
const TMAIN = [['4', '5', 'sable', '4', '58', '58', '126', 'danse', '59', '6'], ['1', '2', '3', '114', '43', '45', '315', '546', '187', '69']];
const TDECK = [['38', '113', '240', '4', '37', '137', '467', '607'], ['1', '2', '44', '113', '137', '182', '287', '465', '406']];
const jouer = n => small() ? `<b>Touche ${n}, puis « Jouer cette carte ».</b>` : `<b>Clique deux fois sur ${n}, ou glisse-la sur le plateau.</b>`;
const TUTO = [
  { i: '.pl.me .sc', x: () => 'Bienvenue ! Je te prête un deck Feu pour apprendre. Ce nombre est ta puissance totale. À la fin d’une manche, celui qui en a le plus gagne.' },
  { i: '.pl.me .gems', x: () => 'Chacun a 2 Poké Balls. Une manche perdue en casse une. Il faut donc gagner 2 manches.' },
  { i: '.hand', x: () => 'Voici tes 10 cartes. Elles doivent durer tout le duel : on ne repioche pas entre les manches. Le chiffre d’une carte est sa puissance.' },
  { m: '4', x: () => `À toi ! Salamèche a 4 de puissance et va sur ta rangée Contact. ${jouer('la carte Salamèche')}` },
  { l: '1' },
  { m: '5', x: () => `Égalité, 4 partout. Mais Reptincel est l’évolution de Salamèche : il prend sa place, garde sa puissance et gagne 2 de plus. ${jouer('la carte Reptincel')}` },
  { l: '2' },
  { m: 'sable', x: () => `J’ai fait évoluer Bulbizarre : 11 partout. Il est sur ma rangée Soutien, et la Tempête de sable y fait tomber chaque Pokémon à 1. ${jouer('la Tempête de sable')}` },
  { l: 'pass' },
  { m: 'pass', x: () => 'Bien joué, 11 à 1 ! Je passe : je ne jouerai plus dans cette manche. Inutile de dépenser d’autres cartes. <b>Passe aussi pour la gagner.</b>' },
  { i: '.row[data-row=s][data-side="1"]', x: () => 'Une manche pour toi. Le plateau se vide, mais Herbizarre est resté : c’est le passif de mon type, Plante. Chaque type a le sien.' },
  { m: '4', x: () => `Tu commences la deuxième manche. ${jouer('la carte Salamèche')}` },
  { l: '3' },
  { m: 'pass', x: () => 'Florizarre ! Je mène 14 à 4. Me rattraper te coûterait beaucoup de cartes, et il te reste une Poké Ball d’avance. <b>Passe : perdre cette manche te laisse 6 cartes pour la dernière.</b>' },
  { l: 'pass' },
  { i: '.pl:not(.me) .gems', x: () => 'Une manche partout. Ton passif Feu m’a fait perdre ma carte la plus faible, car tu viens de perdre une manche. La prochaine décide de tout, et c’est moi qui commence.' },
  { l: '45' },
  { m: 'leader', x: () => `Rafflesia arrive, je mène 15 à 0. Sors ton leader : une fois par duel, Ho-Oh détruit mon Pokémon le plus puissant. <b>${small() ? 'Touche' : 'Clique sur'} ton leader, puis « Utiliser ».</b>` },
  { l: '114' },
  { m: '58', x: () => `Rafflesia est K.O. ! Maintenant, prépare un duo. ${jouer('une carte Caninos')}` },
  { l: '315' },
  { i: '.row[data-row=c][data-side="1"]', x: () => `Rosélia a le pouvoir Soin : elle a ranimé Rafflesia. ${small() ? 'Touche' : 'Clique sur'} une carte du plateau pour lire son pouvoir.` },
  { m: '58', x: () => `Caninos a le pouvoir Lien : deux Caninos côte à côte doublent chacun leur puissance. ${jouer('ton autre carte Caninos')}` },
  { l: '69' },
  { m: '126', x: () => `16 points avec deux petites cartes ! Magmar a le pouvoir Tir : il enlève 3 de puissance à mon Pokémon le plus fort. ${jouer('la carte Magmar')}` },
  { l: 'pass' },
  { m: 'danse', x: () => `Je passe avec 24 points, et tu en as 21. Une seule carte suffit : Danse-Lames double toute ta rangée Contact. ${jouer('la Danse-Lames')}` },
  { m: 'pass', x: () => '37 à 24, et je ne peux plus jouer. <b>Passe pour gagner le duel !</b>' }
];
const enTuto = () => D?.ctx?.tu != null, etape = () => enTuto() ? TUTO[D.ctx.tu] : null;

function lanceTuto() {
  shut(); const d = i => ({ type: i ? 'plante' : 'feu', lead: i ? 'celebi' : 'hooh', nom: i ? FOES[0].nom : S.pseudo || 'Toi', av: i ? 'dr' + noDr(0) : undefined, cards: [...TMAIN[i], ...TDECK[i]] });
  start([d(0), d(1)], { mode: 'adv', foe: 0, lv: 1, tu: 0 }, 11);
}
// les cartes existent déjà dans le duel : on les range dans l'ordre prévu
function rangeTuto(G) {
  G.p.forEach((p, i) => { const t = [...p.hand, ...p.deck], r = k => t.splice(t.findIndex(c => c.k === k), 1)[0]; p.hand = TMAIN[i].map(r); p.deck = TDECK[i].map(r); }); G.turn = 0; G.ev = [];
}
const choixTuto = () => { const f = FOES[0]; popup(`<div class="face" style="--c:var(--${colT(f)})"><img src="${portrait(noDr(0))}" alt=""><div><h2>${f.nom}</h2><p>« ${f.dit} »</p></div></div><p>${S.step ? 'Tu peux revoir la leçon quand tu veux.' : 'Il te prête un deck et t’explique les règles pendant un vrai duel. Compte environ 5 minutes.'}</p><div class="acts"><button class="btn red" data-x="tuto:go">${S.step ? 'Revoir le tutoriel' : 'Commencer le tutoriel'}</button><button class="btn lite" data-x="tuto:vrai">${S.step ? 'Duel normal' : 'Je connais déjà, duel normal'}</button></div>`); };
// un coup du joueur est-il celui de la leçon ?
function okTuto(a, moi) {
  const e = etape(); if (!e) return true; const k = a.t === 'play' ? D.G.p[D.G.turn].hand.find(c => c.u === a.u)?.k : a.t; if ((moi ? e.m : e.l) === k) return true;
  D.sel = null; mark(); toast(e.i ? 'Lis d’abord l’explication' : e.m === 'pass' ? 'Ici, passe la manche' : e.m === 'leader' ? 'Ici, utilise ton leader' : `Ici, joue ${C[e.m]?.nom}`); return false;
}
// le coup de Chen prévu par la leçon ; null si on attend le joueur
function coupTuto() {
  const k = etape()?.l, p = D.G.p[1]; if (!k) return null; if (k === 'pass') return { t: 'pass' }; return { t: 'play', u: p.hand.find(c => c.k === k).u };
}
const finBulle = () => { $('#coach')?.remove(); $$('.vise').forEach(e => e.classList.remove('vise')); };
// la bulle de Chen, et l'élément à regarder ou à toucher
function coach() {
  finBulle(); const e = etape(), G = D?.G; if (!e || !e.x || D.mull || D.busy || G.fin || G.over) return;
  const L = e.i ? $$(e.i) : e.m === 'pass' ? $$('[data-x=pass]') : e.m === 'leader' ? $$('[data-lead="0"]') : $$(`.hand [data-k="${e.m}"]`), vus = L.filter(z => z.offsetWidth); vus.forEach(z => z.classList.add('vise'));
  const z = vus[0]; if (z?.dataset.h) { const h = $('.hand'), a = z.getBoundingClientRect(), b = h.getBoundingClientRect(); if (a.left < b.left || a.right > b.right) h.scrollLeft += a.left - b.left - b.width / 2 + a.width / 2; }
  document.body.insertAdjacentHTML('beforeend', `<div id="coach" role="status"><img src="${portrait(noDr(0))}" alt=""><div><p>${e.x().replace(/ ([!?:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0')}</p><div class="pied">${e.i ? '<button class="btn red" data-x="tuto:suite">Suivant</button>' : ''}<button class="passe" data-x="tuto:stop">Quitter la leçon</button><small>${D.ctx.tu + 1} / ${TUTO.length}</small></div></div></div>`);
  // écran haut : la bulle couvre le bas de mon terrain, pour laisser voir celui de Chen et la main. Écran bas : du côté opposé à ce qu'elle montre
  const b = $('#coach'); if (innerHeight > 600) { b.style.top = 'auto'; b.style.bottom = Math.max(8, innerHeight - $(small() ? '.pl.me' : '.hand').getBoundingClientRect().top + 6) + 'px'; return; }
  if (!z) return; let r = z.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) { z.scrollIntoView({ block: 'center' }); r = z.getBoundingClientRect(); } if (r.top + r.height / 2 < innerHeight * .5) b.classList.add('bas');
}
function finTuto() {
  finBulle(); const first = !S.step, t = S.types[0]; S.tuto = true; S.duel = null; let h = '<p>Tu connais maintenant l’essentiel. Dans les autres duels, tu joueras avec ton propre deck, et tu pourras changer 2 cartes de ta main au début.</p>';
  if (first) { S.step = 1; st('duel'); st('win'); h = exploits() + h + (t ? recompense(t, [], true) : ''); } save();
  popup(`<h2>Leçon réussie !</h2>${h}<div class="acts"><button class="btn red" data-go="adv">${first ? 'Continuer l’aventure' : 'Retour à l’aventure'}</button><button class="btn lite" data-go="rules">Lire toutes les règles</button></div>`);
}
const TUTOX = { tuto: a => {
  if (a === 'go') return lanceTuto(); if (a === 'vrai') return foePick(0, true); if (a === 'choix') return choixTuto();
  if (a === 'suite' && etape()?.i && !D.busy) { D.ctx.tu++; keep(); coach(); return next(); }
  if (a === 'stop') return popup(`<h3>Quitter la leçon ?</h3><p>Tu peux la revoir à tout moment en choisissant le Prof. Chen dans l’aventure.</p><div class="acts"><button class="btn red" data-x="tuto:fin">Quitter la leçon</button><button class="btn lite" data-x="shut">Continuer</button></div>`);
  if (a === 'fin') { S.duel = null; save(); shut(); D = null; finBulle(); adv(); scrollTo(0, 0); }
} };
new MutationObserver(() => { if (!$('.duel')) finBulle(); }).observe(document.getElementById('app'), { childList: true });
