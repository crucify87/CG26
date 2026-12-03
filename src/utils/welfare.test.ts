import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { VoxeraState, WelfareCoupon } from '../types/voxera';
import { couponStatus, resolveHrRequest } from './welfare';

const coupon = { id: 'leave', requiresApproval: true } as WelfareCoupon;
function fixture(): VoxeraState {
  return {
    points: 700, perks: ['leave'], usedPerks: [], transactions: [],
    hrRequests: [{ id: 100, user: '지우', perk: '반차권', cost: 2500,
      couponId: 'leave', chargedToAccount: true, status: 'pending' }],
  } as unknown as VoxeraState;
}
test('승인 전 사용 불가, 승인 후 사용 가능', () => {
  const state = fixture();
  assert.equal(couponStatus(state, coupon), 'pending');
  const approved = resolveHrRequest(state, 100, 'approved', 'now');
  assert.equal(couponStatus(approved, coupon), 'available');
  assert.equal(approved.points, 700);
});
test('반려 시 차감 포인트를 한 번만 환불하고 쿠폰 회수', () => {
  const rejected = resolveHrRequest(fixture(), 100, 'rejected', 'now');
  assert.equal(rejected.points, 3200);
  assert.equal(couponStatus(rejected, coupon), 'unissued');
  assert.equal(rejected.transactions.length, 1);
  assert.equal(resolveHrRequest(rejected, 100, 'rejected', 'later'), rejected);
  assert.equal(resolveHrRequest(rejected, 100, 'approved', 'later'), rejected);
});
test('샘플 직원 요청 반려로 내 잔액 증가 금지', () => {
  const state = fixture();
  state.hrRequests[0] = { ...state.hrRequests[0], id: 1, chargedToAccount: undefined };
  assert.equal(resolveHrRequest(state, 1, 'rejected', 'now').points, 700);
});
test('기존 저장 데이터의 유료 신청도 환불', () => {
  const state = fixture();
  delete state.hrRequests[0].chargedToAccount;
  assert.equal(resolveHrRequest(state, 100, 'rejected', 'now').points, 3200);
});
test('승인 내역 없는 쿠폰 및 사용 완료 쿠폰 차단', () => {
  const state = fixture();
  state.hrRequests = [];
  assert.equal(couponStatus(state, coupon), 'pending');
  state.usedPerks = ['leave'];
  assert.equal(couponStatus(state, coupon), 'used');
});
test('재신청은 가장 최근 승인 상태를 적용', () => {
  const state = fixture();
  state.hrRequests.push({ ...state.hrRequests[0], id: 99, status: 'approved' });
  assert.equal(couponStatus(state, coupon), 'pending');
});
