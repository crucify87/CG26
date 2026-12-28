import {test} from 'node:test';
import assert from 'node:assert/strict';
import {HUNTING_ZONES} from '../data/voxeraData';
import {HUNT_DIFFICULTIES,type HuntDifficulty} from '../data/huntDifficulty';
import {HUNT_STAGES} from './huntWaves';
import {createCombat,combatStep} from './combat';
import {ENDGAME_START_ID} from '../data/huntEndgame';
import {sideTerrain,trapPhase} from './sideScrollCombat';

test('모든 던전의 일반 웨이브와 보스에 네 단계 난이도를 적용한다',()=>{
 for(const zone of HUNTING_ZONES){
  for(const wave of [1,HUNT_STAGES[zone.id].waves]){
   const low=createCombat(zone,wave);
   let previousHp=0;
   for(const difficulty of Object.keys(HUNT_DIFFICULTIES) as HuntDifficulty[]){
    const battle=createCombat(zone,wave,undefined,difficulty);
    const setting=HUNT_DIFFICULTIES[difficulty];
    assert.ok(battle.enemies[0].maxHp>previousHp);
    previousHp=battle.enemies[0].maxHp;
    assert.equal(battle.potions,setting.potions);
    assert.equal(battle.enemies[0].info.reward,Math.round(low.enemies[0].info.reward*setting.reward));
    assert.equal(battle.enemies[0].info.attack,Math.round(low.enemies[0].info.attack*setting.attack));
    assert.equal(battle.enemies.some(enemy=>enemy.info.boss),wave===HUNT_STAGES[zone.id].waves);
   }
  }
 }
});

test('하드코어 적의 공격이 더 강하고 경고 후 재공격이 빠르다',()=>{
 const stats={atk:20,def:0,crit:0};
 const fight=(difficulty:HuntDifficulty)=>{
  let s=createCombat(HUNTING_ZONES[0],1,stats,difficulty);
  s={...s,status:'fighting',enemies:[{...s.enemies[0],x:s.hero.x,y:s.hero.y,warning:true,nextAction:0}]};
  return combatStep(s,{type:'tick'},stats);
 };
 const low=fight('low'),hard=fight('hardcore');
 assert.ok(hard.hero.hp<low.hero.hp);
 assert.ok(hard.enemies[0].nextAction<low.enemies[0].nextAction);
});

test('Lv.110–200은 같은 난이도에서도 적과 함정이 차례로 강해진다',()=>{
 const stats={atk:350,def:100,crit:20,maxHp:1500};
 let previousZone=HUNTING_ZONES[ENDGAME_START_ID-1];
 let previousWindup=Infinity;
 for(const [index,zone] of HUNTING_ZONES.slice(ENDGAME_START_ID).entries()){
  const stage=HUNT_STAGES[zone.id];
  const lastStage=HUNT_STAGES[previousZone.id];
  assert.equal(stage.level,110+index*10);
  assert.ok(stage.waves>=lastStage.waves);
  assert.ok(stage.boss.maxHp>lastStage.boss.maxHp);
  assert.ok(stage.boss.attack>lastStage.boss.attack);
  assert.ok(zone.monsters[0].maxHp>previousZone.monsters[0].maxHp);
  assert.ok(zone.monsters[0].attack>previousZone.monsters[0].attack);
  const battle=createCombat(zone,stage.waves,stats,'medium');
  const boss={...battle.enemies[0],x:3,y:3,nextAction:0};
  const warning=combatStep({...battle,status:'fighting',enemies:[boss]},{type:'tick'},stats);
  const windup=warning.enemies[0].nextAction-warning.clock;
  assert.ok(windup<previousWindup);
  previousWindup=windup;
  const {traps}=sideTerrain(zone.id);
  const pulse=traps.find(trap=>trap.kind==='pulse')!;
  const startOfActive=(1300-(index+1)*50-pulse.phase%2600+2600)%2600;
  assert.equal(trapPhase(pulse,(startOfActive+2599)%2600),'warning');
  assert.equal(trapPhase(pulse,startOfActive),'active');
  assert.ok(traps.length>=sideTerrain(previousZone.id).traps.length);
  previousZone=zone;
 }
});
