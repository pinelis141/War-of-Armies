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
  // Cada derrota é contada apenas naquela fase; uma vitória limpa a ajuda.
  function normalizeAttempts(value){
    const out={};
    if(value&&typeof value==='object'&&!Array.isArray(value)){
      for(let n=1;n<=MAX_LEVEL;n++){
        const count=integer(value[n],0,4,0);
        if(count)out[n]=count;
      }
    }
    return out;
  }
  function loadAttempts(storage){
    try{return normalizeAttempts(JSON.parse(storage.getItem('woa-attempts')||'{}'))}
    catch(e){return {}}
  }
  function saveAttempts(storage,value){
    const result=normalizeAttempts(value);
    try{storage.setItem('woa-attempts',JSON.stringify(result))}catch(e){}
    return result;
  }
  function defeat(level,attempts){
    const result=normalizeAttempts(attempts);
    if(Number.isInteger(level)&&level>=1&&level<=MAX_LEVEL)result[level]=Math.min(4,(result[level]||0)+1);
    return result;
  }
  function clearDefeats(level,attempts){
    const result=normalizeAttempts(attempts);delete result[level];return result;
  }

  // Curva calibrada com simulações do loop de combate e escolhas de cartas.
  // O jogador sempre pode escolher três cartas. A IA passa gradualmente de 1 a 3.
  function stage(level,failedAttempts=0){
    const n=integer(level,1,MAX_LEVEL,1),tier=Math.floor((n-1)/10);
    const player=n<=2?['k','k','t']:['k','t'];
    const initial=n===1?['k']:['k','t'];
    if(tier>=1)initial.push('g');
    if(tier>=2)initial.push('g');
    if(tier>=3)initial.push('k');
    if(tier>=4)initial.push('g');
    let botCards=n<=2?1:n<=20?2:3;
    let extraChance=n===2?.4:n>=6&&n<=20?Math.min(.8,(n-5)*.05):0;
    let botPreference=Math.min(.86,.025+n*.016);
    const assist=Math.floor(integer(failedAttempts,0,4,0)/2);
    // Ajuda visível e limitada: nunca libera uma fase sem vitória.
    if(assist){
      player.push('k');
      if(assist>=2)player.push('g','g');
      botCards=Math.max(1,botCards-1);
      extraChance=0;
      botPreference*=assist>=2?.35:.55;
    }
    return {player,initial,botCards,extraChance,botPreference,tier,assist,
      difficulty:n<=2?'Treinamento':['Recruta','Soldado','Veterano','Comandante','Lenda'][tier]};
  }
  function botCardCount(stage,random=Math.random){
    return stage.botCards+(stage.extraChance>0&&random()<stage.extraChance?1:0);
  }
  function botCardLabel(stage){
    return stage.extraChance>0?stage.botCards+'–'+(stage.botCards+1):String(stage.botCards);
  }
  function tip(level){
    if(level===1)return 'Complete as três escolhas para reunir seu exército.';
    if(level===2)return 'Cavaleiros seguram a linha de frente; Cupidos atacam de longe.';
    if(level===3)return 'A TNT atinge vários inimigos, mas é consumida ao explodir.';
    if(level===4)return 'Gansos em grupo podem cercar unidades inimigas.';
    if(level===5)return 'Dragão Bebê: ataque à distância contra um único alvo.';
    return '';
  }
  return Object.freeze({MAX_LEVEL,normalize,load,save,canPlay,win,normalizeAttempts,loadAttempts,saveAttempts,defeat,clearDefeats,stage,botCardCount,botCardLabel,tip});
});
