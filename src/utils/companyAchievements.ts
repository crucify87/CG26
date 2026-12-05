import {ACTIVITY_POLICIES} from '../data/activityPolicies';
import type {VoxeraState} from '../types/voxera';
import {SELF_ID} from './personnel';

export function companyAchievementProgress(state:VoxeraState,memberId=SELF_ID){
 const seen=new Set<string>();
 const records=state.activityRequests.filter(request=>{
  const policy=ACTIVITY_POLICIES.find(p=>p.id===request.policyId);
  const key=request.policyId+'|'+request.date;
  if(request.status!=='approved'||(request.memberId||SELF_ID)!==memberId||!policy||(request.awardedPoints??policy.points)<=0||seen.has(key))return false;
  seen.add(key);return true;
 });
 const definitions=[
  {id:'company_learning',policy:'learning',title:'지식을 나누는 동료',description:'직무 교육·사내 지식 공유 1건 승인',max:1},
  {id:'company_improvement',policy:'improvement',title:'업무 개선 실천가',description:'업무 개선·자동화 적용 1건 승인',max:1},
  {id:'company_collaboration',policy:'collaboration',title:'함께 일하고 싶은 동료',description:'협업 기여·동료 지원 1건 승인',max:1},
  {id:'company_project',policy:'achievement',title:'프로젝트 성과 기여자',description:'프로젝트 성과·목표 달성 1건 승인',max:1},
  {id:'company_character',policy:'character',title:'배려와 책임의 동료',description:'인성·배려·책임감 실천 추천 1건 승인',max:1},
  {id:'company_contributor',policy:'all',title:'꾸준한 사내 기여',description:'실제 활동·성과·추천 총 3건 승인',max:3},
 ];
 const achievements=definitions.map(def=>{const count=records.filter(r=>def.policy==='all'||r.policyId===def.policy).length;return {...def,count,cur:Math.min(count,def.max),done:count>=def.max};});
 const earnedPoints=records.reduce((sum,r)=>sum+(r.awardedPoints??ACTIVITY_POLICIES.find(p=>p.id===r.policyId)!.points),0);
 return {achievements,records,earnedPoints,done:achievements.filter(a=>a.done).length};
}
