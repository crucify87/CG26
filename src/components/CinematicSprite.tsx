import {memo} from 'react';import type {CSSProperties} from 'react';import {CINEMATIC_ART,FOREST_SPRITE_POSITION} from '../data/cinematicArt';import {CombatSprite} from './CombatSprite';import type {MonsterInfo} from '../types/voxera';import type {MonsterMotion} from '../utils/battleMotion';
const ROW:Record<string,string>={slime:'0%',wolf:'33.333333%',bat:'66.666667%',golem:'100%'};
export const CinematicSprite=memo(function CinematicSprite({kind,attack,walking=false,boss=false,motion='idle',hurt=false,evading=false}:{kind:MonsterInfo['kind']|'hero';attack?:'basic'|'skill';walking?:boolean;boss?:boolean;motion?:MonsterMotion;hurt?:boolean;evading?:boolean}){
 if(kind!=='hero'&&!FOREST_SPRITE_POSITION[kind])return <CombatSprite kind={kind} boss={boss}/>;
 const hero=kind==='hero';const phase=hero?(hurt?'hurt':evading?'evade':attack==='basic'?'slash':attack==='skill'?'cast':walking?'walk':'idle'):motion;
 const animatedMonster=!hero&&(motion!=='idle'||kind==='bat');
 const source=hero?(phase==='walk'||phase==='evade'?CINEMATIC_ART.heroWalk:phase==='slash'?CINEMATIC_ART.heroAttack:CINEMATIC_ART.hero):animatedMonster?CINEMATIC_ART.monsterMotion:CINEMATIC_ART.monsters;
 const position=hero?(phase==='cast'?'100% 100%':'0% 0%'):animatedMonster?((motion==='windup'?'66.666667%':motion==='strike'?'100%':'0%')+' '+ROW[kind]):FOREST_SPRITE_POSITION[kind];
 return <span aria-hidden="true" data-motion={phase} data-kind={kind} className={'combat-sprite cinematic-sprite motion-v2 cinematic-'+kind+(hurt?' motion-hurt':'')} style={{'--motion-row':ROW[kind]||'0%'} as CSSProperties}><i className="motion-ground-shadow"/><span className="cinematic-frames" style={{backgroundImage:'url("'+source+'")',backgroundSize:hero?'300% 200%':animatedMonster?'400% 400%':'200% 200%',backgroundPosition:position}}/>{(phase==='walk'||phase==='evade')&&<i className="motion-dust"/>}</span>;
});
