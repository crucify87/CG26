import {memo} from 'react';import {CINEMATIC_ART,FOREST_SPRITE_POSITION} from '../data/cinematicArt';import {CombatSprite} from './CombatSprite';import type {MonsterInfo} from '../types/voxera';
export const CinematicSprite=memo(function CinematicSprite({kind,attack,walking=false,boss=false}:{kind:MonsterInfo['kind']|'hero';attack?:'basic'|'skill';walking?:boolean;boss?:boolean}){
 if(kind!=='hero'&&!FOREST_SPRITE_POSITION[kind])return <CombatSprite kind={kind} boss={boss}/>;
 return <span aria-hidden="true" className={'combat-sprite cinematic-sprite cinematic-'+kind+(walking&&!attack?' is-walking':'')+(attack?' cinematic-attack-'+attack:'')} style={{backgroundImage:'url("'+(kind==='hero'?CINEMATIC_ART.hero:CINEMATIC_ART.monsters)+'")',backgroundSize:kind==='hero'?'300% 200%':'200% 200%',backgroundPosition:kind==='hero'?(attack==='skill'?'100% 100%':attack==='basic'?'50% 100%':'0% 0%'):FOREST_SPRITE_POSITION[kind]}}/>;
});
