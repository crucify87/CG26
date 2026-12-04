import { ACTIVITY_POLICIES } from '../data/activityPolicies';
import type { ActivityRequest, VoxeraState } from '../types/voxera';
export function awardGameCoins(state: VoxeraState, amount: number): VoxeraState {
  if (!Number.isFinite(amount) || amount <= 0) return state;
  const gameCoins = state.gameCoins + Math.floor(amount);
  return { ...state, gameCoins, gamePeakCoins: Math.max(state.gamePeakCoins, gameCoins) };
}
export function validateActivity(state: VoxeraState, input: Pick<ActivityRequest,'policyId'|'date'|'evidence'|'reference'>, today: string): string | null {
  if (!ACTIVITY_POLICIES.some(p=>p.id===input.policyId)) return '활동 유형을 선택해 주세요.';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date) || !Number.isFinite(Date.parse(input.date)) || new Date(input.date).toISOString().slice(0,10)!==input.date || input.date>today) return '미래 날짜가 아닌 실제 활동일을 입력해 주세요.';
  if (input.evidence.trim().length<10 || input.evidence.length>3000) return '활동 내용과 성과를 10~3,000자로 작성해 주세요.';
  if (input.reference && !/^https?:\/\/\S+$/i.test(input.reference)) return '참고 링크는 http 또는 https 주소로 입력해 주세요.';
  if (state.activityRequests.some(r=>r.policyId===input.policyId && r.date===input.date && r.status!=='rejected')) return '동일 유형·활동일의 신청이 이미 있습니다. 기존 신청을 확인해 주세요.';
  return null;
}
export function resolveActivity(state: VoxeraState, id: string, status: 'approved'|'rejected', note: string, reviewedAt: string): VoxeraState {
  const request=state.activityRequests.find(r=>r.id===id);
  const policy=ACTIVITY_POLICIES.find(p=>p.id===request?.policyId);
  if (!request || request.status!=='pending' || !policy || (status==='rejected'&&!note.trim())) return state;
  const awarded=status==='approved'?policy.points:0;
  return {
    ...state, points:state.points+awarded, peakPoints:Math.max(state.peakPoints,state.points+awarded),
    totalIssued:state.totalIssued+awarded, deptBonus:state.deptBonus+awarded,
    activityRequests:state.activityRequests.map(r=>r.id===id?{...r,status,reviewedAt,reviewNote:note.trim()||'활동 내용 확인 후 승인'}:r),
    transactions:awarded?[{id:`activity-${id}`,title:request.title,subtitle:'실제 활동 · HR 승인 적립',amount:awarded,timestamp:reviewedAt},...state.transactions].slice(0,32):state.transactions,
  };
}
