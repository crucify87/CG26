import {CINEMATIC_BACKGROUNDS} from '../data/cinematicArt';
import {ForestArtPreview} from '../components/ForestArtPreview';
import {useCinematicAssets} from '../hooks/useCinematicAssets';
import { HUNT_STAGES } from '../utils/huntWaves';
import { useState } from 'react';
import { VoxelImage } from '../components/VoxelImage';
import { HuntingArena } from '../components/HuntingArena';
import { useVoxera } from '../context/VoxeraContext';
import { HUNTING_ZONES } from '../data/voxeraData';
import { EquipmentPanel } from '../components/EquipmentPanel';


export function MonsterHuntView() {
  const { state, profile, hunterStats, recordMonsterKill } = useVoxera();
  const [cinematic,setCinematic]=useState(true);
  const [zoneIdx, setZoneIdx] = useState(0);
  const zone = HUNTING_ZONES[zoneIdx];
  const art=useCinematicAssets(cinematic);
  const handleSelectZone = (id: number) => setZoneIdx(id);
  return (
    <main className="hunt-page live-hunt-page flex-1 w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {<div className="lg:col-span-12"><ForestArtPreview enabled={cinematic} onChange={setCinematic} ready={art.ready} status={art.status} retry={art.retry}/></div>}
      <div className="lg:col-span-7"><HuntingArena playerName={profile.name} key={zone.id} zone={zone} stats={hunterStats} muted={state.muted} cinematic={art.ready} onKill={recordMonsterKill}/></div>
      {/* Right (5 cols): Equipped Gear, Loot Inventory & Monster List */}
      <aside className="lg:col-span-5 flex flex-col gap-5">
        <EquipmentPanel/>
        {/* Hunting Grounds List */}
        <div className="voxel-shadow bg-light-surface dark:bg-dark-surface border-2 border-light-outline dark:border-dark-outline rounded-md p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between border-b-2 border-light-outline-variant dark:border-dark-outline-variant pb-2">
            <h3 className="font-title text-base font-bold text-light-on-surface dark:text-dark-on-surface">
              사냥터 선택
            </h3>
            <span className="font-label text-xs font-bold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              4개 레벨 구간 · 지역별 보스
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
                    src={art.ready?CINEMATIC_BACKGROUNDS[z.id]:z.img}
                    alt={z.name}
                    fallbackIcon="terrain"
                    className="w-16 h-16 rounded border border-light-outline object-cover shrink-0"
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
                      {HUNT_STAGES[z.id].waves}웨이브 · 최종 보스 · 전설 20%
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
