import {EXPANSION_ZONES} from '../data/huntExpansion';
const expandedAttacks=new Map<MonsterInfo['kind'],{name:string;range:number}>(EXPANSION_ZONES.map(({stage,region})=>[stage.boss.kind,{name:region.bossSkill,range:region.range}]));
import type {MonsterInfo} from '../types/voxera';
export type EnemyAttackArea={shape:'circle'|'ring'|'line'|'target';x:number;y:number;radius:number;inner:number;endX:number;endY:number};
type Attacker={info:MonsterInfo;hp:number;maxHp:number;attackCycle?:number;warningCells?:{x:number;y:number}[];warningArea?:EnemyAttackArea;x?:number;y?:number};
export function enemyAttackProfile(enemy:Attacker){
 const boss=!!enemy.info.boss;const enraged=boss&&enemy.hp>0&&enemy.hp<=enemy.maxHp*.35;
 const custom=expandedAttacks.get(enemy.info.kind);
 const names:Partial<Record<MonsterInfo['kind'],string>>={golem:'대지 강타',yeti:'서리 폭발',robot:'전자기 충격',dragon:'용염 폭발'};
 const ranges:Partial<Record<MonsterInfo['kind'],number>>={golem:2,yeti:2.3,robot:2.5,dragon:2.8};
 const ranged=enemy.info.kind.endsWith('_caster')||['wisp','robot','imp','jelly','rook','toadstool','orbeye','briarfae','hourglassowl'].includes(enemy.info.kind);
 const charging=enemy.info.kind.endsWith('_charge')||['wolf','jackal','sandworm','moray','mantis','comethare','thornhog','petalmantis','gearmouse'].includes(enemy.info.kind);
 const cycle=enemy.attackCycle??0;
 const pattern: 'circle'|'line'|'ring'|'target'=boss?(['circle','line','ring','target'] as const)[cycle%4]:ranged?'target':charging?'line':'circle';
 const baseName=boss?custom?.name||names[enemy.info.kind]||'광역 강타':'근접 강타';
 const name=pattern==='line'?(boss?'관통 파동':'돌진'):pattern==='ring'?'고리형 충격파':pattern==='target'?(boss?'추적 지점 폭발':'원거리 마력탄'):baseName;
 return {name,pattern,range:boss?custom?.range||ranges[enemy.info.kind]||2:ranged?4.5:charging?3:1.5,windup:boss?1100:ranged?1000:750,cooldown:enraged?650:875,multiplier:enraged?1.25:1,enraged};
}

export function enemyAttackCells(enemy:Attacker&{x:number;y:number},hero:{x:number;y:number},field={width:9,height:7}){
 const profile=enemyAttackProfile(enemy),cells:{x:number;y:number}[]=[];
 const dx=hero.x-enemy.x,dy=hero.y-enemy.y,length=Math.hypot(dx,dy)||1;
 for(let y=0;y<field.height;y++)for(let x=0;x<field.width;x++){
  const distance=Math.hypot(x-enemy.x,y-enemy.y);
  const along=((x-enemy.x)*dx+(y-enemy.y)*dy)/length;
  const across=Math.abs((x-enemy.x)*dy-(y-enemy.y)*dx)/length;
  const hit=profile.pattern==='target'?Math.hypot(x-hero.x,y-hero.y)<=1:
   profile.pattern==='line'?along>=0&&along<=profile.range+1&&across<=.6:
   profile.pattern==='ring'?distance>=1.5&&distance<=profile.range+1:distance<=profile.range;
  if(hit)cells.push({x,y});
 }
 return cells;
}

export function enemyThreatens(enemy:Attacker&{x:number;y:number},point:{x:number;y:number}){
 if(enemy.warningArea)return attackAreaContains(enemy.warningArea,point);
 if(enemy.warningCells)return enemy.warningCells.some(cell=>Math.abs(cell.x-point.x)<=.5&&Math.abs(cell.y-point.y)<=.5);
 return Math.hypot(enemy.x-point.x,enemy.y-point.y)<=enemyAttackProfile(enemy).range;
}

export function enemyAttackArea(enemy:Attacker&{x:number;y:number},hero:{x:number;y:number}):EnemyAttackArea{
 const profile=enemyAttackProfile(enemy);
 const dx=hero.x-enemy.x,dy=hero.y-enemy.y,length=Math.hypot(dx,dy)||1;
 const center=profile.pattern==='target'?hero:enemy;
 return {shape:profile.pattern,x:center.x,y:center.y,
  radius:profile.pattern==='target'?1:profile.pattern==='line'?.6:profile.range+(profile.pattern==='ring'?1:0),
  inner:profile.pattern==='ring'?1.5:0,
  endX:enemy.x+dx/length*(profile.range+1),endY:enemy.y+dy/length*(profile.range+1)};
}

export function attackAreaContains(area:EnemyAttackArea,point:{x:number;y:number}){
 if(area.shape==='line'){
  const dx=area.endX-area.x,dy=area.endY-area.y;
  const lengthSquared=dx*dx+dy*dy;
  const t=lengthSquared?Math.max(0,Math.min(1,((point.x-area.x)*dx+(point.y-area.y)*dy)/lengthSquared)):0;
  return Math.hypot(point.x-area.x-dx*t,point.y-area.y-dy*t)<=area.radius;
 }
 const distance=Math.hypot(point.x-area.x,point.y-area.y);
 return distance<=area.radius&&distance>=area.inner;
}
