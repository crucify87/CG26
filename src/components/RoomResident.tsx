import {LifeCharacter} from './LifeCharacter';
import {useVoxera} from '../context/VoxeraContext';
import {useEffect,useRef,useState} from 'react';
import type {DecorLayout} from '../utils/decor';
import {floorToScreen} from '../utils/decor';
import {createResident,stepResident,ROOM_ACTIVITIES} from '../utils/roomLife';
export function RoomResident({layout,paused,command}:{layout:DecorLayout;paused:boolean;command:{id:string;nonce:number}|null}){
 const {profile}=useVoxera();
 const [view,setView]=useState(()=>({resident:createResident(),moving:false,facing:1}));
 const live=useRef(view);const latest=useRef(layout);latest.current=layout;
 const request=useRef<string|undefined>(undefined);
 useEffect(()=>{if(command)request.current=command.id;},[command]);
 useEffect(()=>{
  if(paused)return;let frame=0,last=performance.now();
  const tick=(now:number)=>{
   if(!document.hidden&&now-last>=1000/30){
    const previous=live.current;const dt=Math.min(.066,(now-last)/1000);last=now;
    const resident=stepResident(previous.resident,latest.current,request.current,dt);request.current=undefined;
    const from=floorToScreen(previous.resident),to=floorToScreen(resident);
    const moving=Math.hypot(resident.x-previous.resident.x,resident.y-previous.resident.y)>.00001;
    const facing=Math.abs(to.x-from.x)>.001?(to.x>from.x?1:-1):previous.facing;
    live.current={resident,moving,facing};setView(live.current);
   }else if(document.hidden)last=now;
   frame=requestAnimationFrame(tick);
  };frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame);
 },[paused]);
 const {resident,moving,facing}=view;const activity=resident.target?ROOM_ACTIVITIES[resident.target]:null;
 const screen=floorToScreen(resident),using=resident.phase==='using';
 const restful=activity&&['sleeping','sitting','reading','watching'].includes(activity.kind);
 if(paused)return null;
 return <div className={'room-resident '+(using?'is-using action-'+activity?.kind:moving?'is-walking':'is-resting')} style={{left:screen.x+'%',top:screen.y+'%',zIndex:Math.round((resident.x+resident.y)*100)+3}} role="img" aria-label={profile.name+' · 생활 캐릭터 · '+(using?activity?.label:moving?'소품을 향해 이동 중':'방 안에서 쉬는 중')}>
  <LifeCharacter pose={moving?'walk':using&&!restful?'use':'idle'} facing={facing}/>
  {using&&<i className="resident-activity-symbol" aria-hidden="true">{activity?.symbol}</i>}
  <span>{using?activity?.label:moving?'소품으로 이동 중':'방 안에서 쉬는 중'}</span>
 </div>;
}
