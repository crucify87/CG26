import {RoomDesigner} from '../components/DeferredActivities';
import { HobbyArcade } from '../components/DeferredActivities';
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
    earnGameCoins,
    buyDecor,
    enjoyHobby,
    unlockSimAchievement,
  } = useVoxera();

  const [lifeTab, setLifeTab] = useState<LifeTab>('work');
  const [speechMsg, setSpeechMsg] = useState(
    '"일을 해서 게임 골드를 모으고, 업적을 깨서 새 취미를 열어봐요!"'
  );

  const handleDoWork = (delta: number, title: string) => {
    earnGameCoins(delta, title, '마이 하우스 근무');
    setSpeechMsg(`"업무를 완료해 ${delta.toLocaleString()} G를 벌었어요!"`);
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
    <main className="house-page flex-1 grid grid-cols-1 lg:grid-cols-12 w-full mx-auto">
      {/* Left: Isometric Modern Sims Apartment + Needs Bar */}
      <section className="house-scene lg:col-span-7 flex flex-col gap-5">
        {/* Top Action Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 bg-light-surface dark:bg-dark-surface border-2 border-light-outline dark:border-dark-outline rounded font-label text-xs font-bold tabular-nums">
              게임 업적 {doneAchievementsCount + (state.simAchUnlocked ? 1 : 0)} / {achievements.length + 1}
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
            <span>{state.simAchUnlocked ? '스페셜 업적 해금됨' : '게임 업적 달성 해금'}</span>
          </button>
        </div>

        <RoomDesigner initialCatalog={false}/>
        <div className="flex flex-wrap gap-2"><button className="px-3 py-2 rounded border text-xs" onClick={()=>setLifeTab('work')}>워크 데스크 · 일하기</button><button className="px-3 py-2 rounded border text-xs" onClick={()=>setLifeTab('interior')}>인테리어 안내</button><button className="px-3 py-2 rounded border text-xs" onClick={()=>setLifeTab('hobby')}>취미 코너</button></div>
        <p className="text-xs px-2">{speechMsg}</p>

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
                {state.deco.toLocaleString()} 점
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
      <aside className="house-activities lg:col-span-5 flex flex-col gap-5">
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
            취미 · 게임 업적
          </button>
        </div>

        {/* TAB 1: Work */}
        {lifeTab === 'work' && (
          <div role="tabpanel" className="flex flex-col gap-4">
            <div className="border-b-2 border-light-outline-variant dark:border-dark-outline-variant pb-2">
              <h2 className="font-headline text-xl font-bold text-light-on-surface dark:text-dark-on-surface">
                가상 직업 체험
              </h2>
              <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                게임 속 가상 활동입니다. 보상은 게임 골드이며 복지 포인트로 전환되지 않습니다.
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
                  보상: +250 G · 1회 근무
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
                  보상: +320 G · 창의력 UP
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
                  보상: +600 G · 프리미엄 직업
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
        {lifeTab === 'interior' && <div role="tabpanel" className="equipment-card"><h2 className="font-bold mb-2">나만의 방 자유 배치</h2><p className="text-xs leading-relaxed">방 위의 ‘배치 편집’을 누르세요. 소품은 드래그하거나, 보관함에서 선택한 뒤 원하는 바닥 위치를 누르면 배치할 수 있습니다. 구매·보관함에서 새 소품을 구매하고, 보유한 소품은 자유롭게 옮기거나 다시 보관할 수 있습니다.</p><p className="text-xs mt-3">게임 골드 {state.gameCoins.toLocaleString()} G · 인테리어 {state.deco}점</p></div>}

        {/* TAB 3: Hobbies & Achievements */}
        {lifeTab === 'hobby' && (
          <div role="tabpanel" className="flex flex-col gap-4">
            <HobbyArcade/>
            <div className="border-b-2 border-light-outline-variant dark:border-dark-outline-variant pb-2">
              <h2 className="font-headline text-xl font-bold text-light-on-surface dark:text-dark-on-surface">
                나만의 취미 시간
              </h2>
              <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                스포츠와 음악은 직접 플레이하고, 식물도 가꿔보세요.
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


          </div>
        )}
      </aside>
    </main>
  );
}
