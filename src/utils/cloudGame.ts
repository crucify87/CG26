import type {VoxeraState} from '../types/voxera';
import {migrateEquipment} from './equipment';import {migrateDecor} from './decor';import {ALL_GEAR} from '../data/voxeraData';
export const GAME_KEYS=['hunterXp','gameCoins','gamePeakCoins','gameTransactions','deco','kills','workSkillLevel','workCompletedCount','equippedIds','inventoryIds','placedDecorIds','decorLayout','claimedTrophies','simAchUnlocked','creativity','energy','achievementMood'] as const;
export type GameSave=Pick<VoxeraState,typeof GAME_KEYS[number]>;
export function gameSave(s:VoxeraState):GameSave{return JSON.parse(JSON.stringify(Object.fromEntries(GAME_KEYS.map(k=>[k,k==='gameTransactions'?s[k]||[]:s[k]]))));}
export function validateGameSave(value:unknown):value is GameSave{
 if(!value||typeof value!=='object')return false;const v=value as Record<string,unknown>;
 const nums=['hunterXp','gameCoins','gamePeakCoins','deco','kills','workSkillLevel','workCompletedCount','creativity','energy','achievementMood'];
 if(nums.some(k=>!Number.isFinite(v[k])||Number(v[k])<0||Number(v[k])>Number.MAX_SAFE_INTEGER))return false;
 if(['inventoryIds','placedDecorIds','claimedTrophies'].some(k=>!Array.isArray(v[k])||(v[k] as unknown[]).length>1000||!(v[k] as unknown[]).every(id=>typeof id==='string')))return false;
 if(typeof v.simAchUnlocked!=='boolean'||!v.equippedIds||typeof v.equippedIds!=='object'||!v.decorLayout||typeof v.decorLayout!=='object')return false;
 return Array.isArray(v.gameTransactions)&&v.gameTransactions.length<=100&&v.gameTransactions.every(t=>t&&typeof t.id==='string'&&typeof t.title==='string'&&typeof t.subtitle==='string'&&typeof t.timestamp==='string'&&Number.isFinite(t.amount));
}
export function applyGameSave(s:VoxeraState,save:unknown):VoxeraState{
 if(!validateGameSave(save))throw new Error('저장 데이터 형식이 올바르지 않습니다.');
 const fields=Object.fromEntries(GAME_KEYS.map(k=>[k,save[k]])) as GameSave;
 const inventoryIds=fields.inventoryIds.filter(id=>ALL_GEAR.some(g=>g.id===id));const equippedIds=migrateEquipment(fields.equippedIds,inventoryIds);
 return {...s,...fields,inventoryIds,equippedIds,weaponName:ALL_GEAR.find(g=>g.id===equippedIds.weapon)?.name||'맨손',decorLayout:migrateDecor(fields.placedDecorIds,fields.decorLayout)};
}
export function cloudRevision(actual:number,expected:number){if(actual!==expected)throw new Error('다른 기기에서 저장한 기록이 있습니다. 클라우드 기록을 다시 불러와 주세요.');return actual+1;}
