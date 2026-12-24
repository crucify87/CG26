import {ALL_GEAR} from '../data/voxeraData';
import {SLOTS,migrateEquipment} from './equipment';
import {DECOR_ITEMS,migrateDecor} from './decor';
import {GAME_KEYS,validateGameSave} from './cloudGame';
import type {GameSave} from './cloudGame';
import {hunterProgress} from './progression';
const FORMAT='cg26-game-backup-v2',LIMIT=16;
type Store=Pick<Storage,'getItem'|'setItem'>;
export type RecoveryCandidate={ownerUid:string|null;savedAt:string|null;source:string;game:GameSave};
export type GameSnapshot=RecoveryCandidate&{format:typeof FORMAT;ownerUid:string;savedAt:string};
export const journalKey=(uid:string)=>'cg26-game-history-'+uid;
export const draftKey=(uid:string)=>'cg26-game-draft-'+uid;
const legacyKey=(uid:string)=>'cg26-game-backup-'+uid;
const plain=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==='object'&&!Array.isArray(x);
const parse=(s:string|null)=>{try{return s?JSON.parse(s):null;}catch{return null;}};
const get=(s:Store,key:string)=>{try{return s.getItem(key);}catch{return null;}};
const stable=(x:unknown):unknown=>Array.isArray(x)?x.map(stable):plain(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,stable(x[k])])):x;
export const sameGame=(a:GameSave,b:GameSave)=>JSON.stringify(stable(a))===JSON.stringify(stable(b));
export function isRecoveryGame(value:unknown):value is GameSave{
 if(!validateGameSave(value)||!plain(value)||Object.keys(value).length!==GAME_KEYS.length||!GAME_KEYS.every(k=>Object.hasOwn(value,k)))return false;
 if(!plain(value.equippedIds)||Object.entries(value.equippedIds).some(([k,id])=>![...SLOTS,'acc'].includes(k)||!(id===null||typeof id==='string')))return false;
 if(!plain(value.decorLayout)||Object.keys(value.decorLayout).length>1000)return false;
 if(Object.values(value.decorLayout).some(p=>p!==null&&(!plain(p)||typeof p.x!=='number'||!Number.isFinite(p.x)||typeof p.y!=='number'||!Number.isFinite(p.y)||typeof p.flipped!=='boolean'||(p.rotation!==undefined&&![0,1,2,3].includes(Number(p.rotation))))))return false;
 return (value.gameTransactions||[]).every(t=>plain(t)&&Object.keys(t).every(k=>['id','title','subtitle','amount','timestamp'].includes(k)));
}
export function createSnapshot(uid:string,game:GameSave,source:string,savedAt=new Date().toISOString()):GameSnapshot{
 if(!isRecoveryGame(game))throw new Error('게임 백업 형식이 올바르지 않습니다.');
 return {format:FORMAT,ownerUid:uid,savedAt,source,game:JSON.parse(JSON.stringify(game))};
}
export function parseRecovery(value:unknown,uid:string,source='JSON 파일'):RecoveryCandidate{
 if(plain(value)&&value.format===FORMAT){
  if(value.ownerUid!==uid)throw new Error('다른 계정의 백업은 이 계정에 복구할 수 없습니다.');
  if(!isRecoveryGame(value.game))throw new Error('게임 백업 형식이 올바르지 않습니다.');
  return {ownerUid:uid,savedAt:typeof value.savedAt==='string'&&Number.isFinite(Date.parse(value.savedAt))?value.savedAt:null,source,game:value.game};
 }
 if(!isRecoveryGame(value))throw new Error('게임 전용 JSON 백업을 선택해 주세요. 사내 데이터는 복구할 수 없습니다.');
 return {ownerUid:null,savedAt:null,source,game:value};
}
export function archiveBackup(store:Store,uid:string,game:GameSave,source:string):boolean{
 try{
  const incoming=createSnapshot(uid,game,source),raw=get(store,journalKey(uid)),parsed=parse(raw);
  if(raw!==null&&!Array.isArray(parsed))return false;
  const history:GameSnapshot[]=Array.isArray(parsed)?parsed.filter((x):x is GameSnapshot=>plain(x)&&x.format===FORMAT&&x.ownerUid===uid&&isRecoveryGame(x.game)):[];
  if(Array.isArray(parsed)&&history.length!==parsed.length)return false;
  if(history.some(x=>sameGame(x.game,incoming.game)))return true;
  const next=[...history,incoming];store.setItem(journalKey(uid),JSON.stringify(next.length>LIMIT?[next[0],...next.slice(-(LIMIT-1))]:next));return true;
 }catch{return false;}
}
export function preserveUnassignedStartup(store:Store,game:GameSave):boolean{
 try{const key='cg26-game-unassigned-startup-v1';if(store.getItem(key)!==null)return true;if(!isRecoveryGame(game))return false;store.setItem(key,JSON.stringify(game));return true;}catch{return false;}
}
export function persistDraft(store:Store,uid:string,game:GameSave):boolean{
 try{const previous=get(store,draftKey(uid));if(previous!==null){const parsed=parse(previous);if(!plain(parsed)||parsed.ownerUid!==uid||!isRecoveryGame(parsed.game))return false;}
 store.setItem(draftKey(uid),JSON.stringify(createSnapshot(uid,game,'기기 진행 기록')));return true;}catch{return false;}
}
export function readRecoveryBackups(store:Store,uid:string):RecoveryCandidate[]{
 const history=parse(get(store,journalKey(uid))),draft=parse(get(store,draftKey(uid))),legacy=parse(get(store,legacyKey(uid)));
 const candidates:RecoveryCandidate[]=[];
 const add=(value:unknown,source:string,legacy=false)=>{try{const v=parseRecovery(value,uid,source);if(!legacy&&v.ownerUid!==uid)return;if(!candidates.some(c=>sameGame(c.game,v.game)))candidates.push(v);}catch{}};
 add(legacy,'기존 기기 백업 (과거 계정 구분 미확인)',true);add(draft,'기기 진행 기록');
 if(Array.isArray(history))for(const row of [...history].reverse())add(row,typeof row?.source==='string'?row.source:'저장 기록');
 return candidates;
}
export function verifyRecoveryCandidate(store:Store,uid:string,candidate:RecoveryCandidate):RecoveryCandidate{
 if(candidate.ownerUid&&candidate.ownerUid!==uid)throw new Error('다른 계정의 백업은 복구할 수 없습니다.');
 const trusted=readRecoveryBackups(store,uid).find(x=>sameGame(x.game,candidate.game));
 if(!trusted)throw new Error('이 기기의 로그인 계정 백업과 일치하지 않습니다. 원본 저장 기록이 있는 기기에서 복구해 주세요.');
 return trusted;
}
export function recoveryCompatibility(game:GameSave):string|null{
 if(game.inventoryIds.some(id=>!ALL_GEAR.some(g=>g.id===id)))return '현재 버전에서 인식하지 못하는 장비가 있습니다. 호환 버전에서 백업을 복구해 주세요.';
 const equipped=migrateEquipment(game.equippedIds,game.inventoryIds);
 if(Object.values(game.equippedIds).filter(Boolean).some(id=>!Object.values(equipped).includes(id)))return '백업의 장착 장비를 모두 보존할 수 없습니다.';
 if(game.placedDecorIds.some(id=>!DECOR_ITEMS.some(item=>item.id===id)))return '현재 버전에서 인식하지 못하는 인테리어가 있습니다.';
 const layout=migrateDecor(game.placedDecorIds,game.decorLayout);
 if(Object.keys(game.decorLayout).some(k=>!Object.hasOwn(layout,k)))return '현재 버전에서 보존할 수 없는 인테리어 배치가 있습니다.';
 return null;
}
export function summarizeGame(game:GameSave){return {level:hunterProgress(game.hunterXp).level,xp:game.hunterXp,coins:game.gameCoins,kills:game.kills,gear:game.inventoryIds.length,equipped:SLOTS.map(slot=>({slot,name:ALL_GEAR.find(g=>g.id===game.equippedIds[slot])?.name||game.equippedIds[slot]||'—'}))};}

