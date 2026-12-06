import {getAuth,GoogleAuthProvider,signInWithPopup,signInWithEmailAndPassword,createUserWithEmailAndPassword,sendPasswordResetEmail,signOut,onAuthStateChanged} from 'firebase/auth';
import {getFirestore,doc,getDocFromServer,runTransaction,serverTimestamp} from 'firebase/firestore';
import {getFirebaseApp} from './firebase';import {cloudRevision,validateGameSave} from '../utils/cloudGame';import type {GameSave} from '../utils/cloudGame';
const app=getFirebaseApp()!;export const auth=getAuth(app);const db=getFirestore(app);
export {onAuthStateChanged};
export const loginGoogle=()=>signInWithPopup(auth,new GoogleAuthProvider());
export const loginEmail=(email:string,password:string)=>signInWithEmailAndPassword(auth,email.trim(),password);
export const registerEmail=(email:string,password:string)=>createUserWithEmailAndPassword(auth,email.trim(),password);
export const resetPassword=(email:string)=>sendPasswordResetEmail(auth,email.trim());
export const logout=()=>signOut(auth);
export async function loadCloudGame(uid:string){const result=await getDocFromServer(doc(db,'gameSaves',uid));if(!result.exists())return null;const data=result.data();if(!validateGameSave(data.game)||!Number.isInteger(data.revision)||data.revision<1)throw new Error('클라우드 저장 데이터 형식을 확인해 주세요.');return {game:data.game as GameSave,revision:data.revision as number};}
export async function saveCloudGame(uid:string,game:GameSave,expected:number){if(!validateGameSave(game))throw new Error('저장할 게임 데이터를 확인해 주세요.');return runTransaction(db,async tx=>{const ref=doc(db,'gameSaves',uid);const saved=await tx.get(ref);const revision=cloudRevision(saved.exists()?saved.data().revision:0,expected);tx.set(ref,{game,revision,schemaVersion:1,updatedAt:serverTimestamp()});return revision;});}
export function cloudError(error:unknown){const code=(error as {code?:string})?.code||'';const messages:Record<string,string>={'auth/operation-not-allowed':'Firebase에서 해당 로그인 방식을 활성화해 주세요.','auth/unauthorized-domain':'현재 앱 도메인을 Firebase 인증 승인 도메인에 추가해 주세요.','auth/invalid-credential':'이메일 또는 비밀번호를 확인해 주세요.','auth/email-already-in-use':'이미 가입된 이메일입니다. 로그인을 이용해 주세요.','auth/weak-password':'비밀번호는 6자 이상으로 입력해 주세요.','auth/popup-closed-by-user':'로그인 창이 닫혔습니다.','auth/popup-blocked':'팝업이 차단되었습니다. 이메일 로그인을 이용해 주세요.','auth/network-request-failed':'네트워크 연결을 확인해 주세요.','permission-denied':'저장 권한을 확인할 수 없습니다. Firestore 규칙을 확인해 주세요.','unavailable':'서버 연결이 원활하지 않습니다. 로컬 진행은 유지됩니다.'};return messages[code]||((error as Error)?.message||'연결을 다시 시도해 주세요.');}
