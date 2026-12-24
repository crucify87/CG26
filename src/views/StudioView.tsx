import {AvatarCharacter} from '../components/AvatarCharacter';
import {HunterProgress} from '../components/HunterProgress';
import {RoomDesigner} from '../components/DeferredActivities';
import { HobbyArcade } from '../components/DeferredActivities';
import { useState } from 'react';
import { VoxelImage } from '../components/VoxelImage';
import { useVoxera } from '../context/VoxeraContext';
import { IMAGES } from '../data/voxeraData';
import {CINEMATIC_ART} from '../data/cinematicArt';

type StudioTab = 'decor' | 'hobbies';

export function StudioView() {
  const {
    state,
    profile,
    doneAchievementsCount,
    achievements,
    hunterProgress,
    setActiveView,
    enjoyHobby,
  } = useVoxera();

  const [tab, setTab] = useState<StudioTab>('decor');
  const [logMsg, setLogMsg] = useState(
    '게임 골드로 공간을 꾸미고, 사냥과 취미를 즐겨보세요.'
  );

  const isDroneUnlocked = state.gamePeakCoins >= 5000 || doneAchievementsCount >= 4;

  const handleHobby = (msg: string, creativityBoost = 8, energyBoost = 6) => {
    enjoyHobby(creativityBoost, energyBoost);
    setLogMsg(msg);
  };

  const tabClass = (id: StudioTab, isLast = false) =>
    `py-2.5 px-2 font-label text-xs sm:text-sm font-bold transition-colors whitespace-nowrap cursor-pointer ${
      isLast ? '' : 'border-r-2 border-light-outline dark:border-dark-outline'
    } ${
      tab === id
        ? 'bg-light-primary-container text-light-on-primary-container'
        : 'bg-light-surface dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high'
    }`;

  return (
    <main className="studio-page flex-1 w-full mx-auto">
      {/* Left (5 cols): Live Room Cutaway + Sims Character Profile & Work/Hunt Sync */}
      <div className="reward-separation"><div><strong>{doneAchievementsCount} / {achievements.length}</strong><span>게임 업적 달성 · 게임 골드 보상</span></div><div><strong>{state.gameCoins.toLocaleString()} G</strong><span>게임 골드 · 사냥·게임 업적 보상 / 인테리어에 사용</span></div></div>
      <HunterProgress/>
      <aside className="studio-overview">
        <div className="studio-room-card voxel-shadow bg-light-surface dark:bg-dark-surface border-2 border-light-outline dark:border-dark-outline rounded-md overflow-hidden">
          <div className="relative">
            <VoxelImage
              src={CINEMATIC_ART.forest}
              priority
              alt="에메랄드 고대 숲 사냥터 입구"
              fallbackIcon="forest"
              className="w-full h-56 sm:h-64 object-cover border-b-2 border-light-outline dark:border-dark-outline"
            />
            <button
              type="button"
              onClick={() => setActiveView('hunt')}
              className="voxel-shadow-sm absolute bottom-3 right-3 px-3 py-1.5 bg-light-primary-container text-light-on-primary-container border-2 border-light-outline rounded font-label text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span className="material-symbols-outlined text-sm" aria-hidden="true">
                swords
              </span>
              <img src={CINEMATIC_ART.forest} alt="" width={40} height={28} className="rounded object-cover"/><span>숲 사냥터 입장</span>
            </button>
          </div>
          <div className="p-4 flex items-center gap-3">
            {state.avatarAppearance?<AvatarCharacter appearance={state.avatarAppearance} portrait label={profile.name} className="avatar-studio-portrait"/>:<VoxelImage
              src={IMAGES.character}
              alt={`내 캐릭터 ${profile.name}`}
              fallbackIcon="face"
              className="w-14 h-14 rounded border-2 border-light-outline dark:border-dark-outline object-cover shrink-0 voxel-shadow-sm"
            />}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="font-title text-base font-bold text-light-on-surface dark:text-dark-on-surface truncate">
                  {profile.name} · 게임 캐릭터
                </span>
                <span className="px-2 py-0.5 bg-light-secondary-container text-light-on-secondary-container border-2 border-light-outline rounded-sm font-label text-[11px] font-bold whitespace-nowrap shrink-0">
                  라이프 플레이
                </span>
              </div>
              <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1 leading-relaxed">
                {logMsg}
              </p>
            </div>
          </div>
        </div>

        {/* Detailed Modern Skills & Hunt Sync */}
        <div className="studio-stats voxel-shadow bg-light-surface dark:bg-dark-surface border-2 border-light-outline dark:border-dark-outline rounded-md p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between border-b-2 border-light-outline-variant dark:border-dark-outline-variant pb-2">
            <h2 className="font-title text-base font-bold text-light-on-surface dark:text-dark-on-surface">
              게임 성장 현황
            </h2>
            <button
              type="button"
              onClick={() => setActiveView('myhouse')}
              className="font-label text-xs font-bold text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
            >
              마이 하우스 보기 →
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-light-surface-container-low dark:bg-dark-surface-container border-2 border-light-outline dark:border-dark-outline rounded">
              <span className="font-label text-[11px] font-bold text-light-primary dark:text-dark-primary block">
                헌터 레벨
              </span>
              <span className="font-display text-xl font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                LV. {hunterProgress.level}
              </span>
            </div>
            <div className="p-3 bg-light-surface-container-low dark:bg-dark-surface-container border-2 border-light-outline dark:border-dark-outline rounded">
              <span className="font-label text-[11px] font-bold text-light-secondary dark:text-dark-secondary block">
                오피스 인테리어
              </span>
              <span className="font-display text-xl font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                {state.deco.toLocaleString()} 점
              </span>
            </div>
            <div className="p-3 bg-light-surface-container-low dark:bg-dark-surface-container border-2 border-light-outline dark:border-dark-outline rounded">
              <span className="font-label text-[11px] font-bold text-light-tertiary dark:text-dark-tertiary block">
                사냥 처치 기록
              </span>
              <span className="font-display text-xl font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                {state.kills.toLocaleString()} 마리
              </span>
            </div>
            <div className="p-3 bg-light-surface-container-low dark:bg-dark-surface-container border-2 border-light-outline dark:border-dark-outline rounded">
              <span className="font-label text-[11px] font-bold text-light-on-surface-variant dark:text-dark-on-surface-variant block">
                장착 헌터 무기
              </span>
              <span className="font-title text-base font-bold text-light-on-surface dark:text-dark-on-surface block truncate">
                {state.weaponName}
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* Game life: interior and hobbies */}
      <section className="studio-activities flex flex-col gap-5">
        <div className="section-heading"><div><h2>나의 게임 라이프</h2><p>인테리어를 꾸미고 스포츠·리듬 게임을 즐기세요.</p></div></div>
        {/* Main Category Tabs */}
        <div
          role="tablist"
          aria-label="게임 라이프 분류"
          className="grid grid-cols-2 border-2 border-light-outline dark:border-dark-outline rounded overflow-hidden voxel-shadow-sm"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'decor'}
            onClick={() => setTab('decor')}
            className={tabClass('decor')}
          >
            인테리어 · 자유 배치
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'hobbies'}
            onClick={() => setTab('hobbies')}
            className={tabClass('hobbies', true)}
          >
            취미 · 스포츠 & 리듬
          </button>
        </div>




        {/* GANEL 3: Detailed Modern Interior */}
        {tab === 'decor' && <div role="tabpanel"><RoomDesigner/></div>}

        {/* GANEL 4: Detailed Modern Hobbies */}
        {tab === 'hobbies' && (
          <div role="tabpanel" className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
            <div className="md:col-span-2"><HobbyArcade/></div>
            <article className="voxel-shadow-sm p-4 bg-light-surface dark:bg-dark-surface-container-low border-2 border-light-outline dark:border-dark-outline rounded flex flex-col justify-between gap-4 h-full">
              <div>
                <span className="px-2 py-0.5 bg-light-secondary-container text-light-on-secondary-container border-2 border-light-outline rounded-sm font-label text-[11px] font-bold">
                  힐링 · 업적 달성
                </span>
                <h3 className="font-title text-base font-bold text-light-on-surface dark:text-dark-on-surface mt-2">
                  홈 브루잉 핸드드립 커피
                </h3>
                <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                  달성 조건: 게임 골드 1,000 G 적립
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleHobby('향긋한 핸드드립 커피를 내려 휴식을 취했어요!', 6, 10)}
                className="voxel-shadow-sm w-full py-2 bg-light-primary-container text-light-on-primary-container border-2 border-light-outline rounded font-label text-sm font-bold cursor-pointer"
              >
                취미 즐기기
              </button>
            </article>

            <article
              className={`p-4 border-2 rounded flex flex-col justify-between gap-4 h-full ${
                isDroneUnlocked
                  ? 'voxel-shadow-sm bg-light-surface dark:bg-dark-surface-container-low border-light-outline dark:border-dark-outline'
                  : 'bg-light-surface-container-low dark:bg-dark-surface-container border-dashed border-light-outline dark:border-dark-outline'
              }`}
            >
              <div>
                <span
                  className={`px-2 py-0.5 border-2 border-light-outline rounded-sm font-label text-[11px] font-bold ${
                    isDroneUnlocked
                      ? 'bg-light-secondary-container text-light-on-secondary-container'
                      : 'bg-light-error-container text-light-on-error-container'
                  }`}
                >
                  {isDroneUnlocked ? '크리에이티브 · 해금 완료' : '업적 필요'}
                </span>
                <h3 className="font-title text-base font-bold text-light-on-surface dark:text-dark-on-surface mt-2">
                  드론 항공 촬영 &amp; 브이로그
                </h3>
                <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                  조건: 게임 골드 5,000 G 달성
                </p>
              </div>
              {isDroneUnlocked ? (
                <button
                  type="button"
                  onClick={() => handleHobby('드론으로 멋진 스카이라인 브이로그를 촬영했어요!', 20, 8)}
                  className="voxel-shadow-sm w-full py-2 bg-light-primary-container text-light-on-primary-container border-2 border-light-outline rounded font-label text-sm font-bold cursor-pointer"
                >
                  취미 즐기기
                </button>
              ) : (
                <button
                  type="button"
                  disabled
                  className="w-full py-2 bg-light-surface-container-highest dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant border-2 border-light-outline-variant dark:border-dark-outline-variant rounded font-label text-xs font-bold cursor-not-allowed"
                >
                  업적 달성 시 해금
                </button>
              )}
            </article>
          </div>
        )}
      </section>
    </main>
  );
}
