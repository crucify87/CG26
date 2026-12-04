import assert from 'node:assert/strict';
import {test} from 'node:test';
import {judgeNote,makeChart} from './hobbyGames';
test('리듬은 레인·판정 범위·중복 적중을 검증한다',()=>{
 const chart=makeChart();assert.equal(chart.length,32);assert.equal(new Set(chart.map(n=>n.lane)).size,4);
 const perfect=judgeNote(chart,0,2.05);assert.equal(perfect.points,100);assert.equal(judgeNote(perfect.notes,0,2.05).points,0);
 assert.equal(judgeNote(chart,0,2.12).points,60);assert.equal(judgeNote(chart,1,2).points,0);assert.equal(judgeNote(chart,0,2.19).points,0);assert.equal(chart[0].judged,undefined);
});
