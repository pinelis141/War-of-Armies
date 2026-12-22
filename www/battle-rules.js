/* Atributos por unidade e cartas da campanha. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.BattleRules=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  // [nome, símbolo, HP, dano, cooldown(s), velocidade, alcance]
  const UNITS=Object.freeze(Object.fromEntries(Object.entries({
    k:['Cavaleiro','🛡️',45,20,.9,3,1.3],
    t:['TNT','🧨',30,50,0,3.8,1.3],
    c:['Cupido','🏹',50,9,1.3,0,99],
    g:['Ganso','🪿',35,5,.7,3.4,1.1],
    d:['Dragão Bebê','🐉',75,20,1.2,2.2,5.5],
    G:['Gigante','💪',480,70,1.6,1.5,2.8]
  }).map(([k,v])=>[k,Object.freeze(v)])));
  const CARD_RANGE=Object.freeze({k:[1,3],t:[1,3],c:[1,2],g:[3,6],d:[1,1],G:[1,1]});
  const AI_VALUES=Object.freeze({k:2.7,t:1.9,c:1.8,g:1,d:3.8,G:12});
  function available(level){
    const types=['k','t','c','g'];
    if(level>=5)types.push('d');
    return types;
  }
  function drawCards(level,{giant=true,forceDragon=false,random=Math.random}={}){
    const pool=available(level);
    for(let i=pool.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
    const types=pool.slice(0,3);
    if(forceDragon&&level>=5&&!types.includes('d'))types[2]='d';
    if(giant&&level>=30&&random()<.35){
      const candidates=types.map((type,i)=>type==='d'&&forceDragon?-1:i).filter(i=>i>=0);
      types[candidates[Math.floor(random()*candidates.length)]]='G';
    }
    return types.map(k=>{const[min,max]=CARD_RANGE[k];return[k,min+Math.floor(random()*(max-min+1))]});
  }
  return Object.freeze({UNITS,CARD_RANGE,AI_VALUES,available,drawCards});
});
