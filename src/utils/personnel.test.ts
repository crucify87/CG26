import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { VoxeraState } from '../types/voxera';
import { resetMemberPoints, grantMemberPoints, migratePersonnel, saveMember, saveTeam, snapshotApplicants, teamLabel } from './personnel';
function fixture():VoxeraState {
  return {teams:[{id:'design',name:'디자인팀'},{id:'dev',name:'개발팀'}],members:[{id:'self',name:'지우',teamId:'design',points:1000},{id:'other',name:'민수',teamId:'dev',points:50}],points:1000,peakPoints:1000,totalIssued:1050,deptBonus:0,transactions:[],pointGrants:[],gameCoins:3200} as unknown as VoxeraState;
}
test('기존 데이터에 프로필을 추가해도 복지 잔액 유지',()=>{
  const migrated=migratePersonnel({points:4321});assert.equal(migrated.members[0].points,4321);assert.equal(migrated.members[0].id,'self');
});
test('활동 신청은 이름·팀을 변경해도 제출 당시 정보를 보존',()=>{
  const s=fixture();const requests=snapshotApplicants([{id:'a'} as any],s.members,s.teams);
  const changed=saveTeam(saveMember(s,'self','민준','dev'),'design','브랜드팀');
  const snapshot=snapshotApplicants(requests,changed.members,changed.teams);
  assert.equal(snapshot[0].applicantName,'지우');assert.equal(snapshot[0].applicantTeam,'디자인팀');
});
test('프로필 이름·팀 변경 시 계정 ID와 포인트 유지',()=>{
  const s=saveMember(fixture(),'self','  김 민준  ','dev');assert.equal(s.members[0].name,'김 민준');assert.equal(s.members[0].teamId,'dev');assert.equal(s.members[0].points,1000);assert.equal(s.points,1000);
});
test('팀 이름 변경은 팀 ID와 모든 소속 직원을 보존',()=>{
  const s=saveTeam(fixture(),'dev','플랫폼개발팀');assert.equal(teamLabel(s.teams,s.members[1].teamId),'플랫폼개발팀');assert.equal(s.members[1].id,'other');assert.equal(s.members[1].points,50);
});
test('빈 이름·중복 팀·미등록 팀 선택을 차단',()=>{
  const s=fixture();assert.equal(saveTeam(s,'new','디자인팀'),s);assert.equal(saveMember(s,'self','   ','dev'),s);assert.equal(saveMember(s,'self','민준','missing'),s);
});
test('새 지급 대상 등록과 수정은 기존 잔액을 바꾸지 않는다',()=>{
  let s=saveMember(fixture(),'new','서연','design');assert.equal(s.members.length,3);assert.equal(s.members[2].points,0);
  s=saveMember(s,'other','민수 수정','design');assert.equal(s.members[1].points,50);assert.equal(s.points,1000);
});
test('다른 임직원에게 지급하면 내 지갑에 적립되지 않는다',()=>{
  const s=grantMemberPoints(fixture(),'other',300,'프로젝트 성과','g1','now');assert.equal(s.points,1000);assert.equal(s.members[1].points,350);assert.equal(s.totalIssued,1350);assert.equal(s.transactions.length,0);assert.equal(s.gameCoins,3200);
});
test('전체 지급은 각 등록 계정에 한 번씩 적립',()=>{
  const s=grantMemberPoints(fixture(),'all',300,'분기 성과','g2','now');assert.equal(s.points,1300);assert.deepEqual(s.members.map(m=>m.points),[1300,350]);assert.equal(s.totalIssued,1650);assert.equal(s.transactions.length,1);assert.equal(s.pointGrants[0].memberIds.length,2);
});
test('팀 지급은 해당 팀 구성원에게만 반영',()=>{
  const s=grantMemberPoints(fixture(),'team:dev',200,'팀 성과','g3','now');assert.equal(s.points,1000);assert.equal(s.members[1].points,250);assert.deepEqual(s.pointGrants[0].memberIds,['other']);
});
test('없는 대상·빈 사유·음수 지급은 차단',()=>{
  const s=fixture();assert.equal(grantMemberPoints(s,'missing',300,'성과','a','now'),s);assert.equal(grantMemberPoints(s,'all',-1,'성과','a','now'),s);assert.equal(grantMemberPoints(s,'all',300,'','a','now'),s);
});

test('다른 직원 초기화는 내 잔액과 게임 및 발행 이력을 보존',()=>{
 const before=fixture();const s=resetMemberPoints(before,'other','r','now');
 assert.equal(s.points,1000);assert.equal(s.members[1].points,0);assert.equal(s.gameCoins,before.gameCoins);assert.equal(s.totalIssued,before.totalIssued);assert.equal(s.transactions.length,0);assert.equal(s.pointGrants[0].amount,-50);
});
test('팀 초기화는 선택 팀만 초기화하고 내 지갑 동기화',()=>{
 const s=resetMemberPoints(fixture(),'team:design','r','now');assert.equal(s.points,0);assert.deepEqual(s.members.map(m=>m.points),[0,50]);assert.equal(s.transactions[0].amount,-1000);
});
test('전체 초기화와 중복 초기화 및 잘못된 대상 처리',()=>{
 const before=fixture();assert.equal(resetMemberPoints(before,'missing','r','now'),before);
 const s=resetMemberPoints(before,'all','r','now');assert.equal(s.points,0);assert.deepEqual(s.members.map(m=>m.points),[0,0]);assert.equal(resetMemberPoints(s,'all','r2','now'),s);
});
