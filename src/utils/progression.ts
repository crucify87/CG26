import type {EquipmentIds,VoxeraState} from '../types/voxera';
import {equipmentStats} from './equipment';
const safeXp=(value:number)=>Number.isFinite(value)?Math.max(0,Math.min(Number.MAX_SAFE_INTEGER,Math.floor(value))):0;
export const xpAtLevel=(level:number)=>{const n=Math.max(0,Math.floor(level)-1);return 40*n*n+60*n;};
export function hunterProgress(total:number){
 const totalXp=safeXp(total);
 // Invert the cumulative curve directly: large rewards can cross many levels.
 let level=1+Math.floor((Math.sqrt(3600+160*totalXp)-60)/80);
 if(xpAtLevel(level)>totalXp)level--;
 if(xpAtLevel(level+1)<=totalXp)level++;
 const xpInLevel=totalXp-xpAtLevel(level);const xpToNext=100+80*(level-1);
 return {level,totalXp,xpInLevel,xpToNext,remaining:xpToNext-xpInLevel,percent:Math.min(100,xpInLevel/xpToNext*100)};
}
export const monsterExperience=(level:number,boss=false)=>Math.round((35+Math.max(1,Math.floor(Number.isFinite(level)?level:1))*12)*(boss?4:1));
export function migrateHunterXp(saved:Partial<VoxeraState>){
 if(typeof saved.hunterXp==='number'&&Number.isFinite(saved.hunterXp))return safeXp(saved.hunterXp);
 // Credit legacy kills once; future loads use the stored total instead.
 return safeXp(Math.max(0,saved.kills||0)*monsterExperience(1));
}
export function awardHunterXp(state:VoxeraState,xp:number):VoxeraState{
 if(!Number.isSafeInteger(xp)||xp<=0)return state;
 return {...state,hunterXp:safeXp(safeXp(state.hunterXp)+xp)};
}
export function hunterCombatStats(ids:EquipmentIds,totalXp:number){
 const level=hunterProgress(totalXp).level;const growth=level-1;const gear=equipmentStats(ids);
 return {...gear,level,atk:gear.atk+growth*3,def:gear.def+growth,crit:Math.min(75,gear.crit+Math.floor(growth/5)),maxHp:200+growth*12,maxMp:100+growth*4};
}
export type HunterCombatStats=ReturnType<typeof hunterCombatStats>;
