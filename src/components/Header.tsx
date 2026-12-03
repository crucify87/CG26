import { useVoxera } from '../context/VoxeraContext';
import type { AppView } from '../types/voxera';

interface ViewMeta {
  title: string;
  badge: string;
  badgeTone: 'primary' | 'secondary' | 'error' | 'none';
  subtitle: string;
  icon: string;
}

const VIEW_META: Record<AppView, ViewMeta> = {
  studio: {
    title: '모던 라이프 스튜디오',
    badge: 'STANDALONE',
    badgeTone: 'primary',
    subtitle: '직업·N잡, 공간별 인테리어, 현대 취미를 업적과 연동해 즐기는 독립 라이프 시뮬레이션',
    icon: 'home',
  },
  myhouse: {
    title: 'VOXERA 마이 하우스',
    badge: 'SIMS LIFE',
    badgeTone: 'secondary',
    subtitle: '업적을 달성해 일·인테리어·취미 활동을 해금하는 현대판 라이프 시뮬레이션',
    icon: 'cottage',
  },
  hunt: {
    title: '복셀 몬스터 헌터',
    badge: 'BATTLE ARENA',
    badgeTone: 'error',
    subtitle: '몬스터를 사냥해 사내 복지 포인트와 희귀 장비를 획득하세요',
    icon: 'swords',
  },
  wallet: {
    title: '사내 복지 지갑 & 쿠폰함',
    badge: 'HR 연동',
    badgeTone: 'secondary',
    subtitle: '교환한 사내 카페 쿠폰·식대·반차권의 바코드를 바로 제시하고 사용 내역을 관리하세요',
    icon: 'wallet',
  },
  trophies: {
    title: '업적 달성 트로피 & 복지 보상',
    badge: 'TROPHY',
    badgeTone: 'none',
    subtitle: '사내 업무와 몬스터 사냥 업적을 달성해 복지 포인트 보너스와 특별 혜택을 해금하세요',
    icon: 'emoji_events',
  },
  hr: {
    title: 'HR · 사내 복지 관리자 대시보드',
    badge: 'ADMIN',
    badgeTone: 'primary',
    subtitle: '임직원 업무·사냥 포인트 발행 현황과 사내 복지 혜택 사용 신청을 승인·관리합니다',
    icon: 'admin_panel_settings',
  },
};

export function Header() {
  const {
    state,
    activeView,
    setActiveView,
    doneAchievementsCount,
    achievements,
    toggleDarkMode,
    toggleMuted,
  } = useVoxera();

  const meta = VIEW_META[activeView];
  const pendingHrCount = state.hrRequests.filter((r) => r.status === 'pending').length;

  const badgeClass =
    meta.badgeTone === 'primary'
      ? 'bg-light-primary-container text-light-on-primary-container'
      : meta.badgeTone === 'secondary'
        ? 'bg-light-secondary-container text-light-on-secondary-container'
        : 'bg-light-error-container text-light-on-error-container';

  const navBtnClass = (view: AppView, activeBg: string) => {
    const isActive = activeView === view;
    return `voxel-shadow-sm px-3 py-1.5 border-2 border-light-outline dark:border-dark-outline rounded font-label text-xs lg:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
      isActive
        ? activeBg
        : 'bg-light-surface dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high'
    }`;
  };

  return (
    <header className="app-header bg-light-surface dark:bg-dark-surface border-b-2 border-light-outline dark:border-dark-outline px-4 lg:px-5 py-3 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Left: Back button (on subviews) + Brand/Page Title */}
        <div className="header-brand flex items-center gap-3 min-w-0">
          {activeView !== 'studio' ? (
            <button
              type="button"
              onClick={() => setActiveView('studio')}
              className="voxel-shadow-sm inline-flex items-center gap-1 px-3 py-1.5 bg-light-surface dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border-2 border-light-outline dark:border-dark-outline rounded font-label text-sm font-bold hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-base" aria-hidden="true">
                arrow_back
              </span>
              <span>워크 &amp; 복지몰로</span>
            </button>
          ) : (
            <div className="w-9 h-9 bg-light-secondary text-light-on-secondary border-2 border-light-outline dark:border-dark-outline rounded flex items-center justify-center voxel-shadow-sm shrink-0">
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                {meta.icon}
              </span>
            </div>
          )}

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-headline text-lg lg:text-xl font-bold text-light-on-surface dark:text-dark-on-surface tracking-tight truncate">
                {meta.title}
              </h1>
              {meta.badgeTone !== 'none' && (
                <span
                  className={`px-2 py-0.5 border-2 border-light-outline dark:border-dark-outline rounded-sm font-label text-[11px] font-bold tracking-wide whitespace-nowrap shrink-0 ${badgeClass}`}
                >
                  {meta.badge}
                </span>
              )}
            </div>
            <p className="hidden sm:block font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant truncate max-w-xl">
              {meta.subtitle}
            </p>
          </div>
        </div>

        {/* Right: Controls, Live Balance & Cross-Screen Navigation */}
        <nav aria-label="주요 화면 이동" className="app-navigation flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label={state.darkMode ? '라이트 모드 전환' : '다크 모드 전환'}
            className="voxel-shadow-sm px-2.5 py-1.5 bg-light-surface dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border-2 border-light-outline dark:border-dark-outline rounded font-label text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">
              {state.darkMode ? 'light_mode' : 'dark_mode'}
            </span>
            <span className="hidden xl:inline">{state.darkMode ? '라이트 모드' : '다크 모드'}</span>
          </button>

          <button
            type="button"
            onClick={toggleMuted}
            aria-label={state.muted ? '효과음 켜기' : '효과음 끄기'}
            className="voxel-shadow-sm p-1.5 bg-light-surface dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border-2 border-light-outline dark:border-dark-outline rounded inline-flex items-center justify-center shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">
              {state.muted ? 'volume_off' : 'volume_up'}
            </span>
          </button>

          <span className="px-3 py-1.5 bg-light-tertiary-container text-light-on-tertiary-container border-2 border-light-outline dark:border-dark-outline rounded font-label text-sm font-bold tabular-nums whitespace-nowrap shrink-0">
            {state.points.toLocaleString()} P
          </span>

          <button
            type="button"
            onClick={() => setActiveView('myhouse')}
            className={navBtnClass(
              'myhouse',
              'bg-light-secondary-container text-light-on-secondary-container'
            )}
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">
              cottage
            </span>
            <span>마이 하우스</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveView('wallet')}
            className={navBtnClass(
              'wallet',
              'bg-light-secondary-container text-light-on-secondary-container'
            )}
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">
              wallet
            </span>
            <span>복지 지갑</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveView('hunt')}
            className={navBtnClass(
              'hunt',
              'bg-light-primary-container text-light-on-primary-container'
            )}
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">
              swords
            </span>
            <span>몬스터 사냥</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveView('trophies')}
            className={navBtnClass(
              'trophies',
              'bg-light-tertiary-container text-light-on-tertiary-container'
            )}
          >
            <span className="material-symbols-outlined text-base text-light-primary dark:text-dark-primary" aria-hidden="true">
              emoji_events
            </span>
            <span className="tabular-nums">
              업적 {doneAchievementsCount} / {achievements.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveView('hr')}
            className={navBtnClass(
              'hr',
              'bg-light-primary-container text-light-on-primary-container'
            )}
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">
              admin_panel_settings
            </span>
            <span>HR 관리자</span>
            {pendingHrCount > 0 && (
              <span className="ml-0.5 px-1.5 py-0.2 bg-light-error-container text-light-on-error-container border border-light-outline rounded-sm text-[10px] tabular-nums">
                {pendingHrCount}
              </span>
            )}
          </button>
        </nav>
      </div>
    </header>
  );
}
