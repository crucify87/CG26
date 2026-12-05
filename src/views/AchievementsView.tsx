import {companyAchievementProgress} from '../utils/companyAchievements';
import {MEMBER_ROLES,SELF_ID,memberRole,teamLabel} from '../utils/personnel';
import {ACTIVITY_POLICIES} from '../data/activityPolicies';
import './achievements.css';
import { useMemo, useState } from 'react';
import { useVoxera } from '../context/VoxeraContext';

type TrophyFilter = 'all' | 'work' | 'hunt' | 'life';

function GameAchievementsPanel() {
  const {
    state,
    achievements,
    doneAchievementsCount,
    claimTrophy,
    setActiveView,
  } = useVoxera();

  const [filter, setFilter] = useState<TrophyFilter>('all');
  const [trophyLog, setTrophyLog] = useState('달성한 업적 보상을 수령하세요');

  const pctTotal = Math.round((doneAchievementsCount / achievements.length) * 100);
  const filtered = achievements.filter((a) => filter === 'all' || a.cat === filter);

  const handleClaim = (id: string, rewardPts: number, title: string) => {
    const ok = claimTrophy(id, rewardPts, title);
    if (ok) {
      setTrophyLog(`[${title}] 보상 +${rewardPts.toLocaleString()} G 지급 완료!`);
    }
  };

  const tabClass = (cat: TrophyFilter) =>
    `voxel-shadow-sm px-3.5 py-1.5 border-2 border-light-outline dark:border-dark-outline rounded font-body text-xs font-bold cursor-pointer whitespace-nowrap ${
      filter === cat
        ? 'bg-light-primary-container text-light-on-primary-container'
        : 'bg-light-surface dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high'
    }`;

  return (
    <section className="game-achievements-panel" aria-label="게임 업적 목록">
      {/* Top Summary Banner */}
      <section className="voxel-shadow bg-light-surface dark:bg-dark-surface border-2 border-light-outline dark:border-dark-outline rounded-md p-6 grid grid-cols-1 md:grid-cols-3 gap-5 items-center">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 bg-light-tertiary-container text-light-on-tertiary-container border-2 border-light-outline rounded flex items-center justify-center voxel-shadow-sm shrink-0">
            <span className="material-symbols-outlined text-3xl" aria-hidden="true">
              emoji_events
            </span>
          </div>
          <div>
            <span className="font-label text-xs font-bold text-light-primary dark:text-dark-primary">
              게임 업적 달성 현황
            </span>
            <p className="font-display text-2xl font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {doneAchievementsCount} / {achievements.length} 완료
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <span className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              게임 업적 진행률
            </span>
            <span className="font-label text-xs font-bold text-light-primary dark:text-dark-primary tabular-nums">
              {pctTotal}%
            </span>
          </div>
          <div className="h-4 bg-light-surface-container dark:bg-dark-surface-container border-2 border-light-outline dark:border-dark-outline rounded-sm overflow-hidden">
            <div
              className="h-full bg-light-primary-container transition-all duration-200"
              style={{ width: `${pctTotal}%` }}
            />
          </div>
        </div>

        <div className="flex items-center md:justify-end">
          <span className="px-3 py-1.5 bg-light-secondary-container text-light-on-secondary-container border-2 border-light-outline rounded font-label text-xs font-bold">
            {trophyLog}
          </span>
        </div>
      </section>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => setFilter('all')} className={tabClass('all')}>
          전체 게임 업적 ({achievements.length})
        </button>
        <button type="button" onClick={() => setFilter('work')} className={tabClass('work')}>
          게임 골드 · 가상 직업
        </button>
        <button type="button" onClick={() => setFilter('hunt')} className={tabClass('hunt')}>
          몬스터 사냥
        </button>
        <button type="button" onClick={() => setFilter('life')} className={tabClass('life')}>
          인테리어 · 라이프
        </button>
      </div>

      {/* Achievements Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
        {filtered.map((t) => {
          const isDone = t.cur >= t.max;
          const isClaimed = state.claimedTrophies.includes(t.id);
          const pctBar = Math.round((t.cur / t.max) * 100);

          return (
            <article
              key={t.id}
              className="voxel-shadow bg-light-surface dark:bg-dark-surface border-2 border-light-outline dark:border-dark-outline rounded-md p-4 flex flex-col justify-between gap-4 h-full"
            >
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`px-2 py-0.5 border-2 border-light-outline rounded-sm font-label text-[11px] font-bold ${
                      isDone
                        ? 'bg-light-secondary-container text-light-on-secondary-container'
                        : 'bg-light-tertiary-container text-light-on-tertiary-container'
                    }`}
                  >
                    {isDone ? '달성 완료' : '진행 중'}
                  </span>
                  <span className="font-label text-xs font-bold text-light-primary dark:text-dark-primary tabular-nums">
                    {t.cur.toLocaleString()} / {t.max.toLocaleString()} {t.unit}
                  </span>
                </div>
                <h2 className="font-title text-base font-bold text-light-on-surface dark:text-dark-on-surface">
                  {t.title}
                </h2>
                <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                  {t.desc}
                </p>
                <div className="h-2.5 bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-sm overflow-hidden">
                  <div
                    className={`h-full transition-all duration-200 ${
                      isDone ? 'bg-light-secondary' : 'bg-light-primary-container'
                    }`}
                    style={{ width: `${pctBar}%` }}
                  />
                </div>
              </div>

              <div className="p-2.5 bg-light-surface-container-low dark:bg-dark-surface-container border-2 border-light-outline dark:border-dark-outline rounded flex items-center justify-between gap-2">
                <span className="font-label text-xs font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {t.rewardLabel}
                </span>
                {isClaimed ? (
                  <span className="font-label text-xs font-bold text-light-secondary dark:text-dark-secondary">
                    수령 완료
                  </span>
                ) : isDone ? (
                  <button
                    type="button"
                    onClick={() => handleClaim(t.id, t.rewardPts, t.title)}
                    className="voxel-shadow-sm px-2.5 py-1 bg-light-tertiary-container text-light-on-tertiary-container border-2 border-light-outline rounded font-label text-xs font-bold cursor-pointer"
                  >
                    보상 받기
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setActiveView(t.targetView)}
                    className="font-label text-xs font-bold text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
                  >
                    진행하기 →
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </section>
    </section>
  );
}

export function AchievementsView(){
 const [domain,setDomain]=useState<'game'|'company'>('game');
 return <main className="achievements-page flex-1 w-full mx-auto flex flex-col gap-6">
  <div className="achievement-domains" aria-label="업적 구분">
   <button type="button" aria-pressed={domain==='game'} onClick={()=>setDomain('game')}><strong>게임 업적</strong><span>사냥 · 게임 골드 · 가상 직업 · 인테리어<br/>보상: 게임 골드 G</span></button>
   <button type="button" aria-pressed={domain==='company'} onClick={()=>setDomain('company')}><strong>사내 업적</strong><span>실제 활동 · 프로젝트 · 협업 · 동료 추천<br/>HR 승인 기록과 복지 포인트 P</span></button>
  </div>
  <p className="achievement-separation">게임 업적은 게임 골드만 지급합니다. 사내 업적은 실제 기여의 승인 기록이며, 복지 포인트는 활동·추천 승인 시 지급됩니다. 업적 화면에서 중복 지급하지 않습니다.</p>
  {domain==='game'?<GameAchievementsPanel/>:<CompanyAchievementsPanel/>}
 </main>;
}
function CompanyAchievementsPanel(){
 const {state,setActiveView}=useVoxera();const [memberId,setMemberId]=useState(SELF_ID);
 const progress=useMemo(()=>companyAchievementProgress(state,memberId),[state.activityRequests,memberId]);
 return <section className="company-achievements-panel" aria-label="사내 업적 목록">
  <div className="company-achievement-summary">
   <label>사내 업적 대상<select value={memberId} onChange={e=>setMemberId(e.target.value)}>{state.members.map(m=><option key={m.id} value={m.id}>{m.name} · {teamLabel(state.teams,m.teamId)} · {MEMBER_ROLES[memberRole(m.role)]}{m.id===SELF_ID?' (내 계정)':''}</option>)}</select></label>
   <div><span>사내 업적 달성</span><strong>{progress.done} / {progress.achievements.length}</strong></div>
   <div><span>인정된 실제 기여</span><strong>{progress.records.length}건</strong></div>
   <div><span>승인 지급 누계</span><strong>{progress.earnedPoints.toLocaleString()} P</strong></div>
   <p>HR 승인된 활동과 추천만 집계합니다. 승인 대기·반려·중복 지급 없는 추가 추천은 달성 건수에서 제외됩니다. 지급 누계는 사용 전 누적 실적이며 현재 잔액과 다를 수 있습니다.</p>
  </div>
  <div className="company-achievement-cards">{progress.achievements.map(a=><article key={a.id} className={'company-achievement-card '+(a.done?'is-done':'')}><div><span>{a.done?'사내 업적 달성':'승인 실적 대기'}</span><strong>{a.cur} / {a.max}건</strong></div><h3>{a.title}</h3><p>{a.description}</p><div className="company-achievement-track" role="progressbar" aria-label={a.title} aria-valuenow={a.cur} aria-valuemin={0} aria-valuemax={a.max}><i style={{width:a.cur/a.max*100+'%'}}/></div></article>)}</div>
  <div className="company-records"><h3>사내 업적의 승인 근거</h3>{progress.records.length?progress.records.map(r=><article key={r.id}><div><h4>{r.title}</h4><span>{r.date} · {r.kind==='recommendation'?'동료 추천':'실제 활동'} · {r.applicantName} · {r.applicantTeam}</span>{r.kind==='recommendation'&&<p>추천자 {r.recommenderName} · {MEMBER_ROLES[memberRole(r.recommenderRole)]}</p>}<p>{r.reviewNote}</p></div><strong>+{(r.awardedPoints??ACTIVITY_POLICIES.find(p=>p.id===r.policyId)!.points).toLocaleString()} P</strong></article>):<p>아직 승인된 사내 기여가 없습니다. 실제 활동을 제출하거나 동료 추천을 받고 HR 검토를 완료해 주세요.</p>}<button onClick={()=>setActiveView('studio')}>활동·성과 및 동료 추천으로 이동 →</button></div>
 </section>;
}
