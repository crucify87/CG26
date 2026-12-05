import {gameTransaction} from './gameWallet';
import { ACTIVITY_POLICIES,RECOMMENDATION_POLICIES } from '../data/activityPolicies';
import type { ActivityRequest,ActivitySubmission,VoxeraState } from '../types/voxera';
import {MEMBER_ROLES,SELF_ID,memberRole,teamLabel} from './personnel';
export function awardGameCoins(state: VoxeraState, amount: number, title='게임 보상', subtitle='게임 골드 적립'): VoxeraState {
  if (!Number.isFinite(amount) || amount <= 0) return state;
  const gameCoins = state.gameCoins + Math.floor(amount);
  return { ...state, gameCoins, gamePeakCoins: Math.max(state.gamePeakCoins, gameCoins), gameTransactions:[gameTransaction(title,subtitle,Math.floor(amount)),...(state.gameTransactions||[])].slice(0,100) };
}
export function validateActivity(state: VoxeraState, input: ActivitySubmission, today: string): string | null {
  const recommendation=input.kind==='recommendation';
  const recipientId=recommendation?input.memberId:SELF_ID;
  const authorId=input.recommenderId||SELF_ID;
  if(recommendation){
    if(!state.members?.some(m=>m.id===recipientId))return '추천받을 임직원을 선택해 주세요.';
    if(!state.members?.some(m=>m.id===authorId))return '추천 작성자를 선택해 주세요.';
    if(recipientId===authorId)return '자기 자신은 추천할 수 없습니다. 다른 동료를 선택해 주세요.';
    if(!RECOMMENDATION_POLICIES.includes(input.policyId))return '협업·프로젝트·인성 추천 유형을 선택해 주세요.';
  }else if(input.policyId==='character')return '인성·배려·책임감은 동료 추천으로 제출해 주세요.';
  if (!ACTIVITY_POLICIES.some(p=>p.id===input.policyId)) return '활동 유형을 선택해 주세요.';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date) || !Number.isFinite(Date.parse(input.date)) || new Date(input.date).toISOString().slice(0,10)!==input.date || input.date>today) return '미래 날짜가 아닌 실제 활동일을 입력해 주세요.';
  if (input.evidence.trim().length<10 || input.evidence.length>3000) return '활동 내용과 성과를 10~3,000자로 작성해 주세요.';
  if (input.reference && (input.reference.length>2000 || !/^https?:\/\/\S+$/i.test(input.reference))) return '참고 링크는 http 또는 https 주소로 입력해 주세요.';
  if (state.activityRequests.some(r=>r.policyId===input.policyId && r.date===input.date && r.status!=='rejected' && (r.memberId||SELF_ID)===recipientId && (r.kind==='recommendation')===recommendation && (!recommendation||(r.recommenderId||SELF_ID)===authorId))) return '동일 작성자·대상·유형·활동일의 신청이 이미 있습니다.';
  return null;
}
export function buildActivityRequest(state:VoxeraState,input:ActivitySubmission,id:string,submittedAt:string):ActivityRequest{
 const recommendation=input.kind==='recommendation';
 const member=state.members.find(m=>m.id===(recommendation?input.memberId:SELF_ID))!;
 const author=state.members.find(m=>m.id===(input.recommenderId||SELF_ID))!;
 const policy=ACTIVITY_POLICIES.find(p=>p.id===input.policyId)!;
 return {...input,id,title:policy.title,kind:recommendation?'recommendation':'self',memberId:member.id,applicantName:member.name,applicantTeam:teamLabel(state.teams,member.teamId),applicantRole:memberRole(member.role),...(recommendation?{recommenderId:author.id,recommenderName:author.name,recommenderTeam:teamLabel(state.teams,author.teamId),recommenderRole:memberRole(author.role)}:{}),status:'pending',submittedAt};
}
export function activityAwardAmount(state:VoxeraState,request:ActivityRequest){
 const points=ACTIVITY_POLICIES.find(p=>p.id===request.policyId)?.points||0;
 const paid=state.activityRequests.some(r=>r.id!==request.id&&r.status==='approved'&&(r.awardedPoints??points)>0&&(r.memberId||SELF_ID)===(request.memberId||SELF_ID)&&r.policyId===request.policyId&&r.date===request.date);
 return paid?0:points;
}
export function resolveActivity(state: VoxeraState, id: string, status: 'approved'|'rejected', note: string, reviewedAt: string): VoxeraState {
  const request=state.activityRequests.find(r=>r.id===id);
  const policy=ACTIVITY_POLICIES.find(p=>p.id===request?.policyId);
  if (!request || request.status!=='pending' || !policy || (status==='rejected'&&!note.trim())) return state;
  const recipientId=request.memberId||SELF_ID;
  const recipient=state.members?.find(m=>m.id===recipientId);
  if(status==='approved'&&recipientId!==SELF_ID&&!recipient)return state;
  const awarded=status==='approved'?activityAwardAmount(state,request):0;
  const selfAward=recipientId===SELF_ID?awarded:0;
  const selfTeam=state.members?.find(m=>m.id===SELF_ID)?.teamId;
  const deptAward=recipientId===SELF_ID||recipient?.teamId===selfTeam?awarded:0;
  return {
    ...state, points:state.points+selfAward, peakPoints:Math.max(state.peakPoints,state.points+selfAward),
    ...(state.members?{members:state.members.map(m=>m.id===recipientId?{...m,points:(m.id===SELF_ID?state.points:m.points)+awarded}:m)}:{}),
    totalIssued:state.totalIssued+awarded, deptBonus:state.deptBonus+deptAward,
    activityRequests:state.activityRequests.map(r=>r.id===id?{...r,status,awardedPoints:awarded,reviewedAt,reviewNote:note.trim()||(status==='approved'&&awarded===0?'동일 대상·유형·활동일의 지급 이력이 있어 추천만 기록':'활동 내용 확인 후 승인')}:r),
    transactions:selfAward?[{id:`activity-${id}`,title:request.title,subtitle:request.kind==='recommendation'?`동료 추천 · ${request.recommenderName} (${MEMBER_ROLES[memberRole(request.recommenderRole)]}) · HR 승인`:'실제 활동 · HR 승인 적립',amount:selfAward,timestamp:reviewedAt},...state.transactions].slice(0,32):state.transactions,
  };
}
