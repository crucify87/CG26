import { SELF_ID, teamLabel } from '../utils/personnel';
import { ActivityPanel } from '../components/ActivityPanel';
import { useEffect, useRef, useState } from 'react';
import './hr-reset.css';
import { useVoxera } from '../context/VoxeraContext';
import { POINT_EARN_POLICIES } from '../data/voxeraData';
import type { HrRequestStatus } from '../types/voxera';

type ReqFilter = 'all' | 'pending' | 'approved';

export function HrAdminView() {
  const { state, decideHrRequest, grantHrBonus, resetHrPoints } = useVoxera();

  const [resetTarget,setResetTarget]=useState<{id:string;label:string}|null>(null);
  const resetDialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    const dialog=resetDialog.current;
    if(resetTarget && !dialog?.open)dialog?.showModal();
    else if(!resetTarget && dialog?.open)dialog.close();
  },[resetTarget]);
  const [filter, setFilter] = useState<ReqFilter>('all');
  const [target, setTarget] = useState<string>(SELF_ID);
  const [teamScope,setTeamScope]=useState('all');
  const targetMembers=state.members.filter(m=>teamScope==='all'||m.teamId===teamScope);
  const [reason, setReason] = useState('월간 우수 프로젝트 & 팀 협업 감사 보너스');
  const [hrLog, setHrLog] = useState(
    '임직원이 포인트로 신청한 복지 혜택을 검토하고 즉시 승인할 수 있습니다.'
  );

  const pendingCount = state.hrRequests.filter((r) => r.status === 'pending').length;
  const approvedCount = state.hrRequests.filter((r) => r.status === 'approved').length;
  const usageRate = state.hrRequests.length ? Math.round(approvedCount / state.hrRequests.length * 100) : 0;

  const filteredRequests = state.hrRequests.filter(
    (r) => filter === 'all' || r.status === filter
  );

  const handleDecide = (id: number, user: string, perk: string, nextStatus: HrRequestStatus) => {
    decideHrRequest(id, nextStatus);
    setHrLog(
      `[${user}]님의 [${perk}] 신청이 ${nextStatus === 'approved' ? '승인' : '반려'} 처리되었습니다.`
    );
  };

  const handleGrant = (amount: number) => {
    const msg = grantHrBonus(target, amount, reason);
    setHrLog(msg);
  };

  const tabClass = (f: ReqFilter) =>
    `px-2.5 py-1 border border-light-outline dark:border-dark-outline rounded-sm font-label text-xs font-bold cursor-pointer whitespace-nowrap ${
      filter === f
        ? 'bg-light-primary-container text-light-on-primary-container'
        : 'bg-light-surface dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface'
    }`;

  return (
    <main className="hr-page flex-1 w-full mx-auto flex flex-col gap-6">
      <ActivityPanel review/>
      {/* Top KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="voxel-shadow bg-light-surface dark:bg-dark-surface border-2 border-light-outline dark:border-dark-outline rounded-md p-4">
          <span className="font-label text-xs font-bold text-light-primary dark:text-dark-primary block">
            총 발행 복지 포인트
          </span>
          <span className="font-display text-xl font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums mt-1 block">
            {state.totalIssued.toLocaleString()} P
          </span>
        </div>
        <div className="voxel-shadow bg-light-surface dark:bg-dark-surface border-2 border-light-outline dark:border-dark-outline rounded-md p-4">
          <span className="font-label text-xs font-bold text-light-error dark:text-dark-error block">
            승인 대기 신청
          </span>
          <span className="font-display text-xl font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums mt-1 block">
            {pendingCount} 건
          </span>
        </div>
        <div className="voxel-shadow bg-light-surface dark:bg-dark-surface border-2 border-light-outline dark:border-dark-outline rounded-md p-4">
          <span className="font-label text-xs font-bold text-light-secondary dark:text-dark-secondary block">
            복지 신청 승인율
          </span>
          <span className="font-display text-xl font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums mt-1 block">
            {usageRate}%
          </span>
        </div>
        <div className="voxel-shadow bg-light-surface dark:bg-dark-surface border-2 border-light-outline dark:border-dark-outline rounded-md p-4">
          <span className="font-label text-xs font-bold text-light-on-surface-variant dark:text-dark-on-surface-variant block">
            현재 등록 계정
          </span>
          <span className="font-display text-xl font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums mt-1 block">
            {state.members.length} 명
          </span>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left (7 cols): Welfare Approval Queue */}
        <section className="lg:col-span-7 voxel-shadow bg-light-surface dark:bg-dark-surface border-2 border-light-outline dark:border-dark-outline rounded-md p-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-light-outline-variant dark:border-dark-outline-variant pb-3">
            <h2 className="font-title text-base font-bold text-light-on-surface dark:text-dark-on-surface">
              복지 혜택 · 반차 승인 대기열
            </h2>
            <div className="flex items-center gap-1.5">
              <button type="button" onClick={() => setFilter('all')} className={tabClass('all')}>
                전체
              </button>
              <button
                type="button"
                onClick={() => setFilter('pending')}
                className={tabClass('pending')}
              >
                대기
              </button>
              <button
                type="button"
                onClick={() => setFilter('approved')}
                className={tabClass('approved')}
              >
                승인
              </button>
            </div>
          </div>

          <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {hrLog}
          </p>

          <div className="flex flex-col gap-2.5">
            {filteredRequests.length === 0 ? (
              <div className="p-6 bg-light-surface-container-low dark:bg-dark-surface-container border-2 border-dashed border-light-outline-variant dark:border-dark-outline-variant rounded text-center">
                <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  해당 상태의 복지 승인 신청이 없습니다.
                </p>
              </div>
            ) : (
              filteredRequests.map((r) => {
                const badgeClass =
                  r.status === 'approved'
                    ? 'bg-light-secondary-container text-light-on-secondary-container'
                    : r.status === 'rejected'
                      ? 'bg-light-error-container text-light-on-error-container'
                      : 'bg-light-tertiary-container text-light-on-tertiary-container';
                const badgeLabel =
                  r.status === 'approved'
                    ? '승인 완료'
                    : r.status === 'rejected'
                      ? '반려됨'
                      : '승인 대기';

                return (
                  <div
                    key={r.id}
                    className="p-3 bg-light-surface-container-low dark:bg-dark-surface-container border-2 border-light-outline dark:border-dark-outline rounded flex flex-wrap items-center justify-between gap-2"
                  >
                    <div>
                      <span className="font-label text-[11px] font-bold text-light-primary dark:text-dark-primary block">
                        {r.user}
                      </span>
                      <span className="font-title text-sm font-bold text-light-on-surface dark:text-dark-on-surface block tabular-nums">
                        {r.perk} ({r.cost.toLocaleString()} P)
                      </span>
                    </div>

                    {r.status === 'pending' ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleDecide(r.id, r.user, r.perk, 'approved')}
                          className="voxel-shadow-sm px-2.5 py-1 bg-light-secondary-container text-light-on-secondary-container border-2 border-light-outline rounded font-label text-xs font-bold cursor-pointer"
                        >
                          승인
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDecide(r.id, r.user, r.perk, 'rejected')}
                          className="voxel-shadow-sm px-2.5 py-1 bg-light-error-container text-light-on-error-container border-2 border-light-outline rounded font-label text-xs font-bold cursor-pointer"
                        >
                          반려
                        </button>
                      </div>
                    ) : (
                      <span
                        className={`px-2.5 py-1 border border-light-outline rounded-sm font-label text-xs font-bold ${badgeClass}`}
                      >
                        {badgeLabel}
                      </span>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Right (5 cols): Bonus Point Grant & Earning Policy */}
        <aside className="lg:col-span-5 flex flex-col gap-5">
          {/* Grant Bonus Points */}
          <div className="voxel-shadow bg-light-surface dark:bg-dark-surface border-2 border-light-outline dark:border-dark-outline rounded-md p-5 flex flex-col gap-3">
            <h3 className="font-title text-base font-bold text-light-on-surface dark:text-dark-on-surface border-b-2 border-light-outline-variant dark:border-dark-outline-variant pb-2">
              특별 복지 포인트 지급
            </h3>

            <div className="flex flex-col gap-2.5">
              <label className="font-label text-xs" htmlFor="hr-team">대상 팀</label>
              <select id="hr-team" className="bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline rounded p-2" value={teamScope} onChange={e=>{const value=e.target.value;setTeamScope(value);setTarget(value==='all'?'all':'team:'+value);}}><option value="all">모든 팀</option>{state.teams.map(team=><option key={team.id} value={team.id}>{team.name}</option>)}</select>
              <label
                className="font-label text-xs font-bold text-light-on-surface-variant dark:text-dark-on-surface-variant"
                htmlFor="hr-target"
              >
                대상 임직원
              </label>
              <select
                id="hr-target"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                className="bg-light-surface-container-low dark:bg-dark-surface-container border-2 border-light-outline dark:border-dark-outline rounded px-2.5 py-2 font-body text-sm text-light-on-surface dark:text-dark-on-surface"
              >
                {targetMembers.map(member=><option key={member.id} value={member.id}>{member.name} · {teamLabel(state.teams,member.teamId)}{member.id===SELF_ID?' (내 계정)':''}</option>)}
                <option value={teamScope==='all'?'all':'team:'+teamScope}>{teamScope==='all'?'전체 임직원':'선택한 팀 전체'} ({targetMembers.length}명)</option>
              </select>

              <label
                className="font-label text-xs font-bold text-light-on-surface-variant dark:text-dark-on-surface-variant"
                htmlFor="hr-reason"
              >
                지급 사유
              </label>
              <input
                id="hr-reason"
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="bg-light-surface-container-low dark:bg-dark-surface-container border-2 border-light-outline dark:border-dark-outline rounded px-2.5 py-2 font-body text-sm text-light-on-surface dark:text-dark-on-surface"
              />

              <div className="grid grid-cols-3 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleGrant(300)}
                  className="voxel-shadow-sm py-2 bg-light-tertiary-container text-light-on-tertiary-container border-2 border-light-outline rounded font-label text-xs font-bold tabular-nums cursor-pointer"
                >
                  +300 P
                </button>
                <button
                  type="button"
                  onClick={() => handleGrant(500)}
                  className="voxel-shadow-sm py-2 bg-light-tertiary-container text-light-on-tertiary-container border-2 border-light-outline rounded font-label text-xs font-bold tabular-nums cursor-pointer"
                >
                  +500 P
                </button>
                <button
                  type="button"
                  onClick={() => handleGrant(1000)}
                  className="voxel-shadow-sm py-2 bg-light-primary-container text-light-on-primary-container border-2 border-light-outline rounded font-label text-xs font-bold tabular-nums cursor-pointer"
                >
                  +1,000 P
                </button>
              </div>
            </div>
          </div>

          <div className="equipment-card flex flex-col gap-3">
            <h3 className="font-bold text-sm">복지 포인트 초기화</h3>
            <p className="text-xs">위에서 선택한 임직원·팀·전체 대상의 잔액을 0 P로 변경합니다. 지급·사용 이력과 게임 골드, 장비는 유지됩니다.</p>
            <button type="button" className="px-3 py-2 rounded border-2 bg-light-error-container text-light-on-error-container" onClick={()=>setResetTarget({id:target,label:target==='all'?'전체 임직원':target.startsWith('team:')?teamLabel(state.teams,target.slice(5)):state.members.find(m=>m.id===target)?.name||'선택한 대상'})}>선택 대상 포인트 초기화</button>
            <dialog ref={resetDialog} className="hr-reset-dialog" aria-labelledby="hr-reset-title" aria-describedby="hr-reset-description" onCancel={()=>setResetTarget(null)} onClose={()=>setResetTarget(null)}>
              <h2 id="hr-reset-title">포인트를 초기화하시겠습니까?</h2>
              <p id="hr-reset-description"><strong>{resetTarget?.label}</strong>의 복지 포인트 잔액을 <strong>0 P</strong>로 변경합니다.</p>
              <p>초기화한 잔액은 복구할 수 없습니다. 지급·사용 이력과 게임 골드·장비는 유지됩니다.</p>
              <div className="hr-reset-actions">
                <button type="button" autoFocus onClick={()=>resetDialog.current?.close()}>취소</button>
                <button type="button" className="hr-reset-confirm" onClick={()=>{if(!resetTarget || !resetDialog.current?.open)return;resetDialog.current.close();setResetTarget(null);setHrLog(resetHrPoints(resetTarget.id));}}>확인 · 0 P로 초기화</button>
              </div>
            </dialog>
            <p role="status" className="text-xs">{hrLog}</p>
          </div>

          <div className="equipment-card"><h3 className="font-bold text-sm mb-3">등록 임직원 포인트</h3><p className="hr-target-summary">다른 임직원에게 지급하면 내 복지 잔액은 증가하지 않습니다. 이름·팀 설정에서 지급 대상을 추가하거나 수정하세요.</p><div className="hr-member-balances">{state.members.map(member=><div key={member.id}><span>{member.name}<br/><small>{teamLabel(state.teams,member.teamId)}</small></span><strong>{(member.id===SELF_ID?state.points:member.points).toLocaleString()} P</strong></div>)}</div></div>
          {/* Point Policy */}
          <div className="voxel-shadow bg-light-surface dark:bg-dark-surface border-2 border-light-outline dark:border-dark-outline rounded-md p-5 flex flex-col gap-2.5">
            <h3 className="font-title text-base font-bold text-light-on-surface dark:text-dark-on-surface border-b-2 border-light-outline-variant dark:border-dark-outline-variant pb-2">
              포인트 적립 기준표
            </h3>
            <div className="flex flex-col gap-1.5">
              {POINT_EARN_POLICIES.map((p) => (
                <div
                  key={p.label}
                  className="p-2.5 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded flex items-center justify-between gap-2"
                >
                  <span className="font-body text-xs text-light-on-surface dark:text-dark-on-surface">
                    {p.label}
                  </span>
                  <span
                    className={`font-label text-xs font-bold tabular-nums whitespace-nowrap ${
                      p.accent === 'secondary'
                        ? 'text-light-secondary dark:text-dark-secondary'
                        : 'text-light-primary dark:text-dark-primary'
                    }`}
                  >
                    {p.reward}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="activity-selected"><strong>실제 활동 승인 현황</strong><p>승인 {state.activityRequests.filter(r=>r.status==='approved').length}건 · 대기 {state.activityRequests.filter(r=>r.status==='pending').length}건 · 반려 {state.activityRequests.filter(r=>r.status==='rejected').length}건</p></div>
        </aside>
      </div>
    </main>
  );
}
