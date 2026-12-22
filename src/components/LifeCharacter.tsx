import {useVoxera} from '../context/VoxeraContext';
import {AvatarCharacter} from './AvatarCharacter';
import type {CSSProperties} from 'react';
import './life-character.css';
export type LifePose='idle'|'walk'|'use'|'kick'|'throw'|'swing'|'dance'|'prepare';
export const LIFE_CHARACTER_ATLAS='/branding/cg26-life-atlas-v1.webp';
const MOTION='/branding/cg26-life-motion-v2.webp',SPORTS='/branding/cg26-sports-motion-v2.webp';
const ROW:Partial<Record<LifePose,string>>={walk:'0%',use:'50%',dance:'100%',kick:'0%',throw:'50%',swing:'100%'};
export function LifeCharacter({pose='idle',name,facing=1}:{pose?:LifePose;name?:string;facing?:number}){
 const {state}=useVoxera();
 if(state.avatarAppearance)return <span className={'life-character life-pose-'+pose} data-character={state.avatarAppearance.species}><AvatarCharacter appearance={state.avatarAppearance} motion={pose} facing={facing} label={name}/></span>;
 const sports=['kick','throw','swing'].includes(pose),animated=ROW[pose]!==undefined;
 const source=animated?(sports?SPORTS:MOTION):LIFE_CHARACTER_ATLAS;
 return <span className={'life-character life-pose-'+pose} data-character="cg26-rabbit" style={{'--life-facing':facing,'--life-row':ROW[pose]||'0%'} as CSSProperties} role={name?'img':undefined} aria-label={name?name+' · CG26 토끼 캐릭터':undefined} aria-hidden={name?undefined:true}><span className="life-character-facing"><span className="life-character-frames" style={{backgroundImage:`url("${source}")`,backgroundSize:animated?'600% 300%':'400% 200%',backgroundPosition:animated?'0% '+ROW[pose]:'0% 0%'}}/></span></span>;
}
