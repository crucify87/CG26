import {LifeCharacter} from './LifeCharacter';import {useVoxera} from '../context/VoxeraContext';
import {useEffect,useRef,useState} from 'react';import type {DecorLayout} from '../utils/decor';import {floorToScreen} from '../utils/decor';import {createResident,stepResident,ROOM_ACTIVITIES} from '../utils/roomLife';
export function RoomResident({layout,paused,command}:{layout:DecorLayout;paused:boolean;command:{id:string;nonce:number}|null}){
 const {profile}=useVoxera();
 const [resident,setResident]=useState(createResident);const latest=useRef(layout);latest.current=layout;
 useEffect(()=>{if(command)setResident(s=>stepResident(s,latest.current,command.id));},[command]);
 useEffect(()=>{if(paused)return;const timer=setInterval(()=>{if(!document.hidden)setResident(s=>stepResident(s,latest.current));},300);return()=>clearInterval(timer);},[paused]);
 const activity=resident.target?ROOM_ACTIVITIES[resident.target]:null;const screen=floorToScreen(resident);const using=resident.phase==='using';
 if(paused)return null;
 return <div className={'room-resident '+(using?'is-using action-'+activity?.kind:'is-walking')} style={{left:screen.x+'%',top:screen.y+'%',zIndex:Math.round((resident.x+resident.y)*100)+3}} role="img" aria-label={profile.name+' · 생활 캐릭터 · '+(using?activity?.label:'소품을 향해 이동 중')}>
 <LifeCharacter pose={using?'use':resident.phase==='walking'?'walk':'idle'}/>{using&&<i className="resident-activity-symbol" aria-hidden="true">{activity?.symbol}</i>}
 <span>{using?activity?.label:activity?'소품으로 이동 중':'방 안에서 쉬는 중'}</span></div>;
}
