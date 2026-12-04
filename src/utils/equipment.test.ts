import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ALL_GEAR, HUNTING_ZONES } from '../data/voxeraData';
import { equipItem, equipmentStats, migrateEquipment, SLOTS, STARTER_KIT } from './equipment';
const owned=ALL_GEAR.map(g=>g.id);
const empty=()=>migrateEquipment({},owned);
test('9개 슬롯과 모든 부위의 기본 장비 제공',()=>{
  assert.equal(SLOTS.length,9);assert.equal(STARTER_KIT.length,7);
  assert.ok(STARTER_KIT.every(id=>owned.includes(id)));
});
test('기존 반지 및 목걸이 액세서리 데이터 이관',()=>{
  assert.equal(migrateEquipment({weapon:'starter_sword',armor:'starter_armor',acc:'acc1'},owned).ring1,'acc1');
  assert.equal(migrateEquipment({acc:'acc2'},owned).necklace,'acc2');
});
test('방어구 5부위와 액세서리 3슬롯을 동시에 착용',()=>{
  let ids=empty();
  for(const id of ['starter_sword','starter_armor',...STARTER_KIT])ids=equipItem(ids,owned,id);
  assert.equal(SLOTS.filter(s=>ids[s]).length,9);
  assert.equal(ids.ring1,'starter_ring1');assert.equal(ids.ring2,'starter_ring2');assert.equal(ids.necklace,'starter_necklace');
  assert.deepEqual(equipmentStats(ids),{atk:29,def:15,crit:13});
});
test('같은 반지 중복 착용 방지 및 슬롯 이동',()=>{
  const first=equipItem(empty(),owned,'acc1','ring1');
  const second=equipItem(first,owned,'acc1','ring2');
  assert.equal(second.ring1,null);assert.equal(second.ring2,'acc1');assert.deepEqual(equipmentStats(second),{atk:19,def:0,crit:35});
});
test('서로 다른 반지 2개 착용 및 선택한 슬롯만 교체',()=>{
  let ids=equipItem(equipItem(empty(),owned,'acc1','ring1'),owned,'ring2','ring2');
  ids=equipItem(ids,owned,'starter_ring1','ring1');
  assert.equal(ids.ring1,'starter_ring1');assert.equal(ids.ring2,'ring2');
});
test('보유하지 않은 장비 및 잘못된 슬롯 장착 차단',()=>{
  const ids=empty();assert.equal(equipItem(ids,[],'helmet1'),ids);assert.equal(equipItem(ids,owned,'helmet1','necklace'),ids);
});
test('저장 데이터의 중복 반지 및 잘못된 장비 정리',()=>{
  const ids=migrateEquipment({ring1:'acc1',ring2:'acc1',helmet:'acc2',necklace:'not-real'},owned);
  assert.equal(ids.ring1,'acc1');assert.equal(ids.ring2,null);assert.equal(ids.helmet,null);assert.equal(ids.necklace,null);
});
test('새 슬롯의 고급 장비를 실제 사냥으로 획득할 수 있다',()=>{
  const drops=HUNTING_ZONES.flatMap(z=>z.drops);
  for(const id of ['helmet1','shield1','boots1','belt1','ring2','necklace1'])assert.ok(drops.includes(id));
  assert.ok(drops.every(id=>owned.includes(id)));
});
