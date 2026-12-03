import { useState } from 'react';
import { useVoxera } from '../context/VoxeraContext';
import { WELFARE_CATALOG } from '../data/voxeraData';
import { playVoxelSound } from '../utils/sound';
import { couponStatus } from '../utils/welfare';

export function WelfareWalletView() {
  const { state, useCouponInWallet } = useVoxera();
  const [selectedId, setSelectedId] = useState<string>('coffee');
  const [walletLog, setWalletLog] = useState(
    '앱 내 쿠폰함입니다. 실제 매장 결제는 추후 연결 예정입니다.'
  );

  const selectedCoupon =
    WELFARE_CATALOG.find((c) => c.id === selectedId) || WELFARE_CATALOG[0];
  const isSelectedOwned = state.perks.includes(selectedCoupon.id);
  const isSelectedUsed = state.usedPerks.includes(selectedCoupon.id);
  const selectedStatus = couponStatus(state, selectedCoupon);
  const selectedAvailable = selectedStatus === 'available';

  const selectedStatusLabel = selectedStatus === 'pending' ? 'HR 승인 대기'
    : selectedStatus === 'rejected' ? '반려됨' : isSelectedUsed
    ? '사용 완료'
    : isSelectedOwned
      ? '사용 가능'
      : '미발급';

  const selectedStatusClass = isSelectedUsed
    ? 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant'
    : isSelectedOwned
      ? 'bg-light-secondary-container text-light-on-secondary-container'
      : 'bg-light-tertiary-container text-light-on-tertiary-container';

  const handleSelectBarcode = (id: string) => {
    playVoxelSound('click', state.muted);
    setSelectedId(id);
    const target = WELFARE_CATALOG.find((c) => c.id === id);
    if (target) {
      const status = couponStatus(state, target);
      setWalletLog(status === 'available' ? `[${target.title}] 앱 내 사용 처리가 가능합니다.`
        : status === 'pending' ? 'HR 승인 후 사용할 수 있습니다.'
        : status === 'used' ? '이미 사용 완료된 쿠폰입니다.' : '혜택을 먼저 발급해 주세요.');
    }
  };

  const handleUseOrIssue = (id: string) => {
    setSelectedId(id);
    const res = useCouponInWallet(id);
    setWalletLog(res.message);
  };

  return (
    <main className="flex-1 p-5 max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left (7 cols): Claimed Coupons & Active Barcode Pass */}
      <section className="lg:col-span-7 flex flex-col gap-5">
        {/* Active Barcode Card */}
        <div className="voxel-shadow bg-light-surface dark:bg-dark-surface border-2 border-light-outline dark:border-dark-outline rounded-md p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3 border-b-2 border-light-outline-variant dark:border-dark-outline-variant pb-3">
            <div>
              <span className="font-label text-xs font-bold text-light-primary dark:text-dark-primary">
                모바일 사원증 · 복지 바코드
              </span>
              <h2 className="font-headline text-xl font-bold text-light-on-surface dark:text-dark-on-surface mt-0.5">
                {selectedCoupon.title}
              </h2>
            </div>
            <span
              className={`px-2.5 py-1 border-2 border-light-outline dark:border-dark-outline rounded-sm font-label text-xs font-bold whitespace-nowrap shrink-0 ${selectedStatusClass}`}
            >
              {selectedStatusLabel}
            </span>
          </div>

          <div className="p-4 bg-light-surface-container-low dark:bg-dark-surface-container border-2 border-light-outline dark:border-dark-outline rounded flex flex-col items-center gap-2.5">
            {selectedAvailable && <div className="w-full h-16 barcode-bars rounded-sm" aria-hidden="true" />}
            <span className="font-mono text-sm sm:text-base font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums tracking-wider">
              {selectedAvailable ? selectedCoupon.code : selectedStatusLabel}
            </span>
            <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant text-center">
              {walletLog}
            </p>
          </div>
        </div>

        {/* Coupon Grid */}
        <div className="voxel-shadow bg-light-surface dark:bg-dark-surface border-2 border-light-outline dark:border-dark-outline rounded-md p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between border-b-2 border-light-outline-variant dark:border-dark-outline-variant pb-2">
            <h3 className="font-title text-base font-bold text-light-on-surface dark:text-dark-on-surface">
              보유 복지 쿠폰 &amp; 혜택
            </h3>
            <span className="font-label text-xs font-bold text-light-primary dark:text-dark-primary tabular-nums">
              총 {WELFARE_CATALOG.length}종
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {WELFARE_CATALOG.map((c) => {
              const isOwned = state.perks.includes(c.id);
              const isUsed = state.usedPerks.includes(c.id);
              const isActive = selectedId === c.id;
              const status = couponStatus(state, c);
              const isBlocked = status === 'pending' || status === 'rejected';

              return (
                <article
                  key={c.id}
                  className={`voxel-shadow-sm p-3.5 border-2 rounded flex flex-col justify-between gap-3 ${
                    isActive
                      ? 'bg-light-surface dark:bg-dark-surface-container-high border-light-primary dark:border-dark-primary'
                      : 'bg-light-surface-container-low dark:bg-dark-surface-container border-light-outline dark:border-dark-outline'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline rounded-sm font-label text-[11px] font-bold">
                        {c.cat}
                      </span>
                      <span className="font-label text-xs font-bold text-light-primary dark:text-dark-primary tabular-nums">
                        {status === 'pending' ? 'HR 승인 대기' : status === 'rejected' ? '반려됨' : isUsed ? '사용 완료' : isOwned ? '보유 중' : `${c.cost.toLocaleString()} P`}
                      </span>
                    </div>
                    <h4 className="font-title text-sm font-bold text-light-on-surface dark:text-dark-on-surface mt-2">
                      {c.title}
                    </h4>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleSelectBarcode(c.id)}
                      className="voxel-shadow-sm flex-1 py-1.5 bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border-2 border-light-outline dark:border-dark-outline rounded font-label text-xs font-bold cursor-pointer"
                    >
                      바코드
                    </button>
                    <button
                      type="button"
                      onClick={() => handleUseOrIssue(c.id)}
                      disabled={isUsed || isBlocked}
                      className={`voxel-shadow-sm flex-1 py-1.5 border-2 border-light-outline rounded font-label text-xs font-bold ${
                        isUsed || isBlocked
                          ? 'bg-light-surface-container dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant cursor-not-allowed'
                          : isOwned
                            ? 'bg-light-secondary-container text-light-on-secondary-container cursor-pointer'
                            : 'bg-light-tertiary-container text-light-on-tertiary-container cursor-pointer'
                      }`}
                    >
                      {status === 'pending' ? '승인 대기' : status === 'rejected' ? '반려됨' : isUsed ? '완료됨' : isOwned ? '사용하기' : c.requiresApproval ? '승인 신청' : '즉시 발급'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Right (5 cols): Point Summary & Usage History */}
      <aside className="lg:col-span-5 flex flex-col gap-5">
        <div className="voxel-shadow bg-light-surface dark:bg-dark-surface border-2 border-light-outline dark:border-dark-outline rounded-md p-5 flex flex-col gap-3">
          <h3 className="font-title text-base font-bold text-light-on-surface dark:text-dark-on-surface border-b-2 border-light-outline-variant dark:border-dark-outline-variant pb-2">
            사내 포인트 요약
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-light-surface-container-low dark:bg-dark-surface-container border-2 border-light-outline dark:border-dark-outline rounded">
              <span className="font-label text-[11px] font-bold text-light-primary dark:text-dark-primary block">
                보유 포인트
              </span>
              <span className="font-display text-xl font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                {state.points.toLocaleString()} P
              </span>
            </div>
            <div className="p-3 bg-light-surface-container-low dark:bg-dark-surface-container border-2 border-light-outline dark:border-dark-outline rounded">
              <span className="font-label text-[11px] font-bold text-light-secondary dark:text-dark-secondary block">
                발급 혜택
              </span>
              <span className="font-display text-xl font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                {state.perks.length} 건
              </span>
            </div>
          </div>
        </div>

        <div className="voxel-shadow bg-light-surface dark:bg-dark-surface border-2 border-light-outline dark:border-dark-outline rounded-md p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between border-b-2 border-light-outline-variant dark:border-dark-outline-variant pb-2">
            <h3 className="font-title text-base font-bold text-light-on-surface dark:text-dark-on-surface">
              최근 적립 · 사용 내역
            </h3>
            <span className="font-label text-[11px] font-bold text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {state.transactions.length}건
            </span>
          </div>

          <div className="flex flex-col gap-2 max-h-96 overflow-y-auto pr-1">
            {state.transactions.map((tx) => (
              <div
                key={tx.id}
                className="p-3 bg-light-surface-container-low dark:bg-dark-surface-container border-2 border-light-outline dark:border-dark-outline rounded flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <span className="font-title text-sm font-bold text-light-on-surface dark:text-dark-on-surface block truncate">
                    {tx.title}
                  </span>
                  <span className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant block">
                    {tx.subtitle} · {tx.timestamp}
                  </span>
                </div>
                <span
                  className={`font-label text-xs font-bold tabular-nums whitespace-nowrap shrink-0 ${
                    tx.amount >= 0
                      ? 'text-light-secondary dark:text-dark-secondary'
                      : 'text-light-error dark:text-dark-error'
                  }`}
                >
                  {tx.amount >= 0 ? `+${tx.amount.toLocaleString()} P` : `${tx.amount.toLocaleString()} P`}
                </span>
              </div>
            ))}
          </div>
        </div>
      </aside>
    </main>
  );
}
