import {COMBAT_SKILLS} from '../data/combatSkills';
import {distance,FIELD} from './combat';
import type {CombatAction,CombatState,Position} from './combat';
import {enemyAttackProfile} from './enemyAttacks';
export type AutoDecision={action:CombatAction;reason:string};
function route(s:CombatState,goal:(p:Position)=>boolean){
 const enemies=s.enemies.filter(e=>e.hp>0),queue:Array<Position&{first:Position|null}>=[{x:s.hero.x,y:s.hero.y,first:null}],seen=new Set([s.hero.x+','+s.hero.y]);
 for(let index=0;index<queue.length;index++){const p=queue[index];if(p.first&&goal(p))return p.first;
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const q={x:p.x+dx,y:p.y+dy},key=q.x+','+q.y;if(q.x<0||q.x>=FIELD.width||q.y<0||q.y>=FIELD.height||seen.has(key)||enemies.some(e=>e.x===q.x&&e.y===q.y))continue;seen.add(key);queue.push({...q,first:p.first||{x:dx,y:dy}});}
 }return null;
}
export function autoCombatDecision(s:CombatState):AutoDecision|null{
 if(s.status!=='fighting')return null;
 const enemies=s.enemies.filter(e=>e.hp>0);if(!enemies.length)return null;
 const available=(id:typeof COMBAT_SKILLS[number]['id'])=>{const skill=COMBAT_SKILLS.find(x=>x.id===id)!;return s.clock>=s.cooldown&&s.clock>=(s.skillReady[id]||0)&&s.hero.mp>=skill.cost;};
 const cast=(skillId:typeof COMBAT_SKILLS[number]['id'],reason:string):AutoDecision=>({action:{type:'cast',skillId},reason});
 if(s.hero.hp/s.hero.maxHp<.28&&s.potions>0)return {action:{type:'potion'},reason:'위험한 체력: 회복 물약 사용'};
 const warnings=enemies.filter(e=>e.warning);const safe=(p:Position)=>warnings.every(e=>distance(e,p)>enemyAttackProfile(e).range);
 if(!safe(s.hero)&&s.clock>=s.moveAt){const escape=route(s,safe);if(escape)return {action:{type:'move',dx:escape.x,dy:escape.y},reason:'공격 예고 범위 밖으로 회피'};if(s.shieldUntil<=s.clock&&available('guard'))return cast('guard','퇴로가 없어 수호 장벽 사용');}
 if(s.hero.hp/s.hero.maxHp<.5&&available('heal'))return cast('heal','체력이 낮아 치유의 빛 사용');
 if(s.hero.hp/s.hero.maxHp<.65&&s.hero.mp<18&&s.potions>0)return {action:{type:'potion'},reason:'체력과 MP를 함께 회복'};
 const nearby=enemies.filter(e=>distance(e,s.hero)<=3.3),closest=[...enemies].sort((a,b)=>distance(a,s.hero)-distance(b,s.hero))[0];
 if(nearby.some(e=>e.info.boss)&&s.hero.hp/s.hero.maxHp<.7&&s.shieldUntil<=s.clock&&available('guard'))return cast('guard','보스와 교전 중: 피해 감소');
 if(nearby.length>=2&&available('nova'))return cast('nova','적이 몰려 회전 참격 사용');
 if(nearby.length>=2&&nearby.some(e=>(e.slowUntil||0)<=s.clock)&&available('frost'))return cast('frost','서리 파동으로 접근 속도 억제');
 if(distance(closest,s.hero)<=5&&available('fire'))return cast('fire','가까운 적에게 화염창 사용');
 if(distance(closest,s.hero)<=1.5&&s.clock>=s.cooldown)return {action:{type:'attack',skill:false},reason:'기본 공격으로 피해를 주고 MP 회복'};
 if(distance(closest,s.hero)>1.5&&s.clock>=s.moveAt){const step=route(s,p=>safe(p)&&distance(p,closest)<=1.5);if(step)return {action:{type:'move',dx:step.x,dy:step.y},reason:'가까운 적을 향해 이동'};}
 return null;
}
