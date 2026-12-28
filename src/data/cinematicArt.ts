import {EXPANSION_ZONES} from './huntExpansion';
import {dungeonChallenge} from './huntEndgame';

export const CINEMATIC_ART={otherMonsters:'/hunting/cinematic/region-monsters-v2.webp',ice:'/hunting/cinematic/frost-arena-v2.webp',arena:'/hunting/cinematic/neon-arena-v2.webp',volcano:'/hunting/cinematic/ember-arena-v2.webp',heroWalk:'/hunting/cinematic/rabbit-walk-v2.webp',heroAttack:'/hunting/cinematic/rabbit-attack-v2.webp',monsterMotion:'/hunting/cinematic/forest-monster-motion-v2.webp',hero:'/hunting/cinematic/rabbit-atlas-v1.webp',monsters:'/hunting/cinematic/forest-monsters-v1.webp',forest:'/hunting/cinematic/forest-arena-v1.webp'} as const;
export const FOREST_SPRITE_POSITION:Record<string,string>={slime:'0% 0%',wolf:'100% 0%',bat:'0% 100%',golem:'100% 100%'};

export const REGION_MONSTER_ROWS:Record<string,string>={yeti:'0%',wisp:'14.285714%',knight:'28.571429%',robot:'42.857143%',spider:'57.142857%',lava:'71.428571%',dragon:'85.714286%',imp:'100%'};
export const CINEMATIC_BACKGROUNDS:Record<number,string>={
 0:CINEMATIC_ART.forest,1:CINEMATIC_ART.ice,2:CINEMATIC_ART.arena,3:CINEMATIC_ART.volcano,
 ...Object.fromEntries(EXPANSION_ZONES.map(({zone})=>[zone.id,zone.img])),
};
export const EXPANSION_SPRITES:Record<string,{src:string;row:string;singlePose:boolean}>=Object.fromEntries(
 EXPANSION_ZONES.flatMap(({region,atlas,zone})=>region.enemies.map(([kind],i)=>[kind,{
  src:atlas,row:(i/3*100)+'%',singlePose:dungeonChallenge(zone.id)>0,
 }]))
);
export const HUNT_LIGHTS=['#9ed58b','#9bdcff','#b9a4ff','#ffab70',...EXPANSION_ZONES.map(({region})=>region.light)];

export function huntAssets(zoneId:number){
 const expansion=EXPANSION_ZONES.find(({zone})=>zone.id===zoneId);
 const art=CINEMATIC_ART;
 const monsters=expansion?[expansion.atlas]:zoneId===0?[art.monsters,art.monsterMotion]:
  zoneId===1?[art.monsters,art.monsterMotion,art.otherMonsters]:[art.otherMonsters];
 return [art.hero,art.heroWalk,art.heroAttack,CINEMATIC_BACKGROUNDS[zoneId],...monsters];
}
