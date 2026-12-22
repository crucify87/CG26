import {useEffect,useRef} from 'react';
import * as T from 'three';
import type {CombatState,Position} from '../utils/combat';
import {enemyMotion,heroIsMoving} from '../utils/battleMotion';
import {enemyAttackProfile} from '../utils/enemyAttacks';
import {FOREST_CAMERA,forestGround,forestHalfFov} from './forestProjection';
import {forestModels} from './forestModels';

type Props={
 battle:CombatState;heroFacing:number;showHero:boolean;showGrid:boolean;
 onAvailability:(available:boolean)=>void;onAspect:(aspect:number)=>void;
};
const radians=(n:number)=>n*Math.PI/180;
const turn=(from:number,to:number,amount:number)=>from+Math.atan2(Math.sin(to-from),Math.cos(to-from))*amount;
const heading=(from:{x:number;z:number},to:{x:number;z:number})=>Math.atan2(to.x-from.x,to.z-from.z);

export default function ForestBattleScene(props:Props){
 const canvas=useRef<HTMLCanvasElement>(null);
 const latest=useRef(props);latest.current=props;
 useEffect(()=>{
  const surface=canvas.current;
  if(!surface)return;
  let renderer:T.WebGLRenderer;
  try{renderer=new T.WebGLRenderer({canvas:surface,antialias:true,alpha:false,powerPreference:'default'});}
  catch{latest.current.onAvailability(false);return;}
  const mobile=window.matchMedia('(pointer:coarse)').matches;
  const reduced=window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  const scene=new T.Scene();scene.background=new T.Color('#829572');scene.fog=new T.Fog('#829572',11,34);
  const camera=new T.PerspectiveCamera(49,1,.1,85);
  camera.position.set(0,FOREST_CAMERA.height,FOREST_CAMERA.distance);
  camera.lookAt(0,FOREST_CAMERA.targetHeight,0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,mobile?1.35:1.75));
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.26;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  const sun=new T.DirectionalLight('#ffe8bd',2.8);
  sun.position.set(-5.5,9.3,3.9);
  sun.castShadow=true;sun.shadow.mapSize.setScalar(mobile?768:1024);
  Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:1,far:25});
  sun.shadow.normalBias=.035;sun.shadow.bias=-.00018;
  scene.add(sun,new T.HemisphereLight('#dceaff','#6a704b',2.05));
  const rim=new T.DirectionalLight('#c3e4ab',.8);rim.position.set(4,4,-5);scene.add(rim);

  const assets=forestModels(),hero=assets.rabbit();scene.add(hero.root);
  const geometries:T.BufferGeometry[]=[],materials:T.Material[]=[];
  let alive=true,request=0,last=0,dirty=true,contextLost=false,previousClock=-1,previousWave=-1,clockStarted=0;
  const surfaceTexture=new T.TextureLoader().load('/hunting/forest3d/moss-flagstones-v1.webp',()=>{dirty=true;});
  surfaceTexture.colorSpace=T.SRGBColorSpace;surfaceTexture.wrapS=surfaceTexture.wrapT=T.RepeatWrapping;
  surfaceTexture.repeat.set(9,9);surfaceTexture.anisotropy=Math.min(6,renderer.capabilities.getMaxAnisotropy());
  const foliageTexture=new T.TextureLoader().load('/hunting/forest3d/oak-canopy-v1.webp',()=>{dirty=true;});
  foliageTexture.colorSpace=T.SRGBColorSpace;
  const foliageMaterial=assets.mat('#d8e9bf',{map:foliageTexture,alphaTest:.46,side:T.DoubleSide,roughness:1});
  const foliageGeometry=new T.PlaneGeometry(1,1);geometries.push(foliageGeometry);
  const masonryGeometry=new T.BoxGeometry(1,1,1);geometries.push(masonryGeometry);
  const masonry=assets.mat('#899083',{bumpMap:surfaceTexture,bumpScale:.035,roughness:.97});
  const rubble=assets.mat('#727866',{map:surfaceTexture,bumpMap:surfaceTexture,bumpScale:.045,roughness:1});
  const floorGeometry=new T.PlaneGeometry(48,48);geometries.push(floorGeometry);
  const floorMaterial=assets.mat('#cdd5c5',{map:surfaceTexture,bumpMap:surfaceTexture,bumpScale:.087,roughness:1});
  const ground=new T.Mesh(floorGeometry,floorMaterial);
  ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
  const gridGeometry=new T.BufferGeometry();
  const lines:number[]=[];
  for(let i=0;i<=9;i++){const x=(i-4.5)*1.13;lines.push(x,.013,-3.5*1.12,x,.013,3.5*1.12);}
  for(let i=0;i<=7;i++){const z=(i-3.5)*1.12;lines.push(-4.5*1.13,.013,z,4.5*1.13,.013,z);}
  gridGeometry.setAttribute('position',new T.Float32BufferAttribute(lines,3));geometries.push(gridGeometry);
  const gridMaterial=new T.LineBasicMaterial({color:'#b0d7c0',transparent:true,opacity:.4});materials.push(gridMaterial);
  const grid=new T.LineSegments(gridGeometry,gridMaterial);scene.add(grid);

  let seed=52839;
  const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  const forest=new T.Group();scene.add(forest);
  const object=new T.Object3D();
  const makeInstances=(geometry:T.BufferGeometry,material:T.Material,count:number,place:(item:T.Object3D,index:number)=>void,shadows:boolean)=>{
   const set=new T.InstancedMesh(geometry,material,count);
   for(let i=0;i<count;i++){
    object.position.set(0,0,0);object.rotation.set(0,0,0);object.scale.set(1,1,1);place(object,i);object.updateMatrix();
    set.setMatrixAt(i,object.matrix);
   }
   set.receiveShadow=true;set.castShadow=shadows;forest.add(set);
   return set;
  };
  const treePositions=Array.from({length:52},(_,index)=>{
   const side=index%2?1:-1;
   return {x:index<20?side*(5.65+random()*4.4):(random()-.5)*32,z:index<20?3-random()*14:-5.8-random()*16,h:3.6+random()*7,w:.18+random()*.28};
  });
  makeInstances(assets.cylinder,assets.bark,treePositions.length,(item,i)=>{
   const tree=treePositions[i];item.position.set(tree.x,tree.h*.48,tree.z);
   item.scale.set(tree.w,tree.h,tree.w*.85);item.rotation.z=(random()-.5)*.1;
  },true);
  // Crossed cutout planes give the canopy real gaps without dense leaf geometry.
  makeInstances(foliageGeometry,foliageMaterial,treePositions.length*4,(item,i)=>{
   const tree=treePositions[Math.floor(i/4)],layer=i%4;
   item.position.set(tree.x+(layer-1.5)*.18,tree.h*.92+(layer%2)*.39,tree.z+(layer-1.5)*.15);
   item.scale.set(3.6+random()*1.8,2.65+random()*1.1,1);
   item.rotation.set((layer%2?.18:-.11),layer*Math.PI/4+(random()-.5)*.22,(random()-.5)*.18);
  },false);
  makeInstances(assets.cylinder,assets.bark,treePositions.length*2,(item,i)=>{
   const tree=treePositions[Math.floor(i/2)],side=i%2?1:-1;
   item.position.set(tree.x+side*.46,tree.h*.74,tree.z-side*.28);
   item.scale.set(tree.w*.49,tree.h*.39,tree.w*.54);
   item.rotation.z=-side*.58;item.rotation.x=side*.24;
  },true);
  makeInstances(assets.stone,rubble,55,(item,i)=>{
   const side=i%2?1:-1;
   item.position.set(i<38?side*(5.25+random()*3.85):(random()-.5)*13,.1,-4.6-random()*7+(i<38?random()*10:0));
   const size=.2+random()*.77;item.scale.set(size,size*.7,size*.8);
   item.rotation.set(random(),random()*5,random());
  },true);
  // Broken stone arch sits beyond the playable floor.
  for(const x of [-1.55,1.55]){
   assets.mesh(assets.stone,assets.rock,forest,x,.32,-6.8,.65,.38,.64);
   for(let y=0;y<4;y++){
    const pillar=assets.mesh(masonryGeometry,masonry,forest,x,.66+y*.67,-6.8,.79,.64,.79);
    pillar.rotation.y=(y%2-.5)*.06;
   }
  }
  for(let i=0;i<7;i++){
   const a=i*Math.PI/6;
   const stone=assets.mesh(masonryGeometry,masonry,forest,Math.cos(a)*1.55,2.7+Math.sin(a)*1.32,-6.8,.67,.8,.77);
   stone.rotation.z=a;
  }
  const grassGeometry=new T.ConeGeometry(1,1,4);geometries.push(grassGeometry);
  makeInstances(grassGeometry,assets.leafGold,mobile?210:370,(item,i)=>{
   const side=i%2?1:-1;
   item.position.set(i%5===0?(random()-.5)*13:side*(5.07+random()*1.7),.16,i%5===0?-4-random()*3:(random()-.5)*9);
   item.scale.set(.05+random()*.073,.24+random()*.37,.055);
   item.rotation.z=(random()-.5)*.48;
  },false);
  const pollenGeometry=new T.BufferGeometry();
  const pollen=new Float32Array(48*3);
  for(let i=0;i<pollen.length;i+=3){pollen[i]=(random()-.5)*17;pollen[i+1]=.4+random()*3.6;pollen[i+2]=(random()-.7)*15;}
  pollenGeometry.setAttribute('position',new T.BufferAttribute(pollen,3));geometries.push(pollenGeometry);
  const pollenMaterial=new T.PointsMaterial({color:'#efdb91',size:.045,transparent:true,opacity:.6,depthWrite:false});materials.push(pollenMaterial);
  const motes=new T.Points(pollenGeometry,pollenMaterial);scene.add(motes);

  const enemyTravel=new Map<string,{x:number;z:number;fromX:number;fromZ:number;start:number}>();
  const enemyModels=new Map<string,ReturnType<typeof assets.enemy>>();
  const warningGeometry=new T.RingGeometry(.88,1,64);geometries.push(warningGeometry);
  const warningMaterial=new T.MeshBasicMaterial({color:'#ed7f50',transparent:true,opacity:.65,side:T.DoubleSide,depthWrite:false});materials.push(warningMaterial);
  const warnings=Array.from({length:6},()=>{
   const mesh=new T.Mesh(warningGeometry,warningMaterial);mesh.rotation.x=-Math.PI/2;scene.add(mesh);return mesh;
  });
  const shadowGeometry=new T.CircleGeometry(.35,24);geometries.push(shadowGeometry);
  const shadowMaterial=new T.MeshBasicMaterial({color:'#213a2e',opacity:.24,transparent:true,depthWrite:false});materials.push(shadowMaterial);
  const customShadow=new T.Mesh(shadowGeometry,shadowMaterial);customShadow.rotation.x=-Math.PI/2;scene.add(customShadow);
  const observer=new ResizeObserver(([entry])=>{
   const {width,height}=entry.contentRect;
   if(width<=0||height<=0)return;
   const aspect=width/height;
   camera.aspect=aspect;camera.fov=T.MathUtils.radToDeg(Math.atan(forestHalfFov(aspect))*2);
   camera.updateProjectionMatrix();renderer.setSize(width,height,false);
   latest.current.onAspect(aspect);dirty=true;
  });
  observer.observe(surface);
  function move(group:T.Object3D,point:Position,weight:number,snap:boolean){
   const target=forestGround(point);
   group.position.x=T.MathUtils.lerp(group.position.x,target.x,snap?1:weight);
   group.position.z=T.MathUtils.lerp(group.position.z,target.z,snap?1:weight);
   return target;
  }
  function paint(now:number){
   if(!alive)return;
   request=requestAnimationFrame(paint);
   if(contextLost||document.hidden||now-last<(mobile?33:24))return;
   const dt=Math.min(.08,(now-last)/1000);last=now;
   const {battle,heroFacing,showHero,showGrid}=latest.current;
   const playing=battle.status==='fighting';
   const changed=battle.clock!==previousClock||battle.wave!==previousWave;
   if(!dirty&&!playing&&!changed&&grid.visible===showGrid&&hero.root.visible===showHero)return;
   const snap=dirty||battle.wave!==previousWave||battle.clock<previousClock||!playing;
   if(changed)clockStarted=now;
   previousClock=battle.clock;previousWave=battle.wave;dirty=false;
   const blend=1-Math.exp(-dt*17);
   const renderClock=battle.clock+(playing?Math.min(125,now-clockStarted):0);
   const phase=reduced?0:renderClock/1000;
   const heroBefore={x:hero.root.position.x,z:hero.root.position.z};
   const heroGoal=move(hero.root,battle.hero,blend,snap);
   const walking=playing&&heroIsMoving(battle.clock,battle.moveAt);
   const attackAge=renderClock-battle.attackAt;
   const attack=playing&&attackAge>=0&&attackAge<450;
   const slash=attack?Math.sin((attackAge/450)*Math.PI):0;
   const hurt=battle.effects.some(effect=>effect.type==='hurt'&&battle.clock-effect.at<240);
   const moving=Math.hypot(heroGoal.x-heroBefore.x,heroGoal.z-heroBefore.z)>.03;
   const stride=walking?Math.sin(phase*14):0;
   const foe=battle.enemies.filter(enemy=>enemy.hp>0).sort((a,b)=>Math.hypot(a.x-battle.hero.x,a.y-battle.hero.y)-Math.hypot(b.x-battle.hero.x,b.y-battle.hero.y))[0];
   const rotation=attack&&foe?heading(heroGoal,forestGround(foe)):walking&&moving?heading(heroBefore,heroGoal):heroFacing===1?.45:-.45;
   hero.root.rotation.y=turn(hero.root.rotation.y,rotation,snap?1:blend*.65);
   hero.root.visible=showHero;
   hero.body.position.y=walking?Math.abs(stride)*.067:Math.sin(phase*2.8)*.012;
   hero.body.rotation.z=battle.status==='defeated'?-.68:hurt?-.14:stride*.05;
   hero.body.rotation.x=hurt?-.12:walking?.10:0;
   hero.head.rotation.x=walking?stride*.044:0;
   const blinkTime=(phase+.6)%4.1;
   const eyeHeight=blinkTime<.16?1-.88*Math.sin(blinkTime/.16*Math.PI):1;
   for(const eye of hero.eyes)eye.scale.y=eyeHeight;
   const earBounce=walking?stride*.095:Math.sin(phase*2.8)*.023;
   hero.ears[0].rotation.z=.19+earBounce;
   hero.ears[1].rotation.z=-.27+earBounce;
   hero.ears[0].rotation.x=earBounce+slash*.16;
   hero.ears[1].rotation.x=-earBounce+slash*.20;
   hero.arms[0].rotation.x=stride*.53;
   hero.arms[1].rotation.x=attack?-1.27*slash-stride*.12:-stride*.51-.11;
   hero.arms[1].rotation.z=attack?-.15-1.02*slash:.11;
   hero.legs[0].rotation.x=-stride*.52;hero.legs[1].rotation.x=stride*.52;
   hero.sword.rotation.z=-.25+slash*1.25;
   customShadow.visible=!showHero;customShadow.position.set(heroGoal.x,.017,heroGoal.z);
   grid.visible=showGrid;
   const visibleEnemies=new Set<string>();
   warnings.forEach(warning=>{warning.visible=false;});
   battle.enemies.forEach((enemy,i)=>{
    if(enemy.hp===0)return;
    const key=enemy.id+':'+enemy.info.kind;visibleEnemies.add(key);
    let model=enemyModels.get(key);
    if(!model){model=assets.enemy(enemy.info.kind);enemyModels.set(key,model);scene.add(model.root);}
    const goal=forestGround(enemy);
    let travel=enemyTravel.get(key);
    const placeImmediately=snap||!model.root.visible;
    if(!travel||travel.x!==goal.x||travel.z!==goal.z||placeImmediately){
     travel={...goal,fromX:placeImmediately?goal.x:model.root.position.x,fromZ:placeImmediately?goal.z:model.root.position.z,start:renderClock};
     enemyTravel.set(key,travel);
    }
    const progress=placeImmediately?1:Math.min(1,(renderClock-travel.start)/(enemy.travelMs??450));
    model.root.position.x=T.MathUtils.lerp(travel.fromX,goal.x,progress);
    model.root.position.z=T.MathUtils.lerp(travel.fromZ,goal.z,progress);
    // Body animation reflects the combat engine's actual movement and attack state.
    const motion=enemyMotion(enemy,battle.clock),steps=motion==='walk'&&progress<1?Math.sin(phase*11+i):0;
    model.root.visible=true;model.root.rotation.y=turn(model.root.rotation.y,heading(goal,heroGoal),snap?1:blend*.8);
    const hit=battle.effects.some(effect=>effect.type==='hit'&&effect.x===enemy.x&&effect.y===enemy.y&&renderClock-effect.at<180);
    model.body.rotation.z=hit?.15:0;
    model.body.rotation.x=motion==='windup'?-.15:motion==='strike'?.22:steps*.045;
    model.body.position.y=enemy.info.kind==='bat'?Math.sin(phase*3+i)*.12:Math.abs(steps)*.07;
    model.body.position.z=motion==='strike'?.20:0;
    model.body.scale.y=enemy.info.kind==='slime'?1+steps*.16:1;
    model.limbs.forEach((limb,index)=>{
     if(enemy.info.kind==='bat')limb.rotation.y=Math.sin(phase*12)*(index===0?1:-1)*.68;
     else limb.rotation.x=steps*(index%2===0?1:-1)*.46+(motion==='strike'?-1.12:0);
    });
    const warning=warnings[i];
    if(enemy.warning&&warning){
     warning.visible=true;warning.position.set(goal.x,.024,goal.z);
     warning.scale.setScalar(enemyAttackProfile(enemy).range*1.13);
    }
   });
   enemyModels.forEach((model,key)=>{if(!visibleEnemies.has(key))model.root.visible=false;});
   if(playing)motes.position.y=Math.sin(phase*.31)*.37;
   renderer.render(scene,camera);
  }
  const lost=(event:Event)=>{event.preventDefault();contextLost=true;latest.current.onAvailability(false);};
  const restored=()=>{contextLost=false;dirty=true;latest.current.onAvailability(true);};
  surface.addEventListener('webglcontextlost',lost);
  surface.addEventListener('webglcontextrestored',restored);
  latest.current.onAvailability(true);request=requestAnimationFrame(paint);
  return()=>{
   alive=false;cancelAnimationFrame(request);observer.disconnect();
   surface.removeEventListener('webglcontextlost',lost);surface.removeEventListener('webglcontextrestored',restored);
   surfaceTexture.dispose();foliageTexture.dispose();geometries.forEach(geometry=>geometry.dispose());materials.forEach(material=>material.dispose());
   assets.dispose();sun.shadow.dispose();renderer.dispose();
  };
 },[]);
 return <canvas ref={canvas} className="forest-battle-canvas" data-renderer="webgl" aria-hidden="true"/>;
}
