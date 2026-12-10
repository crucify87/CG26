import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {CINEMATIC_ART,CINEMATIC_BACKGROUNDS,FOREST_SPRITE_POSITION,REGION_MONSTER_ROWS} from './cinematicArt';
import {HUNTING_ZONES} from './voxeraData';
import {HUNT_STAGES} from '../utils/huntWaves';

test('all hunting regions have distinct local cinematic backgrounds and sprite coverage including bosses',()=>{
 assert.equal(new Set(Object.values(CINEMATIC_BACKGROUNDS)).size,HUNTING_ZONES.length);
 for(const zone of HUNTING_ZONES){
  assert.ok(CINEMATIC_BACKGROUNDS[zone.id]);
  for(const monster of [...zone.monsters,HUNT_STAGES[zone.id].boss]){
   assert.ok(FOREST_SPRITE_POSITION[monster.kind]||REGION_MONSTER_ROWS[monster.kind],monster.kind);
  }
 }
 for(const path of Object.values(CINEMATIC_ART))assert.ok(existsSync('public'+path),path);
});
