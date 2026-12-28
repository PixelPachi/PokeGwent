const {C,T,FOES}=require('../cards.js');const {E,rewards,autoDeck,flat,pool,aiMove,aiMull}=require('../engine.js');
const has=(k,t)=>C[k].t.includes('n')||C[k].t.includes(t);
const res=FOES.map(()=>[0,0]);
for(const st of ['feu','eau','plante'])for(let run=0;run<6;run++){const own={...pool(st,1)};const types=[st];
 for(let i=0;i<FOES.length;i++){const f=FOES[i];let tr=0;while(tr<12){tr++;
  const mine=Object.fromEntries(Object.entries(own).filter(([k])=>has(k,st)));
  const L={feu:'hooh',eau:'kyogre',plante:'celebi'}[st];
  const G=E.create([{type:st,lead:L,cards:flat(autoDeck(st,mine))},{type:f.t,lead:f.lead,cards:flat(autoDeck(f.t,pool(f.t,f.dk),C[f.img]&&has(f.img,f.t)?[String(f.img)]:f.fort||[]))}],Math.random()*1e9|0);
  aiMull(G,0);aiMull(G,1);while(!G.over){if(G.fin)E.endRound(G);else E.act(G,aiMove(G,G.turn?f.lv:3))}
  res[i][0]++;if(G.over.w===0){res[i][1]++;break}}
  if(f.boss&&!types.includes(f.t)){types.push(f.t);const P=pool(f.t,1);for(const k in P)own[k]=Math.max(own[k]||0,P[k])}
  for(const k of rewards(own,st,f.boss))own[k]=(own[k]||0)+1}}
res.forEach((r,i)=>console.log(String(i+1).padStart(2),FOES[i].nom.padEnd(26),Math.round(100*r[1]/r[0])+'%'));
