import {useEffect,useRef,useState} from 'react';
import type {User} from 'firebase/auth';
import type {VoxeraState} from '../types/voxera';
import {gameSave,validateGameSave,applyGameSave} from '../utils/cloudGame';
import type {GameSave} from '../utils/cloudGame';
import {archiveBackup,preserveUnassignedStartup,persistDraft,readRecoveryBackups,parseRecovery,createSnapshot,recoveryCompatibility,sameGame,verifyRecoveryCandidate} from '../utils/gameRecovery';
import type {RecoveryCandidate} from '../utils/gameRecovery';
import type * as Cloud from '../services/cloud';

export function useCloudGame(state:VoxeraState,apply:(game:GameSave)=>void){
 const [user,setUser]=useState<User|null>(null),[status,setStatus]=useState('connecting'),[message,setMessage]=useState('로그인 상태 확인 중');
 const api=useRef<typeof Cloud|null>(null),latest=useRef(state),applyRef=useRef(apply);
 latest.current=state;applyRef.current=apply;
 const generation=useRef(0),revision=useRef(0),baseline=useRef<GameSave|null>(null),ready=useRef(false),busy=useRef(false);
 const uid=useRef<string|null>(null),owned=useRef<string|null>(null),guest=useRef<GameSave|null>(null),firstAuth=useRef(true);
 if(firstAuth.current&&!guest.current){try{const cached=JSON.parse(localStorage.getItem('cg26-guest-game-v1')||'null');if(validateGameSave(cached))guest.current=cached;}catch{}}
 const applyGame=(game:GameSave)=>{latest.current=applyGameSave(latest.current,game);applyRef.current(game);return gameSave(latest.current);};
 const archive=(id:string,game:GameSave,source:string)=>{try{return archiveBackup(localStorage,id,game,source);}catch{return false;}};
 const archiveDraft=(id:string)=>{try{const draft=readRecoveryBackups(localStorage,id).find(x=>x.ownerUid===id&&x.source==='기기 진행 기록');return !draft||archive(id,draft.game,'이전 기기 진행 기록');}catch{return false;}};
 const persistOwned=()=>{const id=uid.current;if(!id||owned.current!==id)return;try{persistDraft(localStorage,id,gameSave(latest.current));}catch{}};
 const load=async()=>{
  const client=api.current,id=uid.current;if(!client||!id||busy.current)return;
  const gen=++generation.current;
  let preserved=archiveDraft(id);
  if(owned.current===id)preserved=archive(id,gameSave(latest.current),'불러오기 전 기기 기록')&&preserved;
  ready.current=false;owned.current=null;busy.current=true;baseline.current=null;setStatus('loading');setMessage('클라우드 게임 기록 불러오는 중');
  try{
   const saved=await client.loadCloudGame(id);if(generation.current!==gen)return;
   if(!saved){revision.current=0;setStatus('new');setMessage('첫 로그인입니다. 게임 기록을 직접 연결하거나 백업을 선택해 복구할 수 있습니다.');return;}
   revision.current=saved.revision;
   const archived=archive(id,saved.game,'클라우드에서 불러온 기록'),compatibility=recoveryCompatibility(saved.game);
   if(compatibility||!preserved||!archived){setStatus('review');setMessage(compatibility||'기존 기록을 안전하게 백업할 수 없어 자동 저장을 중지했습니다. 백업을 확인하거나 다시 불러와 주세요.');return;}
   baseline.current=applyGame(saved.game);owned.current=id;ready.current=true;
   try{persistDraft(localStorage,id,baseline.current);}catch{}
   setStatus('synced');setMessage('클라우드 게임 기록을 불러왔습니다.');
  }catch(e){if(generation.current===gen){setStatus('error');setMessage(client.cloudError(e));}}finally{if(generation.current===gen)busy.current=false;}
 };
 useEffect(()=>{
  let disposed=false;let unsubscribe:(()=>void)|undefined;
  void import('../services/cloud').then(client=>{
   if(disposed)return;api.current=client;
   try{preserveUnassignedStartup(localStorage,gameSave(latest.current));}catch{}
   unsubscribe=client.onAuthStateChanged(client.auth,next=>{
    const id=next?.uid||null;if(uid.current===id&&!firstAuth.current)return;
    generation.current++;ready.current=false;busy.current=false;
    if(uid.current&&owned.current===uid.current){persistOwned();archive(uid.current,gameSave(latest.current),'계정 변경 전 기록');}
    owned.current=null;baseline.current=null;revision.current=0;
    if(next&&!uid.current&&(!firstAuth.current||!guest.current))guest.current=gameSave(latest.current);
    firstAuth.current=false;uid.current=id;setUser(next);
    if(next){if(guest.current)applyGame(guest.current);void load();}
    else{if(guest.current)applyGame(guest.current);setStatus('guest');setMessage('로그인하면 게임 기록을 다른 기기에서도 이어갈 수 있습니다.');}
   },()=>{setStatus('error');setMessage('로그인 상태 확인에 실패했습니다. 다시 시도해 주세요.');});
  }).catch(()=>{setStatus('error');setMessage('계정 연결을 불러오지 못했습니다. 네트워크를 확인해 주세요.');});
  return()=>{disposed=true;generation.current++;unsubscribe?.();};
 },[]);
 const save=async(first=false)=>{
  const client=api.current,id=uid.current;if(!client||!id||busy.current||(!first&&(!ready.current||owned.current!==id)))return;
  if(first&&(revision.current!==0||owned.current!==null))throw new Error('이미 계정 기록이 있습니다. 백업 복구를 사용해 주세요.');
  const gen=generation.current,data=gameSave(latest.current);busy.current=true;setStatus('saving');setMessage('게임 기록 저장 중');
  try{
   const compatible=recoveryCompatibility(data);if(compatible)throw new Error(compatible);
   if(!archiveDraft(id)||!archive(id,data,first?'첫 계정 연결 기록':'저장 전 기기 기록'))throw new Error('기기 백업을 보존하지 못했습니다. 저장하지 않았습니다.');
   const next=await client.saveCloudGame(id,data,revision.current);if(gen!==generation.current)return;
   revision.current=next;baseline.current=data;owned.current=id;ready.current=true;setStatus('synced');setMessage('게임 기록 저장 완료');
  }catch(e){if(gen===generation.current){ready.current=false;setStatus('error');setMessage(client.cloudError(e));}}finally{if(gen===generation.current)busy.current=false;}
 };
 const previewRecovery=async(candidate:RecoveryCandidate)=>{
  const client=api.current,id=uid.current;if(!client||!id||busy.current)throw new Error('로그인 및 저장 완료 후 다시 시도해 주세요.');
  candidate=verifyRecoveryCandidate(localStorage,id,candidate);
  const compatible=recoveryCompatibility(candidate.game);if(compatible)throw new Error(compatible);
  const gen=generation.current,saved=await client.loadCloudGame(id);
  if(gen!==generation.current||id!==uid.current||busy.current)throw new Error('계정 또는 저장 상태가 변경되었습니다. 다시 비교해 주세요.');
  return {candidate,uid:id,revision:saved?.revision||0,remote:saved?.game||null,local:owned.current===id?gameSave(latest.current):null};
 };
 const restoreRecovery=async(preview:Awaited<ReturnType<typeof previewRecovery>>)=>{
  const client=api.current,id=uid.current;
  if(!client||!id||id!==preview.uid||busy.current)throw new Error('계정 또는 저장 상태가 변경되었습니다. 다시 비교해 주세요.');
  const currentLocal=owned.current===id?gameSave(latest.current):null;
  if((preview.local===null)!==(currentLocal===null)||(preview.local&&currentLocal&&!sameGame(preview.local,currentLocal)))throw new Error('기기 기록이 변경되었습니다. 다시 비교해 주세요.');
  const gen=generation.current;ready.current=false;busy.current=true;setStatus('saving');setMessage('복구 전 기록을 보존하는 중');
  try{
   const trusted=verifyRecoveryCandidate(localStorage,id,preview.candidate),candidate=trusted.game,compatibility=recoveryCompatibility(candidate);if(compatibility)throw new Error(compatibility);
   const saved=await client.loadCloudGame(id);if(gen!==generation.current)return;
   if((saved?.revision||0)!==preview.revision||((!!saved)!==(!!preview.remote))||(saved&&preview.remote&&!sameGame(saved.game,preview.remote)))throw new Error('다른 기기에서 기록을 저장했습니다. 다시 비교해 주세요.');
   if(!archiveDraft(id)||(saved&&!archive(id,saved.game,'복구 전 클라우드 기록'))||(currentLocal&&!archive(id,currentLocal,'복구 전 기기 기록'))||!archive(id,candidate,'선택한 복구 기록'))throw new Error('기존 기록을 안전하게 백업할 수 없었습니다. 복구를 취소했습니다.');
   const next=await client.saveCloudGame(id,candidate,preview.revision);if(gen!==generation.current)return;
   revision.current=next;baseline.current=applyGame(candidate);owned.current=id;ready.current=true;
   try{persistDraft(localStorage,id,baseline.current);}catch{}
   setStatus('synced');setMessage('선택한 게임 백업을 복구하고 클라우드에 저장했습니다.');
  }catch(e){if(gen===generation.current){setStatus('error');setMessage(client.cloudError(e));}throw e;}finally{if(gen===generation.current)busy.current=false;}
 };
 useEffect(()=>{
  if(!ready.current||!user||owned.current!==user.uid||status==='saving'||status==='error')return;
  const actual=gameSave(state);if(baseline.current&&sameGame(actual,baseline.current))return;
  persistOwned();setMessage('저장할 게임 변경 사항이 있습니다.');const timer=window.setTimeout(()=>void save(),1500);return()=>window.clearTimeout(timer);
 },[state,user,status]);
 useEffect(()=>{const flush=()=>persistOwned();window.addEventListener('pagehide',flush);return()=>window.removeEventListener('pagehide',flush);},[]);
 useEffect(()=>{if(status==='guest'){guest.current=gameSave(state);try{localStorage.setItem('cg26-guest-game-v1',JSON.stringify(guest.current));}catch{}}},[state,status]);
 return {user,status,message,importLocal:()=>save(true),reload:load,saveNow:()=>save(),recoveryBackups:()=>uid.current?readRecoveryBackups(localStorage,uid.current):[],
  parseRecoveryFile:(value:unknown)=>{if(!uid.current)throw new Error('로그인 후 백업을 선택해 주세요.');return verifyRecoveryCandidate(localStorage,uid.current,parseRecovery(value,uid.current));},
  previewRecovery,restoreRecovery,exportBackup:()=>{if(!uid.current||owned.current!==uid.current)throw new Error('계정 게임 기록을 불러온 후 백업할 수 있습니다.');return createSnapshot(uid.current,gameSave(latest.current),'다운로드 백업');},
  loginGoogle:async()=>{const c=api.current;if(!c)throw new Error('연결 준비 중입니다.');await c.loginGoogle();},
  loginEmail:async(email:string,password:string,register:boolean)=>{const c=api.current;if(!c)throw new Error('연결 준비 중입니다.');await(register?c.registerEmail(email,password):c.loginEmail(email,password));},
  resetPassword:async(email:string)=>{if(api.current)await api.current.resetPassword(email);},logout:async()=>{if(api.current)await api.current.logout();}
 };
}

