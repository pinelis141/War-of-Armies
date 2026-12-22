const assert=require('node:assert/strict');
const C=require('../www/campaign.js');
const memory=new Map();
const storage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)};
let p=C.load(storage);
assert.deepEqual(p,{completed:0,unlocked:1});
assert(C.canPlay(1,p));assert(!C.canPlay(2,p));assert(!C.canPlay(0,p));assert(!C.canPlay(51,p));
assert.deepEqual(C.win(2,p),p); // bloqueado não pode avançar
for(let level=1;level<=50;level++){
  assert(C.canPlay(level,p));
  p=C.win(level,p);
  assert.equal(p.completed,level);
  assert.equal(p.unlocked,Math.min(50,level+1));
  C.save(storage,p);assert.deepEqual(C.load(storage),p);
}
assert.deepEqual(C.win(1,p),p); // replay não reduz progresso
assert.deepEqual(C.win(50,p),{completed:50,unlocked:50});
memory.clear();memory.set('woa','19');
assert.deepEqual(C.load(storage),{completed:18,unlocked:19}); // save original
assert.deepEqual(C.load({getItem:()=>{throw Error('blocked')}}),{completed:0,unlocked:1});
assert.deepEqual(C.normalize({unlocked:999,completed:999}),{completed:50,unlocked:50});
for(let n=1;n<=50;n++){const stage=C.stage(n);assert(stage.initial.every(x=>['k','t','g'].includes(x)));assert(stage.botPreference<1);if(n>1)assert(stage.botPreference>=C.stage(n-1).botPreference)}
console.log('Campanha: 50 níveis, desbloqueio, repetição, migração e persistência validados.');
