import {test} from 'node:test';
import assert from 'node:assert/strict';
import {HUNTING_ZONES} from '../data/voxeraData';
import {combatStep,type CombatState} from './combat';
import {advanceSideCombat,createSideCombat,sideAutoDecision,sideCombatAction,collectNewSideKills,DEFAULT_HUNT_MODE,sideTerrain,trapActive,trapBounds,trapTouches,sideExitDestination} from './sideScrollCombat';
import {HUNT_STAGES} from './huntWaves';
import {HUNT_DIFFICULTIES} from '../data/huntDifficulty';
import {monsterExperience} from './progression';

const stats={atk:40,def:8,crit:0};
function started(){
 const battle=combatStep(createSideCombat(HUNTING_ZONES[0],1,stats,'medium'),{type:'start'},stats);
 return {...battle,enemies:[]};
}
function travel(state:CombatState,seconds:number,axis=0,jump=false,step=1/60){
 let next=state;
 for(let elapsed=0;elapsed<seconds-.00001;elapsed+=step){
  next=advanceSideCombat(next,Math.min(step,seconds-elapsed),axis,jump,stats);
 }
 return next;
}
test('횡스크롤은 좌우 스크롤용 필드와 던전별 장애물·함정을 제공한다',()=>{
 for(const zone of HUNTING_ZONES){
  const s=createSideCombat(zone,1,stats,'hardcore');
  assert.equal(s.side?.zoneId,zone.id);
  assert.equal(s.potions,1);
  assert.ok(s.enemies.every(enemy=>enemy.x>5&&enemy.x<36));
  assert.ok(sideTerrain(zone.id).platforms.some(platform=>platform.kind==='crate'));
  assert.ok(sideTerrain(zone.id).traps.some(trap=>trap.kind==='pulse'));
 }
});
test('상자가 이동을 막고 점프로 넘어가며 점프를 누른 채로 자동 재점프하지 않는다',()=>{
 const blocked=travel(started(),1,1);
 assert.ok(blocked.hero.x<=4.701);
 let s=travel(blocked,.45,1,true);
 assert.ok(s.hero.x>5.3);
 assert.ok(s.hero.y<6);
 s=travel(s,1,0,true);
 assert.ok(s.side?.grounded);
 assert.equal(s.side?.velocityY,0);
});
test('낮은 프레임에서도 이동과 중력·발판 충돌이 동일하다',()=>{
 const fine=travel(started(),.6,1,true,1/120);
 const coarse=travel(started(),.6,1,true,.1);
 assert.ok(Math.abs(fine.hero.x-coarse.hero.x)<.01);
 assert.ok(Math.abs(fine.hero.y-coarse.hero.y)<.01);
});
test('가시 피해는 무적 시간으로 제한되며 점프해서 지나면 피해가 없다',()=>{
 const original=started();
 const onSpikes={...original,hero:{...original.hero,x:7.5,y:7}};
 const hit=travel(onSpikes,.5);
 assert.equal(hit.hero.hp,original.hero.hp-Math.round(original.hero.maxHp*.12));
 const above={...onSpikes,hero:{...onSpikes.hero,y:5},side:{...onSpikes.side!,grounded:false}};
 assert.equal(travel(above,.1).hero.hp,original.hero.hp);
});
test('분출 함정의 작동 주기와 낭떠러지 복귀, 일시정지 상태를 보존한다',()=>{
 const pulse=sideTerrain(0).traps.find(trap=>trap.kind==='pulse')!;
 assert.equal(trapActive(pulse,0),false);
 assert.equal(trapActive(pulse,1400),true);
 let s=started();
 s={...s,hero:{...s.hero,x:16,y:8.9},side:{...s.side!,grounded:false,velocityY:5}};
 const fallen=travel(s,.1);
 assert.equal(fallen.hero.x,2);
 assert.ok(fallen.hero.hp<s.hero.hp);
 const paused=combatStep(fallen,{type:'pause'},stats);
 assert.equal(advanceSideCombat(paused,.2,1,true,stats),paused);
});

test('왼쪽 끝은 마을, 오른쪽 끝은 클리어한 경우에만 다음 웨이브로 연결한다',()=>{
 let s=started();
 s={...s,hero:{...s.hero,x:.4}};
 assert.equal(sideExitDestination(s,-1),'town');
 assert.equal(sideExitDestination(s,1),null);
 s={...s,hero:{...s.hero,x:35.6}};
 assert.equal(sideExitDestination(s,1),null);
 s={...s,status:'victory'};
 assert.equal(sideExitDestination(s,1),'next');
 s={...s,wave:HUNT_STAGES[0].waves};
 assert.equal(sideExitDestination(s,1),'town');
 assert.equal(sideExitDestination({...s,status:'defeated'},1),null);
});

test('클리어 후 이동과 출구 전환을 지원하고 출구 신호는 한 번만 발생한다',()=>{
 let s=started();
 s={...s,status:'victory',hero:{...s.hero,x:35.3}};
 const exit=travel(s,.2,1);
 assert.equal(exit.side?.exit,'next');
 assert.equal(advanceSideCombat(exit,.2,1,false,stats),exit);
 const town=travel({...started(),hero:{...s.hero,x:.7}},.2,-1);
 assert.equal(town.side?.exit,'town');
});

test('방향 점프는 수평 관성을 유지하고 반대 방향 입력으로 부드럽게 전환한다',()=>{
 let s=travel(started(),.15,1,true);
 assert.ok(s.hero.x>2);
 assert.ok(s.hero.y<7);
 const before=s.side!.velocityX!;
 const drifting=travel(s,.05,0,true);
 assert.ok(drifting.hero.x>s.hero.x);
 assert.ok(drifting.side!.velocityX!>0);
 const turning=travel(s,.05,-1,true);
 assert.ok(turning.side!.velocityX!<before);
 s=travel(turning,.3,-1,true);
 assert.ok(s.side!.velocityX!<0);
});

test('점프 버튼을 일찍 놓으면 낮게 뛰고 착지 후 수직 속도가 멈춘다',()=>{
 const start=travel(started(),.08,0,true);
 const short=travel(start,.18,0,false);
 const full=travel(start,.18,0,true);
 assert.ok(full.hero.y<short.hero.y);
 const landed=travel(short,1,0,false);
 assert.equal(landed.side?.grounded,true);
 assert.equal(landed.side?.velocityY,0);
 assert.ok((landed.side?.landedAt??0)>0);
});

test('장애물 양쪽 경계에서 이동을 계속 눌러도 상자를 관통하지 않는다',()=>{
 const left=travel(started(),4,1,false,.1);
 assert.ok(left.hero.x<=4.7+.000001);
 const original=started();
 const right=travel({...original,hero:{...original.hero,x:6.7}},4,-1,false,.1);
 assert.ok(right.hero.x>=6.5-.000001);
 const touching={...original,hero:{...original.hero,x:4.7+1e-10}};
 assert.ok(travel(touching,2,1).hero.x<=4.7+.000001);
});

test('함정 그림에 사용하는 크기와 충돌 범위가 같고 분출 시 실제 HP를 깎는다',()=>{
 const pulse=sideTerrain(0).traps.find(trap=>trap.kind==='pulse')!;
 const bounds=trapBounds(pulse);
 assert.equal(bounds.y+bounds.height,7);
 const hero={x:pulse.x+pulse.width/2,y:7};
 assert.equal(trapTouches(pulse,hero,0),false);
 assert.equal(trapTouches(pulse,hero,1400),true);
 assert.equal(trapTouches(pulse,{...hero,y:bounds.y-.01},1400),false);
 const original=started();
 const idle=travel({...original,hero:{...original.hero,...hero}},.8);
 assert.equal(idle.hero.hp,original.hero.hp);
 const active=travel(idle,.7);
 assert.ok(active.hero.hp<idle.hero.hp);
 assert.match(active.log[0],/분출 함정 피해/);
 const paused=combatStep(active,{type:'pause'},stats);
 assert.equal(travel(paused,2),paused);
});

const autoStats={atk:29,def:15,crit:13,maxHp:200,maxMp:100};
function autoRun(state:CombatState,stats=autoStats,limit=1800){
 let s=state,steps=0;const paid=new Set<number>();let gold=0,xp=0;
 const setting=HUNT_DIFFICULTIES[s.difficulty??'low'];
 const initialEnemies=s.enemies.map(e=>({...e}));
 for(;steps<limit&&!s.side?.exit&&s.status!=='defeated';steps++){
  s=advanceSideCombat(s,.1,0,false,stats,true,()=>.5);
  for(const enemy of collectNewSideKills(s,paid)){gold+=enemy.info.reward;xp+=Math.round(monsterExperience(enemy.info.level||1,!!enemy.info.boss)*setting.reward);}
  assert.equal(collectNewSideKills(s,paid).length,0,'same-frame payout duplicated');
 }
 return {s,steps,paid,gold,xp,initialEnemies};
}
test('side-scroll is the default; a starter character auto-clears low and medium first wave and advances',()=>{
 assert.equal(DEFAULT_HUNT_MODE,'side');
 for(const difficulty of ['low','medium'] as const){
  const initial=createSideCombat(HUNTING_ZONES[0],1,autoStats,difficulty);
  assert.equal(advanceSideCombat(initial,1,0,false,autoStats,true),initial);
  const active=sideCombatAction(initial,{type:'start'},autoStats);
  const result=autoRun(active);
  assert.equal(result.s.status,'victory');assert.equal(result.s.side?.exit,'next');assert.ok(result.s.hero.hp>0);
  assert.equal(result.paid.size,initial.enemies.length);assert.equal(result.gold,initial.enemies.reduce((sum,e)=>sum+e.info.reward,0));
  assert.equal(result.xp,initial.enemies.reduce((sum,e)=>sum+Math.round(monsterExperience(e.info.level!,!!e.info.boss)*HUNT_DIFFICULTIES[difficulty].reward),0));
  assert.equal(advanceSideCombat(result.s,.25,1,true,autoStats,true),result.s);
 }
});
test('auto traversal crosses terrain and defeats bosses in every region, then returns to town',()=>{
 const strong={atk:1200,def:900,crit:20,maxHp:1800,maxMp:200};
 const endgame={...strong,atk:7500,maxHp:2400,maxMp:500};
 for(const zone of HUNTING_ZONES){
  const stage=HUNT_STAGES[zone.id];
  // Keep combat brief enough to exercise terrain traversal and the exit in this test.
  const stats=stage.level>=110?endgame:strong;
  const state=sideCombatAction(createSideCombat(zone,stage.waves,stats,'medium'),{type:'start'},stats);
  const result=autoRun(state,stats,1800);
  assert.equal(result.s.status,'victory',zone.name);assert.equal(result.s.side?.exit,'town',zone.name);
  assert.equal(result.paid.size,state.enemies.length);assert.ok(state.enemies.some(enemy=>enemy.info.boss));
 }
});
test('auto decisions are inactive while paused, defeated or exited; victory travel pauses and resumes',()=>{
 let s=sideCombatAction(createSideCombat(HUNTING_ZONES[0],1,autoStats,'medium'),{type:'start'},autoStats);
 s=advanceSideCombat(s,.2,0,false,autoStats,true);
 const paused=sideCombatAction(s,{type:'pause'},autoStats);
 assert.equal(paused.status,'paused');assert.equal(advanceSideCombat(paused,.5,1,true,autoStats,true),paused);assert.equal(sideAutoDecision(paused).axis,0);
 const won={...s,status:'victory' as const,enemies:[]};
 const pausedWon=sideCombatAction(won,{type:'pause'},autoStats);
 assert.equal(pausedWon.status,'paused');assert.equal(advanceSideCombat(pausedWon,.5,1,true,autoStats,true),pausedWon);
 const resumedWon=sideCombatAction(pausedWon,{type:'start'},autoStats);
 assert.equal(resumedWon.status,'victory');
 const defeated={...s,status:'defeated' as const,hero:{...s.hero,hp:0}};
 assert.equal(sideAutoDecision(defeated).action,undefined);assert.equal(advanceSideCombat(defeated,.5,1,true,autoStats,true),defeated);
});
test('auto uses existing damage/cooldown/heal rules and does not make an attack out of range',()=>{
 let s=sideCombatAction(createSideCombat(HUNTING_ZONES[0],1,autoStats,'medium'),{type:'start'},autoStats);
 s={...s,hero:{...s.hero,x:2},enemies:[{...s.enemies[0],x:25,y:7}]};
 assert.equal(sideAutoDecision(s).action,undefined);
 const hurt={...s,hero:{...s.hero,hp:10}};
 assert.equal(sideAutoDecision(hurt).action?.type,'potion');
 const healed=advanceSideCombat(hurt,.01,0,false,autoStats,true);
 assert.equal(healed.potions,hurt.potions-1);assert.ok(healed.hero.hp>hurt.hero.hp);
});
