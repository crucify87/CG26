import assert from 'node:assert/strict';
import {test} from 'node:test';
import {companyAchievementProgress} from './companyAchievements';
import type {ActivityRequest,VoxeraState} from '../types/voxera';
const request=(id:string,policyId:string,rest:Partial<ActivityRequest>={}):ActivityRequest=>({id,policyId,title:policyId,date:'2026-12-05',evidence:'확인된 기여 기록입니다.',reference:'',status:'approved',submittedAt:'now',...rest});
function fixture(requests:ActivityRequest[]=[]):VoxeraState{return {activityRequests:requests,gameCoins:999999,kills:99999,deco:9999,claimedTrophies:['t_hunt3'],points:0} as unknown as VoxeraState;}
test('게임 골드·사냥·인테리어·게임 업적은 사내 업적을 올리지 않는다',()=>{
 const result=companyAchievementProgress(fixture());assert.equal(result.done,0);assert.equal(result.earnedPoints,0);assert.equal(result.records.length,0);
});
test('사내 업적은 승인된 실제 활동과 추천만 집계',()=>{
 const result=companyAchievementProgress(fixture([request('a','learning'),request('b','achievement',{status:'pending'}),request('c','character',{status:'rejected'})]));assert.equal(result.done,1);assert.equal(result.records.length,1);assert.equal(result.earnedPoints,200);
});
test('임직원별 사내 업적과 지급 누계를 분리',()=>{
 const s=fixture([request('a','learning'),request('b','collaboration',{memberId:'other',kind:'recommendation',awardedPoints:450})]);assert.equal(companyAchievementProgress(s).earnedPoints,200);const other=companyAchievementProgress(s,'other');assert.equal(other.earnedPoints,450);assert.equal(other.achievements.find(a=>a.id==='company_collaboration')?.done,true);
});
test('추가 추천의 0포인트 승인 및 동일 활동 중복 기록은 집계 제외',()=>{
 const result=companyAchievementProgress(fixture([request('a','collaboration',{awardedPoints:450}),request('b','collaboration',{kind:'recommendation',awardedPoints:0}),request('c','collaboration')]));assert.equal(result.records.length,1);assert.equal(result.earnedPoints,450);
});
test('세 건의 실제 기여로 사내 배지가 달성되어도 잔액·게임 보상을 변경하지 않는다',()=>{
 const s=fixture([request('a','learning'),request('b','improvement'),request('c','character',{kind:'recommendation',awardedPoints:300})]);const original=JSON.stringify(s);const result=companyAchievementProgress(s);assert.equal(result.achievements.find(a=>a.id==='company_contributor')?.done,true);assert.equal(result.done,4);assert.equal(result.earnedPoints,820);assert.equal(JSON.stringify(s),original);
});
test('잔액 초기화나 사용 후에도 승인 실적은 유지하고 잘못된 유형은 제외',()=>{
 const result=companyAchievementProgress(fixture([request('a','achievement'),request('b','missing')]));assert.equal(result.earnedPoints,750);assert.equal(result.achievements.find(a=>a.id==='company_project')?.done,true);
});
