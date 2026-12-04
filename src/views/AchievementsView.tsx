import { useState } from 'react';
import { useVoxera } from '../context/VoxeraContext';

type TrophyFilter = 'all' | 'work' | 'hunt' | 'life';

export function AchievementsView() {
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
      setTrophyLog(`[${title}] 보상 +${rewardPts.toLocaleString()} P 지급 완료!`);
    }
  };

  const tabClass = (cat: TrophyFilter) =>
    `voxel-shadow-sm px-3.5 py-1.5 border-2 border-light-outline dark:border-dark-outline rounded font-body text-xs font-bold cursor-pointer whitespace-nowrap ${
      filter === cat
        ? 'bg-light-primary-container text-light-on-primary-container'
        : 'bg-light-surface dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high'
    }`;

  return (
    <main className="achievements-page flex-1 w-full mx-auto flex flex-col gap-6">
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
              업적 달성 현황
            </span>
            <p className="font-display text-2xl font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {doneAchievementsCount} / {achievements.length} 완료
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <span className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              사내 등급 승급까지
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
          전체 업적 ({achievements.length})
        </button>
        <button type="button" onClick={() => setFilter('work')} className={tabClass('work')}>
          사내 업무 · 복지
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
    </main>
  );
}
