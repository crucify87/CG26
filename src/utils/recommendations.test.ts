import assert from 'node:assert/strict';
import {test} from 'node:test';
import type {ActivitySubmission,MemberRole,VoxeraState} from '../types/voxera';
import {activityAwardAmount,buildActivityRequest,resolveActivity,validateActivity} from './rewards';
import {migratePersonnel,saveMember,saveTeam} from './personnel';
const input:ActivitySubmission={kind:'recommendation',memberId:'other',recommenderId:'self',policyId:'collaboration',date:'2026-12-05',evidence:'프로젝트 장애 대응을 도와 협업 결과를 공유했습니다.',reference:''};
function fixture():VoxeraState{return {members:[{id:'self',name:'사원 지우',teamId:'design',points:1000,role:'employee'},{id:'other',name:'김동료',teamId:'dev',points:50,role:'lead'},{id:'exec',name:'이임원',teamId:'design',points:0,role:'executive'}],teams:[{id:'design',name:'디자인팀'},{id:'dev',name:'개발팀'}],points:1000,peakPoints:1000,totalIssued:1050,deptBonus:0,transactions:[],gameCoins:3200,activityRequests:[],pointGrants:[]} as unknown as VoxeraState;}
function submit(s:VoxeraState,data:ActivitySubmission,id:string){assert.equal(validateActivity(s,data,'2026-12-05'),null);return {...s,activityRequests:[buildActivityRequest(s,data,id,'now'),...s.activityRequests]};}
test('사원·팀장·임원 모두 다른 동료를 추천하고 직급을 기록',()=>{
 for(const [id,role] of [['self','employee'],['other','lead'],['exec','executive']] as [string,MemberRole][]){const data={...input,recommenderId:id,memberId:id==='other'?'self':'other'};const s=submit(fixture(),data,'a');assert.equal(s.activityRequests[0].recommenderRole,role);assert.equal(s.activityRequests[0].kind,'recommendation');}
});
test('다른 당사자 추천은 승인 전에 지급하지 않고 승인 후 당사자 잔액만 증가',()=>{
 const s=submit(fixture(),input,'a');assert.equal(s.members[1].points,50);const next=resolveActivity(s,'a','approved','기여 확인','now');
 assert.equal(next.members[1].points,500);assert.equal(next.points,1000);assert.equal(next.members[0].points,1000);assert.equal(next.transactions.length,0);assert.equal(next.totalIssued,1500);assert.equal(next.deptBonus,0);assert.equal(next.gameCoins,3200);assert.equal(next.activityRequests[0].awardedPoints,450);
 assert.equal(resolveActivity(next,'a','approved','','later'),next);
});
test('내가 추천받으면 내 지갑과 직원 잔액·거래 원장이 동기화',()=>{
 const s=submit(fixture(),{...input,recommenderId:'other',memberId:'self',policyId:'character'},'a');const next=resolveActivity(s,'a','approved','','now');assert.equal(next.points,1300);assert.equal(next.members[0].points,1300);assert.equal(next.members[1].points,50);assert.equal(next.transactions[0].amount,300);assert.match(next.transactions[0].subtitle,/김동료/);assert.equal(next.deptBonus,300);
});
test('추천자와 당사자 이름·팀·직급은 변경 후에도 제출 당시 기록 유지',()=>{
 let s=submit(fixture(),input,'a');s=saveMember(s,'other','변경한 이름','design','executive');s=saveTeam(s,'dev','새 개발팀');s=saveMember(s,'self','새 추천자','dev','lead');const r=s.activityRequests[0];assert.equal(r.applicantName,'김동료');assert.equal(r.applicantTeam,'개발팀');assert.equal(r.applicantRole,'lead');assert.equal(r.recommenderName,'사원 지우');assert.equal(r.recommenderRole,'employee');const restored=JSON.parse(JSON.stringify(s));assert.equal(restored.activityRequests[0].recommenderName,'사원 지우');
});
test('자기 추천·없는 대상·없는 추천자·추천용이 아닌 유형을 차단',()=>{
 const s=fixture();for(const data of [{memberId:'self'},{memberId:'missing'},{recommenderId:'missing'},{policyId:'learning'}])assert.ok(validateActivity(s,{...input,...data},'2026-12-05'));
 assert.ok(validateActivity(s,{...input,kind:'self',policyId:'character'},'2026-12-05'));
});
test('같은 작성자의 중복 추천은 막고 다른 대상이나 날짜의 추천은 허용',()=>{
 const s=submit(fixture(),input,'a');assert.ok(validateActivity(s,input,'2026-12-05'));assert.equal(validateActivity(s,{...input,memberId:'exec'},'2026-12-05'),null);assert.equal(validateActivity(s,{...input,date:'2026-12-04'},'2026-12-05'),null);
});
test('서로 다른 작성자가 같은 활동을 추천해도 지급은 당사자에게 한 번',()=>{
 let s=submit(fixture(),input,'a');s=submit(s,{...input,recommenderId:'exec'},'b');s=resolveActivity(s,'a','approved','','now');assert.equal(activityAwardAmount(s,s.activityRequests.find(r=>r.id==='b')!),0);s=resolveActivity(s,'b','approved','','now');assert.equal(s.members[1].points,500);assert.equal(s.totalIssued,1500);assert.equal(s.activityRequests.find(r=>r.id==='b')?.awardedPoints,0);
});
test('직접 제출한 활동과 동료 추천도 같은 대상·유형·날짜로 중복 지급하지 않는다',()=>{
 let s=submit(fixture(),{...input,kind:'self',memberId:'self'},'own');s=submit(s,{...input,recommenderId:'other',memberId:'self'},'nomination');s=resolveActivity(s,'own','approved','','now');s=resolveActivity(s,'nomination','approved','','now');assert.equal(s.points,1450);assert.equal(s.activityRequests.find(r=>r.id==='nomination')?.awardedPoints,0);
});
test('반려는 사유가 필요하고 포인트 미지급·재추천 가능',()=>{
 const s=submit(fixture(),input,'a');assert.equal(resolveActivity(s,'a','rejected','','now'),s);const next=resolveActivity(s,'a','rejected','기여 자료 보완','now');assert.equal(next.members[1].points,50);assert.equal(next.points,1000);assert.equal(validateActivity(next,input,'2026-12-05'),null);
});
test('예전 직원 데이터는 사원으로 이전하고 직급만 수정해도 잔액을 보존',()=>{
 const s=fixture();const migrated=migratePersonnel({points:1000,members:s.members.map(({role,...m})=>m),teams:s.teams});assert.equal(migrated.members[0].role,'employee');const next=saveMember(s,'other','김동료','dev','executive');assert.equal(next.members[1].role,'executive');assert.equal(next.members[1].points,50);
});
