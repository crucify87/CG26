import type {AvatarAppearance} from '../data/avatar';
import {AvatarCharacter} from './AvatarCharacter';
import {memo,type CSSProperties} from 'react';
import {CINEMATIC_ART,EXPANSION_SPRITES,FOREST_SPRITE_POSITION,REGION_MONSTER_ROWS} from '../data/cinematicArt';
import {CombatSprite} from './CombatSprite';
import type {MonsterInfo} from '../types/voxera';
import type {MonsterMotion} from '../utils/battleMotion';

const FOREST_ROWS:Record<string,string>={slime:'0%',wolf:'33.333333%',bat:'66.666667%',golem:'100%'};
const FLOATING=new Set(['bat','jelly','moray','skymanta','rook','thunderbird','orbeye','orbitserpent','eclipsearchon','briarfae','hourglassowl']);
type Props={
 kind:MonsterInfo['kind']|'hero';
 attack?:'basic'|'skill';
 walking?:boolean;
 jumping?:boolean;
 boss?:boolean;
 motion?:MonsterMotion;
 hurt?:boolean;
 evading?:boolean;
 avatar?:AvatarAppearance|null;
};
export const CinematicSprite=memo(function CinematicSprite({kind,attack,walking=false,jumping=false,boss=false,motion='idle',hurt=false,evading=false,avatar}:Props){
 const hero=kind==='hero';
 const expansion=EXPANSION_SPRITES[kind],regionalRow=REGION_MONSTER_ROWS[kind];
 if(!hero&&!expansion&&!regionalRow&&!FOREST_SPRITE_POSITION[kind])return <CombatSprite kind={kind} boss={boss}/>;
 const floating=FLOATING.has(kind);
 const row=expansion?.row??regionalRow??FOREST_ROWS[kind]??'0%';
 const heroPhase=hurt?'hurt':evading?'evade':attack==='basic'?'slash':attack==='skill'?'cast':jumping?'jump':walking?'walk':'idle';
 const phase=hero?heroPhase:motion;
 if(hero&&avatar)return <span className="combat-sprite cinematic-sprite motion-v2 cinematic-hero" data-motion={phase} aria-hidden="true">
  <AvatarCharacter appearance={avatar} motion={heroPhase}/>
 </span>;
 let source:string,size:string,position:string;
 if(hero){
  source=phase==='walk'||phase==='evade'?CINEMATIC_ART.heroWalk:phase==='slash'?CINEMATIC_ART.heroAttack:CINEMATIC_ART.hero;
  size='300% 200%';position=phase==='cast'?'100% 100%':'0% 0%';
 }else if(expansion||regionalRow||motion!=='idle'||floating){
  source=expansion?.src||(regionalRow?CINEMATIC_ART.otherMonsters:CINEMATIC_ART.monsterMotion);
  size=expansion?.singlePose?'100% 400%':regionalRow?'400% 800%':'400% 400%';
  const column=expansion?.singlePose?'0%':motion==='windup'?'66.666667%':motion==='strike'?'100%':'0%';
  position=column+' '+row;
 }else{
  source=CINEMATIC_ART.monsters;size='200% 200%';position=FOREST_SPRITE_POSITION[kind];
 }
 const spriteClass=['combat-sprite','cinematic-sprite','motion-v2','cinematic-'+kind,hurt?'motion-hurt':'',floating?'motion-floating':''].join(' ');
 return <span aria-hidden="true" data-motion={phase} data-kind={kind} className={spriteClass} style={{'--motion-row':row} as CSSProperties}>
  <i className="motion-ground-shadow"/>
  <span className="cinematic-frames" style={{backgroundImage:'url("'+source+'")',backgroundSize:size,backgroundPosition:position}}/>
  {(phase==='walk'||phase==='evade')&&!floating&&<i className="motion-dust"/>}
 </span>;
});
