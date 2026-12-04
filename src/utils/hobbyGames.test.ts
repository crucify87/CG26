import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createSports,goalieX,judgeNote,makeChart,shotPower,sportsAction,sportsTick} from './hobbyGames';
test('운동은 이동 범위와 30초 종료를 지키고 종료 후 입력을 막는다',()=>{
 let s=createSports('soccer');for(let i=0;i<1000;i++)s=sportsTick(s,.05,1,-1);
 assert.equal(s.done,true);assert.equal(s.time,30);assert.ok(s.player.x<=88&&s.player.y>=35);assert.equal(sportsAction(s),s);assert.equal(sportsTick(s,.05,-1,1),s);
});
test('축구 슛은 골키퍼를 피하면 득점하고 연타로 중복 슛하지 않는다',()=>{
 let s=createSports('soccer');s.player={x:32,y:40};s=sportsAction(s);assert.equal(sportsAction(s),s);for(let i=0;i<8;i++)s=sportsTick(s,.05,0,0);assert.equal(s.score,1);assert.equal(s.shot,false);
 s=createSports('soccer');s.player={x:goalieX(.05),y:20};s=sportsAction(s);s=sportsTick(s,.05,0,0);assert.equal(s.score,0);
});
test('농구 게이지 정확도에 따라 성공과 실패가 갈린다',()=>{
 for(const success of [true,false]){let s=createSports('basketball');s.time=success?Math.asin(.4)/3:Math.PI/2/3;assert.equal(Math.abs(shotPower(s.time)-.7)<.12,success);s=sportsAction(s);assert.equal(sportsAction(s),s);for(let i=0;i<18;i++)s=sportsTick(s,.05,0,0);assert.equal(s.score,success?2:0);}
});
test('야구 타이밍은 홈런·안타·헛스윙과 재입력을 구분한다',()=>{
 for(const [y,score] of [[77,3],[85,1],[30,0]]){let s=createSports('baseball');s.ball.y=y;s=sportsAction(s);assert.equal(s.score,score);assert.equal(sportsAction(s),s);}
});
test('테니스는 라켓 위치에 따라 리턴과 실점을 처리한다',()=>{
 let s=createSports('tennis');s.ball={x:50,y:83,vx:0,vy:45};s=sportsTick(s,.05,0,0);assert.equal(s.score,1);assert.ok(s.ball.vy<0);
 s.ball={x:10,y:83,vx:0,vy:45};s=sportsTick(s,.05,0,0);assert.equal(s.attempts,1);assert.equal(s.ball.y,20);
});
test('리듬은 레인·판정 범위·중복 적중을 검증한다',()=>{
 const chart=makeChart();assert.equal(chart.length,32);assert.equal(new Set(chart.map(n=>n.lane)).size,4);
 const perfect=judgeNote(chart,0,2.05);assert.equal(perfect.points,100);assert.equal(judgeNote(perfect.notes,0,2.05).points,0);
 assert.equal(judgeNote(chart,0,2.12).points,60);assert.equal(judgeNote(chart,1,2).points,0);assert.equal(judgeNote(chart,0,2.19).points,0);assert.equal(chart[0].judged,undefined);
});
