import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HUNTING_ZONES } from '../data/voxeraData';
import { combatStep, createCombat, FIELD } from './combat';
const stats = { atk:25,def:5,crit:10 };
const step = (s: ReturnType<typeof createCombat>, action: Parameters<typeof combatStep>[1]) => combatStep(s,action,stats);
function started() { return step(createCombat(HUNTING_ZONES[0]),{type:'start'}); }
test('11개 지역의 33종 일반 몬스터는 다른 외형과 전투 능력치를 가진다',()=>{
  const definitions=HUNTING_ZONES.flatMap(z=>z.monsters);
  assert.equal(definitions.length,33); assert.equal(new Set(definitions.map(m=>m.kind)).size,33);
  assert.ok(definitions.every(m=>m.attack>0&&m.maxHp>0));
});
test('시작 전과 일시정지 상태에서는 피해 및 자동 이동이 없다',()=>{
  const ready=createCombat(HUNTING_ZONES[0]); assert.equal(step(ready,{type:'tick'}),ready);
  const paused=step(started(),{type:'pause'}); assert.equal(step(paused,{type:'tick'}),paused);
  assert.equal(step(paused,{type:'move',dx:1,dy:0}),paused);
});
test('이동은 필드 경계와 몬스터 충돌을 넘지 않는다',()=>{
  const s=started(); s.hero.x=0; const bounded=step(s,{type:'move',dx:-1,dy:0}); assert.equal(bounded.hero.x,0);
  s.enemies[0].x=1; s.enemies[0].y=s.hero.y; assert.equal(step(s,{type:'move',dx:1,dy:0}),s);
  assert.equal(step(s,{type:'move',dx:50,dy:0}),s); assert.equal(FIELD.width,9);
});
test('사거리 밖 공격은 MP를 소모하거나 적 HP를 바꾸지 않는다',()=>{
  const s=started(); const next=step(s,{type:'attack',skill:true,roll:1});
  assert.equal(next.hero.mp,100); assert.deepEqual(next.enemies,s.enemies);
});
test('광역 필살기는 범위 내 복수 적에게 피해를 주고 MP 25를 소모한다',()=>{
  const s=started(); s.enemies[0].x=3;s.enemies[0].y=3;s.enemies[1].x=4;s.enemies[1].y=3;
  const next=step(s,{type:'attack',skill:true,roll:1});
  assert.equal(next.hero.mp,75);assert.equal(next.enemies[0].hp,37);assert.equal(next.enemies[1].hp,67);
  assert.equal(step(next,{type:'attack',skill:true}),next);
});
test('MP가 부족하면 필살기 사용이 차단되고 기본 공격으로 MP를 회복한다',()=>{
  const s=started();s.hero.mp=0;s.enemies[0].x=3;s.enemies[0].y=3;
  assert.equal(step(s,{type:'attack',skill:true}).enemies[0].hp,100);
  const basic=step(s,{type:'attack',skill:false,roll:1});assert.equal(basic.hero.mp,5);assert.equal(basic.enemies[0].hp,63);
});
test('몬스터는 추적하고, 공격 예고 뒤 방어력을 반영한 피해를 준다',()=>{
  let s=started();const oldX=s.enemies[0].x;
  for(let i=0;i<10;i++)s=step(s,{type:'tick'});assert.ok(s.enemies[0].x<oldX);
  s.enemies[0]={...s.enemies[0],x:3,y:3,warning:true,nextAction:s.clock};
  const hit=step(s,{type:'tick'});assert.equal(hit.hero.hp,191);assert.ok(hit.log.some(m=>m.includes('반격')));
});
test('공격 예고 범위를 벗어나면 회피하며 HP가 감소하지 않는다',()=>{
  const s=started();s.enemies[0]={...s.enemies[0],x:3,y:3,warning:true,nextAction:125};
  const dodge=step(step(s,{type:'move',dx:-1,dy:0}),{type:'tick'});assert.equal(dodge.hero.hp,200);
});
test('물약 수량과 HP·MP 상한을 지킨다',()=>{
  const s=started();s.hero.hp=180;s.hero.mp=90;
  const healed=step(s,{type:'potion'});assert.equal(healed.hero.hp,200);assert.equal(healed.hero.mp,100);assert.equal(healed.potions,2);
  assert.equal(step(healed,{type:'potion'}),healed);
});
test('모든 몬스터 처치 후 전투 종료 및 추가 공격 차단',()=>{
  const s=started();s.enemies.forEach(e=>{e.hp=0;});s.enemies[0]={...s.enemies[0],hp:1,x:3,y:3};
  const win=step(s,{type:'attack',skill:false});assert.equal(win.status,'victory');assert.equal(step(win,{type:'attack',skill:false}),win);
});
test('내 HP가 0이 되면 패배하고 전투를 중단한다',()=>{
  const s=started();s.hero.hp=1;s.enemies[0]={...s.enemies[0],x:3,y:3,warning:true,nextAction:125};
  const dead=step(s,{type:'tick'});assert.equal(dead.hero.hp,0);assert.equal(dead.status,'defeated');assert.equal(step(dead,{type:'tick'}),dead);
});
