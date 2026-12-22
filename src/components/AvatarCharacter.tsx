import {getAvatarOutfit} from './avatarOutfits';
import {useEffect,useRef} from 'react';
import type {AvatarAppearance} from '../data/avatar';
import {ZODIAC} from '../data/avatar';
import {getAvatarHead,paintAvatar,type AvatarMotion} from './avatarPainter';
import './avatar.css';

const LOOPS=new Set<AvatarMotion>(['walk','dance','use']);

export function AvatarCharacter({appearance,motion='idle',facing=1,portrait=false,label,className=''}:{
 appearance:AvatarAppearance;motion?:AvatarMotion;facing?:number;portrait?:boolean;label?:string;className?:string;
}){
 const canvas=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  const context=canvas.current?.getContext('2d');
  if(!context)return;
  const head=getAvatarHead(appearance.species),outfit=getAvatarOutfit(appearance.outfit),size=256;
  context.imageSmoothingQuality='high';
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const start=performance.now();
  let frame=0,last=-100;
  const paint=(time:number)=>{
   if(time-last>=32){
    last=time;context.clearRect(0,0,size,size);
    const duration=(time-start)/1000;
    const elapsed=motion==='use'?duration%1.25:duration;
    paintAvatar(context,appearance,head,size,motion,elapsed,portrait,reduce);
   }
   if(!reduce&&!portrait&&motion!=='idle'&&(LOOPS.has(motion)||time-start<600))frame=requestAnimationFrame(paint);
  };
  const onLoad=()=>{
   context.clearRect(0,0,size,size);
   paintAvatar(context,appearance,head,size,motion,0,portrait,reduce);
  };
  head.addEventListener('load',onLoad);outfit.addEventListener('load',onLoad);
  paint(start);
  return()=>{cancelAnimationFrame(frame);head.removeEventListener('load',onLoad);outfit.removeEventListener('load',onLoad);};
 },[appearance,motion,portrait]);
 return <canvas ref={canvas} width={256} height={256} className={'avatar-character '+className}
  data-zodiac={appearance.species} data-avatar-motion={motion} style={{transform:'scaleX('+facing+')'}}
  role={label?'img':undefined} aria-label={label?label+' · '+ZODIAC[appearance.species]+' 캐릭터':undefined} aria-hidden={label?undefined:true}/>;
}
