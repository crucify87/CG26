import type {HuntingZone} from '../types/voxera';
import type {HuntDifficulty} from '../data/huntDifficulty';
import {combatStep,createCombat,distance,type CombatAction,type CombatState,type CombatStats,type Enemy} from './combat';
import {HUNT_STAGES} from './huntWaves';
import {dungeonChallenge} from '../data/huntEndgame';
import {COMBAT_SKILLS,type CombatSkillId} from '../data/combatSkills';
import {enemyThreatens} from './enemyAttacks';

export const DEFAULT_HUNT_MODE='side' as const;
export const SIDE_WORLD={width:36,height:9,view:14,gravity:23,speed:4.5,jump:9.5};
export type SidePlatform={x:number;y:number;width:number;height:number;kind:'ground'|'ledge'|'crate'};
export type SideTrap={x:number;width:number;kind:'spikes'|'pulse';phase:number;recovery?:number};
export function sideTerrain(zoneId:number){
 const offset=(zoneId%3)*.5;
 const platforms:SidePlatform[]=[
  {x:0,y:7,width:15,height:2,kind:'ground'},
  {x:17,y:7,width:19,height:2,kind:'ground'},
  {x:5+offset,y:6,width:1.2,height:1,kind:'crate'},
  {x:9,y:5.4,width:3.1,height:.45,kind:'ledge'},
  {x:13,y:4.4,width:3,height:.45,kind:'ledge'},
  {x:17,y:5.4,width:3,height:.45,kind:'ledge'},
  {x:22,y:6,width:1.2,height:1,kind:'crate'},
  {x:25,y:5.3,width:3.2,height:.45,kind:'ledge'},
  {x:30,y:4.3,width:3,height:.45,kind:'ledge'},
 ];
 const traps:SideTrap[]=[
  {x:7+offset,width:1.2,kind:'spikes',phase:0},
  {x:19.8,width:1.4,kind:'pulse',phase:zoneId*230},
  {x:27.8,width:1.3,kind:'spikes',phase:0},
  {x:32.8,width:1.3,kind:'pulse',phase:zoneId*410},
 ];
 const challenge=dungeonChallenge(zoneId);
 if(challenge>=4)traps.push({x:11.6,width:1.15,kind:'pulse',phase:1300+zoneId*170});
 if(challenge>=8)traps.push({x:29.9,width:1.2,kind:'pulse',phase:1400+zoneId*210});
 for(const trap of traps)if(trap.kind==='pulse')trap.recovery=1300-challenge*50;
 return {platforms,traps};
}
export function trapPhase(trap:SideTrap,clock:number):'idle'|'warning'|'active'{
 if(trap.kind==='spikes')return 'active';
 const cycle=(clock+trap.phase)%2600,recovery=trap.recovery??1300;
 return cycle>=recovery?'active':cycle>=recovery-400?'warning':'idle';
}
export function trapActive(trap:SideTrap,clock:number){
 return trapPhase(trap,clock)==='active';
}
export function trapBounds(trap:SideTrap){
 const height=trap.kind==='spikes'?.65:1.7;
 return {x:trap.x,y:7-height,width:trap.width,height};
}
export function trapTouches(trap:SideTrap,hero:{x:number;y:number},clock:number){
 const bounds=trapBounds(trap);
 return trapActive(trap,clock)&&hero.x+.3>bounds.x&&hero.x-.3<bounds.x+bounds.width&&
  hero.y>bounds.y&&hero.y-1.05<bounds.y+bounds.height;
}
export function createSideCombat(zone:HuntingZone,wave:number,stats:CombatStats,difficulty:HuntDifficulty):CombatState{
 const battle=createCombat(zone,wave,stats,difficulty);
 return {...battle,hero:{...battle.hero,x:2,y:7},
  enemies:battle.enemies.map((enemy,i)=>{
   let x=enemy.info.boss?33.7:8+i*24/Math.max(1,battle.enemies.length-1);
   if(x>14.7&&x<17.3)x+=3;
   const support=sideTerrain(zone.id).platforms.find(platform=>platform.kind==='crate'&&x>=platform.x&&x<=platform.x+platform.width);
   return {...enemy,x,y:support?.y??7};
  }),
  side:{zoneId:zone.id,velocityY:0,grounded:true,jumpHeld:false,tickRemainder:0,hazardReady:0,facing:1},
  log:['좌우로 이동하고 점프로 장애물과 함정을 넘어가세요. J로 공격합니다.']};
}

export function sideExitDestination(battle:CombatState,axis:number):'town'|'next'|null{
 if(!battle.side||!['fighting','victory'].includes(battle.status)||battle.hero.y<6)return null;
 if(axis<0&&battle.hero.x<=.5)return 'town';
 if(axis>0&&battle.hero.x>=SIDE_WORLD.width-.5&&battle.status==='victory'){
  return battle.wave===HUNT_STAGES[battle.side.zoneId].waves?'town':'next';
 }
 return null;
}

// Feet positions and swept collisions keep narrow ledges solid at low frame rates.
function moveBody(x:number,y:number,velocityY:number,axis:number,dt:number,platforms:SidePlatform[]){
 const radius=.3,height=1.05;
 let nextX=Math.max(radius,Math.min(SIDE_WORLD.width-radius,x+axis*SIDE_WORLD.speed*dt));
 for(const platform of platforms){
  if(platform.kind==='ledge'||y<=platform.y+.02||y-height>=platform.y+platform.height)continue;
  const overlaps=nextX+radius>platform.x&&nextX-radius<platform.x+platform.width;
  if(!overlaps)continue;
  if(axis>0&&x<platform.x+platform.width/2)nextX=platform.x-radius;
  else if(axis<0&&x>=platform.x+platform.width/2)nextX=platform.x+platform.width+radius;
 }
 let vy=velocityY+SIDE_WORLD.gravity*dt;
 let nextY=y+vy*dt,grounded=false;
 for(const platform of platforms){
  if(nextX+radius<=platform.x||nextX-radius>=platform.x+platform.width)continue;
  if(vy>=0&&y<=platform.y+.02&&nextY>=platform.y){
   nextY=platform.y;vy=0;grounded=true;
  }else if(platform.kind!=='ledge'&&vy<0&&y-height>=platform.y+platform.height&&nextY-height<platform.y+platform.height){
   nextY=platform.y+platform.height+height;vy=0;
  }
 }
 return {x:nextX,y:nextY,velocityY:vy,grounded};
}

function hazardHit(battle:CombatState,fall:boolean,kind?:SideTrap['kind']):CombatState{
 const side=battle.side!;
 if(!fall&&battle.clock<side.hazardReady)return battle;
 const amount=Math.max(1,Math.round(battle.hero.maxHp*(fall?.2:.12)*(battle.shieldUntil>battle.clock?.4:1)));
 const hero={...battle.hero,hp:Math.max(0,battle.hero.hp-amount),...(fall?{x:2,y:7}:{})};
 const label=kind==='pulse'?'분출 함정':'가시 함정';
 const text=fall?'낭떠러지에 떨어졌습니다. 입구로 복귀합니다.':label+' 피해 -'+amount+' HP! 점프로 넘어가세요.';
 return {...battle,hero,status:hero.hp===0?'defeated':battle.status,sequence:battle.sequence+1,
  side:{...side,velocityY:fall?0:side.velocityY,velocityX:fall?0:side.velocityX,grounded:fall||side.grounded,hazardReady:battle.clock+1000},
  effects:[...battle.effects,{id:battle.sequence+1,x:hero.x,y:hero.y,text:(fall?'추락':label)+' -'+amount,type:'hurt',at:battle.clock}],
  log:[text,...battle.log].slice(0,4)};
}

export type SideAutoDecision={axis:number;jump:boolean;action?:CombatAction;reason:string};

// Side-scroll controls must follow the continuous terrain, not the classic integer-grid route.
// Keep jump held in the air and release once on landing so a later obstacle can trigger a new one.
function navigationJump(battle:CombatState,axis:number,targetY:number){
 const side=battle.side!;
 if(!side.grounded)return side.jumpHeld;
 if(side.jumpHeld)return false;
 const hero=battle.hero,x=hero.x,look=x+axis*1.15;
 if(targetY<hero.y-1.25&&Math.abs(axis)<.1)return true;
 if(!axis)return false;
 const {platforms,traps}=sideTerrain(side.zoneId);
 const obstacle=platforms.some(p=>p.kind==='crate'&&p.y<hero.y-.15&&look+.3>=p.x&&look-.3<=p.x+p.width);
 const trap=hero.y>6.35&&traps.some(t=>look+.35>=t.x&&look-.35<=t.x+t.width);
 const pit=hero.y>6.3&&(axis>0?x>=13.65&&x<15.2:x<=18.35&&x>16.8);
 return obstacle||trap||pit;
}
export function sideAutoDecision(battle:CombatState):SideAutoDecision{
 const side=battle.side;
 const idle={axis:0,jump:false,reason:'자동 사냥 대기'};
 if(!side||side.exit||!['fighting','victory'].includes(battle.status))return idle;
 if(battle.status==='victory')return {axis:1,jump:navigationJump(battle,1,7),reason:'웨이브 완료 · 오른쪽 출구로 이동'};
 const enemies=battle.enemies.filter(e=>e.hp>0).sort((a,b)=>distance(a,battle.hero)-distance(b,battle.hero));
 const target=enemies[0];if(!target)return idle;
 const hero=battle.hero,hp=hero.hp/hero.maxHp;
 const can=(id:CombatSkillId)=>{const skill=COMBAT_SKILLS.find(x=>x.id===id)!;return battle.clock>=battle.cooldown&&battle.clock>=(battle.skillReady[id]||0)&&hero.mp>=skill.cost;};
 const cast=(skillId:CombatSkillId,reason:string):SideAutoDecision=>({axis:0,jump:!side.grounded&&side.jumpHeld,action:{type:'cast',skillId},reason});
 if(hp<.30&&battle.potions>0)return {axis:0,jump:!side.grounded&&side.jumpHeld,action:{type:'potion'},reason:'체력 회복 물약'};
 if(hp<.58&&can('heal'))return cast('heal','치유의 빛');
 const groundTrap=dungeonChallenge(side.zoneId)>0&&sideTerrain(side.zoneId).traps.find(trap=>trapTouches(trap,hero,battle.clock));
 if(groundTrap){
  const axis=Math.sign(hero.x-(groundTrap.x+groundTrap.width/2))||1;
  return {axis,jump:side.grounded?!side.jumpHeld:side.jumpHeld,reason:'작동 중인 함정에서 이탈'};
 }
 const range=distance(target,hero),near=enemies.filter(e=>distance(e,hero)<=3.3);
 const threatened=enemies.some(e=>e.warning&&enemyThreatens(e,hero));
 if((threatened||target.info.boss||near.length>2)&&battle.shieldUntil<=battle.clock&&hp<.88&&can('guard'))return cast('guard','수호 장벽으로 피해 감소');
 if(near.length>=2&&can('nova'))return cast('nova','회전 참격으로 다수 공격');
 if(near.length>=2&&near.some(e=>(e.slowUntil||0)<=battle.clock)&&can('frost'))return cast('frost','서리 파동으로 적 둔화');
 if(range<=5&&can('fire'))return cast('fire','화염창 공격');
 if(range<=1.5&&battle.clock>=battle.cooldown)return {axis:0,jump:!side.grounded&&side.jumpHeld,action:{type:'attack',skill:false},reason:'기본 공격 · MP 회복'};
 if(hp<.7&&hero.mp<18&&battle.potions>0)return {axis:0,jump:!side.grounded&&side.jumpHeld,action:{type:'potion'},reason:'체력과 MP 회복'};
 // Close the horizontal distance, then jump for an enemy on a raised platform.
 // Never intentionally auto-exit via the left (town) portal during combat.
 const dx=target.x-hero.x;
 let axis=range>1.3&&Math.abs(dx)>.70?Math.sign(dx):0;
 if(hero.x<1.2&&axis<0)axis=0;
 const jump=navigationJump(battle,axis,target.y)||(!axis&&side.grounded&&!side.jumpHeld&&target.y<hero.y-1.1);
 return {axis,jump,reason:jump?'장애물·함정 도약':axis?'몹에게 접근':'공격 재사용 대기'};
}
export function sideCombatAction(previous:CombatState,action:CombatAction,stats:CombatStats){
 if(previous.side&&action.type==='pause'&&['fighting','victory'].includes(previous.status)){
  return {...previous,status:'paused' as const,side:{...previous.side,resumeVictory:previous.status==='victory',velocityX:0,jumpHeld:false,jumpBufferUntil:0}};
 }
 if(previous.side&&action.type==='start'&&previous.status==='paused'&&previous.side.resumeVictory){
  return {...previous,status:'victory' as const,side:{...previous.side,resumeVictory:false}};
 }
 return combatStep(previous,action,stats);
}
// Payouts are external effects; the arena owns a per-wave set so repainting or
// re-observing an already defeated monster never grants a duplicate reward.
export function collectNewSideKills(battle:CombatState,paid:Set<number>):Enemy[]{
 const defeated=battle.enemies.filter(e=>e.hp===0&&!paid.has(e.id));
 for(const enemy of defeated)paid.add(enemy.id);
 return defeated;
}

export function advanceSideCombat(previous:CombatState,seconds:number,axis:number,jump:boolean,stats:CombatStats,automatic=false,roll:()=>number=()=>.5):CombatState{
 if(!['fighting','victory'].includes(previous.status)||!previous.side||previous.side.exit)return previous;
 let battle=previous;
 const {platforms,traps}=sideTerrain(previous.side.zoneId);
 let remaining=Math.max(0,Math.min(.25,seconds));
 while(remaining>1e-8&&['fighting','victory'].includes(battle.status)){
  const dt=Math.min(remaining,1/120);
  if(automatic){
   const decision=sideAutoDecision(battle);axis=decision.axis;jump=decision.jump;
   const action=decision.action;
   if(action){
    if(action.type==='attack'||action.type==='cast'){
     const target=battle.enemies.filter(e=>e.hp>0).sort((a,b)=>distance(a,battle.hero)-distance(b,battle.hero))[0];
     if(target)battle={...battle,side:{...battle.side!,facing:target.x<battle.hero.x?-1:1}};
     battle=combatStep(battle,{...action,roll:roll()},stats);
    }else battle=combatStep(battle,action,stats);
   }
  }
  const side={...battle.side!};
  const time=(side.simulationTime??0)+dt;
  side.simulationTime=time;
  if(side.grounded)side.lastGrounded=time;
  if(jump&&!side.jumpHeld)side.jumpBufferUntil=time+.12;
  if((side.jumpBufferUntil??0)>time&&(side.grounded||time-(side.lastGrounded??-1)<.09)){
   side.velocityY=-SIDE_WORLD.jump;side.grounded=false;side.lastGrounded=-1;side.jumpBufferUntil=0;
  }
  if(!jump&&side.jumpHeld&&side.velocityY<-4)side.velocityY=-4;
  side.jumpHeld=jump;
  const direction=Math.sign(axis);
  if(direction)side.facing=direction;
  const velocityX=side.velocityX??0;
  const target=direction*SIDE_WORLD.speed;
  const acceleration=side.grounded?26:direction?15:1.8;
  side.velocityX=velocityX+Math.max(-acceleration*dt,Math.min(acceleration*dt,target-velocityX));
  const moved=moveBody(battle.hero.x,battle.hero.y,side.velocityY,side.velocityX/SIDE_WORLD.speed,dt,platforms);
  if(Math.abs(moved.x-battle.hero.x)<.00001)side.velocityX=0;
  if(moved.grounded&&!side.grounded)side.landedAt=time;
  side.velocityY=moved.velocityY;side.grounded=moved.grounded;side.tickRemainder+=dt*1000;
  battle={...battle,hero:{...battle.hero,x:moved.x,y:moved.y},side,
   moveAt:direction?battle.clock+125:battle.moveAt,
   enemies:battle.enemies.map(enemy=>{
    if(enemy.hp===0)return enemy;
    const profileRange=enemy.info.boss?2.4:1.15;
    const distance=Math.abs(enemy.x-moved.x);
    const chasing=!enemy.warning&&distance>profileRange;
    const facing=Math.sign(moved.x-enemy.x);
    const slow=(enemy.slowUntil??0)>battle.clock?.5:1;
    const enemyAxis=chasing?facing*.5*slow:0;
    let velocityY=enemy.velocityY??0;
    const obstacle=platforms.some(platform=>platform.kind==='crate'&&
     Math.abs(platform.x+(facing<0?platform.width:0)-enemy.x)<1.1&&platform.y<enemy.y);
    const gap=facing>0?enemy.x>14.7&&enemy.x<15.3:enemy.x>16.7&&enemy.x<17.3;
    if(chasing&&Math.abs(velocityY)<.01&&(obstacle||gap))velocityY=-SIDE_WORLD.jump;
    const next=moveBody(enemy.x,enemy.y,velocityY,enemyAxis,dt,platforms);
    return {...enemy,x:next.x,y:next.y>9?7:next.y,velocityY:next.y>9?0:next.velocityY,
     movedAt:chasing?battle.clock:enemy.movedAt};
   })};
  if(moved.y>9){
   battle=battle.status==='victory'?{...battle,hero:{...battle.hero,x:2,y:7},side:{...battle.side!,velocityY:0,velocityX:0,grounded:true}}:hazardHit(battle,true);
  }
  else if(battle.status==='fighting'){
   const trap=traps.find(entry=>trapTouches(entry,battle.hero,battle.clock));
   if(trap)battle=hazardHit(battle,false,trap.kind);
  }
  if(battle.side!.tickRemainder>=125&&['fighting','victory'].includes(battle.status)){
   battle={...battle,side:{...battle.side!,tickRemainder:battle.side!.tickRemainder-125}};
   battle=battle.status==='fighting'?combatStep(battle,{type:'tick'},stats):{...battle,clock:battle.clock+125,effects:battle.effects.filter(effect=>battle.clock-effect.at<1200)};
  }
  const exit=sideExitDestination(battle,direction);
  if(exit)return {...battle,side:{...battle.side!,exit}};
  remaining-=dt;
 }
 return battle;
}
