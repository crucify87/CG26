import type {CSSProperties} from 'react';
import type {AnimalKind,AnimalPose} from '../utils/sportsCharacterMotion';
import './animal-athlete.css';
const ROW:Record<AnimalKind,string>={fox:'0%',bear:'33.333333%',cat:'66.666667%',penguin:'100%'};
const COL:Record<AnimalPose,string>={idle:'0%',walk:'14.285714%',guard:'57.142857%',windup:'71.428571%',throw:'85.714286%',swing:'71.428571%'};
export function AnimalAthlete({kind,pose,facing}:{kind:AnimalKind;pose:AnimalPose;facing:number}){
 return <span className={'animal-athlete animal-'+kind+' animal-pose-'+pose} data-animal={kind} data-pose={pose} aria-hidden="true" style={{'--animal-row':ROW[kind],'--animal-facing':facing} as CSSProperties}><span className="animal-facing"><span className="animal-frames" style={{backgroundPosition:COL[pose]+' '+ROW[kind]}}/></span></span>;
}
