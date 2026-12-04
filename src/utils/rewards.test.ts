import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { VoxeraState } from '../types/voxera';
import { awardGameCoins, resolveActivity, validateActivity } from './rewards';
function fixture():VoxeraState {
  return {points:1000,peakPoints:1000,gameCoins:100,gamePeakCoins:100,totalIssued:1000,deptBonus:0,transactions:[],activityRequests:[{id:'a',policyId:'learning',title:'직무 교육·사내 지식 공유',date:'2026-12-03',evidence:'실제 교육 수료 및 공유 자료 기록입니다.',reference:'',status:'pending',submittedAt:'now'}]} as unknown as VoxeraState;
}
test('게임 사냥·업적 보상은 골드만 증가하고 복지 원장에는 영향이 없다',()=>{
  const state=fixture();const next=awardGameCoins(state,500);
  assert.equal(next.gameCoins,600);assert.equal(next.points,1000);assert.equal(next.totalIssued,1000);assert.equal(next.deptBonus,0);assert.deepEqual(next.transactions,[]);
});
test('활동 승인 시에만 복지 포인트를 적립하며 게임 골드는 유지한다',()=>{
  const state=fixture();assert.equal(state.points,1000);
  const next=resolveActivity(state,'a','approved','교육 결과 확인','now');
  assert.equal(next.points,1200);assert.equal(next.gameCoins,100);assert.equal(next.transactions[0].amount,200);
  assert.equal(next.activityRequests[0].status,'approved');assert.equal(resolveActivity(next,'a','approved','again','later'),next);
});
test('반려는 사유가 필수이며 포인트가 지급되지 않는다',()=>{
  const state=fixture();assert.equal(resolveActivity(state,'a','rejected','','now'),state);
  const next=resolveActivity(state,'a','rejected','수료 자료 보완 필요','now');assert.equal(next.points,1000);assert.equal(next.transactions.length,0);
});
test('처리 완료한 신청을 다시 승인하거나 상태 변경할 수 없다',()=>{
  const done=resolveActivity(fixture(),'a','rejected','자료 부족','now');
  assert.equal(resolveActivity(done,'a','approved','','later'),done);
});
test('같은 유형과 활동일의 중복 신청을 방지하고 반려 후 재신청은 허용한다',()=>{
  const state=fixture();const input=state.activityRequests[0];assert.ok(validateActivity(state,input,'2026-12-04'));
  state.activityRequests[0].status='rejected';assert.equal(validateActivity(state,input,'2026-12-04'),null);
});
test('미래·존재하지 않는 날짜, 부실 근거, 잘못된 링크를 차단한다',()=>{
  const state=fixture();state.activityRequests=[];const input={policyId:'learning',date:'2026-12-03',evidence:'진행한 교육의 수료증과 발표 내용을 정리했습니다.',reference:''};
  assert.equal(validateActivity(state,input,'2026-12-04'),null);
  assert.ok(validateActivity(state,{...input,date:'2026-12-05'},'2026-12-04'));
  assert.ok(validateActivity(state,{...input,date:'2026-02-30'},'2026-12-04'));
  assert.ok(validateActivity(state,{...input,evidence:'완료'},'2026-12-04'));
  assert.ok(validateActivity(state,{...input,reference:'javascript:alert(1)'},'2026-12-04'));
});
