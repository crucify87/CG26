import {useEffect,useState} from 'react';import {CINEMATIC_ART} from '../data/cinematicArt';
export function useCinematicAssets(enabled:boolean){const [status,setStatus]=useState<'loading'|'ready'|'error'>('loading');const [attempt,setAttempt]=useState(0);
 useEffect(()=>{if(!enabled)return;let cancelled=false;setStatus('loading');const images:HTMLImageElement[]=[];const load=(url:string)=>new Promise<void>((resolve,reject)=>{const img=new Image();images.push(img);img.decoding='async';img.onload=()=>resolve();img.onerror=()=>reject(new Error('art-load'));img.src=url;});void Promise.all(Object.values(CINEMATIC_ART).map(load)).then(()=>{if(!cancelled)setStatus('ready');}).catch(()=>{if(!cancelled)setStatus('error');});return()=>{cancelled=true;images.forEach(img=>{img.onload=null;img.onerror=null;});};},[enabled,attempt]);
 return {ready:enabled&&status==='ready',status,retry:()=>setAttempt(a=>a+1)};
}
