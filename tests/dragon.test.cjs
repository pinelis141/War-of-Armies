const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const THREE=require('../www/three.min.js'),D=require('../www/dragon.js'),B=require('../www/battle-rules.js');
const blue=D.create(THREE,0),red=D.create(THREE,1),clone=D.create(THREE,0);
for(const model of [blue,red,clone]){
  const d=model.userData.dragon;assert.equal(d.legs.length,4);assert.equal(d.wings.length,2);assert(d.muzzle&&d.jaw&&d.tail);
  let meshes=0;model.traverse(x=>{if(x.isMesh)meshes++});assert(meshes<=12);
  const bounds=new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3());
  assert(bounds.y>1&&bounds.y<2&&bounds.x>1&&bounds.x<2.5);
  D.animate(model,true,.3,2);assert(d.jaw.rotation.x>0);
}
assert.notEqual(blue.userData.dragon.head,clone.userData.dragon.head);
let e1={type:'k',hp:45,m:new THREE.Group()},e2={type:'g',hp:35,m:new THREE.Group()};
e1.m.position.set(0,0,3);e2.m.position.set(.25,0,3);
const shot=D.createFireball(THREE,blue,e1,20);let hits=[];
while(D.advanceFireball(THREE,shot,.03,(e,n)=>{hits.push(e);e.hp-=n})){}
assert.deepEqual(hits,[e1]);assert.equal(e1.hp,25);assert.equal(e2.hp,35);
assert.equal(D.advanceFireball(THREE,shot,.1,()=>{throw Error('double impact')}),false);
const dead=D.createFireball(THREE,blue,e1,20);e1.hp=0;
assert.equal(D.advanceFireball(THREE,dead,.05,()=>{throw Error('dead target retargeted')}),false);
// Teste de integração com o loop real de batalha.
const html=fs.readFileSync(require('node:path').join(__dirname,'../www/index.html'),'utf8');
const start=html.indexOf('function step(dt){'),end=html.indexOf('let last=0;',start);
assert(start>=0&&end>start);
const dragon={type:'d',team:0,m:D.create(THREE,0),hp:75,cd:0};
function knight(x,z){const m=new THREE.Group();m.position.set(x,0,z);m.userData.l=[new THREE.Group(),new THREE.Group(),new THREE.Group()];return{type:'k',team:1,m,hp:45,cd:99}}
const near=knight(0,3),adjacent=knight(.5,3.2);
const ctx=vm.createContext({THREE,T:B.UNITS,BabyDragon:D,time:0,fighting:true,units:[dragon,near,adjacent],shots:[],scene:new THREE.Scene(),hurt:(u,d)=>{if(u.hp>0)u.hp-=d},follow:()=>{},setTimeout:()=>{},end:()=>{}});
vm.runInContext(html.slice(start,end),ctx);
ctx.step(.05);assert.equal(ctx.shots.length,1);assert(ctx.shots[0].e===near);assert(dragon.cd>1.1);
for(let i=0;i<15&&ctx.shots.length;i++)ctx.step(.05);
assert.equal(near.hp,25);assert.equal(adjacent.hp,45);assert.equal(ctx.shots.length,0);
console.log('Modelo real Three.js, animações, disparo integrado, alvo único, alvo morto e impacto único validados.');
