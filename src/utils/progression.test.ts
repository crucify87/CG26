import assert from 'node:assert/strict';
import {test} from 'node:test';
import {awardHunterXp,hunterCombatStats,hunterProgress,migrateHunterXp,monsterExperience,xpAtLevel} from './progression';
import {combatStep,createCombat} from './combat';
import {HUNTING_ZONES} from '../data/voxeraData';
import type {EquipmentIds,VoxeraState} from '../types/voxera';
const ids:EquipmentIds={weapon:'starter_sword',armor:'starter_armor',helmet:null,shield:null,boots:null,belt:null,ring1:null,ring2:null,necklace:null};
test('경험치 경계에서 레벨·다음 필요량·잔여 경험치를 정확히 계산',()=>{
 for(const level of [1,2,3,10,30,31,100,10000]){const xp=xpAtLevel(level);const p=hunterProgress(xp);assert.equal(p.level,level);assert.equal(p.xpInLevel,0);assert.equal(p.xpToNext,100+80*(level-1));assert.equal(hunterProgress(xp+p.xpToNext-1).level,level);assert.equal(hunterProgress(xp+p.xpToNext).level,level+1);}
});
test('초급 던전 반복 사냥으로도 30레벨을 넘고 보상은 여러 레벨을 한 번에 올린다',()=>{
 let state={hunterXp:0,points:500,gameCoins:3200} as VoxeraState;for(let i=0;i<1000;i++)state=awardHunterXp(state,monsterExperience(1));
 assert.ok(hunterProgress(state.hunterXp).level>30);assert.equal(state.points,500);assert.equal(state.gameCoins,3200);
 const big=awardHunterXp(state,100000);assert.ok(hunterProgress(big.hunterXp).level>hunterProgress(state.hunterXp).level+1);assert.equal(big.hunterXp,147000);
});
test('저장된 총 경험치를 유지하고 기존 처치 기록은 한 번만 이전',()=>{
 const migrated=migrateHunterXp({kills:10});assert.equal(migrated,470);assert.equal(migrateHunterXp({kills:10,hunterXp:migrated}),470);assert.equal(migrateHunterXp({kills:100,hunterXp:0}),0);assert.equal(migrateHunterXp({kills:2,hunterXp:-1}),0);
 const state={hunterXp:282,kills:6} as VoxeraState;const restored=migrateHunterXp(JSON.parse(JSON.stringify(state)));assert.equal(restored,282);assert.equal(hunterProgress(restored).level,3);
});
test('몹 레벨별 경험치 및 보스 4배 보상을 보장하며 잘못된 보상을 차단',()=>{
 assert.ok(monsterExperience(30)>monsterExperience(1));assert.equal(monsterExperience(12,true),monsterExperience(12)*4);
 const state={hunterXp:100} as VoxeraState;for(const xp of [0,-1,NaN,Infinity,1.5])assert.equal(awardHunterXp(state,xp),state);
 for(const xp of [NaN,Infinity,-1])assert.equal(hunterProgress(xp).level,1);
});
test('레벨 성장과 장비 능력치를 합산하고 치명타는 상한을 지킨다',()=>{
 const base=hunterCombatStats(ids,0),grown=hunterCombatStats(ids,xpAtLevel(40));assert.equal(grown.atk,base.atk+117);assert.equal(grown.def,base.def+39);assert.equal(grown.maxHp,668);assert.equal(grown.maxMp,256);assert.ok(hunterCombatStats(ids,xpAtLevel(1000)).crit<=75);
});
test('전투 중 레벨업은 웨이브·시간·적 상태를 보존하고 최대치 증가분만 회복',()=>{
 const base=hunterCombatStats(ids,0),grown=hunterCombatStats(ids,100);let battle=createCombat(HUNTING_ZONES[0],2,base);battle=combatStep(battle,{type:'start'},base);battle.hero.hp=100;battle.hero.mp=40;
 const next=combatStep(battle,{type:'tick'},grown);assert.equal(next.wave,2);assert.equal(next.clock,125);assert.equal(next.hero.hp,112);assert.equal(next.hero.mp,44);assert.equal(next.hero.maxHp,212);assert.equal(next.hero.maxMp,104);assert.deepEqual(next.enemies,battle.enemies);
 const again=combatStep(next,{type:'tick'},grown);assert.equal(again.hero.hp,112);assert.equal(again.hero.mp,44);
});
test('고레벨 물약과 기본 공격 MP 회복은 새 최대치를 따르고 패배를 자동 부활시키지 않는다',()=>{
 const stats=hunterCombatStats(ids,xpAtLevel(40));let battle=createCombat(HUNTING_ZONES[0],1,stats);battle=combatStep(battle,{type:'start'},stats);battle.hero.hp=stats.maxHp-10;battle.hero.mp=stats.maxMp-2;
 const healed=combatStep(battle,{type:'potion'},stats);assert.equal(healed.hero.hp,stats.maxHp);assert.equal(healed.hero.mp,stats.maxMp);assert.equal(combatStep(healed,{type:'potion'},stats),healed);
 const dead={...battle,status:'defeated' as const,hero:{...battle.hero,hp:0}};const stronger=hunterCombatStats(ids,xpAtLevel(41));const next=combatStep(dead,{type:'tick'},stronger);assert.equal(next.status,'defeated');assert.equal(next.hero.hp,0);
});
test('던전 전환·웨이브 재시작은 같은 성장 스탯으로 시작',()=>{
 const stats=hunterCombatStats(ids,xpAtLevel(50));for(const zone of HUNTING_ZONES){const battle=createCombat(zone,1,stats);assert.equal(battle.hero.maxHp,stats.maxHp);assert.equal(battle.hero.maxMp,stats.maxMp);assert.equal(battle.hero.hp,stats.maxHp);}
});
