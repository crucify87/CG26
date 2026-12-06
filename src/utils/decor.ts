import {gameTransaction} from './gameWallet';
import type {VoxeraState} from '../types/voxera';
export type DecorPlacement={x:number;y:number;flipped:boolean};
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
];
const clamp=(n:number)=>Math.max(.08,Math.min(.92,n));
export function floorToScreen(p:Pick<DecorPlacement,'x'|'y'>){return {x:50+(p.x-p.y)*40,y:44+(p.x+p.y)*22};}
export function screenToFloor(x:number,y:number){const sum=(y-44)/22,diff=(x-50)/40;return {x:clamp((sum+diff)/2),y:clamp((sum-diff)/2)};}
export function migrateDecor(owned:string[],saved:unknown):DecorLayout{
 const layout=saved&&typeof saved==='object'?saved as Record<string,unknown>:{};
 return Object.fromEntries(DECOR_ITEMS.filter(item=>owned.includes(item.id)).map(item=>{
  const raw=layout[item.id] as Partial<DecorPlacement>|null|undefined;
  if(raw===null)return [item.id,null];
  const position=raw&&Number.isFinite(raw.x)&&Number.isFinite(raw.y)?{x:clamp(raw.x!),y:clamp(raw.y!),flipped:raw.flipped===true}:{...item.position,flipped:false};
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
 return {...s,decorLayout:{...s.decorLayout,[id]:position?{x:clamp(position.x),y:clamp(position.y),flipped:position.flipped===true}:null}};
}
