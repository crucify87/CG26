import type { HrRequestStatus, VoxeraState, WelfareCoupon } from '../types/voxera';

export function couponStatus(state: VoxeraState, coupon: WelfareCoupon) {
  if (!state.perks.includes(coupon.id)) return 'unissued';
  if (state.usedPerks.includes(coupon.id)) return 'used';
  if (coupon.requiresApproval) {
    const request = state.hrRequests.find((r) => r.couponId === coupon.id);
    if (request?.status === 'rejected') return 'rejected';
    if (request?.status !== 'approved') return 'pending';
  }
  return 'available';
}

export function resolveHrRequest(
  state: VoxeraState, id: number, status: HrRequestStatus, timestamp: string
): VoxeraState {
  const request = state.hrRequests.find((r) => r.id === id);
  if (!request || request.status !== 'pending' || status === 'pending') return state;
  // Seeded HR examples were never charged to this account.
  const refund = status === 'rejected' && request.couponId &&
    state.perks.includes(request.couponId) &&
    (request.chargedToAccount === true || (request.chargedToAccount === undefined && request.id > 4));
  return {
    ...state,
    hrRequests: state.hrRequests.map((r) => r.id === id ? { ...r, status } : r),
    ...(refund ? {
      points: state.points + request.cost,
      perks: state.perks.filter((c) => c !== request.couponId),
      usedPerks: state.usedPerks.filter((c) => c !== request.couponId),
      transactions: [{
        id: `refund-${id}`, title: `${request.perk} · 반려 환불`,
        subtitle: 'HR 반려 포인트 반환', amount: request.cost, timestamp,
      }, ...state.transactions].slice(0, 16),
    } : {}),
  };
}
