/* Campanha local: progresso serializável, compatível com o save original. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.Campaign=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const MAX_LEVEL=50;
  function integer(value,min,max,fallback){
    const n=Number(value);
    return value===null||value===undefined||!Number.isFinite(n)?fallback:Math.max(min,Math.min(max,Math.floor(n)));
  }
  function normalize(progress){
    const savedUnlocked=integer(progress?.unlocked,1,MAX_LEVEL,1);
    const completed=Math.max(savedUnlocked-1,integer(progress?.completed,0,MAX_LEVEL,0));
    return {completed,unlocked:Math.min(MAX_LEVEL,Math.max(savedUnlocked,completed+1))};
  }
  function load(storage){
    try{return normalize({unlocked:storage.getItem('woa'),completed:storage.getItem('woa-completed')});}
    catch(e){return normalize({});}
  }
  function save(storage,progress){
    const p=normalize(progress);
    try{storage.setItem('woa',String(p.unlocked));storage.setItem('woa-completed',String(p.completed));}catch(e){}
    return p;
  }
  function canPlay(level,p){
    return Number.isInteger(level)&&level>=1&&level<=normalize(p).unlocked;
  }
  function win(level,progress){
    const p=normalize(progress);
    if(!canPlay(level,p))return p;
    return normalize({completed:Math.max(p.completed,level),unlocked:Math.max(p.unlocked,Math.min(MAX_LEVEL,level+1))});
  }
  function stage(level){
    const n=integer(level,1,MAX_LEVEL,1);
    const tier=Math.floor((n-1)/10);
    const initial=['k','t'];
    if(tier>=1)initial.push('g');
    if(tier>=2)initial.push('g');
    if(tier>=3)initial.push('k');
    if(tier>=4)initial.push('g');
    return {initial,botPreference:Math.min(.94,.2+n/70),tier,
      difficulty:['Recruta','Soldado','Veterano','Comandante','Lenda'][tier]};
  }
  return Object.freeze({MAX_LEVEL,normalize,load,save,canPlay,win,stage});
});
