import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {CINEMATIC_ART,CINEMATIC_BACKGROUNDS,EXPANSION_SPRITES,FOREST_SPRITE_POSITION,REGION_MONSTER_ROWS,huntAssets} from './cinematicArt';
import {EXPANSION_ZONES} from './huntExpansion';
import {ALL_GEAR,HUNTING_ZONES} from './voxeraData';
import {HUNT_STAGES} from '../utils/huntWaves';

test('all hunting regions have distinct local cinematic backgrounds and sprite coverage including bosses',()=>{
 assert.equal(new Set(Object.values(CINEMATIC_BACKGROUNDS)).size,HUNTING_ZONES.length);
 for(const zone of HUNTING_ZONES){
  assert.ok(CINEMATIC_BACKGROUNDS[zone.id]);
  for(const monster of [...zone.monsters,HUNT_STAGES[zone.id].boss]){
   assert.ok(FOREST_SPRITE_POSITION[monster.kind]||REGION_MONSTER_ROWS[monster.kind]||EXPANSION_SPRITES[monster.kind],monster.kind);
  }
 }
 for(const path of [...Object.values(CINEMATIC_ART),...Object.values(CINEMATIC_BACKGROUNDS),...Object.values(EXPANSION_SPRITES).map(entry=>entry.src),...ALL_GEAR.flatMap(item=>item.image?[item.image]:[])])assert.ok(existsSync('public'+path),path);
});

test('expansion regions provide unique monsters, bosses and gear and load only their active art',()=>{
 assert.equal(EXPANSION_ZONES.length,17);
 const kinds=new Set(HUNTING_ZONES.slice(0,4).flatMap(zone=>[
  ...zone.monsters.map(monster=>monster.kind),HUNT_STAGES[zone.id].boss.kind,
 ]));
 const loot=new Set<string>();
 for(const {zone,stage,atlas} of EXPANSION_ZONES){
  for(const monster of [...zone.monsters,stage.boss]){
   assert.ok(!kinds.has(monster.kind),monster.kind);
   kinds.add(monster.kind);
  }
  for(const id of [...zone.drops,stage.legend]){
   assert.ok(!loot.has(id),id);
   assert.ok(ALL_GEAR.find(item=>item.id===id)?.image,id);
   loot.add(id);
  }
  assert.ok(huntAssets(zone.id).includes(atlas));
  for(const other of EXPANSION_ZONES.filter(entry=>entry.zone.id!==zone.id)){
   assert.ok(!huntAssets(zone.id).includes(other.atlas));
  }
 }
 assert.equal(loot.size,EXPANSION_ZONES.length*3);
});
