import {EXPANSION_ZONES} from '../data/huntExpansion';
import type { HuntingZone, MonsterInfo } from '../types/voxera';
export const HUNT_STAGES = [
 {level:1,waves:3,boss:{kind:'golem',name:'세계수의 수호자',maxHp:340,attack:22,reward:1600},legend:'legend_forest'},
 {level:10,waves:4,boss:{kind:'yeti',name:'빙하 군주 프로스트',maxHp:650,attack:34,reward:2800},legend:'legend_frost'},
 {level:20,waves:5,boss:{kind:'robot',name:'제로 코어 지배자',maxHp:1000,attack:42,reward:4200},legend:'legend_neon'},
 {level:30,waves:6,boss:{kind:'dragon',name:'심연의 용왕 엠버',maxHp:1500,attack:50,reward:6500},legend:'legend_ember'},
 ...EXPANSION_ZONES.map(entry=>entry.stage),
] as const;
export const LEGENDARY_DROP_RATE=.2;
export function waveMonsters(zone:HuntingZone,wave:number):MonsterInfo[] {
 const stage=HUNT_STAGES[zone.id];const final=wave===stage.waves;
 const count=final?2:Math.min(5,3+Math.floor((wave-1)/2));
 const regular=Array.from({length:count},(_,i)=>{
   const source=zone.monsters[(i+wave-1)%zone.monsters.length];
   return {...source,tier:wave>1?'WAVE '+wave:source.tier,level:stage.level+wave-1,name:(wave>1&&i===count-1?'정예 ':wave>2&&i===0?'강화 ':'')+source.name};
 });
 return final?[{...stage.boss,boss:true,tier:'BOSS',level:stage.level+wave-1},...regular]:regular;
}
export function rollHuntDrop(zone:HuntingZone,boss:boolean,roll:number,index:number):string {
 if(boss&&roll>=0&&roll<LEGENDARY_DROP_RATE)return HUNT_STAGES[zone.id].legend;
 return zone.drops[Math.min(zone.drops.length-1,Math.max(0,Math.floor(index*zone.drops.length)))];
}
