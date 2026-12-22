import assert from 'node:assert/strict';
import {test} from 'node:test';
import {BASEBALL_ZONE,baseballPitchCall,baseballBatAngle,createSports,idealCharge,setSportsAim,shotTolerance,sportsPress,sportsRelease,sportsTick,tennisScore} from './sportsSimulation';
import type {SportsState,Sport} from './sportsSimulation';
function advance(s:SportsState,seconds:number,dx=0,dy=0,dash=false){for(let i=0;i<Math.round(seconds*120);i++)s=sportsTick(s,1/120,dx,dy,dash);return s;}
function shoot(s:SportsState,power:number){return sportsRelease({...sportsPress(s),charge:power});}
test('전 종목은 60초 종료 후 이동·차지·점수 입력을 차단',()=>{
 for(const sport of ['soccer','baseball','basketball','tennis'] as Sport[]){let s=createSports(sport);s=advance(s,61);assert.equal(s.done,true);assert.ok(s.time<=60);assert.equal(sportsPress(s),s);assert.equal(sportsRelease(s),s);assert.equal(sportsTick(s,.1,1,1),s);assert.equal(setSportsAim(s,1),s);}
});
test('대각선 이동은 직선보다 빠르지 않고 대시는 스태미나를 소모',()=>{
 const initial=createSports('soccer');const straight=advance(initial,.5,1,0);const diagonal=advance(initial,.5,1,1);const sprint=advance(initial,.5,1,0,true);
 const distance=(s:SportsState)=>Math.hypot(s.player.x-initial.player.x,s.player.y-initial.player.y);
 assert.ok(Math.abs(distance(straight)-distance(diagonal))<.01);assert.ok(distance(sprint)>distance(straight));assert.ok(sprint.stamina<100);assert.ok(advance(sprint,.5).stamina>sprint.stamina);
});
test('차지는 누르는 동안 쌓이고 놓을 때 한 번만 발사',()=>{
 let s=sportsPress(createSports('soccer'));assert.equal(sportsPress(s),s);s=advance(s,.7);assert.ok(s.charge>.5);s=sportsRelease(s);assert.equal(s.attempts,1);assert.equal(s.phase,'flight');assert.equal(sportsRelease(s),s);assert.equal(sportsPress(s),s);
});
test('축구 조준과 강도에 따라 골·과한 슛을 판정',()=>{
 for(const power of [.67,1]){let s=createSports('soccer');s.defenders=[];s.opponent={x:104,y:15};s=setSportsAim(s,-1);s=shoot(s,power);s=advance(s,.8);assert.equal(s.score,power===.67?1:0);assert.equal(s.phase,'reset');}
});
test('축구 수비수에게 공을 빼앗기고 골키퍼는 중앙 슛을 막는다',()=>{
 let s=createSports('soccer');s.defenders=[{x:80,y:78}];s=sportsTick(s,.02,0,0);assert.equal(s.phase,'reset');assert.equal(s.opponentScore,1);
 s=createSports('soccer');s.defenders=[];s=advance(shoot(s,.67),.8);assert.equal(s.score,0);assert.equal(s.event,'SAVE');
});
test('농구는 릴리스 전에 공이 나가지 않고 림 도달 후에만 2·3점 득점',()=>{
 for(const y of [45,82]){let s=createSports('basketball');s.player={x:80,y};s=sportsTick(s,.01,0,0);s=shoot(s,idealCharge(s));const before=advance(s,.3);assert.equal(before.score,0);assert.ok(before.ball.z>0);s=advance(s,1.7);assert.equal(s.score,y===45?2:3);assert.equal(s.made,1);assert.equal(advance(s,.1).score,s.score);}
});
test('농구는 부정확한 릴리스 실패 및 장거리·수비 압박 판정 구간 축소',()=>{
 let s=createSports('basketball');assert.ok(shotTolerance({...s,player:{x:80,y:85}})<shotTolerance({...s,player:{x:80,y:42},opponent:{x:10,y:10}}));s=advance(shoot(s,.12),1.8);assert.equal(s.score,0);assert.equal(s.event,'RIM OUT');
});
test('야구는 와인드업 후 구종마다 다른 투구 시간과 궤적',()=>{
 const values=[];for(let kind=0;kind<3;kind++){let s=createSports('baseball');s.pitchNumber=kind;s=advance(s,.9);assert.equal(s.phase,'pitch');values.push(s.flightDuration);s=advance(s,.4);assert.ok(s.ball.y>43&&s.ball.y<91);}assert.equal(new Set(values).size,3);
});
test('야구는 타격 타이밍·커서로 홈런·안타·헛스윙을 구분하고 3스트라이크 아웃',()=>{
 for(const [y,value] of [[86,4],[83,2],[81,1],[60,0]]){let s=createSports('baseball');s.phase='pitch';s.ball={...s.ball,x:80,y};s=sportsPress(s);assert.equal(s.score,value);assert.equal(s.attempts,1);assert.equal(sportsPress(s),s);}
 let s:SportsState={...createSports('baseball'),phase:'pitch',strikes:2,flightDuration:1,target:{x:80,y:91},ball:{x:80,y:50,z:0,vx:0,vy:0}};s=sportsPress(s);assert.equal(s.outs,0);assert.equal(s.strikes,2);s=advance(s,1.05);assert.equal(s.outs,1);assert.equal(s.strikes,0);
 s={...s,time:2,phase:'pitch',pitchSwung:false,actionAt:0,player:{x:92,y:86},ball:{...s.ball,x:70,y:86}};assert.equal(sportsPress(s).score,0);
});
test('테니스는 실제 리턴 입력 후 AI가 놓쳤을 때 포인트를 얻는다',()=>{
 let s=createSports('tennis');s.phase='rally';s.ball={x:80,y:85,z:2,vx:0,vy:40};s.opponent={x:120,y:18};s.aim=-1;s=sportsPress(s);assert.ok(s.ball.vy<0);assert.equal(s.score,0);s=advance(s,1.2);assert.equal(s.score,1);assert.equal(s.bestRally,1);
});
test('테니스는 벽 반사 없이 아웃 판정, 듀스 후 2점 차 승리',()=>{
 let s=createSports('tennis');s.phase='rally';s.ball={x:35,y:40,z:1,vx:-10,vy:-40};s=sportsTick(s,.01,0,0);assert.equal(s.opponentScore,1);assert.equal(s.phase,'reset');
 s={...createSports('tennis'),score:3,opponentScore:3,phase:'rally',ball:{x:80,y:99,z:1,vx:0,vy:40}};s=sportsTick(s,.02,0,0);assert.equal(s.done,false);assert.equal(tennisScore(s.opponentScore,s.score),'AD');
 s={...s,phase:'rally',ball:{x:80,y:99,z:1,vx:0,vy:40}};s=sportsTick(s,.02,0,0);assert.equal(s.done,true);assert.equal(s.opponentScore,5);
});
test('프레임 지연에도 작은 물리 스텝으로 골키퍼 충돌과 타이머를 보존',()=>{
 let s=createSports('soccer');s.defenders=[];s=shoot(s,.67);const coarse=sportsTick(s,.25,0,0);const fine=advance(s,.25);assert.ok(Math.abs(coarse.ball.y-fine.ball.y)<.001);assert.ok(Math.abs(coarse.time-.25)<.001);
});
test('야구는 바깥 공을 골라 볼넷을 얻고 3아웃에서 경기 종료',()=>{
 let s=createSports('baseball');s={...s,phase:'pitch',phaseAt:0,flightDuration:1,target:{x:93,y:91},time:.99,balls:3};
 s=sportsTick(s,.04,0,0);assert.equal(s.event,'WALK');assert.equal(s.score,1);assert.equal(s.balls,0);
 s={...createSports('baseball'),outs:2,strikes:2,phase:'pitch',flightDuration:1,target:{x:80,y:91},ball:{x:80,y:50,z:0,vx:0,vy:0}};s=sportsPress(s);s=advance(s,1.05);assert.equal(s.outs,3);assert.equal(s.done,true);
});
test('테니스 네트에 걸린 리턴과 최종 GAME 점수를 판정',()=>{
 let s=createSports('tennis');s={...s,phase:'rally',power:.2,ball:{x:80,y:54.1,z:1,vx:0,vy:-50}};s=sportsTick(s,.01,0,0);assert.equal(s.opponentScore,1);assert.match(s.message,/네트/);
 assert.equal(tennisScore(4,0),'GAME');assert.equal(tennisScore(5,3),'GAME');assert.equal(tennisScore(4,4),'DEUCE');
});

test('야구 판정선 및 스트라이크 칸 경계는 정확하고 서로 겹치지 않는다',()=>{
 const z=BASEBALL_ZONE;
 for(const x of [z.strikeLeft-.001,z.strikeLeft,z.strikeRight,z.strikeRight+.001]){
  assert.equal(baseballPitchCall({x,y:z.plateY-.001}),null);
  assert.equal(baseballPitchCall({x,y:z.plateY}),x>=z.strikeLeft&&x<=z.strikeRight?'STRIKE':'BALL');
  assert.equal(baseballPitchCall({x,y:z.bottom+.001}),null);
 }
 for(const [x,expected] of [[69.99,'BALL'],[70,'STRIKE'],[90,'STRIKE'],[90.01,'BALL']] as const){
  let s:SportsState={...createSports('baseball'),phase:'pitch',phaseAt:0,flightDuration:1,target:{x,y:z.plateY}};
  s=advance(s,.95);assert.equal(s.balls+s.strikes,0);
  s=advance(s,.08);assert.equal(s.event,expected);assert.equal(s.balls+s.strikes,1);
  assert.equal(advance(s,.5).balls+advance(s,.5).strikes,1);
 }
});
test('빠른 헛스윙은 홈플레이트에 닿기 전 판정하지 않으며 한 투구당 한 번만 입력한다',()=>{
 let s:SportsState={...createSports('baseball'),phase:'pitch',flightDuration:1,target:{x:93,y:BASEBALL_ZONE.plateY}};
 s=advance(s,.2);s=sportsPress(s);assert.equal(s.strikes,0);assert.equal(s.attempts,1);
 s=advance(s,.55);assert.equal(sportsPress(s),s);assert.equal(s.balls+s.strikes,0);
 s=advance(s,.3);assert.equal(s.strikes,1);assert.equal(s.balls,0);assert.equal(advance(s,.4).strikes,1);
 s=advance(s,1);assert.equal(s.pitchSwung,false);
});
test('방망이는 준비 각도에서 부드럽게 회전하고 팔로스루 후 복귀한다',()=>{
 assert.equal(baseballBatAngle(-1),baseballBatAngle(.8));
 assert.ok(baseballBatAngle(.08)<baseballBatAngle(0));
 assert.ok(baseballBatAngle(.25)>100);
 assert.ok(baseballBatAngle(.4)>=baseballBatAngle(.25));
 for(let i=0;i<72;i++)assert.ok(Math.abs(baseballBatAngle(i/100)-baseballBatAngle((i+1)/100))<25);
});
