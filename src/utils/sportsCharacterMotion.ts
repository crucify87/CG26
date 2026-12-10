export type AnimalPose='idle'|'walk'|'guard'|'windup'|'throw'|'swing';
export type AnimalKind='fox'|'bear'|'cat'|'penguin';
export const ANIMAL_ROSTER:AnimalKind[]=['fox','bear','cat','penguin'];
export function sportsAnimalPose({running,moved,sport,phase,phaseAge=0,action=false,keeper=false}:{running:boolean;moved:boolean;sport:string;phase?:string;phaseAge?:number;action?:boolean;keeper?:boolean}):AnimalPose{
 if(!running)return 'idle';
 if(sport==='baseball'&&phase==='windup')return 'windup';
 if(sport==='baseball'&&phase==='pitch'&&phaseAge<.48)return 'throw';
 if(sport==='tennis'&&action)return 'swing';
 if(moved)return 'walk';
 return keeper||sport==='soccer'||sport==='basketball'||sport==='tennis'?'guard':'idle';
}
