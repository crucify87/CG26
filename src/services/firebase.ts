import {CG26_FIREBASE_CONFIG} from '../config/firebase';
import {getApp,getApps,initializeApp} from 'firebase/app';
import type {FirebaseApp,FirebaseOptions} from 'firebase/app';
const env=import.meta.env || {};
export const firebaseConfig:FirebaseOptions={
 measurementId:CG26_FIREBASE_CONFIG.measurementId,
 apiKey:env.VITE_FIREBASE_API_KEY || CG26_FIREBASE_CONFIG.apiKey,
 authDomain:env.VITE_FIREBASE_AUTH_DOMAIN || CG26_FIREBASE_CONFIG.authDomain,
 projectId:env.VITE_FIREBASE_PROJECT_ID || CG26_FIREBASE_CONFIG.projectId,
 storageBucket:env.VITE_FIREBASE_STORAGE_BUCKET || CG26_FIREBASE_CONFIG.storageBucket,
 messagingSenderId:env.VITE_FIREBASE_MESSAGING_SENDER_ID || CG26_FIREBASE_CONFIG.messagingSenderId,
 appId:env.VITE_FIREBASE_APP_ID || CG26_FIREBASE_CONFIG.appId,
};
export const firebaseConfigured=!!(firebaseConfig.apiKey&&firebaseConfig.projectId&&firebaseConfig.appId);
export function getFirebaseApp():FirebaseApp|null{
 if(!firebaseConfigured)return null;
 if(firebaseConfig.projectId!=='cg26-87c1f')throw new Error('CG26 Firebase 프로젝트 설정을 확인해 주세요.');
 return getApps().some(app=>app.name==='CG26')?getApp('CG26'):initializeApp(firebaseConfig,'CG26');
}
