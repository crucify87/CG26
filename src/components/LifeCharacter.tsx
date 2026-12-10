import './life-character.css';

export type LifePose='idle'|'walk'|'use'|'kick'|'throw'|'swing'|'dance';
export const LIFE_CHARACTER_ATLAS='/branding/cg26-life-atlas-v1.webp';
const POSITION:Record<LifePose,string>={idle:'0% 0%',walk:'33.333333% 0%',use:'100% 0%',kick:'0% 100%',throw:'33.333333% 100%',swing:'66.666667% 100%',dance:'100% 100%'};

/** The configured CG26 rabbit, shared by room life, sports and music. */
export function LifeCharacter({pose='idle',name}:{pose?:LifePose;name?:string}){
 return <span className={'life-character life-pose-'+pose} data-character="cg26-rabbit" role={name?'img':undefined} aria-label={name?name+' · CG26 토끼 캐릭터':undefined} aria-hidden={name?undefined:true}><span className="life-character-frames" style={{backgroundImage:`url("${LIFE_CHARACTER_ATLAS}")`,backgroundPosition:POSITION[pose]}}/></span>;
}
