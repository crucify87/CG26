import * as T from 'three';
import type {MonsterInfo} from '../types/voxera';

type Solid=T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;
export function forestModels(){
 const globe=new T.SphereGeometry(1,24,16), cylinder=new T.CylinderGeometry(1,1,1,14), cone=new T.ConeGeometry(1,1,14), stone=new T.DodecahedronGeometry(1,0), box=new T.BoxGeometry(1,1,1);
 const geometries:T.BufferGeometry[]=[globe,cylinder,cone,stone,box];
 const materials:T.MeshStandardMaterial[]=[];
 const canvas=document.createElement('canvas');canvas.width=96;canvas.height=96;
 const context=canvas.getContext('2d')!;
 const fibers=context.createImageData(96,96);
 let seed=7621;
 for(let i=0;i<fibers.data.length;i+=4){
  seed=(seed*1664525+1013904223)>>>0;
  const amplitude=126+(seed>>>25)*.8;
  fibers.data[i]=fibers.data[i+1]=fibers.data[i+2]=amplitude;fibers.data[i+3]=255;
 }
 context.putImageData(fibers,0,0);
 const grain=new T.CanvasTexture(canvas);
 grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(2,2);
 const mat=(color:T.ColorRepresentation,settings:T.MeshStandardMaterialParameters={})=>{
  const material=new T.MeshStandardMaterial({color,roughness:.78,...settings});materials.push(material);return material;
 };
 const fur=mat('#eadac2',{bumpMap:grain,bumpScale:.035,roughness:.96});
 const cream=mat('#fff0d7',{bumpMap:grain,bumpScale:.026});
 const satin=mat('#dfa48f',{roughness:.84});
 const blush=mat('#ebb09c',{roughness:.96});
 const smileColor=mat('#50352a');
 const coat=mat('#276c64',{bumpMap:grain,bumpScale:.018,roughness:.97});
 const seam=mat('#478879',{roughness:.85});
 const shorts=mat('#263e55',{bumpMap:grain,bumpScale:.025});
 const sole=mat('#887855'), leather=mat('#bea688',{bumpMap:grain,bumpScale:.015});
 const gold=mat('#e7ae47',{metalness:.52,roughness:.38});
 const blade=mat('#a6d0d9',{metalness:.68,roughness:.3});
 const frame=mat('#26252a',{metalness:.3,roughness:.3});
 const lens=mat('#121111',{metalness:.17,roughness:.22});
 const eye=mat('#fff7d3',{emissive:'#9b6514',emissiveIntensity:.37});
 const wolfFur=mat('#6c8280',{bumpMap:grain,bumpScale:.05});
 const slime=mat('#488ee1',{roughness:.18,metalness:.18});
 const slimeCore=mat('#84d5ff',{roughness:.27,emissive:'#3571a4',emissiveIntensity:.31});
 const batFur=mat('#7461a1',{roughness:.69}),batWing=mat('#705582',{side:T.DoubleSide,roughness:.74});
 const rock=mat('#74807c',{bumpMap:grain,bumpScale:.14}),moss=mat('#4d6439',{roughness:1});
 const bark=mat('#564433',{bumpMap:grain,bumpScale:.13}),leaves=mat('#55743e',{bumpMap:grain,bumpScale:.16}),leafGold=mat('#76914a');
 const ink=mat('#171c22',{roughness:.42});
 const mesh=(geometry:T.BufferGeometry,material:T.MeshStandardMaterial,parent:T.Object3D,
  x:number,y:number,z:number,sx:number,sy:number,sz:number,shadows=true)=>{
  const result:Solid=new T.Mesh(geometry,material);
  result.position.set(x,y,z);result.scale.set(sx,sy,sz);
  result.castShadow=shadows;result.receiveShadow=shadows;
  parent.add(result);return result;
 };
 const oval=(parent:T.Object3D,material:T.MeshStandardMaterial,x:number,y:number,z:number,sx:number,sy:number,sz:number)=>
  mesh(globe,material,parent,x,y,z,sx,sy,sz);
 const block=(parent:T.Object3D,material:T.MeshStandardMaterial,x:number,y:number,z:number,sx:number,sy:number,sz:number)=>
  mesh(box,material,parent,x,y,z,sx,sy,sz);
 function star(parent:T.Object3D){
  const shape=new T.Shape();
  for(let i=0;i<10;i++){
   const radius=i%2?.042:.083,angle=i*Math.PI/5+Math.PI/2;
   const x=Math.cos(angle)*radius,y=Math.sin(angle)*radius;
   if(i===0)shape.moveTo(x,y);else shape.lineTo(x,y);
  }
  shape.closePath();
  const geometry=new T.ExtrudeGeometry(shape,{depth:.015,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,bevelSegments:1,steps:1});
  geometries.push(geometry);
  mesh(geometry,gold,parent,.127,1.025,.253,1,1,1);
 }
 function rabbit(){
  const root=new T.Group(),body=new T.Group();root.add(body);
  oval(body,cream,0,.73,-.24,.23,.21,.19);
  oval(body,shorts,0,.61,0,.29,.2,.25);
  oval(body,coat,0,.91,0,.33,.38,.265);
  oval(body,seam,0,.655,0,.303,.08,.253);
  oval(body,seam,0,1.157,.015,.237,.098,.207);
  block(body,seam,0,.924,.257,.022,.41,.019);
  block(body,blade,0,1.052,.271,.046,.07,.018);
  star(body);
  const head=new T.Group();head.position.set(0,1.37,.055);body.add(head);
  oval(head,fur,0,.115,0,.498,.386,.386);
  oval(head,fur,0,-.031,.055,.526,.286,.35);
  const lensOutline=new T.Shape()
   .moveTo(.025,.063)
   .bezierCurveTo(.085,.113,.294,.116,.361,.048)
   .bezierCurveTo(.415,-.012,.369,-.182,.289,-.19)
   .bezierCurveTo(.183,-.206,.074,-.128,.032,-.051)
   .quadraticCurveTo(.002,.015,.025,.063);
  const aviatorLens=new T.ExtrudeGeometry(lensOutline,{
   depth:.014,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2,steps:1,
  });
  geometries.push(aviatorLens);
  const ears=[-1,1].map(side=>{
   const cheek=oval(head,blush,side*.339,-.089,.322,.121,.079,.021);
   cheek.rotation.y=side*.45;
   const ear=new T.Group();ear.position.set(side*.223,.386,-.055);head.add(ear);
   oval(ear,fur,0,.225,0,.145,.321,.111);
   oval(ear,satin,0,.215,.075,.089,.22,.043);
   const glasses=new T.Group();
   glasses.position.set(side*.019,.149,.409);
   glasses.rotation.y=side*.13;
   glasses.scale.x=side;
   head.add(glasses);
   mesh(aviatorLens,frame,glasses,0,0,0,1,1,1);
   mesh(aviatorLens,lens,glasses,.012,-.006,.012,.94,.91,1);
   block(head,frame,side*.413,.175,.267,.023,.023,.214).rotation.y=side*.37;
   return ear;
  });
  block(head,frame,0,.251,.421,.293,.016,.027);
  oval(head,frame,0,.185,.42,.047,.017,.016);
  oval(head,satin,0,.008,.403,.049,.035,.031);
  const smile=new T.QuadraticBezierCurve3(
   new T.Vector3(-.027,-.112,.394),
   new T.Vector3(.069,-.116,.400),
   new T.Vector3(.111,-.068,.395),
  );
  const smileGeometry=new T.TubeGeometry(smile,12,.013,6,false);
  geometries.push(smileGeometry);
  mesh(smileGeometry,smileColor,head,0,0,0,1,1,1,false);
  const arms=[-1,1].map(side=>{
   const arm=new T.Group();arm.position.set(side*.275,1.06,0);arm.rotation.z=side*.12;body.add(arm);
   oval(arm,coat,0,-.162,0,.115,.229,.113);
   oval(arm,seam,0,-.326,.008,.099,.07,.1);
   oval(arm,fur,0,-.402,.019,.102,.103,.092);
   oval(arm,fur,-side*.057,-.357,.077,.049,.065,.055);
   return arm;
  });
  const sword=new T.Group();sword.position.set(0,-.413,.07);sword.rotation.z=-.13;arms[1].add(sword);
  mesh(cylinder,frame,sword,0,.015,0,.036,.27,.036);
  block(sword,gold,0,.15,0,.249,.061,.073);
  const steel=block(sword,blade,0,.49,0,.126,.663,.043);steel.rotation.y=.12;
  mesh(cone,blade,sword,0,.883,0,.083,.14,.038);
  const legs=[-1,1].map(side=>{
   const leg=new T.Group();leg.position.set(side*.154,.591,0);body.add(leg);
   oval(leg,shorts,0,-.149,0,.128,.199,.135);
   oval(leg,fur,0,-.336,.001,.095,.126,.098);
   oval(leg,leather,0,-.454,.056,.137,.103,.229);
   oval(leg,sole,0,-.515,.076,.133,.041,.209);
   for(let i=0;i<3;i++)block(leg,cream,0,-.371-i*.015,.043+i*.034,.119,.019,.019).rotation.z=.12;
   return leg;
  });
  return {root,body,head,ears,arms,legs,sword};
 }
 function enemy(kind:MonsterInfo['kind']){
  const root=new T.Group(),body=new T.Group(),limbs:T.Group[]=[];root.add(body);
  if(kind==='slime'){
   oval(body,slime,0,.39,0,.64,.46,.56);
   oval(body,slimeCore,-.24,.61,.25,.23,.12,.164);
   for(const side of [-1,1])oval(body,ink,side*.19,.46,.481,.066,.105,.051);
   oval(body,slimeCore,0,.307,.55,.082,.031,.034);
  }else if(kind==='wolf'){
   oval(body,wolfFur,0,.56,-.18,.33,.34,.55);
   oval(body,wolfFur,0,.79,.334,.332,.316,.279);
   oval(body,cream,0,.676,.496,.228,.153,.212);
   oval(body,ink,0,.724,.688,.091,.067,.046);
   oval(body,wolfFur,0,.615,-.66,.105,.108,.27).rotation.x=.46;
   for(const side of [-1,1]){
    mesh(cone,wolfFur,body,side*.202,1.084,.293,.13,.339,.108).rotation.z=-side*.24;
    oval(body,eye,side*.152,.826,.542,.054,.051,.031);
    for(const z of [-.42,.163]){
     const leg=new T.Group();leg.position.set(side*.205,.462,z);body.add(leg);limbs.push(leg);
     oval(leg,wolfFur,0,-.18,0,.11,.239,.11);oval(leg,cream,0,-.389,.027,.11,.068,.129);
    }
   }
  }else if(kind==='bat'){
   oval(body,batFur,0,.99,0,.228,.287,.16);
   oval(body,batFur,0,1.232,.069,.264,.229,.171);
   for(const side of [-1,1]){
    mesh(cone,batFur,body,side*.136,1.462,.044,.092,.235,.07).rotation.z=-side*.23;
    oval(body,eye,side*.093,1.25,.219,.051,.068,.028);
    const wing=new T.Group();wing.position.set(side*.16,1.068,0);wing.scale.x=side;body.add(wing);limbs.push(wing);
    const shape=new T.Shape().moveTo(0,0).quadraticCurveTo(.45,.31,.9,.19).lineTo(.72,-.23)
     .quadraticCurveTo(.53,-.155,.43,-.41).quadraticCurveTo(.26,-.29,0,-.31).closePath();
    const geometry=new T.ShapeGeometry(shape,12);geometries.push(geometry);
    mesh(geometry,batWing,wing,0,0,0,1,1,1);
   }
  }else{
   mesh(stone,rock,body,0,.891,0,.59,.604,.475);
   mesh(stone,rock,body,0,1.598,.038,.416,.388,.34);
   mesh(stone,moss,body,0,1.928,.028,.322,.13,.22);
   oval(body,slimeCore,0,.986,.424,.157,.184,.085);
   for(const side of [-1,1]){
    oval(body,eye,side*.145,1.631,.333,.068,.032,.041);
    const arm=new T.Group();arm.position.set(side*.528,1.228,0);body.add(arm);limbs.push(arm);
    mesh(stone,rock,arm,0,-.18,0,.257,.322,.246);
    mesh(stone,rock,arm,side*.049,-.477,.094,.263,.25,.228);
    mesh(stone,moss,arm,0,-.104,.196,.159,.159,.093);
    mesh(stone,rock,body,side*.288,.271,.105,.303,.298,.326);
   }
  }
  return {root,body,limbs};
 }
 return {rabbit,enemy,mesh,oval,bark,leaves,leafGold,rock,moss,globe,cylinder,cone,stone,mat,dispose(){
  geometries.forEach(geometry=>geometry.dispose());materials.forEach(material=>material.dispose());grain.dispose();
 }};
}
