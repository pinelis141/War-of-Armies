/* Dragão Bebê: geometria low-poly reutilizável e projétil de alvo único. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.BabyDragon=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const caches=new WeakMap();
  const FIREBALL_SPEED=12;
  function resources(THREE){
    if(caches.has(THREE))return caches.get(THREE);
    const r={
      sphere:new THREE.IcosahedronGeometry(1,2),
      eye:new THREE.SphereGeometry(1,12,8),
      cone:new THREE.ConeGeometry(1,1,8),
      rod:new THREE.CylinderGeometry(1,1,1,8),
      torus:new THREE.TorusGeometry(.31,.065,6,18),
      mat:new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.83,side:THREE.DoubleSide}),
      emberMat:new THREE.MeshBasicMaterial({color:0xff8b08}),
      coreMat:new THREE.MeshBasicMaterial({color:0xffed71}),
      glowMat:new THREE.MeshBasicMaterial({color:0xff5a08,transparent:true,opacity:.28,depthWrite:false}),
      projectileSphere:new THREE.SphereGeometry(1,12,8),
      templates:new Map()
    };
    caches.set(THREE,r);return r;
  }
  function template(THREE,team){
    const r=resources(THREE),key=team?1:0;
    if(r.templates.has(key))return r.templates.get(key);
    const green=0x35a54e,light=0x52b85c,dark=0x22723b,cream=0xf5d69a,horn=0xffe5bc,
      membrane=0xf3ae3e,shade=0xcb7932,teamColor=key?0xab272a:0x284cc5,deep=key?0x74181b:0x1a2f83;
    const root=new THREE.Group();
    const pieces=new Map();
    function group(parent,name,x=0,y=0,z=0){const p=new THREE.Group();p.name=name;p.position.set(x,y,z);parent.add(p);return p}
    function part(parent,geometry,color,pos=[0,0,0],scale=[1,1,1],rot=[0,0,0],quaternion=null){
      const m=new THREE.Matrix4(),q=quaternion||new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot));
      m.compose(new THREE.Vector3(...pos),q,new THREE.Vector3(...scale));
      if(!pieces.has(parent))pieces.set(parent,[]);
      pieces.get(parent).push({geometry,color,m});
    }
    const ball=(p,c,x,y,z,sx,sy,sz,rot=[0,0,0],fine=false)=>part(p,fine?r.eye:r.sphere,c,[x,y,z],[sx,sy,sz],rot);
    const cone=(p,c,x,y,z,rx,h,rz,rot=[0,0,0])=>part(p,r.cone,c,[x,y,z],[rx,h,rz],rot);
    function rod(p,c,a,b,radius){
      const va=new THREE.Vector3(...a),vb=new THREE.Vector3(...b),v=vb.clone().sub(va),center=va.add(vb).multiplyScalar(.5);
      const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.clone().normalize());
      part(p,r.rod,c,center.toArray(),[radius,v.length(),radius],[0,0,0],q);
    }
    function poly(p,c,points,faces){
      const geo=new THREE.BufferGeometry(),pos=[];
      for(const f of faces)for(const i of f)pos.push(...points[i]);
      geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.computeVertexNormals();
      part(p,geo,c);
    }
    // Corpo compacto e barriga clara.
    ball(root,green,0,.50,-.12,.46,.48,.62);
    ball(root,cream,0,.40,.19,.35,.34,.34);
    ball(root,green,0,.77,.25,.30,.34,.34);
    // Quatro patas animadas alternadamente, com dedos arredondados.
    for(const side of [-1,1])for(const front of [0,1]){
      const l=group(root,'leg_'+side+'_'+front,side*.29,.39,front?.28:-.45);
      ball(l,green,0,-.06,0,.19,.25,.23);
      ball(l,light,0,-.23,.08,.21,.13,.24);
      for(let i=-1;i<=1;i++)ball(l,horn,i*.093,-.245,.237,.048,.062,.073,[0,0,0],true);
    }
    // Cabeça grande, focinho, olhos e chifres de bebê.
    const head=group(root,'head',0,.91,.32);
    ball(head,green,0,.26,.08,.46,.43,.45);
    ball(head,light,0,.125,.40,.33,.21,.26);
    ball(head,cream,0,.007,.40,.28,.12,.20);
    ball(head,0x401e14,0,-.01,.47,.23,.052,.15,[0,0,0],true);
    const jaw=group(head,'jaw',0,-.015,.28);
    ball(jaw,cream,0,-.066,.17,.27,.12,.23);
    ball(jaw,0x7e3129,0,.004,.23,.17,.035,.12,[0,0,0],true);
    for(const side of [-1,1]){
      ball(head,0x1e5a30,side*.33,.255,.29,.175,.202,.115,[0,side*.57,0],true);
      ball(head,0xfff6de,side*.333,.255,.324,.156,.18,.095,[0,side*.57,0],true);
      ball(head,0x101419,side*.351,.255,.371,.105,.133,.068,[0,side*.57,0],true);
      ball(head,0xffffff,side*.345,.307,.425,.031,.035,.018,[0,side*.57,0],true);
      ball(head,dark,side*.34,.430,.29,.18,.043,.06,[0,side*.57,-side*.12]);
      ball(head,dark,side*.126,.182,.612,.039,.024,.018,[.16,side*.25,0],true);
      cone(head,horn,side*.275,.62,-.015,.115,.27,.105,[.12,0,-side*.32]);
    }
    for(let i=0;i<3;i++)cone(head,dark,0,.60-i*.13,-.20-i*.10,.12,.18,.078,[-.42-i*.25,0,0]);
    group(head,'muzzle',0,.025,.63);
    // Lenço azul/vermelho diferencia as equipes mesmo no campo distante.
    part(root,r.torus,teamColor,[0,.84,.29],[1,1,1],[Math.PI/2,0,0]);
    poly(root,teamColor,[[-.24,.86,.51],[.24,.86,.51],[0,.57,.60]],[[0,1,2]]);
    poly(root,deep,[[-.24,.86,.512],[.24,.86,.512],[0,.76,.56]],[[0,1,2]]);
    // Pequenas asas de morcego, membranas douradas entre nervuras verdes.
    for(const side of [-1,1]){
      const wing=group(root,'wing_'+side,side*.31,.79,-.25);
      const points=[[0,0,0],[side*.29,.48,-.06],[side*.78,.34,-.08],[side*.66,.12,.01],[side*.47,.18,-.02],[side*.35,-.13,0],[side*.17,.02,.03]];
      poly(wing,membrane,points,[[0,1,4],[1,2,3],[0,4,5],[0,5,6]]);
      poly(wing,shade,points,[[1,3,4]]);
      for(const [a,b] of [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,0],[1,4]])rod(wing,a===1&&b===4?shade:dark,points[a],points[b],a===0&&b===1?.045:.026);
    }
    // Cauda curva, escamas dorsais e extremidade arredondada.
    const tail=group(root,'tail',0,.44,-.56);
    const curve=[[0,0,0],[.01,-.035,-.22],[.07,-.055,-.40],[.15,.005,-.55],[.17,.16,-.66],[.12,.31,-.70]];
    for(let i=0;i<curve.length;i++){
      const [x,y,z]=curve[i],scale=.21*(1-i*.14);
      ball(tail,i<2?green:light,x,y,z,scale,scale*.90,scale*1.32);
      if(i>=1&&i<=4)cone(tail,dark,x,y+scale*.87,z,scale*.45,scale*.66,scale*.43,[-.18,0,.08]);
    }
    for(let i=0;i<3;i++)cone(root,dark,0,.92-i*.055,-.18-i*.18,.11,.18,.10,[-.24,0,0]);
    // Junta as partes estáticas de cada pivô em apenas uma malha por grupo.
    for(const [parent,list] of pieces){
      const positions=[],normals=[],colors=[];
      for(const {geometry,color,m} of list){
        const geo=geometry.index?geometry.toNonIndexed():geometry.clone();
        geo.applyMatrix4(m);
        const p=geo.getAttribute('position'),n=geo.getAttribute('normal'),c=new THREE.Color(color);
        for(let i=0;i<p.count;i++){positions.push(p.getX(i),p.getY(i),p.getZ(i));normals.push(n.getX(i),n.getY(i),n.getZ(i));colors.push(c.r,c.g,c.b)}
        geo.dispose();
      }
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
      geo.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
      geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.computeBoundingSphere();
      const mesh=new THREE.Mesh(geo,r.mat);mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);
    }
    r.templates.set(key,root);
    return root;
  }
  function create(THREE,team){
    const model=template(THREE,team).clone(true);
    const get=name=>model.getObjectByName(name);
    const legs=[get('leg_-1_0'),get('leg_1_1'),get('leg_-1_1'),get('leg_1_0')];
    model.userData.l=legs;
    model.userData.dragon={legs,wings:[get('wing_-1'),get('wing_1')],head:get('head'),jaw:get('jaw'),tail:get('tail'),muzzle:get('muzzle')};
    return model;
  }
  function animate(model,walking,attack,time){
    const d=model.userData.dragon,step=walking?Math.sin(time*10+model.id)*.36:0;
    const a=Math.max(0,Math.min(1,attack/.35)),breath=Math.sin(time*3+model.id);
    d.legs.forEach((l,i)=>{l.rotation.x=i<2?step:-step});
    d.head.rotation.x=-.075*breath-.16*Math.sin(a*Math.PI);
    d.jaw.rotation.x=a*.45;
    d.wings.forEach((w,i)=>{w.rotation.z=(i?1:-1)*(.10+Math.sin(time*(walking?10:4)+model.id)*.10)});
    d.tail.rotation.y=Math.sin(time*4+model.id)*.10;
  }
  function createFireball(THREE,model,target,damage){
    const r=resources(THREE),m=new THREE.Group(),origin=model.userData.dragon.muzzle.getWorldPosition(new THREE.Vector3());
    function sphere(mat,scale,z){const s=new THREE.Mesh(r.projectileSphere,mat);s.scale.set(...scale);s.position.z=z;m.add(s)}
    sphere(r.glowMat,[.28,.28,.32],0);sphere(r.emberMat,[.20,.20,.23],0);
    sphere(r.coreMat,[.13,.13,.14],.08);sphere(r.emberMat,[.12,.12,.28],-.18);
    m.position.copy(origin);
    return {m,e:target,dmg:damage,kind:'fireball',finished:false};
  }
  function advanceFireball(THREE,shot,dt,onHit){
    if(shot.finished||!shot.e||shot.e.hp<=0){shot.finished=true;return false}
    const target=shot.e.m.position.clone().setY(shot.e.type==='G'?2.2:shot.e.type==='d'?1:.85);
    const delta=target.clone().sub(shot.m.position),distance=delta.length(),move=FIREBALL_SPEED*Math.max(0,dt);
    if(distance<=move+.25){
      shot.m.position.copy(target);shot.finished=true;onHit(shot.e,shot.dmg);return false;
    }
    shot.m.lookAt(target);
    if(distance>0)shot.m.position.addScaledVector(delta,Math.min(1,move/distance));
    return true;
  }
  return Object.freeze({create,animate,createFireball,advanceFireball,FIREBALL_SPEED});
});
