import { useState } from 'react';
import { VoxelImage } from '../components/VoxelImage';
import { HuntingArena } from '../components/HuntingArena';
import { useVoxera } from '../context/VoxeraContext';
import { HUNTING_ZONES, IMAGES } from '../data/voxeraData';
import type { GearSlot } from '../types/voxera';

type GearFilter = 'all' | GearSlot;
export function MonsterHuntView() {
  const { state, inventory, equipped, hunterStats, recordMonsterKill, equipGear } = useVoxera();
  const [zoneIdx, setZoneIdx] = useState(0);
  const [gearFilter, setGearFilter] = useState<GearFilter>('all');
  const [gearLog, setGearLog] = useState('몬스터 처치로 획득한 장비를 장착해 전투 능력치를 높이세요.');
  const zone = HUNTING_ZONES[zoneIdx];
  const handleSelectZone = (id: number) => setZoneIdx(id);
  const handleEquip = (id: string) => { const item = equipGear(id); if(item) setGearLog(item.name + ' 장착 완료! 전투 능력치에 반영됩니다.'); };
  const filteredGear = inventory.filter(g => gearFilter === 'all' || g.slot === gearFilter);
  const filterBtnClass = (f: GearFilter) => 'px-2 py-1 border border-light-outline dark:border-dark-outline rounded font-label text-xs ' + (gearFilter === f ? 'bg-light-primary-container text-light-on-primary-container' : 'bg-light-surface dark:bg-dark-surface');
  return (
    <main className="hunt-page live-hunt-page flex-1 w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7"><HuntingArena key={zone.id} zone={zone} stats={hunterStats} muted={state.muted} onKill={recordMonsterKill}/></div>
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

        <p className="hunt-gear-feedback" role="status">{gearLog}</p>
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
              4개 지역 · 12종 몬스터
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
