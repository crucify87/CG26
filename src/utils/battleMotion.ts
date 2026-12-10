import type {Enemy} from './combat';
export type MonsterMotion='idle'|'walk'|'windup'|'strike';
export function enemyMotion(enemy:Enemy,clock:number):MonsterMotion{
 if(enemy.hp<=0)return 'idle';
 if(enemy.warning)return 'windup';
 if(enemy.attackAt!==undefined&&clock>=enemy.attackAt&&clock-enemy.attackAt<375)return 'strike';
 if(enemy.movedAt!==undefined&&clock>=enemy.movedAt&&clock-enemy.movedAt<(enemy.travelMs||450))return 'walk';
 return 'idle';
}
export function heroIsMoving(clock:number,moveAt:number){return moveAt>0&&clock>=moveAt-125&&clock<moveAt+100;}
