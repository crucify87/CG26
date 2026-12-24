import assert from 'node:assert/strict';
import {test} from 'node:test';
import {ALL_GEAR,HUNTING_ZONES} from '../data/voxeraData';
import {HUNT_STAGES,rollHuntDrop,waveMonsters} from './huntWaves';
import {combatStep,createCombat,FIELD} from './combat';
import {equipItem,equipmentStats,SLOTS} from './equipment';
import type {EquipmentIds} from '../types/voxera';
test('각 레벨의 최종 웨이브에만 보스 1마리가 등장하고 구성이 변화',()=>{
 for(const zone of HUNTING_ZONES){const stage=HUNT_STAGES[zone.id];
 for(let wave=1;wave<=stage.waves;wave++){
 const enemies=waveMonsters(zone,wave);assert.equal(enemies.filter(m=>m.boss).length,wave===stage.waves?1:0);
 assert.equal(enemies.filter(m=>!m.boss).length,Math.min(18,6+(wave-1)*2));
 assert.ok(enemies.every(m=>m.level===stage.level+wave-1));
 if(wave>1)assert.notDeepEqual(enemies.map(m=>m.name),waveMonsters(zone,wave-1).map(m=>m.name));
 const combat=createCombat(zone,wave);assert.equal(new Set(combat.enemies.map(e=>e.x+','+e.y)).size,combat.enemies.length);assert.ok(combat.enemies.every(e=>e.x<FIELD.width&&e.y<FIELD.height));
 }
 assert.equal(createCombat(zone,999).wave,stage.waves);assert.equal(createCombat(zone,0).wave,1);
 }
});
test('전설 드롭은 보스 전용이며 20% 경계를 지킨다',()=>{
 for(const zone of HUNTING_ZONES){const legend=HUNT_STAGES[zone.id].legend;
 assert.equal(rollHuntDrop(zone,true,0,0),legend);assert.equal(rollHuntDrop(zone,true,.199999,.5),legend);
 assert.ok(zone.drops.includes(rollHuntDrop(zone,true,.2,.5)));assert.ok(zone.drops.includes(rollHuntDrop(zone,false,0,.5)));
 const item=ALL_GEAR.find(g=>g.id===legend)!;assert.equal(item.rarity,'legendary');
 const ids=Object.fromEntries(SLOTS.map(s=>[s,null])) as EquipmentIds;
 const equipped=equipItem(ids,[legend],legend);assert.ok(Object.values(equipped).includes(legend));assert.ok(equipmentStats(equipped).atk>=item.atk);
 }
});
test('보스도 전투 피해를 받아 쓰러지고 최종 웨이브가 종료된다',()=>{
 for(const zone of HUNTING_ZONES){let s=createCombat(zone,HUNT_STAGES[zone.id].waves);s=combatStep(s,{type:'start'},{atk:10000,def:100,crit:0});
 s.enemies.forEach(e=>{e.hp=e.info.boss?1:0;e.x=3;e.y=3;});
 const won=combatStep(s,{type:'attack',skill:false,roll:1},{atk:10000,def:100,crit:0});assert.equal(won.status,'victory');assert.equal(won.enemies.find(e=>e.info.boss)?.hp,0);assert.equal(combatStep(won,{type:'attack',skill:false},{atk:10000,def:100,crit:0}),won);
 }
});
