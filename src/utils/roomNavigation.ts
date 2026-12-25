import {DECOR_ITEMS,decorGeometry,type DecorLayout} from './decor';
import {roomModel} from '../components/roomModels';

export type RoomPoint={x:number;y:number};
type Obstacle={id:string;left:number;right:number;top:number;bottom:number;rotation:number};
export const RESIDENT_RADIUS=.07;
const LOW=.07,HIGH=.93,GRID=23;

export function roomObstacles(layout:DecorLayout):Obstacle[]{
 return DECOR_ITEMS.flatMap(item=>{
  const placement=layout[item.id];
  if(!placement||item.id==='rug')return [];
  const geometry=decorGeometry(item,placement);
  if(geometry.shape==='wall')return [];
  const angle=geometry.rotation*Math.PI/2,cos=Math.cos(angle),sin=Math.sin(angle);
  const points=roomModel(item.id,geometry.shape).flatMap(face=>face.vertices.map(([x,,z])=>({
   x:geometry.x+(x*cos-z*sin)/100,y:geometry.y+(x*sin+z*cos)/100,
  })));
  return [{id:item.id,left:Math.min(...points.map(point=>point.x))-RESIDENT_RADIUS,
   right:Math.max(...points.map(point=>point.x))+RESIDENT_RADIUS,
   top:Math.min(...points.map(point=>point.y))-RESIDENT_RADIUS,
   bottom:Math.max(...points.map(point=>point.y))+RESIDENT_RADIUS,rotation:geometry.rotation}];
 });
}

export function roomPointFree(point:RoomPoint,obstacles:ReturnType<typeof roomObstacles>){
 return point.x>=LOW&&point.x<=HIGH&&point.y>=LOW&&point.y<=HIGH&&
  !obstacles.some(box=>point.x>=box.left&&point.x<=box.right&&point.y>=box.top&&point.y<=box.bottom);
}
export function roomSegmentFree(a:RoomPoint,b:RoomPoint,obstacles:ReturnType<typeof roomObstacles>){
 if(!roomPointFree(a,obstacles)||!roomPointFree(b,obstacles))return false;
 const dx=b.x-a.x,dy=b.y-a.y;
 for(const box of obstacles){
  if(!dx&&(a.x<box.left||a.x>box.right))continue;
  if(!dy&&(a.y<box.top||a.y>box.bottom))continue;
  const x1=dx?(box.left-a.x)/dx:-Infinity,x2=dx?(box.right-a.x)/dx:Infinity;
  const y1=dy?(box.top-a.y)/dy:-Infinity,y2=dy?(box.bottom-a.y)/dy:Infinity;
  if(Math.max(0,Math.min(x1,x2),Math.min(y1,y2))<=Math.min(1,Math.max(x1,x2),Math.max(y1,y2)))return false;
 }
 return true;
}

export function residentRoute(layout:DecorLayout,id:string,start:RoomPoint){
 const obstacles=roomObstacles(layout);
 const nodes=Array.from({length:GRID*GRID},(_,index)=>({
  x:LOW+(index%GRID)*(HIGH-LOW)/(GRID-1),y:LOW+Math.floor(index/GRID)*(HIGH-LOW)/(GRID-1),
 }));
 const free=nodes.map(point=>roomPointFree(point,obstacles));
 let source=-1,distance=Infinity;
 const alreadyFree=roomPointFree(start,obstacles);
 for(let i=0;i<nodes.length;i++){
  const point=nodes[i],d=Math.hypot(point.x-start.x,point.y-start.y);
  if(free[i]&&d<distance&&(!alreadyFree||roomSegmentFree(start,point,obstacles))){source=i;distance=d;}
 }
 if(source<0)return {start,path:[] as RoomPoint[],blocked:true};
 const origin=alreadyFree?start:nodes[source];
 const parents=new Int16Array(nodes.length).fill(-2),queue=[source];
 parents[source]=-1;
 for(let index=0;index<queue.length;index++){
  const at=queue[index],column=at%GRID,row=Math.floor(at/GRID);
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
   const x=column+dx,y=row+dy,next=y*GRID+x;
   if(x<0||x>=GRID||y<0||y>=GRID||!free[next]||parents[next]!==-2)continue;
   if(!roomSegmentFree(nodes[at],nodes[next],obstacles))continue;
   parents[next]=at;queue.push(next);
  }
 }
 const placement=layout[id];
 if(!placement)return {start:origin,path:[] as RoomPoint[],blocked:true};
 const obstacle=obstacles.find(box=>box.id===id);
 let goals:RoomPoint[]=[placement];
 if(obstacle){
  const x=(obstacle.left+obstacle.right)/2,y=(obstacle.top+obstacle.bottom)/2;
  const sides=[{x,y:obstacle.bottom+.025},{x:obstacle.left-.025,y},
   {x,y:obstacle.top-.025},{x:obstacle.right+.025,y}];
  goals=Array.from({length:4},(_,i)=>sides[(obstacle.rotation+i)%4]);
 }
 for(const goal of goals){
  if(!roomPointFree(goal,obstacles))continue;
  let end=-1,best=Infinity;
  for(const index of queue){
   const point=nodes[index],d=Math.hypot(point.x-goal.x,point.y-goal.y);
   if(d<best&&roomSegmentFree(point,goal,obstacles)){end=index;best=d;}
  }
  if(end<0)continue;
  const raw:RoomPoint[]=[goal];
  for(let index=end;index>=0;index=parents[index])raw.unshift(nodes[index]);
  const path:RoomPoint[]=[];
  let previous=origin;
  while(raw.length){
   let last=raw.length-1;
   while(last>0&&!roomSegmentFree(previous,raw[last],obstacles))last--;
   previous=raw[last];path.push(previous);raw.splice(0,last+1);
  }
  return {start:origin,path,blocked:false};
 }
 return {start:origin,path:[] as RoomPoint[],blocked:true};
}
