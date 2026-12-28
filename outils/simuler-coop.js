const {C,T,DRS:FOES,DUOS,leadsOf}=require('../cards.js'),{E,rewards,autoDeck,flat,pool,aiMull}=require('../engine.js'),{M4}=require('../moteur4.js');
const has=(k,t)=>C[k].t.includes('n')||C[k].t.includes(t),res=DUOS.map(()=>[0,0]),N=+process.env.N||20,LV=+process.env.LV||3,bon=+process.env.DK||0;
for(let r=0;r<N;r++){const J=[0,1].map(n=>{const st=['feu','eau','plante'][(r+n*(1+r%2))%3];return{t:st,types:[st],own:{...pool(st,1)},w:{}}});
 for(let k=0;k<DUOS.length;k++){const F=DUOS[k].f.map(i=>FOES[i]);for(let tr=0;tr<10;tr++){
  const me=J.map(j=>({type:j.t,lead:leadsOf(j.t)[Math.min(2,Math.floor((j.w[j.t]||0)/3))],cards:flat(autoDeck(j.t,Object.fromEntries(Object.entries(j.own).filter(([k])=>has(k,j.t)))))}));
  const fo=F.map(f=>({type:f.t,lead:f.lead,cards:flat(autoDeck(f.t,pool(f.t,DUOS[k].dk??f.dk),C[f.img]&&has(f.img,f.t)?[String(f.img)]:f.fort||[]))}));
  const G=M4.create([me[0],fo[0],me[1],fo[1]],Math.random()*1e9|0,true);for(let i=0;i<4;i++)aiMull(G,i);let n=0;
  while(!G.over){if(G.fin)M4.endRound(G);else M4.act(G,M4.ia(G,G.turn%2?F[G.turn>>1].lv:LV));if(++n>500)throw 'boucle'}
  res[k][0]++;if(G.over.eq===0){res[k][1]++;for(const j of J){j.w[j.t]=(j.w[j.t]||0)+1;for(const f of F)if(f.boss&&!j.types.includes(f.t)){j.types.push(f.t);const P=pool(f.t,1);for(const c in P)j.own[c]=Math.max(j.own[c]||0,P[c])}for(const c of rewards(j.own,j.t,F.some(f=>f.boss)))j.own[c]=(j.own[c]||0)+1}break}}}}
res.forEach((r,i)=>console.log(String(i+1).padStart(2),DUOS[i].nom.padEnd(24),Math.round(100*r[1]/r[0])+'%'))
