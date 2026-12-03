import { useState } from 'react';
import { VoxelImage } from '../components/VoxelImage';
import { useVoxera } from '../context/VoxeraContext';
import { IMAGES, WELFARE_CATALOG } from '../data/voxeraData';

type StudioTab = 'jobs' | 'perks' | 'decor' | 'hobbies';

export function StudioView() {
  const {
    state,
    doneAchievementsCount,
    setActiveView,
    earnWorkPoints,
    redeemPerk,
    buyDecor,
    enjoyHobby,
  } = useVoxera();

  const [tab, setTab] = useState<StudioTab>('jobs');
  const [logMsg, setLogMsg] = useState(
    '사내 업무와 몬스터 사냥으로 복지 포인트를 모아 사내 혜택으로 교환하세요.'
  );

  const isLeadUnlocked = state.workSkillLevel >= 6;
  const isMoodLightUnlocked = state.deco >= 1000;
  const isSynthUnlocked = state.simAchUnlocked || state.deco >= 1000;
  const isDroneUnlocked = state.points >= 5000 || doneAchievementsCount >= 4;

  const handleEarn = (delta: number, title: string, msg: string) => {
    earnWorkPoints(delta, title, '사내 업무 적립');
    setLogMsg(msg);
  };

  const handleRedeem = (id: string) => {
    const res = redeemPerk(id);
    setLogMsg(res.message);
  };

  const handleDecor = (decorId: string, cost: number, gain: number, title: string) => {
    const res = buyDecor(decorId, cost, gain, title);
    setLogMsg(res.message);
  };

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
    <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 max-w-[1440px] w-full mx-auto">
      {/* Left (5 cols): Live Room Cutaway + Sims Character Profile & Work/Hunt Sync */}
      <aside className="lg:col-span-5 p-5 bg-light-surface-container dark:bg-dark-surface-container-low border-b-2 lg:border-b-0 lg:border-r-2 border-light-outline dark:border-dark-outline flex flex-col gap-5">
        <div className="voxel-shadow bg-light-surface dark:bg-dark-surface border-2 border-light-outline dark:border-dark-outline rounded-md overflow-hidden">
          <div className="relative">
            <VoxelImage
              src={IMAGES.apartment}
              priority
              alt="현대판 복셀 스튜디오 원룸"
              fallbackIcon="apartment"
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
              <span>사냥터 입장</span>
            </button>
          </div>
          <div className="p-4 flex items-center gap-3">
            <VoxelImage
              src={IMAGES.character}
              alt="내 캐릭터 지우"
              fallbackIcon="face"
              className="w-14 h-14 rounded border-2 border-light-outline dark:border-dark-outline object-cover shrink-0 voxel-shadow-sm"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="font-title text-base font-bold text-light-on-surface dark:text-dark-on-surface truncate">
                  지우 (프로덕트 디자이너)
                </span>
                <span className="px-2 py-0.5 bg-light-secondary-container text-light-on-secondary-container border-2 border-light-outline rounded-sm font-label text-[11px] font-bold whitespace-nowrap shrink-0">
                  업무 집중
                </span>
              </div>
              <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1 leading-relaxed">
                {logMsg}
              </p>
            </div>
          </div>
        </div>

        {/* Detailed Modern Skills & Hunt Sync */}
        <div className="voxel-shadow bg-light-surface dark:bg-dark-surface border-2 border-light-outline dark:border-dark-outline rounded-md p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between border-b-2 border-light-outline-variant dark:border-dark-outline-variant pb-2">
            <h2 className="font-title text-base font-bold text-light-on-surface dark:text-dark-on-surface">
              업무 능력치 &amp; 사냥 연동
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
                업무·AI 스킬
              </span>
              <span className="font-display text-xl font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                LV. {state.workSkillLevel}
              </span>
            </div>
            <div className="p-3 bg-light-surface-container-low dark:bg-dark-surface-container border-2 border-light-outline dark:border-dark-outline rounded">
              <span className="font-label text-[11px] font-bold text-light-secondary dark:text-dark-secondary block">
                오피스 인테리어
              </span>
              <span className="font-display text-xl font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                {state.deco.toLocaleString()} P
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

      {/* Right (7 cols): Work Missions, Interior, Hobbies & Company Perks Mall */}
      <section className="lg:col-span-7 p-5 bg-light-surface dark:bg-dark-surface flex flex-col gap-5">
        {/* Main Category Tabs */}
        <div
          role="tablist"
          aria-label="세부 카테고리"
          className="grid grid-cols-4 border-2 border-light-outline dark:border-dark-outline rounded overflow-hidden voxel-shadow-sm"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'jobs'}
            onClick={() => setTab('jobs')}
            className={tabClass('jobs')}
          >
            사내 업무 (4)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'perks'}
            onClick={() => setTab('perks')}
            className={tabClass('perks')}
          >
            사내 복지몰 (4)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'decor'}
            onClick={() => setTab('decor')}
            className={tabClass('decor')}
          >
            인테리어 (4)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'hobbies'}
            onClick={() => setTab('hobbies')}
            className={tabClass('hobbies', true)}
          >
            현대 취미 (4)
          </button>
        </div>

        {/* PANEL 1: Company Work Missions */}
        {tab === 'jobs' && (
          <div role="tabpanel" className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
            <article className="voxel-shadow-sm p-4 bg-light-surface dark:bg-dark-surface-container-low border-2 border-light-outline dark:border-dark-outline rounded flex flex-col justify-between gap-4 h-full">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 bg-light-secondary-container text-light-on-secondary-container border-2 border-light-outline rounded-sm font-label text-[11px] font-bold">
                    데일리 · 완료 가능
                  </span>
                  <span className="font-label text-xs font-bold text-light-primary dark:text-dark-primary tabular-nums">
                    +180 P
                  </span>
                </div>
                <h3 className="font-title text-base font-bold text-light-on-surface dark:text-dark-on-surface mt-2">
                  데일리 스탠드업 &amp; 이슈 해결
                </h3>
                <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                  지라/슬랙 티켓 3건 처리 · 복지 포인트 지급
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  handleEarn(
                    180,
                    '데일리 스탠드업 & 이슈 해결',
                    '오늘의 업무 이슈를 해결해 복지 포인트 +180 P를 적립했어요!'
                  )
                }
                className="voxel-shadow-sm w-full py-2 bg-light-primary-container text-light-on-primary-container border-2 border-light-outline rounded font-label text-sm font-bold cursor-pointer"
              >
                업무 완료 보고
              </button>
            </article>

            <article className="voxel-shadow-sm p-4 bg-light-surface dark:bg-dark-surface-container-low border-2 border-light-outline dark:border-dark-outline rounded flex flex-col justify-between gap-4 h-full">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 bg-light-secondary-container text-light-on-secondary-container border-2 border-light-outline rounded-sm font-label text-[11px] font-bold">
                    자동화 · 완료 가능
                  </span>
                  <span className="font-label text-xs font-bold text-light-primary dark:text-dark-primary tabular-nums">
                    +320 P
                  </span>
                </div>
                <h3 className="font-title text-base font-bold text-light-on-surface dark:text-dark-on-surface mt-2">
                  AI 업무 자동화 워크플로우
                </h3>
                <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                  팀 리포트 자동 생성 · AI 스킬 상승
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  handleEarn(
                    320,
                    'AI 업무 자동화 워크플로우',
                    'AI 업무 자동화 워크플로우를 배포해 +320 P를 적립했어요!'
                  )
                }
                className="voxel-shadow-sm w-full py-2 bg-light-primary-container text-light-on-primary-container border-2 border-light-outline rounded font-label text-sm font-bold cursor-pointer"
              >
                업무 완료 보고
              </button>
            </article>

            <article className="voxel-shadow-sm p-4 bg-light-surface dark:bg-dark-surface-container-low border-2 border-light-outline dark:border-dark-outline rounded flex flex-col justify-between gap-4 h-full">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 bg-light-secondary-container text-light-on-secondary-container border-2 border-light-outline rounded-sm font-label text-[11px] font-bold">
                    협업 · 완료 가능
                  </span>
                  <span className="font-label text-xs font-bold text-light-primary dark:text-dark-primary tabular-nums">
                    +450 P
                  </span>
                </div>
                <h3 className="font-title text-base font-bold text-light-on-surface dark:text-dark-on-surface mt-2">
                  사내 디자인 시스템 리뷰
                </h3>
                <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                  동료 PR 피드백 &amp; 에셋 검수 · 협업 지수 상승
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  handleEarn(
                    450,
                    '사내 디자인 시스템 리뷰',
                    '사내 디자인 시스템 리뷰를 마쳐 +450 P를 적립했어요!'
                  )
                }
                className="voxel-shadow-sm w-full py-2 bg-light-primary-container text-light-on-primary-container border-2 border-light-outline rounded font-label text-sm font-bold cursor-pointer"
              >
                업무 완료 보고
              </button>
            </article>

            <article
              className={`p-4 border-2 rounded flex flex-col justify-between gap-4 h-full ${
                isLeadUnlocked
                  ? 'voxel-shadow-sm bg-light-surface dark:bg-dark-surface-container-low border-light-outline dark:border-dark-outline'
                  : 'bg-light-surface-container-low dark:bg-dark-surface-container border-dashed border-light-outline dark:border-dark-outline'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`px-2 py-0.5 border-2 border-light-outline rounded-sm font-label text-[11px] font-bold ${
                      isLeadUnlocked
                        ? 'bg-light-secondary-container text-light-on-secondary-container'
                        : 'bg-light-error-container text-light-on-error-container'
                    }`}
                  >
                    {isLeadUnlocked ? '해금 완료' : '업적 필요'}
                  </span>
                  <span className="font-label text-xs font-bold text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    +750 P
                  </span>
                </div>
                <h3 className="font-title text-base font-bold text-light-on-surface dark:text-dark-on-surface mt-2">
                  분기 핵심 프로젝트 리드
                </h3>
                <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                  조건: 업무·AI 스킬 LV.6 달성 (현재 LV.{state.workSkillLevel})
                </p>
              </div>
              {isLeadUnlocked ? (
                <button
                  type="button"
                  onClick={() =>
                    handleEarn(
                      750,
                      '분기 핵심 프로젝트 리드',
                      '분기 핵심 프로젝트 리드를 성공적으로 완수해 +750 P를 적립했어요!'
                    )
                  }
                  className="voxel-shadow-sm w-full py-2 bg-light-primary-container text-light-on-primary-container border-2 border-light-outline rounded font-label text-sm font-bold cursor-pointer"
                >
                  업무 완료 보고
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

        {/* PANEL 2: Company Perks Mall (사내 복지몰) */}
        {tab === 'perks' && (
          <div role="tabpanel" className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
            {WELFARE_CATALOG.map((perk) => {
              const isOwned = state.perks.includes(perk.id);
              return (
                <article
                  key={perk.id}
                  className="voxel-shadow-sm p-4 bg-light-surface dark:bg-dark-surface-container-low border-2 border-light-outline dark:border-dark-outline rounded flex flex-col justify-between gap-4 h-full"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 bg-light-tertiary-container text-light-on-tertiary-container border-2 border-light-outline rounded-sm font-label text-[11px] font-bold tabular-nums">
                        {perk.cat} · {perk.cost.toLocaleString()} P
                      </span>
                      <span className="font-label text-[11px] font-bold text-light-secondary dark:text-dark-secondary">
                        {isOwned ? '발급 완료' : '교환 가능'}
                      </span>
                    </div>
                    <h3 className="font-title text-base font-bold text-light-on-surface dark:text-dark-on-surface mt-2">
                      {perk.title}
                    </h3>
                    <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                      {perk.desc}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleRedeem(perk.id)}
                      className="voxel-shadow-sm flex-1 py-2 bg-light-tertiary-container text-light-on-tertiary-container border-2 border-light-outline rounded font-label text-sm font-bold cursor-pointer"
                    >
                      {isOwned ? '추가 교환' : '포인트로 교환'}
                    </button>
                    {isOwned && (
                      <button
                        type="button"
                        onClick={() => setActiveView('wallet')}
                        className="voxel-shadow-sm px-3 py-2 bg-light-secondary-container text-light-on-secondary-container border-2 border-light-outline rounded font-label text-xs font-bold cursor-pointer whitespace-nowrap"
                      >
                        바코드
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* PANEL 3: Detailed Modern Interior */}
        {tab === 'decor' && (
          <div role="tabpanel" className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
            <article className="voxel-shadow-sm p-4 bg-light-surface dark:bg-dark-surface-container-low border-2 border-light-outline dark:border-dark-outline rounded flex flex-col justify-between gap-4 h-full">
              <div>
                <span className="px-2 py-0.5 bg-light-secondary-container text-light-on-secondary-container border-2 border-light-outline rounded-sm font-label text-[11px] font-bold">
                  데스크테리어 · 배치됨
                </span>
                <h3 className="font-title text-base font-bold text-light-on-surface dark:text-dark-on-surface mt-2">
                  울트라와이드 듀얼 모니터
                </h3>
                <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                  효과: 작업 효율 +15% · 인테리어 +180P
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLogMsg('울트라와이드 듀얼 모니터가 현재 데스크에 배치되어 있어요!')}
                className="w-full py-2 bg-light-surface-container-low dark:bg-dark-surface-container border-2 border-light-outline dark:border-dark-outline rounded font-label text-xs font-bold text-light-on-surface dark:text-dark-on-surface cursor-pointer"
              >
                현재 배치 중
              </button>
            </article>

            <article className="voxel-shadow-sm p-4 bg-light-surface dark:bg-dark-surface-container-low border-2 border-light-outline dark:border-dark-outline rounded flex flex-col justify-between gap-4 h-full">
              <div>
                <span className="px-2 py-0.5 bg-light-tertiary-container text-light-on-tertiary-container border-2 border-light-outline rounded-sm font-label text-[11px] font-bold tabular-nums">
                  거실 · 450 P
                </span>
                <h3 className="font-title text-base font-bold text-light-on-surface dark:text-dark-on-surface mt-2">
                  모듈러 소파 &amp; 플랜테리어
                </h3>
                <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                  효과: 휴식 회복 +20% · 인테리어 +220P
                </p>
              </div>
              {state.placedDecorIds.includes('sofa') ? (
                <button
                  type="button"
                  disabled
                  className="w-full py-2 bg-light-secondary-container text-light-on-secondary-container border-2 border-light-outline rounded font-label text-xs font-bold"
                >
                  배치 완료
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleDecor('sofa', 450, 220, '모듈러 소파 & 플랜테리어')}
                  className="voxel-shadow-sm w-full py-2 bg-light-tertiary-container text-light-on-tertiary-container border-2 border-light-outline rounded font-label text-sm font-bold cursor-pointer"
                >
                  구매 및 배치
                </button>
              )}
            </article>

            <article className="voxel-shadow-sm p-4 bg-light-surface dark:bg-dark-surface-container-low border-2 border-light-outline dark:border-dark-outline rounded flex flex-col justify-between gap-4 h-full">
              <div>
                <span className="px-2 py-0.5 bg-light-tertiary-container text-light-on-tertiary-container border-2 border-light-outline rounded-sm font-label text-[11px] font-bold tabular-nums">
                  홈카페 · 600 P
                </span>
                <h3 className="font-title text-base font-bold text-light-on-surface dark:text-dark-on-surface mt-2">
                  스페셜티 에스프레소 머신
                </h3>
                <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                  효과: 에너지 회복 +30% · 인테리어 +260P
                </p>
              </div>
              {state.placedDecorIds.includes('espresso') ? (
                <button
                  type="button"
                  disabled
                  className="w-full py-2 bg-light-secondary-container text-light-on-secondary-container border-2 border-light-outline rounded font-label text-xs font-bold"
                >
                  배치 완료
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleDecor('espresso', 600, 260, '스페셜티 에스프레소 머신')}
                  className="voxel-shadow-sm w-full py-2 bg-light-tertiary-container text-light-on-tertiary-container border-2 border-light-outline rounded font-label text-sm font-bold cursor-pointer"
                >
                  구매 및 배치
                </button>
              )}
            </article>

            <article
              className={`p-4 border-2 rounded flex flex-col justify-between gap-4 h-full ${
                isMoodLightUnlocked
                  ? 'voxel-shadow-sm bg-light-surface dark:bg-dark-surface-container-low border-light-outline dark:border-dark-outline'
                  : 'bg-light-surface-container-low dark:bg-dark-surface-container border-dashed border-light-outline dark:border-dark-outline'
              }`}
            >
              <div>
                <span
                  className={`px-2 py-0.5 border-2 border-light-outline rounded-sm font-label text-[11px] font-bold ${
                    isMoodLightUnlocked
                      ? 'bg-light-secondary-container text-light-on-secondary-container'
                      : 'bg-light-error-container text-light-on-error-container'
                  }`}
                >
                  {isMoodLightUnlocked ? '조명 · 800 P (해금됨)' : '업적 필요'}
                </span>
                <h3 className="font-title text-base font-bold text-light-on-surface dark:text-dark-on-surface mt-2">
                  스마트 무드 조명 &amp; 사운드바
                </h3>
                <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                  조건: 인테리어 지수 1,000P 달성 (현재 {state.deco.toLocaleString()}P)
                </p>
              </div>
              {state.placedDecorIds.includes('moodlight') ? (
                <button
                  type="button"
                  disabled
                  className="w-full py-2 bg-light-secondary-container text-light-on-secondary-container border-2 border-light-outline rounded font-label text-xs font-bold"
                >
                  배치 완료
                </button>
              ) : isMoodLightUnlocked ? (
                <button
                  type="button"
                  onClick={() =>
                    handleDecor('moodlight', 800, 320, '스마트 무드 조명 & 사운드바')
                  }
                  className="voxel-shadow-sm w-full py-2 bg-light-tertiary-container text-light-on-tertiary-container border-2 border-light-outline rounded font-label text-sm font-bold cursor-pointer"
                >
                  구매 및 배치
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

        {/* PANEL 4: Detailed Modern Hobbies */}
        {tab === 'hobbies' && (
          <div role="tabpanel" className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
            <article className="voxel-shadow-sm p-4 bg-light-surface dark:bg-dark-surface-container-low border-2 border-light-outline dark:border-dark-outline rounded flex flex-col justify-between gap-4 h-full">
              <div>
                <span className="px-2 py-0.5 bg-light-secondary-container text-light-on-secondary-container border-2 border-light-outline rounded-sm font-label text-[11px] font-bold">
                  힐링 · 업적 달성
                </span>
                <h3 className="font-title text-base font-bold text-light-on-surface dark:text-dark-on-surface mt-2">
                  홈 브루잉 핸드드립 커피
                </h3>
                <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                  달성 조건: 첫 복지 포인트 1,000P 적립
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

            <article className="voxel-shadow-sm p-4 bg-light-surface dark:bg-dark-surface-container-low border-2 border-light-outline dark:border-dark-outline rounded flex flex-col justify-between gap-4 h-full">
              <div>
                <span className="px-2 py-0.5 bg-light-secondary-container text-light-on-secondary-container border-2 border-light-outline rounded-sm font-label text-[11px] font-bold">
                  피트니스 · 업적 달성
                </span>
                <h3 className="font-title text-base font-bold text-light-on-surface dark:text-dark-on-surface mt-2">
                  실내 클라이밍 &amp; 홈트
                </h3>
                <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                  달성 조건: 3일 연속 출근 달성
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleHobby('홈트레이닝으로 체력과 컨디션이 회복됐어요!', 4, 15)}
                className="voxel-shadow-sm w-full py-2 bg-light-primary-container text-light-on-primary-container border-2 border-light-outline rounded font-label text-sm font-bold cursor-pointer"
              >
                취미 즐기기
              </button>
            </article>

            <article
              className={`p-4 border-2 rounded flex flex-col justify-between gap-4 h-full ${
                isSynthUnlocked
                  ? 'voxel-shadow-sm bg-light-surface dark:bg-dark-surface-container-low border-light-outline dark:border-dark-outline'
                  : 'bg-light-surface-container-low dark:bg-dark-surface-container border-dashed border-light-outline dark:border-dark-outline'
              }`}
            >
              <div>
                <span
                  className={`px-2 py-0.5 border-2 border-light-outline rounded-sm font-label text-[11px] font-bold ${
                    isSynthUnlocked
                      ? 'bg-light-secondary-container text-light-on-secondary-container'
                      : 'bg-light-error-container text-light-on-error-container'
                  }`}
                >
                  {isSynthUnlocked ? '음악 · 해금 완료' : '업적 필요'}
                </span>
                <h3 className="font-title text-base font-bold text-light-on-surface dark:text-dark-on-surface mt-2">
                  Lo-Fi 신디사이저 작곡
                </h3>
                <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                  조건: 인테리어 1,000P 또는 마이 하우스 업적 달성
                </p>
              </div>
              {isSynthUnlocked ? (
                <button
                  type="button"
                  onClick={() => handleHobby('Lo-Fi 신디사이저 비트를 작곡해 창의력이 올랐어요!', 15, 5)}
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
                  조건: 누적 복지 포인트 5,000P 달성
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
