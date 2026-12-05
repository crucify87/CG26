import {memo} from 'react';
import {DUNGEON_THEMES} from '../data/dungeonThemes';
export const DungeonAtmosphere=memo(function DungeonAtmosphere({zoneId}:{zoneId:number}){
 const theme=DUNGEON_THEMES[zoneId];
 return <div className={'dungeon-atmosphere atmosphere-'+theme.particle} aria-hidden="true"><div className="dungeon-vignette"/><div className="dungeon-light"/>{Array.from({length:10},(_,i)=><i className="ambient-mote" key={i} style={{left:(7+i*29%87)+'%',top:(12+i*17%80)+'%',animationDelay:-i*.7+'s',animationDuration:6+i%4+'s'}}/>)}<div className="dungeon-ground-haze"/></div>;
});
