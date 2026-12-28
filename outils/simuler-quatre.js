const {C,T,LEAD,leadsOf}=require('../cards.js'),{E,autoDeck,flat,pool,aiMull}=require('../engine.js'),{M4}=require('../moteur4.js');
const D={},ts=Object.keys(T);for(const t in T)D[t]=flat(autoDeck(t,pool(t,3)));
for(const duo of [0,1]){const W={},P={},N={};let man=0,cartes=0,nul=0,n=+process.env.N||700,pl=[0,0,0,0],ec=0,rest=[0,0,0];
for(let g=0;g<n;g++){const js=[0,1,2,3].map(i=>{const t=ts[Math.random()*7|0];return{type:t,lead:leadsOf(t)[Math.random()*3|0],cards:D[t],nom:'j'+i}});const G=M4.create(js,Math.random()*1e9|0,duo);for(let i=0;i<4;i++)aiMull(G,i);let k=0;
while(!G.over){if(G.fin){M4.endRound(G);man++;if(!G.over)rest[G.round-2]+=G.p.reduce((a,p)=>a+p.hand.length,0)/4}else{const a=M4.ia(G,3);if(!M4.act(G,a))throw 'illegal '+JSON.stringify(a);cartes++}if(++k>600)throw 'boucle'}
const ids=G.p.flatMap(p=>[...p.hand,...p.deck,...p.disc,...Object.values(p.rows).flat()].flatMap(c=>[c.u,...c.st.map(s=>s.u)]));if(new Set(ids).size!==ids.length||ids.length!==G.uid-1)throw 'cartes';JSON.stringify(G);
G.p.forEach((p,i)=>{N[p.type]=(N[p.type]||0)+1;const w=duo?G.over.eq===i%2:G.over.rang[i]===0;W[p.type]=(W[p.type]||0)+w;if(w)pl[i]++});if(duo&&G.over.eq<0)nul++;if(!duo)ec+=Math.max(...G.p.map(p=>p.pts))}
console.log(duo?'2 contre 2':'chacun pour soi','| manches',(man/n).toFixed(2),'coups',(cartes/n).toFixed(0),'nuls',nul,'places',pl.map(x=>Math.round(100*x/n)),'pts vainqueur',(ec/n).toFixed(1),'cartes restantes apres m1,m2',rest.map(x=>(x/n).toFixed(1)));console.log(ts.map(t=>t+' '+Math.round(100*W[t]/N[t])+'%').join('  '))}
