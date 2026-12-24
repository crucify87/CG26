import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {ALL_GEAR,HUNTING_ZONES} from '../data/voxeraData';
import {HUNT_STAGES} from './huntWaves';
import {equipItem,equipmentStats,migrateEquipment,STARTER_KIT} from './equipment';
import {applyGameSave,gameSave} from './cloudGame';
import {recoveryCompatibility} from './gameRecovery';
import {GearImage} from '../components/GearImage';
import type {VoxeraState} from '../types/voxera';
const id='reward_astral_bow';
test('compensation bow is a unique legendary bow with balanced stronger stats and authentic inventory art',()=>{
 const bow=ALL_GEAR.find(x=>x.id===id)!;
 const previous=ALL_GEAR.find(x=>x.id==='hunt_sky_lapis_bow')!;
 assert.equal(ALL_GEAR.filter(x=>x.id===id).length,1);assert.equal(bow.slot,'weapon');assert.equal(bow.kind,'전설 활');assert.equal(bow.rarity,'legendary');
 assert.deepEqual([bow.atk,bow.def,bow.crit],[132,24,23]);assert.ok(bow.atk>previous.atk&&bow.def>previous.def&&bow.crit>previous.crit);
 const markup=renderToStaticMarkup(React.createElement(GearImage,{item:bow}));
 assert.match(markup,/reward_astral_bow\.svg/);assert.match(markup,/gear-image-legendary/);
 assert.match(readFileSync('public'+bow.image,'utf8'),/<title id="name">성좌의 천뢰궁<\/title>/);
});
test('compensation bow is never a starter item or an automatic monster or boss drop',()=>{
 assert.ok(!STARTER_KIT.includes(id));assert.ok(!HUNTING_ZONES.some(z=>z.drops.includes(id)));
 assert.ok(!Object.values(HUNT_STAGES).some(stage=>stage.legend===id));
 const equipped=migrateEquipment({},[]);assert.equal(equipItem(equipped,[],id),equipped);
});
test('existing account snapshots can normalize and equip a legitimately held compensation bow',()=>{
 const owned=[id,'hunt_sky_lapis_bow'];const equipped=migrateEquipment({weapon:'hunt_sky_lapis_bow'},owned);
 const next=equipItem(equipped,owned,id);assert.equal(next.weapon,id);
 const before=equipmentStats(equipped),after=equipmentStats(next);assert.deepEqual([after.atk-before.atk,after.def-before.def,after.crit-before.crit],[24,8,3]);
 const game=gameSave({hunterXp:10,gameCoins:10,gamePeakCoins:10,gameTransactions:[],deco:0,kills:0,workSkillLevel:0,workCompletedCount:0,equippedIds:next,inventoryIds:owned,placedDecorIds:[],decorLayout:{},claimedTrophies:[],simAchUnlocked:false,creativity:0,energy:0,achievementMood:0} as unknown as VoxeraState);
 assert.equal(recoveryCompatibility(game),null);const restored=applyGameSave({} as VoxeraState,game);assert.equal(restored.equippedIds.weapon,id);assert.equal(restored.weaponName,'성좌의 천뢰궁');assert.ok(restored.inventoryIds.includes(id));
});
