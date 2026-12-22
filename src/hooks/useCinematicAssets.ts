import {useEffect,useState} from 'react';
import {huntAssets} from '../data/cinematicArt';

export function useCinematicAssets(enabled:boolean,zoneId:number){
 const [attempt,setAttempt]=useState(0);
 const key=zoneId+':'+attempt;
 const [loaded,setLoaded]=useState<{key:string;status:'ready'|'error'}|null>(null);
 useEffect(()=>{
  if(!enabled)return;
  let cancelled=false;
  const images=huntAssets(zoneId).map(url=>{
   const img=new Image();
   img.decoding='async';
   const loaded=new Promise<void>((resolve,reject)=>{img.onload=()=>resolve();img.onerror=reject;});
   img.src=url;
   return {img,loaded};
  });
  void Promise.all(images.map(entry=>entry.loaded)).then(
   ()=>{if(!cancelled)setLoaded({key,status:'ready'});},
   ()=>{if(!cancelled)setLoaded({key,status:'error'});},
  );
  return()=>{cancelled=true;images.forEach(({img})=>{img.onload=null;img.onerror=null;});};
 },[enabled,key,zoneId]);
 const status=loaded?.key===key?loaded.status:'loading';
 return {ready:enabled&&status==='ready',status,retry:()=>setAttempt(value=>value+1)};
}
