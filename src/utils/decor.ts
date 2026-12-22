import {gameTransaction} from './gameWallet';
import type {VoxeraState} from '../types/voxera';
import {ROOM_ADDITIONS} from '../data/roomCatalog';
export type DecorPlacement={x:number;y:number;flipped:boolean;rotation?:0|1|2|3};
export type DecorLayout=Record<string,DecorPlacement|null>;
export const DECOR_ITEMS=[
 {id:'desk_monitor',name:'듀얼 모니터 데스크',cost:0,gain:0,width:24,position:{x:.23,y:.24}},
 {id:'sofa',name:'모듈러 소파 & 플랜테리어',cost:450,gain:220,width:27,position:{x:.65,y:.65}},
 {id:'espresso',name:'스페셜티 에스프레소 머신',cost:600,gain:260,width:15,position:{x:.72,y:.22}},
 {id:'moodlight',name:'스마트 무드 조명 & 사운드바',cost:800,gain:320,width:17,position:{x:.16,y:.75},requiredDeco:1000},
 {id:'homebar',name:'에스프레소 홈바',cost:400,gain:200,width:23,position:{x:.48,y:.18}},
 {id:'plant',name:'몬스테라 화분',cost:180,gain:80,width:12,position:{x:.82,y:.45}},
 {id:'bookshelf',name:'오크 오픈 책장',cost:520,gain:240,width:18,position:{x:.15,y:.16}},
 {id:'bed',name:'포근한 패브릭 침대',cost:950,gain:400,width:32,position:{x:.75,y:.26}},
 {id:'chair',name:'라운지 암체어',cost:380,gain:170,width:16,position:{x:.6,y:.55}},
 {id:'tv',name:'시네마 TV 콘솔',cost:780,gain:330,width:26,position:{x:.25,y:.75}},
 {id:'aquarium',name:'작은 바다 수족관',cost:650,gain:280,width:18,position:{x:.8,y:.55}},
 {id:'cactus',name:'사막 선인장 화분',cost:140,gain:60,width:11,position:{x:.88,y:.35}},
 {id:'clock',name:'우드 스탠딩 시계',cost:300,gain:130,width:13,position:{x:.12,y:.33}},
 {id:'easel',name:'아티스트 이젤',cost:460,gain:210,width:18,position:{x:.48,y:.16}},
 {id:'side_table',name:'라운드 사이드 테이블',cost:260,gain:110,width:16,position:{x:.6,y:.75}},
 {id:'petbed',name:'토끼의 포근한 방석',cost:200,gain:90,width:18,position:{x:.8,y:.8}},
 {id:'rug',name:'라운드 포근 러그',cost:220,gain:100,width:24,position:{x:.47,y:.52}},
 ...ROOM_ADDITIONS,
];
export type DecorItem=(typeof DECOR_ITEMS)[number];
export function decorRotation(position:DecorPlacement){return position.rotation??(position.flipped?1:0);}
function savedRotation(value:unknown):Pick<DecorPlacement,'rotation'>{
 return value===0||value===1||value===2||value===3?{rotation:value}:{};
}
const clamp=(n:number)=>Math.max(.08,Math.min(.92,n));
// Match the four vertices of the floor drawn in the 1000 × 720 room.
export function floorToScreen(p:Pick<DecorPlacement,'x'|'y'>){
 return {x:50+(p.x-p.y)*42,y:(300+(p.x+p.y)*180)/7.2};
}
export function screenToFloor(x:number,y:number){
 const sum=(y*7.2-300)/180,diff=(x-50)/42;
 return {x:clamp((sum+diff)/2),y:clamp((sum-diff)/2)};
}

export function decorFootprint(item:DecorItem,flipped:boolean){
 if('depth' in item){
  const width=item.width/200,depth=item.depth/200;
  return flipped?{x:depth,y:width}:{x:width,y:depth};
 }
 const radius=item.width/84;
 const square=['rug','plant','cactus','side_table','petbed'].includes(item.id);
 const width=radius*(square ? .5 : .67),depth=radius-width;
 return flipped?{x:depth,y:width}:{x:width,y:depth};
}

export function fitDecorToFloor(item:(typeof DECOR_ITEMS)[number],position:DecorPlacement,snap=false):DecorPlacement{
 const space=decorFootprint(item,decorRotation(position)%2===1);
 const fit=(value:number,radius:number)=>Math.max(.08,radius,Math.min(.92,1-radius,snap?Math.round(value*20)/20:value));
 return {...position,x:fit(position.x,space.x),y:fit(position.y,space.y)};
}

const cornerItems = new Set(['desk_monitor','sofa','bookshelf','room_divider']);
const wallItems = new Set(['tv','screen_projector']);

export function decorGeometry(item:DecorItem,position:DecorPlacement){
 const rotation=decorRotation(position);
 const footprint=decorFootprint(item,rotation%2===1);
 const geometry={x:position.x,y:position.y,rotation,halfX:footprint.x,halfY:footprint.y,
  shape:'floor' as 'floor'|'corner'|'wall',wall:undefined as 'left'|'right'|undefined};
 // Shape follows the two visible room walls, rather than the camera orientation.
 const left=position.x<=Math.max(.18,footprint.x+.035);
 const right=position.y<=Math.max(.18,footprint.y+.035);
 if(cornerItems.has(item.id)&&left&&right){
  const half=item.id==='sofa'?.12:.105;
  return {...geometry,x:half+.012,y:half+.012,rotation:0,halfX:half,halfY:half,shape:'corner' as const};
 }
 if(wallItems.has(item.id)&&(left||right)){
  const wall=left&&(!right||position.x<=position.y)?'left':'right';
  const halfWidth=item.id==='tv'?.08:.125;
  const alongWall=(value:number)=>Math.max(halfWidth+.025,Math.min(1-halfWidth-.025,value));
  return wall==='left'
   ?{...geometry,x:.018,y:alongWall(position.y),rotation:3,halfX:.018,halfY:halfWidth,shape:'wall' as const,wall}
   :{...geometry,x:alongWall(position.x),y:.018,rotation:0,halfX:halfWidth,halfY:.018,shape:'wall' as const,wall};
 }
 return geometry;
}
export function migrateDecor(owned:string[],saved:unknown):DecorLayout{
 const layout=saved&&typeof saved==='object'?saved as Record<string,unknown>:{};
 return Object.fromEntries(DECOR_ITEMS.filter(item=>owned.includes(item.id)).map(item=>{
  const raw=layout[item.id] as Partial<DecorPlacement>|null|undefined;
  if(raw===null)return [item.id,null];
  const position=raw&&Number.isFinite(raw.x)&&Number.isFinite(raw.y)?{x:clamp(raw.x!),y:clamp(raw.y!),flipped:raw.flipped===true,...savedRotation(raw.rotation)}:{...item.position,flipped:false};
  return [item.id,position];
 }));
}
export function purchaseDecor(s:VoxeraState,id:string):VoxeraState{
 const item=DECOR_ITEMS.find(i=>i.id===id);
 if(!item||s.placedDecorIds.includes(id)||s.gameCoins<item.cost||('requiredDeco' in item&&s.deco<(item.requiredDeco||0)))return s;
 return {...s,gameCoins:s.gameCoins-item.cost,gameTransactions:[gameTransaction(item.name,'인테리어 구매',-item.cost),...(s.gameTransactions||[])].slice(0,100),deco:s.deco+item.gain,placedDecorIds:[...s.placedDecorIds,id],decorLayout:{...s.decorLayout,[id]:{...item.position,flipped:false}}};
}
export function placeDecor(s:VoxeraState,id:string,position:DecorPlacement|null):VoxeraState{
 if(!DECOR_ITEMS.some(i=>i.id===id)||!s.placedDecorIds.includes(id)||position&&(!Number.isFinite(position.x)||!Number.isFinite(position.y)))return s;
 return {...s,decorLayout:{...s.decorLayout,[id]:position?{x:clamp(position.x),y:clamp(position.y),flipped:position.flipped===true,...savedRotation(position.rotation)}:null}};
}
