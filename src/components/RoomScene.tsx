import {getAvatarOutfit} from './avatarOutfits';
import type {AvatarAppearance} from '../data/avatar';
import {getAvatarHead} from './avatarPainter';
import {useEffect,useRef,useState,type PointerEvent} from 'react';
import {decorGeometry,type DecorItem,type DecorLayout,type DecorPlacement} from '../utils/decor';
import {createResident,roomActivity,stepResident} from '../utils/roomLife';
import {drawRoom,roomObjectAt,roomProjection,type Point2,type RoomCamera} from './roomRenderer';
import {roomModel} from './roomModels';

const defaultCamera:RoomCamera={angle:.73,pitch:.59,zoom:1};
type Props={
 avatar?:AvatarAppearance|null;
 items:DecorItem[];
 layout:DecorLayout;
 editing:boolean;
 selected:string|null;
 living:boolean;
 command:{id:string;nonce:number}|null;
 onSelect:(id:string)=>void;
 onPlace:(id:string,point:Pick<DecorPlacement,'x'|'y'>,commit:boolean,useSnap?:boolean)=>void;
 onUse:(id:string)=>void;
 onCancel:()=>void;
};
type Gesture={pointer:number;start:Point2;last:Point2;item?:string;offsetX:number;offsetY:number;moved:boolean};

export function RoomScene(props:Props){
 const [camera,setCamera]=useState(defaultCamera);
 const [orbitMode,setOrbitMode]=useState(false);
 const canvas=useRef<HTMLCanvasElement>(null);
 const size=useRef({width:0,height:0,dpr:1});
 const hits=useRef<ReturnType<typeof drawRoom>>([]);
 const gesture=useRef<Gesture|null>(null);
 const current=useRef({props,camera});current.current={props,camera};
 const repaint=useRef(true);
 const resident=useRef(createResident());
 const command=useRef<Props['command']>(null);
 useEffect(()=>{repaint.current=true;},[props,camera]);
 useEffect(()=>{
  if(props.editing&&props.selected)canvas.current?.focus({preventScroll:true});
 },[props.editing,props.selected]);
 useEffect(()=>{
  if(!props.avatar)return;
  const head=getAvatarHead(props.avatar.species),outfit=getAvatarOutfit(props.avatar.outfit);
  const onLoad=()=>{repaint.current=true;};
  head.addEventListener('load',onLoad);outfit.addEventListener('load',onLoad);
  return()=>{head.removeEventListener('load',onLoad);outfit.removeEventListener('load',onLoad);};
 },[props.avatar]);
 useEffect(()=>{
  const element=canvas.current;
  const context=element?.getContext('2d',{alpha:false});
  if(!element||!context)return;
  let animation=0,last=0,lastSignature='',wasWalking=false,facing=1;
  const idle=new Image(),walk=new Image();
  idle.onload=walk.onload=()=>{repaint.current=true;};
  idle.src='/branding/cg26-life-atlas-v1.webp';walk.src='/branding/cg26-life-motion-v2.webp';
  const observer=new ResizeObserver(([entry])=>{
   const {width,height}=entry.contentRect,dpr=Math.min(2,window.devicePixelRatio||1);
   size.current={width,height,dpr};element.width=Math.round(width*dpr);element.height=Math.round(height*dpr);
   context.setTransform(dpr,0,0,dpr,0,0);repaint.current=true;
  });
  observer.observe(element);
  const draw=(time:number)=>{
   animation=requestAnimationFrame(draw);
   if(document.hidden||time-last<32)return;
   const dt=Math.min(.065,(time-last)/1000);last=time;
   const state=current.current;
   const {width,height}=size.current;
   if(!width||!height)return;
   const {items,layout,editing,selected,living,avatar}=state.props;
   const showResident=living&&!editing;
   if(showResident){
    const previous=resident.current,request=state.props.command;
    resident.current=stepResident(previous,layout,request!==command.current?request?.id:undefined,dt);
    command.current=request;
    const dx=resident.current.x-previous.x,dz=resident.current.y-previous.y;
    wasWalking=Math.hypot(dx,dz)>.00001;
    const sideways=dx*Math.cos(state.camera.angle)-dz*Math.sin(state.camera.angle);
    if(Math.abs(sideways)>.00001)facing=Math.sign(sideways);
   }
   const activity=resident.current.target?roomActivity(resident.current.target):null;
   const using=showResident&&resident.current.phase==='using'&&activity&&!['sitting','sleeping','reading','watching'].includes(activity.kind);
   const frame=showResident&&wasWalking?Math.floor(time/120)%6:using?Math.floor(time/300)%6:0;
   const signature=showResident?[resident.current.x,resident.current.y,frame,facing,using].join(','):'';
   if(!repaint.current&&signature===lastSignature)return;
   repaint.current=false;lastSignature=signature;
   const objects=items.flatMap(item=>{
    const position=layout[item.id];
    if(!position)return [];
    const geometry=decorGeometry(item,position);
    return [{id:item.id,x:geometry.x*100,y:geometry.y*100,rotation:geometry.rotation,shape:geometry.shape}];
   });
   const item=editing?items.find(entry=>entry.id===selected):undefined;
   const position=item?layout[item.id]:null;
   const geometry=item&&position?decorGeometry(item,position):null;
   hits.current=drawRoom(context,width,height,state.camera,objects,editing,geometry?{
    x:geometry.x*100,y:geometry.y*100,halfX:geometry.halfX*100,halfY:geometry.halfY*100,shape:geometry.shape,
   }:undefined,showResident?{
    image:wasWalking||using?walk:idle,x:resident.current.x*100,y:resident.current.y*100,frame,animated:wasWalking||!!using,row:using?1:0,facing,avatar,time:time/1000,
   }:undefined);
  };
  animation=requestAnimationFrame(draw);
  return()=>{observer.disconnect();cancelAnimationFrame(animation);idle.onload=walk.onload=null;};
 },[]);
 const point=(event:PointerEvent<HTMLCanvasElement>)=>{
  const bounds=event.currentTarget.getBoundingClientRect();
  return {x:event.clientX-bounds.left,y:event.clientY-bounds.top};
 };
 const floor=(p:Point2)=>{
  const [x,,y]=roomProjection(size.current.width,size.current.height,camera).floor(p);
  return {x:x/100,y:y/100};
 };
 const rotate=(delta:number)=>setCamera(value=>({...value,angle:(value.angle+delta)%(2*Math.PI)}));
 const down=(event:PointerEvent<HTMLCanvasElement>)=>{
  if(event.button!==0)return;
  event.currentTarget.focus({preventScroll:true});
  const start=point(event);
  const id=orbitMode?undefined:roomObjectAt(hits.current,start);
  const location=floor(start);
  const original=id?props.layout[id]:null;
  gesture.current={pointer:event.pointerId,start,last:start,item:id,moved:false,offsetX:original?original.x-location.x:0,offsetY:original?original.y-location.y:0};
  event.currentTarget.setPointerCapture(event.pointerId);
  if(id&&props.editing)props.onSelect(id);
 };
 const move=(event:PointerEvent<HTMLCanvasElement>)=>{
  const drag=gesture.current;
  if(!drag||drag.pointer!==event.pointerId)return;
  const now=point(event);
  if(!drag.moved&&Math.hypot(now.x-drag.start.x,now.y-drag.start.y)<5)return;
  drag.moved=true;
  if(drag.item&&props.editing){
   const location=floor(now);
   props.onPlace(drag.item,{x:location.x+drag.offsetX,y:location.y+drag.offsetY},false);
  }else rotate((drag.last.x-now.x)*.009);
  drag.last=now;
 };
 const up=(event:PointerEvent<HTMLCanvasElement>)=>{
  const drag=gesture.current;
  if(!drag||drag.pointer!==event.pointerId)return;
  gesture.current=null;
  const location=floor(point(event));
  if(props.editing&&drag.item&&drag.moved){
   props.onPlace(drag.item,{x:location.x+drag.offsetX,y:location.y+drag.offsetY},true);
  }else if(!drag.moved&&!orbitMode){
   if(drag.item&&!props.editing)props.onUse(drag.item);
   if(!drag.item&&props.editing&&props.selected&&location.x>=0&&location.x<=1&&location.y>=0&&location.y<=1){
    props.onPlace(props.selected,location,true);
   }
  }
 };
 return <div className="room-3d">
  <div className="room-camera-controls" role="group" aria-label="3D 카메라 조작">
   <button type="button" aria-label="방 왼쪽으로 돌리기" onClick={()=>rotate(-Math.PI/4)}>↶</button>
   <button type="button" aria-label="방 오른쪽으로 돌리기" onClick={()=>rotate(Math.PI/4)}>↷</button>
   <button type="button" aria-pressed={orbitMode} onClick={()=>setOrbitMode(value=>!value)}>시점 모드</button>
   <button type="button" onClick={()=>setCamera(defaultCamera)}>기본 시점</button>
   <label>확대<input type="range" min=".8" max="1.55" step=".05" value={camera.zoom} onChange={e=>setCamera(value=>({...value,zoom:Number(e.target.value)}))}/></label>
   <label>높이<input type="range" min=".27" max="1.15" step=".04" value={camera.pitch} onChange={e=>setCamera(value=>({...value,pitch:Number(e.target.value)}))}/></label>
  </div>
  <canvas ref={canvas} className={'room-3d-canvas'+(orbitMode?' orbit-mode':'')} aria-label="회전 가능한 3D 인테리어 공간" tabIndex={0}
   onKeyDown={event=>{
    if(event.altKey||event.ctrlKey||event.metaKey)return;
    const directions:Record<string,Point2>={ArrowLeft:{x:-1,y:0},ArrowRight:{x:1,y:0},ArrowUp:{x:0,y:-1},ArrowDown:{x:0,y:1}};
    const direction=directions[event.key];
    if(!direction)return;
    const item=props.items.find(entry=>entry.id===props.selected);
    if(props.editing&&item){
     event.preventDefault();
     const position=props.layout[item.id]??item.position;
     const projection=roomProjection(size.current.width,size.current.height,camera);
     const screen=projection.project([position.x*100,0,position.y*100]);
     const step=projection.scale*(event.shiftKey?1:.25);
     const [x,,y]=projection.floor({x:screen.x+direction.x*step,y:screen.y+direction.y*step});
     props.onPlace(item.id,{x:x/100,y:y/100},true,false);
    }else if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
     event.preventDefault();rotate(event.key==='ArrowLeft'?-.15:.15);
    }
   }}
   onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={()=>{gesture.current=null;props.onCancel();}}
  />
 </div>;
}

export function RoomItemPreview({id,name,shape='floor'}:{id:string;name:string;shape?:'floor'|'corner'|'wall'}){
 const ref=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  const context=ref.current?.getContext('2d');
  if(!context)return;
  const size=96,camera={angle:.65,pitch:.42,zoom:1};
  const {project}=roomProjection(size,size,camera,true);
  const points=roomModel(id,shape).flatMap(face=>face.vertices.map(project));
  context.clearRect(0,0,size,size);
  if(!points.length)return;
  const xs=points.map(point=>point.x),ys=points.map(point=>point.y);
  const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
  camera.zoom=78/Math.max(right-left,bottom-top,1);
  context.save();
  context.translate((size/2-(left+right)/2)*camera.zoom,size/2-size*.68+(size*.68-(top+bottom)/2)*camera.zoom);
  drawRoom(context,size,size,camera,[{id,x:0,y:0,rotation:0,shape}],false,undefined,undefined,true);
  context.restore();
 },[id,shape]);
 return <canvas className="room-item-preview decor-art" ref={ref} width={96} height={96} role="img" aria-label={name}/>;
}
