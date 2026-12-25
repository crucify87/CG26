import type {DecorLayout} from './decor';
import {ROOM_ADDITIONS} from '../data/roomCatalog';
import {residentRoute,type RoomPoint} from './roomNavigation';
export type Resident={x:number;y:number;target:string|null;phase:'walking'|'using';remaining:number;turn:number;path?:RoomPoint[];routeLayout?:DecorLayout;routeTarget?:string;blocked?:boolean};
export const createResident=():Resident=>({x:.5,y:.7,target:null,phase:'walking',remaining:0,turn:0});
export const ROOM_ACTIVITIES:Record<string,{label:string;kind:string;symbol:string}>={
 desk_monitor:{label:'컴퓨터로 취미 활동 중',kind:'typing',symbol:'⌨'},sofa:{label:'소파에서 쉬는 중',kind:'sitting',symbol:'☕'},chair:{label:'암체어에서 쉬는 중',kind:'sitting',symbol:'☕'},bed:{label:'침대에서 낮잠 자는 중',kind:'sleeping',symbol:'Zz'},plant:{label:'몬스테라에 물 주는 중',kind:'watering',symbol:'💧'},cactus:{label:'선인장을 살펴보는 중',kind:'watering',symbol:'🌵'},bookshelf:{label:'책장에서 꺼낸 책 읽는 중',kind:'reading',symbol:'📖'},tv:{label:'TV를 감상하는 중',kind:'watching',symbol:'♫'},aquarium:{label:'물고기를 구경하는 중',kind:'watching',symbol:'🐟'},espresso:{label:'커피를 내리는 중',kind:'typing',symbol:'☕'},homebar:{label:'커피 향을 즐기는 중',kind:'sitting',symbol:'☕'},side_table:{label:'테이블에서 차 마시는 중',kind:'sitting',symbol:'☕'},easel:{label:'이젤에 그림 그리는 중',kind:'painting',symbol:'🎨'},moodlight:{label:'조명 아래 음악 듣는 중',kind:'watching',symbol:'♫'},petbed:{label:'방석의 토끼를 돌보는 중',kind:'sitting',symbol:'♡'},rug:{label:'러그에서 스트레칭 중',kind:'stretching',symbol:'✧'},clock:{label:'시계를 확인하는 중',kind:'watching',symbol:'◷'}};
export function stepResident(previous:Resident,layout:DecorLayout,command?:string,dt=.3):Resident{
 const ids=Object.keys(layout).filter(id=>layout[id]&&roomActivity(id));
 if(!ids.length)return {...previous,target:null,phase:'walking'};
 const delta=Math.max(0,Math.min(.3,dt));
 let s={...previous};
 if(command&&ids.includes(command))s={...s,target:command,phase:'walking',remaining:0,routeTarget:undefined};
 if(!s.target||!ids.includes(s.target)){s.target=ids[s.turn%ids.length];s.phase='walking';s.remaining=0;}
 const targetId=s.target!;
 if(s.routeLayout!==layout||s.routeTarget!==s.target){
  const route=residentRoute(layout,targetId,s);
  s={...s,...route.start,path:route.path,blocked:route.blocked,routeLayout:layout,routeTarget:s.target,phase:'walking'};
 }
 if(s.blocked){
  if(s.remaining>0)return {...s,remaining:Math.max(0,s.remaining-delta/.3)};
  return {...s,target:ids[(ids.indexOf(targetId)+1)%ids.length],turn:s.turn+1,remaining:3};
 }
 const target=s.path?.[0];
 if(target){
  const d=Math.hypot(target.x-s.x,target.y-s.y);
  const length=Math.min(.035*(delta/.3),s.path!.length===1?d*(1-Math.exp(-4.4*delta)):d);
  if(d>.008)return {...s,x:s.x+(target.x-s.x)/d*length,y:s.y+(target.y-s.y)/d*length,phase:'walking'};
  s={...s,...target,path:s.path!.slice(1)};
  if(s.path!.length)return s;
 }
 if(s.phase==='walking')return {...s,phase:'using',remaining:20};
 if(s.remaining>0)return {...s,remaining:Math.max(0,s.remaining-delta/.3)};
 return {...s,target:ids[(ids.indexOf(targetId)+1)%ids.length],phase:'walking',turn:s.turn+1};
}

export function roomActivity(id:string){
 const item=ROOM_ADDITIONS.find(entry=>entry.id===id);
 return ROOM_ACTIVITIES[id]??(item?{label:item.name+' 살펴보는 중',kind:'watching',symbol:'✧'}:undefined);
}
