import { useRef, useState } from 'react';
import { VoxelImage } from '../components/VoxelImage';
import { useVoxera } from '../context/VoxeraContext';
import { HUNTING_ZONES, IMAGES } from '../data/voxeraData';
import type { GearSlot } from '../types/voxera';
import { playVoxelSound } from '../utils/sound';

type GearFilter = 'all' | GearSlot;

export function MonsterHuntView() {
  const { state, inventory, equipped, hunterStats, recordMonsterKill, equipGear } = useVoxera();

  const [zoneIdx, setZoneIdx] = useState(0);
  const [monsterIdx, setMonsterIdx] = useState(0);
  const [curHp, setCurHp] = useState(HUNTING_ZONES[0].monsters[0].maxHp);
  const [gearFilter, setGearFilter] = useState<GearFilter>('all');
  const [battleLog, setBattleLog] = useState(
    '코발트 킹 슬라임이 나타났습니다! 공격 버튼을 눌러 사냥을 시작하세요.'
  );
  const arenaRef = useRef<HTMLDivElement>(null);
  const hitAnimation = useRef<Animation | null>(null);

  const zone = HUNTING_ZONES[zoneIdx];
  const monster = zone.monsters[monsterIdx];
  const hpPct = Math.max(0, Math.round((curHp / monster.maxHp) * 100));

  const handleSelectZone = (idx: number) => {
    const nextZone = HUNTING_ZONES[idx];
    playVoxelSound('click', state.muted);
    setZoneIdx(idx);
    setMonsterIdx(0);
    setCurHp(nextZone.monsters[0].maxHp);
    setBattleLog(
      `[${nextZone.name}] 사냥터에 입장했습니다! ${nextZone.monsters[0].name}이(가) 나타났습니다.`
    );
  };

  const handleAttack = (baseDmg: number, label: string) => {
    if (curHp <= 0) {
      setBattleLog('이미 처치했습니다! [다음 몬스터]를 눌러 새로운 적을 만나세요.');
      return;
    }

    const isCrit = Math.random() * 100 < hunterStats.crit;
    const rawDmg = baseDmg + Math.floor(hunterStats.atk * 0.5);
    const dmg = isCrit ? Math.round(rawDmg * 1.4) : rawDmg;
    const nextHp = Math.max(0, curHp - dmg);

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      hitAnimation.current?.cancel();
      hitAnimation.current = arenaRef.current?.animate(
        [ { transform: 'translateX(0)' }, { transform: 'translateX(-5px)' },
          { transform: 'translateX(5px)' }, { transform: 'translateX(0)' } ],
        { duration: 180, easing: 'ease-out' }
      ) || null;
    }
    setCurHp(nextHp);

    if (nextHp === 0) {
      const dropId = zone.drops[Math.floor(Math.random() * zone.drops.length)];
      const dropItem = recordMonsterKill(monster.name, zone.name, monster.reward, dropId);
      setBattleLog(
        `${monster.name} 처치! 복지 포인트 +${monster.reward.toLocaleString()} P 및 [${dropItem.kind}: ${dropItem.name}] 획득!`
      );
    } else {
      playVoxelSound(isCrit ? 'crit' : 'hit', state.muted);
      setBattleLog(
        `${label} (장비 보너스 포함 ${dmg} 피해${isCrit ? ' · 치명타!' : ''})`
      );
    }
  };

  const handleNextMonster = () => {
    playVoxelSound('click', state.muted);
    const nextIdx = (monsterIdx + 1) % zone.monsters.length;
    const nextMonster = zone.monsters[nextIdx];
    setMonsterIdx(nextIdx);
    setCurHp(nextMonster.maxHp);
    setBattleLog(`${nextMonster.name}이(가) 등장했습니다!`);
  };

  const handleEquip = (id: string) => {
    const item = equipGear(id);
    if (item) {
      setBattleLog(`[${item.name}] 장비를 착용했습니다!`);
    }
  };

  const filteredGear = inventory.filter((g) => gearFilter === 'all' || g.slot === gearFilter);

  const filterBtnClass = (f: GearFilter) =>
    `px-2 py-1 border border-light-outline dark:border-dark-outline rounded-sm font-label text-[11px] font-bold cursor-pointer whitespace-nowrap ${
      gearFilter === f
        ? 'bg-light-primary-container text-light-on-primary-container'
        : 'bg-light-surface dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface'
    }`;

  return (
    <main className="flex-1 p-5 max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left (7 cols): Voxel Monster Battle Stage */}
      <section className="lg:col-span-7 voxel-shadow bg-light-surface dark:bg-dark-surface border-2 border-light-outline dark:border-dark-outline rounded-md overflow-hidden flex flex-col">
        {/* Monster HP Header */}
        <div className="p-4 bg-light-surface-container-low dark:bg-dark-surface-container border-b-2 border-light-outline dark:border-dark-outline flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 bg-light-primary-container text-light-on-primary-container border-2 border-light-outline rounded-sm font-label text-[11px] font-bold">
                {monster.tier}
              </span>
              <h2 className="font-headline text-xl font-bold text-light-on-surface dark:text-dark-on-surface">
                {monster.name}
              </h2>
            </div>
            <span className="font-label text-sm font-bold text-light-error dark:text-dark-error tabular-nums">
              HP {curHp} / {monster.maxHp}
            </span>
          </div>
          <div className="h-4 bg-light-surface dark:bg-dark-surface border-2 border-light-outline dark:border-dark-outline rounded-sm overflow-hidden">
            <div
              className="h-full bg-light-error transition-all duration-100"
              style={{ width: `${hpPct}%` }}
            />
          </div>
        </div>

        {/* Arena Image */}
        <div ref={arenaRef} className="relative battle-arena">
          <VoxelImage
            src={zone.img}
            priority
            alt={zone.name}
            fallbackIcon="swords"
            className="w-full h-56 sm:h-80 object-cover border-b-2 border-light-outline dark:border-dark-outline"
          />
          <span className="voxel-shadow-sm absolute top-3 left-3 px-3 py-1 bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border-2 border-light-outline dark:border-dark-outline rounded font-label text-xs font-bold">
            {zone.name} · {zone.diff}
          </span>
          <div className="voxel-shadow-sm absolute bottom-3 left-3 right-3 bg-light-surface dark:bg-dark-surface border-2 border-light-outline dark:border-dark-outline rounded p-3 flex items-center justify-between gap-3">
            <p className="font-body text-xs sm:text-sm text-light-on-surface dark:text-dark-on-surface leading-snug">
              {battleLog}
            </p>
            <span className="px-2 py-1 bg-light-tertiary-container text-light-on-tertiary-container border-2 border-light-outline rounded-sm font-label text-xs font-bold shrink-0 tabular-nums">
              보상 +{monster.reward.toLocaleString()} P
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="p-4 grid grid-cols-3 gap-3 bg-light-surface dark:bg-dark-surface">
          <button
            type="button"
            onClick={() => handleAttack(25, '기본 검격으로 공격했습니다!')}
            className="voxel-shadow-sm py-3 px-2 bg-light-primary-container text-light-on-primary-container border-2 border-light-outline rounded font-label text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">
              swords
            </span>
            <span>기본 공격 (-25)</span>
          </button>

          <button
            type="button"
            onClick={() => handleAttack(50, '스킬 [복셀 버스트]를 발동했습니다!')}
            className="voxel-shadow-sm py-3 px-2 bg-light-tertiary-container text-light-on-tertiary-container border-2 border-light-outline rounded font-label text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">
              bolt
            </span>
            <span>필살기 (-50)</span>
          </button>

          <button
            type="button"
            onClick={handleNextMonster}
            className="voxel-shadow-sm py-3 px-2 bg-light-surface dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border-2 border-light-outline dark:border-dark-outline rounded font-label text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">
              skip_next
            </span>
            <span>다음 몬스터</span>
          </button>
        </div>
      </section>

      {/* Right (5 cols): Equipped Gear, Loot Inventory & Monster List */}
      <aside className="lg:col-span-5 flex flex-col gap-5">
        {/* Hero & Equipped Slots Card */}
        <div className="voxel-shadow bg-light-surface dark:bg-dark-surface border-2 border-light-outline dark:border-dark-outline rounded-md p-4 flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <VoxelImage
              src={IMAGES.character}
              alt="헌터 캐릭터"
              fallbackIcon="shield_person"
              className="w-16 h-16 rounded border-2 border-light-outline dark:border-dark-outline object-cover shrink-0 voxel-shadow-sm"
            />
            <div className="flex-1 min-w-0">
              <span className="font-label text-[11px] font-bold text-light-primary dark:text-dark-primary">
                헌터 프로필 &amp; 장착 · 처치 {state.kills}마리
              </span>
              <h2 className="font-title text-base font-bold text-light-on-surface dark:text-dark-on-surface">
                지우 · 복셀 나이트
              </h2>
              <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                공격력 {hunterStats.atk} · 방어력 {hunterStats.def} · 치명타 {hunterStats.crit}%
              </p>
            </div>
          </div>

          {/* 3 Equipped Slots */}
          <div className="grid grid-cols-3 gap-2 pt-3 border-t-2 border-light-outline-variant dark:border-dark-outline-variant">
            <div className="p-2 bg-light-surface-container-low dark:bg-dark-surface-container border-2 border-light-outline dark:border-dark-outline rounded">
              <span className="font-label text-[11px] font-bold text-light-primary dark:text-dark-primary block">
                무기
              </span>
              <span className="font-body text-xs font-medium text-light-on-surface dark:text-dark-on-surface block truncate">
                {equipped.weapon ? equipped.weapon.name : '없음'}
              </span>
            </div>
            <div className="p-2 bg-light-surface-container-low dark:bg-dark-surface-container border-2 border-light-outline dark:border-dark-outline rounded">
              <span className="font-label text-[11px] font-bold text-light-secondary dark:text-dark-secondary block">
                방어구
              </span>
              <span className="font-body text-xs font-medium text-light-on-surface dark:text-dark-on-surface block truncate">
                {equipped.armor ? equipped.armor.name : '없음'}
              </span>
            </div>
            <div className="p-2 bg-light-surface-container-low dark:bg-dark-surface-container border-2 border-light-outline dark:border-dark-outline rounded">
              <span className="font-label text-[11px] font-bold text-light-tertiary dark:text-dark-tertiary block">
                악세서리
              </span>
              <span className="font-body text-xs font-medium text-light-on-surface dark:text-dark-on-surface block truncate">
                {equipped.acc ? equipped.acc.name : '없음'}
              </span>
            </div>
          </div>
        </div>

        {/* Gear Inventory */}
        <div className="voxel-shadow bg-light-surface dark:bg-dark-surface border-2 border-light-outline dark:border-dark-outline rounded-md p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2 border-b-2 border-light-outline-variant dark:border-dark-outline-variant pb-2">
            <h3 className="font-title text-base font-bold text-light-on-surface dark:text-dark-on-surface">
              획득 장비 가방 ({inventory.length})
            </h3>
            <div className="flex items-center gap-1">
              <button type="button" onClick={() => setGearFilter('all')} className={filterBtnClass('all')}>
                전체
              </button>
              <button
                type="button"
                onClick={() => setGearFilter('weapon')}
                className={filterBtnClass('weapon')}
              >
                무기
              </button>
              <button
                type="button"
                onClick={() => setGearFilter('armor')}
                className={filterBtnClass('armor')}
              >
                방어구
              </button>
              <button type="button" onClick={() => setGearFilter('acc')} className={filterBtnClass('acc')}>
                악세
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2 max-h-56 overflow-y-auto pr-1">
            {filteredGear.length === 0 ? (
              <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant py-4 text-center">
                해당 분류의 장비가 아직 없습니다. 몬스터를 처치해 장비를 획득하세요!
              </p>
            ) : (
              filteredGear.map((item) => {
                const isEq = state.equippedIds[item.slot] === item.id;
                return (
                  <div
                    key={item.id}
                    className="p-2.5 bg-light-surface-container-low dark:bg-dark-surface-container border-2 border-light-outline dark:border-dark-outline rounded flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="px-1.5 py-0.5 bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline rounded-sm font-label text-[10px] font-bold">
                          {item.kind}
                        </span>
                        <span className="font-title text-sm font-bold text-light-on-surface dark:text-dark-on-surface truncate">
                          {item.name}
                        </span>
                      </div>
                      <span className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant block mt-0.5 tabular-nums">
                        {item.stat}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleEquip(item.id)}
                      className={`voxel-shadow-sm px-2.5 py-1 border-2 border-light-outline rounded font-label text-xs font-bold shrink-0 cursor-pointer whitespace-nowrap ${
                        isEq
                          ? 'bg-light-secondary-container text-light-on-secondary-container'
                          : 'bg-light-primary-container text-light-on-primary-container'
                      }`}
                    >
                      {isEq ? '착용 중' : '착용하기'}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Hunting Grounds List */}
        <div className="voxel-shadow bg-light-surface dark:bg-dark-surface border-2 border-light-outline dark:border-dark-outline rounded-md p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between border-b-2 border-light-outline-variant dark:border-dark-outline-variant pb-2">
            <h3 className="font-title text-base font-bold text-light-on-surface dark:text-dark-on-surface">
              사냥터 선택
            </h3>
            <span className="font-label text-xs font-bold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              4개 지역 · 특산 드롭
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {HUNTING_ZONES.map((z) => {
              const isSelected = zoneIdx === z.id;
              return (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => handleSelectZone(z.id)}
                  className={`voxel-shadow-sm p-2.5 border-2 border-light-outline dark:border-dark-outline rounded text-left flex items-center gap-2.5 cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-light-tertiary-container text-light-on-tertiary-container'
                      : 'bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high'
                  }`}
                >
                  <VoxelImage
                    src={z.img}
                    alt={z.name}
                    fallbackIcon="terrain"
                    className="w-12 h-12 rounded border border-light-outline object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <span
                      className={`font-label text-[11px] font-bold block ${
                        isSelected
                          ? ''
                          : z.id === 3
                            ? 'text-light-error dark:text-dark-error'
                            : 'text-light-primary dark:text-dark-primary'
                      }`}
                    >
                      {z.levelLabel}
                    </span>
                    <span className="font-title text-xs sm:text-sm font-bold block truncate">
                      {z.name}
                    </span>
                    <span
                      className={`font-body text-[11px] block truncate ${
                        isSelected
                          ? ''
                          : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                    >
                      {z.dropHint}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </aside>
    </main>
  );
}
