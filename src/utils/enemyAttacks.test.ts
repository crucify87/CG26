import assert from 'node:assert/strict';
import {test} from 'node:test';
import {enemyAttackProfile,enemyAttackCells,enemyAttackArea,attackAreaContains,enemyThreatens} from './enemyAttacks';
import {combatStep,createCombat} from './combat';
import {HUNTING_ZONES} from '../data/voxeraData';
import {HUNT_STAGES} from './huntWaves';
const stats={atk:30,def:0,crit:0};
function bossBattle(){let s=createCombat(HUNTING_ZONES[0],3);s=combatStep(s,{type:'start'},stats);s.hero.x=4;s.hero.y=1;s.enemies=s.enemies.filter(e=>e.info.boss);s.enemies[0]={...s.enemies[0],x:6,y:1,nextAction:0,warning:false};return s;}
test('지역 보스마다 다른 공격명·범위와 일반 몬스터의 기존 사거리 유지',()=>{
 const names=new Set<string>();for(const zone of HUNTING_ZONES){const battle=createCombat(zone,HUNT_STAGES[zone.id].waves);const boss=battle.enemies.find(e=>e.info.boss)!;const p=enemyAttackProfile(boss);names.add(p.name);assert.ok(p.range>1.5);assert.equal(p.windup,1100);assert.equal(p.enraged,false);const regular=battle.enemies.find(e=>!e.info.boss)!;assert.ok(enemyAttackProfile(regular).range>=1.5);}assert.equal(names.size,HUNTING_ZONES.length);
});
test('보스가 광역 범위에 들어온 플레이어에게 충분한 예고 후 공격',()=>{
 const start=bossBattle();let s=combatStep(start,{type:'tick'},stats);assert.equal(s.enemies[0].warning,true);assert.equal(s.hero.hp,200);assert.equal(s.enemies[0].nextAction-s.clock,1100);
 for(let i=0;i<8;i++)s=combatStep(s,{type:'tick'},stats);assert.equal(s.hero.hp,200);s=combatStep(s,{type:'tick'},stats);assert.ok(s.hero.hp<200);
});
test('광역 예고 범위 밖으로 이동하면 보스 공격을 회피',()=>{
 let s=bossBattle();s=combatStep(s,{type:'tick'},stats);s=combatStep(s,{type:'move',dx:-1,dy:0},stats);for(let i=0;i<9;i++)s=combatStep(s,{type:'tick'},stats);assert.equal(s.hero.hp,200);assert.equal(s.enemies[0].warning,false);
});
test('보스 체력 35% 이하는 격노로 공격력과 다음 공격 빈도 상승',()=>{
 const normal=bossBattle();normal.enemies[0].warning=true;const enraged=bossBattle();enraged.enemies[0].warning=true;enraged.enemies[0].hp=Math.floor(enraged.enemies[0].maxHp*.35);
 assert.equal(enemyAttackProfile(enraged.enemies[0]).enraged,true);const a=combatStep(normal,{type:'tick'},stats),b=combatStep(enraged,{type:'tick'},stats);assert.ok(b.hero.hp<a.hero.hp);assert.ok(b.enemies[0].nextAction<a.enemies[0].nextAction);enraged.enemies[0].hp=0;assert.equal(enemyAttackProfile(enraged.enemies[0]).enraged,false);
});
test('일시정지 중에는 보스의 공격 예고 시간이 흐르지 않는다',()=>{
 let s=combatStep(bossBattle(),{type:'tick'},stats);s=combatStep(s,{type:'pause'},stats);const next=combatStep(s,{type:'tick'},stats);assert.equal(next,s);assert.equal(next.enemies[0].warning,true);
});

test('보스는 원형·직선·고리·지점 폭발을 순환하고 예고 칸과 피격 칸이 같다',()=>{
 const enemy=bossBattle().enemies[0];
 const patterns=new Set<string>();
 for(let cycle=0;cycle<4;cycle++){
  const attacker={...enemy,x:4,y:3,attackCycle:cycle};
  patterns.add(enemyAttackProfile(attacker).pattern);
  const cells=enemyAttackCells(attacker,{x:6,y:3});
  const warned={...attacker,warningCells:cells};
  for(let y=0;y<7;y++)for(let x=0;x<9;x++){
   assert.equal(enemyThreatens(warned,{x,y}),cells.some(cell=>cell.x===x&&cell.y===y));
  }
  if(cycle===2){assert.equal(enemyThreatens(warned,{x:4,y:3}),false);assert.equal(enemyThreatens(warned,{x:6,y:3}),true);}
 }
 assert.equal(patterns.size,4);
});

test('원거리 지점 공격은 예고한 위치에 고정되고 회피한 캐릭터를 추적하지 않는다',()=>{
 let s=createCombat(HUNTING_ZONES[9],1);
 s={...s,status:'fighting',hero:{...s.hero,x:2,y:3},
  enemies:[{...s.enemies[2],x:5,y:3,nextAction:0}]};
 s=combatStep(s,{type:'tick'},stats);
 assert.equal(enemyAttackProfile(s.enemies[0]).pattern,'target');
 const cells=s.enemies[0].warningCells;
 s=combatStep(s,{type:'move',dx:0,dy:-1},stats);
 s=combatStep(s,{type:'tick'},stats);
 s=combatStep(s,{type:'move',dx:0,dy:-1},stats);
 assert.deepEqual(s.enemies[0].warningCells,cells);
 for(let tick=0;tick<9;tick++)s=combatStep(s,{type:'tick'},stats);
 assert.equal(s.hero.hp,200);
 assert.equal(s.enemies[0].attackCycle,1);
});

test('횡스크롤 공격은 소수 좌표의 원·고리·직선 궤적으로 판정한다',()=>{
 const enemy={...bossBattle().enemies[0],x:10.3,y:6.7};
 const circle=enemyAttackArea(enemy,{x:12,y:6.7});
 assert.equal(attackAreaContains(circle,{x:12.29,y:6.7}),true);
 assert.equal(attackAreaContains(circle,{x:12.31,y:6.7}),false);
 const ring=enemyAttackArea({...enemy,attackCycle:2},{x:12,y:6.7});
 assert.equal(attackAreaContains(ring,{x:10.3,y:6.7}),false);
 const line=enemyAttackArea({...enemy,attackCycle:1},{x:12,y:6.7});
 assert.equal(attackAreaContains(line,{x:11.4,y:7.29}),true);
 assert.equal(attackAreaContains(line,{x:11.4,y:7.31}),false);
 const target=enemyAttackArea({...enemy,attackCycle:3},{x:12.2,y:5.9});
 assert.equal(target.x,12.2);
 assert.equal(enemyThreatens({...enemy,warningArea:target},{x:12.2,y:5.9}),true);
});
