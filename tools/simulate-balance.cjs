const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const B=require(root+'/www/battle-rules.js'),C=require(root+'/www/campaign.js'),D=require(root+'/www/dragon.js');
const html=fs.readFileSync(root+'/www/index.html','utf8');
const step=html.slice(html.indexOf('function step(dt){'),html.indexOf('let last=0;',html.indexOf('function step(dt){')));
const script=new vm.Script(step+'\nthis.simstep=step;');
class V{constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z} clone(){return new V(this.x,this.y,this.z)}setY(y){this.y=y;return this}set(x,y,z){this.x=x;this.y=y;this.z=z;return this}copy(v){return this.set(v.x,v.y,v.z)}distanceTo(v){return Math.hypot(v.x-this.x,v.y-this.y,v.z-this.z)}sub(v){this.x-=v.x;this.y-=v.y;this.z-=v.z;return this}add(v){this.x+=v.x;this.y+=v.y;this.z+=v.z;return this}length(){return Math.hypot(this.x,this.y,this.z)}multiplyScalar(s){this.x*=s;this.y*=s;this.z*=s;return this}normalize(){let d=this.length();return d>0?this.multiplyScalar(1/d):this}addScaledVector(v,d){this.x+=v.x*d;this.y+=v.y*d;this.z+=v.z*d;return this}}
let nextId=0;const limb=()=>({rotation:{x:0}}),obj=(x=0,y=0,z=0)=>({id:nextId++,position:new V(x,y,z),lookAt(){},userData:{l:[limb(),limb(),limb()],dragon:{jaw:limb()}},scale:{setScalar(){}},material:{opacity:1}});
function rng(n){let state=n>>>0;return()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)}
const ctx=vm.createContext({T:B.UNITS,THREE:{},BabyDragon:{createFireball:(_,m,e,dmg)=>({m:obj(m.position.x,1,m.position.z),e,dmg,kind:'fireball',finished:false}),advanceFireball:D.advanceFireball,animate(){}},hopSound(){},boom(){},mesh:(_,color,x,y,z)=>obj(x,y,z),B(){},hurt:(u,d)=>{if(u.hp>0)u.hp-=d},drop(){},follow(){},scene:{add(){},remove(){}},setTimeout:f=>f(),end:w=>{ctx.result=w},time:0,units:[],shots:[],fighting:true,result:null});
script.runInContext(ctx);
function battle(army,foe,r){
 nextId=0;ctx.units=[];ctx.shots=[];ctx.result=null;ctx.time=0;ctx.fighting=true;
 [army,foe].forEach((list,team)=>{const s=team?-1:1;let n=0,c=0;
 for(const type of list){let x,z;if(type==='c'){x=(c%2?-1:1)*(10.5-(c/2|0)%8*1.2);z=s*(11-(c/16|0));c++}
 else{x=((n%12)-5.5)*1.4;z=s*(5+(n/12|0)%5*1.1);n++}
 ctx.units.push({type,team,m:obj(x,0,z),hp:B.UNITS[type][2],cd:r()*.5})}
 });
 let steps=0;while(ctx.result===null&&steps++<1810)ctx.simstep(.05);
 let used=[0,0];for(const u of ctx.units)if(u.used)used[u.team]++;
 return {w:ctx.result??-1,used,seconds:ctx.time};
}
function chooseCard(level,r,style,giant=true,force=false,preference=0){
 const cards=B.drawCards(level,{random:r,giant,forceDragon:force});
 if(style==='greedy'||(style==='bot'&&r()<preference))cards.sort((a,b)=>B.AI_VALUES[b[0]]*b[1]-B.AI_VALUES[a[0]]*a[1]);
 return style==='random'?cards[Math.floor(r()*cards.length)]:cards[0];
}
function oldStage(level){const tier=Math.floor((level-1)/10),initial=['k','t'];if(tier>=1)initial.push('g');if(tier>=2)initial.push('g');if(tier>=3)initial.push('k');if(tier>=4)initial.push('g');return{player:['k','t'],initial,botCards:3,extraChance:0,botPreference:Math.min(.94,.2+level/70)}}
function proposal(level){return C.stage(level)}
function run(level,seed,config,style='random',playerPicks=3){
 const r=rng(seed),p=config(level),army=p.player.slice(),foe=p.initial.slice(),hearts=[3,3];let rounds=0,seconds=0;
 for(let round=1;round<=8;round++){rounds++;
   for(let i=0;i<playerPicks;i++){const [k,n]=chooseCard(level,r,style,true,level===5&&round===1&&i===0);army.push(...Array(n).fill(k))}
   let giant=r()<.5,num=p.botCards+(r()<p.extraChance?1:0);
   for(let i=0;i<num;i++){const[k,n]=chooseCard(level,r,'bot',giant,false,p.botPreference);if(k==='G')giant=false;foe.push(...Array(n).fill(k))}
   const result=battle(army,foe,r);seconds+=result.seconds;
   for(let i=0;i<result.used[0];i++){let j=army.indexOf('t');if(j>=0)army.splice(j,1)}
   for(let i=0;i<result.used[1];i++){let j=foe.indexOf('t');if(j>=0)foe.splice(j,1)}
   if(result.w>=0)hearts[1-result.w]--;
   if(!hearts[0]||!hearts[1]||(round>=3&&hearts[0]!==hearts[1]))return{won:hearts[0]>hearts[1],draw:false,rounds,seconds};
 }
 return{won:false,draw:true,rounds,seconds};
}
function sample(level,count,config,style='random',picks=3){
 let win=0,draw=0,rounds=0,seconds=0;
 for(let i=0;i<count;i++){const s=run(level,13001+level*3567+i*137,config,style,picks);if(s.won)win++;if(s.draw)draw++;rounds+=s.rounds;seconds+=s.seconds}
 return {level,style,picks,n:count,win,draw,pct:Math.round(win/count*100),rounds:+(rounds/count).toFixed(2),seconds:+(seconds/count).toFixed(1)};
}
if(require.main===module){const mode=process.argv[3]||'quick',count=Number(process.argv[4]||40);
 const levels=mode==='quick'?[1,2,3,5,10]:[1,2,3,4,5,10,15,20,30,40,50];
 for(const level of levels){const n=level>=20?Math.max(15,Math.round(count/3)):count;
  for(const [name,cfg,picks,style] of [['antigo',oldStage,3,'random'],['proposta',proposal,3,'random'],...(level===1?[['antigo 1 carta',oldStage,1,'random'],['antigo 2 cartas',oldStage,2,'random'],['antigo estratégico',oldStage,3,'greedy']]:[])]){
   console.log(JSON.stringify({name,...sample(level,n,cfg,style,picks)}))
  }
 }
}
module.exports={sample,run,oldStage,proposal};
