import { useState } from 'react';
import { VoxelImage } from '../components/VoxelImage';
import { useVoxera } from '../context/VoxeraContext';
import { IMAGES } from '../data/voxeraData';

type LifeTab = 'work' | 'interior' | 'hobby';

export function MyHouseView() {
  const {
    state,
    doneAchievementsCount,
    achievements,
    earnWorkPoints,
    buyDecor,
    enjoyHobby,
    unlockSimAchievement,
  } = useVoxera();

  const [lifeTab, setLifeTab] = useState<LifeTab>('work');
  const [speechMsg, setSpeechMsg] = useState(
    '"일을 해서 포인트를 모으고, 업적을 깨서 새 취미를 열어봐요!"'
  );

  const handleDoWork = (delta: number, title: string) => {
    earnWorkPoints(delta, title, '마이 하우스 근무');
    setSpeechMsg(`"업무를 완료해 ${delta.toLocaleString()} P를 벌었어요!"`);
  };

  const handleBuyHomebar = () => {
    const res = buyDecor('homebar', 400, 200, '에스프레소 홈바');
    setSpeechMsg(`"${res.message}"`);
  };

  const handleHobby = (msg: string) => {
    enjoyHobby(15, 10);
    setSpeechMsg(`"${msg}"`);
  };

  const handleUnlockDemo = () => {
    const unlocked = unlockSimAchievement();
    if (unlocked) {
      setSpeechMsg('"축하합니다! [퀴즈 3연승] 업적을 달성해 새 직업과 취미가 해금됐어요!"');
    } else {
      setSpeechMsg('"이미 스페셜 업적을 달성해 모든 마이 하우스 콘텐츠가 해금되었어요!"');
    }
  };

  const tabClass = (t: LifeTab, isLast = false) =>
    `py-2 px-3 font-label text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
      isLast ? '' : 'border-r-2 border-light-outline dark:border-dark-outline'
    } ${
      lifeTab === t
        ? 'bg-light-primary-container text-light-on-primary-container'
        : 'bg-light-surface dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high'
    }`;

  return (
    <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 max-w-[1440px] w-full mx-auto">
      {/* Left: Isometric Modern Sims Apartment + Needs Bar */}
      <section className="lg:col-span-7 p-5 bg-light-surface-container dark:bg-dark-surface-container-low border-b-2 lg:border-b-0 lg:border-r-2 border-light-outline dark:border-dark-outline flex flex-col gap-5">
        {/* Top Action Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 bg-light-surface dark:bg-dark-surface border-2 border-light-outline dark:border-dark-outline rounded font-label text-xs font-bold tabular-nums">
              업적 {doneAchievementsCount + (state.simAchUnlocked ? 1 : 0)} / {achievements.length + 1}
            </span>
          </div>
          <button
            type="button"
            onClick={handleUnlockDemo}
            className="voxel-shadow-sm px-3 py-1.5 bg-light-primary-container text-light-on-primary-container border-2 border-light-outline rounded font-label text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">
              {state.simAchUnlocked ? 'verified' : 'lock_open'}
            </span>
            <span>{state.simAchUnlocked ? '스페셜 업적 해금됨' : '업적 달성 해금'}</span>
          </button>
        </div>

        {/* Room Stage with Interactive Hotspots */}
        <div className="voxel-shadow bg-light-surface dark:bg-dark-surface border-2 border-light-outline dark:border-dark-outline rounded-md overflow-hidden relative flex-1 min-h-[420px]">
          <VoxelImage
            src={IMAGES.apartment}
            priority
            alt="현대판 심즈 복셀 아파트 인테리어"
            fallbackIcon="cottage"
            className="w-full h-full object-cover min-h-[420px]"
          />

          {/* Hotspot 1: Work Desk (Unlocked) */}
          <button
            type="button"
            onClick={() => setLifeTab('work')}
            className="voxel-shadow-sm absolute top-1/4 left-6 sm:left-1/4 px-3 py-1.5 bg-light-primary-container text-light-on-primary-container border-2 border-light-outline rounded font-label text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm" aria-hidden="true">
              work
            </span>
            <span>워크 데스크 (해금됨)</span>
          </button>

          {/* Hotspot 2: Interior Sofa/Plants (Unlocked) */}
          <button
            type="button"
            onClick={() => setLifeTab('interior')}
            className="voxel-shadow-sm absolute bottom-1/3 left-10 sm:left-1/3 px-3 py-1.5 bg-light-secondary text-light-on-secondary border-2 border-light-outline rounded font-label text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm" aria-hidden="true">
              chair
            </span>
            <span>거실 인테리어 (해금됨)</span>
          </button>

          {/* Hotspot 3: Hobby Corner */}
          <button
            type="button"
            onClick={() => setLifeTab('hobby')}
            className="voxel-shadow-sm absolute top-1/3 right-6 sm:right-1/4 px-3 py-1.5 bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border-2 border-light-outline dark:border-dark-outline rounded font-label text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <span
              className={`material-symbols-outlined text-sm ${
                state.simAchUnlocked
                  ? 'text-light-primary dark:text-dark-primary'
                  : 'text-light-error dark:text-dark-error'
              }`}
              aria-hidden="true"
            >
              {state.simAchUnlocked ? 'music_note' : 'lock'}
            </span>
            <span>{state.simAchUnlocked ? '취미 코너 (해금됨!)' : '취미 코너 (업적 필요)'}</span>
          </button>

          {/* Character Speech Bubble */}
          <div className="voxel-shadow-sm absolute bottom-4 left-4 right-4 sm:right-auto bg-light-surface dark:bg-dark-surface border-2 border-light-outline dark:border-dark-outline rounded p-3 flex items-center gap-3 sm:max-w-sm">
            <VoxelImage
              src={IMAGES.character}
              alt="마이 심 캐릭터"
              fallbackIcon="face"
              className="w-11 h-11 rounded border-2 border-light-outline dark:border-dark-outline object-cover shrink-0"
            />
            <div className="min-w-0">
              <p className="font-label text-[11px] font-bold text-light-primary dark:text-dark-primary">
                오늘의 기분 · 의욕 충만
              </p>
              <p className="font-body text-xs text-light-on-surface dark:text-dark-on-surface leading-snug">
                {speechMsg}
              </p>
            </div>
          </div>
        </div>

        {/* Sims-Style Needs & Mood Gauges */}
        <div className="voxel-shadow bg-light-surface dark:bg-dark-surface border-2 border-light-outline dark:border-dark-outline rounded-md p-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="font-label text-xs font-bold text-light-on-surface dark:text-dark-on-surface">
                에너지
              </span>
              <span className="font-label text-xs font-bold text-light-secondary dark:text-dark-secondary tabular-nums">
                {state.energy}%
              </span>
            </div>
            <div className="h-3 bg-light-surface-container dark:bg-dark-surface-container border-2 border-light-outline dark:border-dark-outline rounded-sm overflow-hidden">
              <div
                className="h-full bg-light-secondary transition-all duration-200"
                style={{ width: `${state.energy}%` }}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="font-label text-xs font-bold text-light-on-surface dark:text-dark-on-surface">
                성취감
              </span>
              <span className="font-label text-xs font-bold text-light-primary dark:text-dark-primary tabular-nums">
                {state.achievementMood}%
              </span>
            </div>
            <div className="h-3 bg-light-surface-container dark:bg-dark-surface-container border-2 border-light-outline dark:border-dark-outline rounded-sm overflow-hidden">
              <div
                className="h-full bg-light-primary-container transition-all duration-200"
                style={{ width: `${state.achievementMood}%` }}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="font-label text-xs font-bold text-light-on-surface dark:text-dark-on-surface">
                창의력
              </span>
              <span className="font-label text-xs font-bold text-light-tertiary dark:text-dark-tertiary tabular-nums">
                {state.creativity}%
              </span>
            </div>
            <div className="h-3 bg-light-surface-container dark:bg-dark-surface-container border-2 border-light-outline dark:border-dark-outline rounded-sm overflow-hidden">
              <div
                className="h-full bg-light-tertiary-container transition-all duration-200"
                style={{ width: `${state.creativity}%` }}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="font-label text-xs font-bold text-light-on-surface dark:text-dark-on-surface">
                인테리어 지수
              </span>
              <span className="font-label text-xs font-bold text-light-primary dark:text-dark-primary tabular-nums">
                {state.deco.toLocaleString()} P
              </span>
            </div>
            <div className="h-3 bg-light-surface-container dark:bg-dark-surface-container border-2 border-light-outline dark:border-dark-outline rounded-sm overflow-hidden">
              <div
                className="h-full bg-light-primary-container transition-all duration-200"
                style={{ width: `${Math.min(100, Math.round((state.deco / 1500) * 100))}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Right: 3-Tab Life Activity & Achievement Unlock Studio */}
      <aside className="lg:col-span-5 p-5 bg-light-surface dark:bg-dark-surface flex flex-col gap-5">
        <div
          role="tablist"
          aria-label="라이프 활동"
          className="grid grid-cols-3 border-2 border-light-outline dark:border-dark-outline rounded overflow-hidden voxel-shadow-sm"
        >
          <button
            type="button"
            role="tab"
            aria-selected={lifeTab === 'work'}
            onClick={() => setLifeTab('work')}
            className={tabClass('work')}
          >
            일하기
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={lifeTab === 'interior'}
            onClick={() => setLifeTab('interior')}
            className={tabClass('interior')}
          >
            인테리어
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={lifeTab === 'hobby'}
            onClick={() => setLifeTab('hobby')}
            className={tabClass('hobby', true)}
          >
            취미 · 업적
          </button>
        </div>

        {/* TAB 1: Work */}
        {lifeTab === 'work' && (
          <div role="tabpanel" className="flex flex-col gap-4">
            <div className="border-b-2 border-light-outline-variant dark:border-dark-outline-variant pb-2">
              <h2 className="font-headline text-xl font-bold text-light-on-surface dark:text-dark-on-surface">
                현대 직업 &amp; 리모트 워크
              </h2>
              <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                업적을 달성하면 더 높은 보수의 전문 직업을 선택할 수 있습니다.
              </p>
            </div>

            <article className="voxel-shadow-sm p-4 bg-light-surface dark:bg-dark-surface-container-low border-2 border-light-outline dark:border-dark-outline rounded flex items-center justify-between gap-3">
              <div>
                <span className="px-2 py-0.5 bg-light-secondary-container text-light-on-secondary-container border-2 border-light-outline rounded-sm font-label text-[11px] font-bold">
                  해금 완료
                </span>
                <h3 className="font-title text-base font-bold text-light-on-surface dark:text-dark-on-surface mt-1.5">
                  AI 프롬프트 디자이너
                </h3>
                <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  보상: +250 P · 1회 근무
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDoWork(250, 'AI 프롬프트 디자이너')}
                className="voxel-shadow-sm px-4 py-1.5 bg-light-primary-container text-light-on-primary-container border-2 border-light-outline rounded font-label text-sm font-bold shrink-0 cursor-pointer"
              >
                일하기
              </button>
            </article>

            <article className="voxel-shadow-sm p-4 bg-light-surface dark:bg-dark-surface-container-low border-2 border-light-outline dark:border-dark-outline rounded flex items-center justify-between gap-3">
              <div>
                <span className="px-2 py-0.5 bg-light-secondary-container text-light-on-secondary-container border-2 border-light-outline rounded-sm font-label text-[11px] font-bold">
                  해금 완료
                </span>
                <h3 className="font-title text-base font-bold text-light-on-surface dark:text-dark-on-surface mt-1.5">
                  복셀 공간 크리에이터
                </h3>
                <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  보상: +320 P · 창의력 UP
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDoWork(320, '복셀 공간 크리에이터')}
                className="voxel-shadow-sm px-4 py-1.5 bg-light-primary-container text-light-on-primary-container border-2 border-light-outline rounded font-label text-sm font-bold shrink-0 cursor-pointer"
              >
                일하기
              </button>
            </article>

            <article
              className={`p-4 border-2 rounded flex items-center justify-between gap-3 ${
                state.simAchUnlocked
                  ? 'voxel-shadow-sm bg-light-surface dark:bg-dark-surface-container-low border-light-outline dark:border-dark-outline'
                  : 'bg-light-surface-container-low dark:bg-dark-surface-container border-dashed border-light-outline dark:border-dark-outline'
              }`}
            >
              <div>
                <span
                  className={`px-2 py-0.5 border-2 border-light-outline rounded-sm font-label text-[11px] font-bold ${
                    state.simAchUnlocked
                      ? 'bg-light-secondary-container text-light-on-secondary-container'
                      : 'bg-light-error-container text-light-on-error-container'
                  }`}
                >
                  {state.simAchUnlocked ? '방금 해금됨!' : '업적 필요: 퀴즈 3연승'}
                </span>
                <h3 className="font-title text-base font-bold text-light-on-surface dark:text-dark-on-surface mt-1.5">
                  우주 미션 데이터 분석가
                </h3>
                <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  보상: +600 P · 프리미엄 직업
                </p>
              </div>
              {state.simAchUnlocked ? (
                <button
                  type="button"
                  onClick={() => handleDoWork(600, '우주 미션 데이터 분석가')}
                  className="voxel-shadow-sm px-4 py-1.5 bg-light-primary-container text-light-on-primary-container border-2 border-light-outline rounded font-label text-sm font-bold shrink-0 cursor-pointer"
                >
                  일하기
                </button>
              ) : (
                <button
                  type="button"
                  disabled
                  className="px-4 py-1.5 bg-light-surface-container-highest dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant border-2 border-light-outline-variant dark:border-dark-outline-variant rounded font-label text-xs font-bold shrink-0 cursor-not-allowed"
                >
                  잠금
                </button>
              )}
            </article>
          </div>
        )}

        {/* TAB 2: Interior */}
        {lifeTab === 'interior' && (
          <div role="tabpanel" className="flex flex-col gap-4">
            <div className="border-b-2 border-light-outline-variant dark:border-dark-outline-variant pb-2">
              <h2 className="font-headline text-xl font-bold text-light-on-surface dark:text-dark-on-surface">
                모던 복셀 인테리어
              </h2>
              <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                모은 포인트와 달성 업적으로 나만의 방을 꾸며보세요.
              </p>
            </div>

            <VoxelImage
              src={IMAGES.hobbyStudio}
              alt="모던 복셀 가구 세트"
              fallbackIcon="weekend"
              className="w-full h-44 object-cover border-2 border-light-outline dark:border-dark-outline rounded"
            />

            <div className="grid grid-cols-2 gap-3">
              <div className="voxel-shadow-sm p-3 bg-light-surface dark:bg-dark-surface-container-low border-2 border-light-outline dark:border-dark-outline rounded flex flex-col justify-between gap-3">
                <div>
                  <span className="font-label text-[11px] font-bold text-light-secondary dark:text-dark-secondary">
                    보유 중
                  </span>
                  <h3 className="font-title text-sm font-bold text-light-on-surface dark:text-dark-on-surface mt-0.5">
                    듀얼 모니터 데스크
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSpeechMsg('"듀얼 모니터 데스크에서 작업 능률이 오르고 있어요!"')}
                  className="voxel-shadow-sm w-full py-1.5 bg-light-secondary-container text-light-on-secondary-container border-2 border-light-outline rounded font-label text-xs font-bold cursor-pointer"
                >
                  배치됨
                </button>
              </div>

              <div className="voxel-shadow-sm p-3 bg-light-surface dark:bg-dark-surface-container-low border-2 border-light-outline dark:border-dark-outline rounded flex flex-col justify-between gap-3">
                <div>
                  <span className="font-label text-[11px] font-bold text-light-primary dark:text-dark-primary tabular-nums">
                    400 P · 해금
                  </span>
                  <h3 className="font-title text-sm font-bold text-light-on-surface dark:text-dark-on-surface mt-0.5">
                    에스프레소 홈바
                  </h3>
                </div>
                {state.placedDecorIds.includes('homebar') ? (
                  <button
                    type="button"
                    disabled
                    className="w-full py-1.5 bg-light-secondary-container text-light-on-secondary-container border-2 border-light-outline rounded font-label text-xs font-bold"
                  >
                    배치 완료
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleBuyHomebar}
                    className="voxel-shadow-sm w-full py-1.5 bg-light-tertiary-container text-light-on-tertiary-container border-2 border-light-outline rounded font-label text-xs font-bold cursor-pointer"
                  >
                    구매 및 배치
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: Hobbies & Achievements */}
        {lifeTab === 'hobby' && (
          <div role="tabpanel" className="flex flex-col gap-4">
            <div className="border-b-2 border-light-outline-variant dark:border-dark-outline-variant pb-2">
              <h2 className="font-headline text-xl font-bold text-light-on-surface dark:text-dark-on-surface">
                업적 달성 시 해금되는 취미
              </h2>
              <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                연도별 키워드 탐험이나 퀴즈 업적을 달성하면 새로운 취미가 열립니다.
              </p>
            </div>

            <article className="voxel-shadow-sm p-4 bg-light-surface dark:bg-dark-surface-container-low border-2 border-light-outline dark:border-dark-outline rounded flex items-center justify-between gap-3">
              <div>
                <span className="px-2 py-0.5 bg-light-secondary-container text-light-on-secondary-container border-2 border-light-outline rounded-sm font-label text-[11px] font-bold">
                  업적 달성: 첫 10개 수집
                </span>
                <h3 className="font-title text-base font-bold text-light-on-surface dark:text-dark-on-surface mt-1.5">
                  플랜테리어 · 분재 가꾸기
                </h3>
              </div>
              <button
                type="button"
                onClick={() => handleHobby('식물에 물을 주며 창의력이 올랐어요!')}
                className="voxel-shadow-sm px-4 py-1.5 bg-light-primary-container text-light-on-primary-container border-2 border-light-outline rounded font-label text-xs font-bold shrink-0 cursor-pointer"
              >
                실행
              </button>
            </article>

            <article
              className={`p-4 border-2 rounded flex items-center justify-between gap-3 ${
                state.simAchUnlocked
                  ? 'voxel-shadow-sm bg-light-surface dark:bg-dark-surface-container-low border-light-outline dark:border-dark-outline'
                  : 'bg-light-surface-container-low dark:bg-dark-surface-container border-dashed border-light-outline dark:border-dark-outline'
              }`}
            >
              <div>
                <span
                  className={`px-2 py-0.5 border-2 border-light-outline rounded-sm font-label text-[11px] font-bold ${
                    state.simAchUnlocked
                      ? 'bg-light-secondary-container text-light-on-secondary-container'
                      : 'bg-light-error-container text-light-on-error-container'
                  }`}
                >
                  {state.simAchUnlocked ? '방금 해금됨!' : '업적 필요: 키워드 퀴즈 3연승'}
                </span>
                <h3 className="font-title text-base font-bold text-light-on-surface dark:text-dark-on-surface mt-1.5">
                  신디사이저 작곡 &amp; 기타 연주
                </h3>
              </div>
              {state.simAchUnlocked ? (
                <button
                  type="button"
                  onClick={() => handleHobby('신디사이저로 멋진 멜로디를 연주했어요!')}
                  className="voxel-shadow-sm px-4 py-1.5 bg-light-primary-container text-light-on-primary-container border-2 border-light-outline rounded font-label text-xs font-bold shrink-0 cursor-pointer"
                >
                  실행
                </button>
              ) : (
                <button
                  type="button"
                  disabled
                  className="px-4 py-1.5 bg-light-surface-container-highest dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant border-2 border-light-outline-variant dark:border-dark-outline-variant rounded font-label text-xs font-bold shrink-0 cursor-not-allowed"
                >
                  잠금
                </button>
              )}
            </article>
          </div>
        )}
      </aside>
    </main>
  );
}
