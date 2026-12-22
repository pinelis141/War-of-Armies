const assert=require('node:assert/strict');
const B=require('../www/battle-rules.js');
const expected={k:[45,20],t:[30,50],c:[50,9],g:[35,5],d:[75,20],G:[480,70]};
for(const [id,pair] of Object.entries(expected))assert.deepEqual(B.UNITS[id].slice(2,4),pair);
assert.equal(B.UNITS.d[4],1.2);
assert.deepEqual(B.CARD_RANGE.g,[3,6]);assert.deepEqual(B.CARD_RANGE.t,[1,3]);assert.deepEqual(B.CARD_RANGE.d,[1,1]);
let state=319;
const random=()=>((state=(state*1664525+1013904223)>>>0)/4294967296);
const seenG=new Set(),seenT=new Set();let dragons=0,giants=0;
for(let level=1;level<=50;level++)for(let trial=0;trial<150;trial++){
 const cards=B.drawCards(level,{random});assert.equal(cards.length,3);assert.equal(new Set(cards.map(c=>c[0])).size,3);
 for(const [type,n] of cards){
   assert(Number.isInteger(n));assert(n>=B.CARD_RANGE[type][0]&&n<=B.CARD_RANGE[type][1]);
   if(type==='d'){assert(level>=5);dragons++}
   if(type==='G'){assert(level>=30);giants++}
   if(type==='g')seenG.add(n);if(type==='t')seenT.add(n);
 }
}
assert(dragons>0&&giants>0);
assert.deepEqual([...seenG].sort(),[3,4,5,6]);assert.deepEqual([...seenT].sort(),[1,2,3]);
for(let trial=0;trial<100;trial++){assert(B.drawCards(5,{forceDragon:true,random}).some(c=>c[0]==='d'));assert(!B.drawCards(4,{forceDragon:true,random}).some(c=>c[0]==='d'));assert(!B.drawCards(50,{giant:false,random}).some(c=>c[0]==='G'))}
console.log('Atributos, cartas de Ganso/TNT, sorteio e desbloqueio de Dragão Bebê/Gigante validados.');
