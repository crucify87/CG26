import {CINEMATIC_BACKGROUNDS} from '../data/cinematicArt';
import {ForestArtPreview} from '../components/ForestArtPreview';
import {useCinematicAssets} from '../hooks/useCinematicAssets';
import { HUNT_STAGES } from '../utils/huntWaves';
import { useState } from 'react';
import { VoxelImage } from '../components/VoxelImage';
import { HuntingArena } from '../components/HuntingArena';
import { useVoxera } from '../context/VoxeraContext';
import { GearImage } from '../components/GearImage';
import { ALL_GEAR,HUNTING_ZONES } from '../data/voxeraData';
import { EquipmentPanel } from '../components/EquipmentPanel';


export function MonsterHuntView() {
  const { state, profile, hunterStats, recordMonsterKill } = useVoxera();
  const [cinematic,setCinematic]=useState(true);
  const [zoneIdx, setZoneIdx] = useState(0);
  const zone = HUNTING_ZONES[zoneIdx];
  const art=useCinematicAssets(cinematic,zone.id);
  const drops=[...zone.drops,HUNT_STAGES[zone.id].legend].map(id=>ALL_GEAR.find(item=>item.id===id)).filter(item=>item!==undefined);
  const handleSelectZone = (id: number) => setZoneIdx(id);
  return (
    <main className="hunt-page live-hunt-page flex-1 w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {<div className="lg:col-span-12"><ForestArtPreview enabled={cinematic} onChange={setCinematic} ready={art.ready} status={art.status} retry={art.retry}/></div>}
      <div className="lg:col-span-12 hunt-zone-picker"><label>이동할 사냥터
        <select value={zoneIdx} onChange={event=>handleSelectZone(Number(event.target.value))}>
          {HUNTING_ZONES.map(entry=><option key={entry.id} value={entry.id}>{entry.name} · Lv.{HUNT_STAGES[entry.id].level}</option>)}
        </select>
      </label></div>
      <div className="lg:col-span-7"><HuntingArena avatar={state.avatarAppearance} playerName={profile.name} key={zone.id} zone={zone} stats={hunterStats} muted={state.muted} cinematic={art.ready} onKill={recordMonsterKill}/></div>
      {/* Right (5 cols): Equipped Gear, Loot Inventory & Monster List */}
      <aside className="lg:col-span-5 flex flex-col gap-5">

        {/* Hunting Grounds List */}
        <div className="voxel-shadow bg-light-surface dark:bg-dark-surface border-2 border-light-outline dark:border-dark-outline rounded-md p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between border-b-2 border-light-outline-variant dark:border-dark-outline-variant pb-2">
            <h3 className="font-title text-base font-bold text-light-on-surface dark:text-dark-on-surface">
              사냥터 선택
            </h3>
            <span className="font-label text-xs font-bold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {HUNTING_ZONES.length}개 지역 · 지역별 보스
            </span>
          </div>
          <div className="hunt-zone-list grid grid-cols-1 sm:grid-cols-2 gap-2">
            {HUNTING_ZONES.map((z) => {
              const isSelected = zoneIdx === z.id;
              return (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => handleSelectZone(z.id)}
                  aria-pressed={isSelected}
                  className={`voxel-shadow-sm p-2.5 border-2 border-light-outline dark:border-dark-outline rounded text-left flex items-center gap-2.5 cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-light-tertiary-container text-light-on-tertiary-container'
                      : 'bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high'
                  }`}
                >
                  <VoxelImage
                    src={CINEMATIC_BACKGROUNDS[z.id]||z.img}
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
        <details className="hunt-region-loot">
          <summary>{zone.name} 드롭 장비 · {drops.length}종</summary>
          <ul>{drops.map(item=><li key={item.id}><GearImage item={item}/><span>{item.rarity==='legendary'?'★ 전설 · ':''}{item.name}<small>{item.stat}</small></span></li>)}</ul>
        </details>
        <EquipmentPanel/>
      </aside>
    </main>
  );
}
