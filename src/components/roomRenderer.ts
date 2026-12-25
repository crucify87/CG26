import type {AvatarAppearance} from '../data/avatar';
import {getAvatarHead,paintAvatar} from './avatarPainter';
import {roomModel,type Vertex} from './roomModels';

export type RoomCamera={angle:number;pitch:number;zoom:number};
export type Point2={x:number;y:number};
export type Projected=Point2 & {depth:number};
type PaintedFace={points:Projected[];color:string;depth:number;id?:string};
export type RoomObject={id:string;x:number;y:number;rotation:number;shape?:'floor'|'corner'|'wall'};
export type RoomResidentImage={image:HTMLImageElement;x:number;y:number;frame:number;animated:boolean;row:number;facing:number;avatar?:AvatarAppearance|null;time?:number};

export function roomProjection(width:number,height:number,camera:RoomCamera,preview=false){
 const {angle,pitch,zoom}=camera;
 const sin=Math.sin(angle),cos=Math.cos(angle),tilt=Math.sin(pitch),rise=Math.cos(pitch);
 const scale=Math.min(width/(preview?34:164),height/(preview?34:132))*zoom;
 const center=preview?0:50, originY=height*(preview ? .68 : .57);
 return {
  project([x,y,z]:Vertex):Projected{
   const u=x-center,v=z-center,away=u*sin+v*cos;
   return {x:width/2+(u*cos-v*sin)*scale,y:originY+(away*tilt-y*rise)*scale,depth:away*rise+y*tilt};
  },
  floor(point:Point2):Vertex{
   const across=(point.x-width/2)/scale,away=(point.y-originY)/(scale*tilt);
   return [center+across*cos+away*sin,0,center-across*sin+away*cos];
  },
  scale,
 };
}

const palette=new Map<string,string>();
function shaded(color:string,light:number){
 const shade=Math.round(light*14);
 const key=color+':'+shade;
 const cached=palette.get(key);
 if(cached)return cached;
 const rgb=Number.parseInt(color.slice(1),16);
 const channel=(shift:number)=>Math.min(255,Math.round(((rgb>>shift)&255)*shade/14));
 const result='rgb('+channel(16)+','+channel(8)+','+channel(0)+')';
 palette.set(key,result);
 return result;
}
function lighting([a,b,c]:Vertex[]){
 const u=b.map((n,i)=>n-a[i]),v=c.map((n,i)=>n-a[i]);
 const x=u[2]*v[1]-u[1]*v[2],y=u[0]*v[2]-u[2]*v[0],z=u[1]*v[0]-u[0]*v[1];
 return .77+.26*Math.max(0,(-x*.42+y*.82+z*.37)/(Math.hypot(x,y,z)||1));
}
function path(ctx:CanvasRenderingContext2D,points:Point2[]){
 ctx.beginPath();points.forEach(({x,y},i)=>i===0?ctx.moveTo(x,y):ctx.lineTo(x,y));ctx.closePath();
}
function fill(ctx:CanvasRenderingContext2D,points:Point2[],color:string){
 path(ctx,points);ctx.fillStyle=color;ctx.fill();
}
export function drawRoom(ctx:CanvasRenderingContext2D,width:number,height:number,camera:RoomCamera,objects:RoomObject[],editing=false,selected?:{x:number;y:number;halfX:number;halfY:number;shape?:RoomObject['shape']},resident?:RoomResidentImage,preview=false){
 const {project,scale}=roomProjection(width,height,camera,preview);
 const painted:PaintedFace[]=[];
 const plane=(vertices:Vertex[],color:string)=>fill(ctx,vertices.map(project),color);
 ctx.clearRect(0,0,width,height);
 if(!preview){
  const sky=ctx.createLinearGradient(0,0,0,height);sky.addColorStop(0,'#f4ede3');sky.addColorStop(1,'#d8e7df');
  ctx.fillStyle=sky;ctx.fillRect(0,0,width,height);
  plane([[0,-2,0],[100,-2,0],[100,-2,100],[0,-2,100]],'#a48870');
  if(Math.cos(camera.angle)>0)plane([[0,-2,100],[100,-2,100],[100,0,100],[0,0,100]],'#a98a6e');
  else plane([[0,-2,0],[100,-2,0],[100,0,0],[0,0,0]],'#a98a6e');
  if(Math.sin(camera.angle)>0)plane([[100,-2,0],[100,-2,100],[100,0,100],[100,0,0]],'#b49777');
  else plane([[0,-2,0],[0,-2,100],[0,0,100],[0,0,0]],'#b49777');
  const wallHeight=36;
  if(Math.cos(camera.angle)>.04){
   plane([[0,0,0],[100,0,0],[100,wallHeight,0],[0,wallHeight,0]],'#e4d8c6');
   plane([[0,0,0],[100,0,0],[100,1.6,0],[0,1.6,0]],'#faf3e6');
   plane([[54,11,.1],[83,11,.1],[83,28,.1],[54,28,.1]],'#9bb0ac');
   plane([[55,12,.2],[82,12,.2],[82,27,.2],[55,27,.2]],'#b8d8e2');
   plane([[55,12,.3],[82,12,.3],[82,17,.3],[55,17,.3]],'#a6c5a2');
   plane([[68,12,.4],[69.1,12,.4],[69.1,27,.4],[68,27,.4]],'#f6efe5');
  }
  if(Math.sin(camera.angle)>.04){
   plane([[0,0,0],[0,0,100],[0,wallHeight,100],[0,wallHeight,0]],'#dce0d9');
   plane([[0,0,0],[0,0,100],[0,1.6,100],[0,1.6,0]],'#f6f4ef');
   plane([[.1,13,31],[.1,13,47],[.1,27,47],[.1,27,31]],'#b99b82');
   plane([[.2,14,32],[.2,14,46],[.2,26,46],[.2,26,32]],'#f1dcb9');
  }
  const tones=['#d6b48e','#ddbf9a','#d9ba95','#e0c29e'];
  for(let row=0;row<20;row++){
   for(let start=row%2?-12:0;start<100;start+=24){
    const x=Math.max(0,start),end=Math.min(100,start+24);
    plane([[x,0,row*5],[end,0,row*5],[end,0,(row+1)*5],[x,0,(row+1)*5]],tones[(row+Math.floor((start+12)/24))%4]);
   }
  }
  if(editing){
   ctx.strokeStyle='#5d78803b';ctx.lineWidth=1;
   for(let i=0;i<=100;i+=5){
    for(const vertices of [[[i,0,0],[i,0,100]],[[0,0,i],[100,0,i]]] as Vertex[][]){
     const [a,b]=vertices.map(project);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
    }
   }
  }
  if(selected){
   const {x,y,halfX,halfY,shape}=selected;
   const outline:Vertex[]=[[x-halfX,0,y-halfY],[x+halfX,0,y-halfY],[x+halfX,0,y+halfY]];
   if(shape==='corner')outline.splice(2,1,[x+halfX,0,y],[x,0,y],[x,0,y+halfY]);
   outline.push([x-halfX,0,y+halfY]);
   const points=outline.map(project);
   fill(ctx,points,'#497fc75a');ctx.strokeStyle='#315eaa';ctx.lineWidth=1.7;ctx.stroke();
  }
 }
 for(const object of objects){
  const center=project([object.x,0,object.y]);
  if(!preview&&object.shape!=='wall'){ctx.fillStyle='#54473421';ctx.beginPath();ctx.ellipse(center.x,center.y,scale*6,scale*2.6,0,0,Math.PI*2);ctx.fill();}
  const angle=object.rotation*Math.PI/2,cos=Math.cos(angle),sin=Math.sin(angle);
  for(const face of roomModel(object.id,object.shape)){
   const vertices=face.vertices.map(([x,y,z]):Vertex=>[object.x+x*cos-z*sin,y,object.y+x*sin+z*cos]);
   const points=vertices.map(project);
   const [a,b,c]=points;
   if((b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x)<=0)continue;
   painted.push({id:object.id,points,color:shaded(face.color,lighting(vertices)),depth:points.reduce((sum,p)=>sum+p.depth,0)/points.length});
  }
 }
 painted.sort((a,b)=>a.depth-b.depth);
 const feet=resident?project([resident.x,0,resident.y]):null;
 const drawResident=()=>{
  if(!resident||!feet)return;
  if(resident.avatar){
   const size=scale*24;
   ctx.save();ctx.translate(feet.x,feet.y);ctx.scale(resident.facing,1);ctx.translate(-size/2,-size*.94);
   paintAvatar(ctx,resident.avatar,getAvatarHead(resident.avatar.species),size,resident.row===1?'use':resident.animated?'walk':'idle',resident.row===1?(resident.time??0)%1.25:resident.time);
   ctx.restore();return;
  }
  if(!resident.image.complete||!resident.image.naturalWidth)return;
  const columns=resident.animated?6:4,rows=resident.animated?3:2;
  const w=resident.image.naturalWidth/columns,h=resident.image.naturalHeight/rows;
  const size=scale*28;
  ctx.save();ctx.translate(feet.x,feet.y);ctx.scale(resident.facing,1);
  ctx.drawImage(resident.image,resident.frame*w,resident.row*h,w,h,-size/2,-size,size,size);
  ctx.restore();
 };
 const inFront=new Set(objects.filter(object=>feet&&project([object.x,0,object.y]).depth>feet.depth).map(object=>object.id));
 const drawFace=(face:PaintedFace)=>{
  fill(ctx,face.points,face.color);
  ctx.strokeStyle=face.color;ctx.lineWidth=.65;ctx.stroke();
 };
 for(const face of painted)if(!inFront.has(face.id!))drawFace(face);
 drawResident();
 for(const face of painted)if(inFront.has(face.id!))drawFace(face);
 return painted;
}

export function roomObjectAt(faces:ReturnType<typeof drawRoom>,point:Point2){
 for(let i=faces.length-1;i>=0;i--){
  const {points,id}=faces[i];
  let inside=false;
  for(let a=0,b=points.length-1;a<points.length;b=a++){
   const u=points[a],v=points[b];
   if((u.y>point.y)!==(v.y>point.y)&&point.x<(v.x-u.x)*(point.y-u.y)/(v.y-u.y)+u.x)inside=!inside;
  }
  if(inside)return id;
 }
}
