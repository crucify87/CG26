import { GearImage } from './GearImage';
import { useState } from 'react';
import type { EquippedSlot } from '../types/voxera';
import { useVoxera } from '../context/VoxeraContext';
import { SLOT_LABELS, SLOTS } from '../utils/equipment';
import './equipment.css';

type Filter = 'all' | 'weapon' | 'armor' | 'accessories';
const GROUPS: {title:string;slots:EquippedSlot[]}[] = [
  {title:'무기',slots:['weapon']},
  {title:'방어구 · 5부위',slots:['helmet','armor','shield','boots','belt']},
  {title:'액세서리 · 반지 2개 / 목걸이 1개',slots:['ring1','ring2','necklace']},
];
export function EquipmentPanel() {
  const {state,profile,equipped,inventory,hunterStats,equipGear,unequipGear}=useVoxera();
  const [filter,setFilter]=useState<Filter>('all');
  const [message,setMessage]=useState('새 기본 장비 7종이 가방에 지급되었습니다. 장착한 슬롯을 누르면 해제할 수 있어요.');
  const filtered=inventory.filter(g=>filter==='all'||(filter==='accessories'?g.slot==='ring'||g.slot==='necklace':filter==='armor'?!['weapon','ring','necklace'].includes(g.slot):g.slot==='weapon'));
  const wear=(id:string,slot?:EquippedSlot)=>{
    const item=equipGear(id,slot); if(item)setMessage(`${item.name}${slot?` · ${SLOT_LABELS[slot]}`:''} 장착 완료! 전투 능력치에 반영됐어요.`);
  };
  return <>
    <section className="equipment-card" aria-label="캐릭터 장비">
      <div className="equipment-title"><div><span>CHARACTER EQUIPMENT</span><h2>{profile.name}의 장비</h2></div><small>{SLOTS.filter(s=>equipped[s]).length} / 9 착용</small></div>
      <div className="equipment-stats" data-testid="equipment-stats"><span>공격력<strong>{hunterStats.atk}</strong></span><span>방어력<strong>{hunterStats.def}</strong></span><span>치명타<strong>{hunterStats.crit}%</strong></span></div>
      {GROUPS.map(group=><div className={`equipment-group ${group.slots.length===1?'equipment-weapon':''}`} key={group.title}><h3>{group.title}</h3><div className="equipment-slots">
        {group.slots.map(slot=><button key={slot} className={`equipment-slot ${equipped[slot]?'is-equipped':''}`} disabled={!equipped[slot]} aria-label={`${SLOT_LABELS[slot]}: ${equipped[slot]?.name||'비어 있음'}${equipped[slot]?', 장착 해제':''}`} onClick={()=>{unequipGear(slot);setMessage(`${SLOT_LABELS[slot]} 장비를 해제했습니다. 가방에서 다시 착용할 수 있어요.`);}}>
          <GearImage item={equipped[slot]} slot={slot==='ring1'||slot==='ring2'?'ring':slot}/><span>{SLOT_LABELS[slot]}</span><strong>{equipped[slot]?.name||'비어 있음'}</strong><small>{equipped[slot]?'누르면 해제':'장비를 착용하세요'}</small>
        </button>)}
      </div></div>)}
    </section>
    <p className="hunt-gear-feedback" role="status">{message}</p>
    <section className="equipment-card" aria-label="장비 가방">
      <div className="equipment-title"><h3>장비 가방 <small>{inventory.length}</small></h3></div>
      <div className="equipment-filters" aria-label="장비 분류">{([{id:'all',label:'전체'},{id:'weapon',label:'무기'},{id:'armor',label:'방어구'},{id:'accessories',label:'액세서리'}] as const).map(f=><button key={f.id} aria-pressed={filter===f.id} onClick={()=>setFilter(f.id)}>{f.label}</button>)}</div>
      <div className="equipment-inventory">{filtered.length===0?<p>아직 보유한 장비가 없습니다. 사냥으로 모아보세요.</p>:filtered.map(item=>{
        const slot=SLOTS.find(s=>state.equippedIds[s]===item.id);
        return <article className={`inventory-item ${item.rarity==='legendary'?'is-legendary':''}`} key={item.id} aria-label={item.name}>
          <GearImage item={item}/><div className="inventory-description"><span>{item.kind}{slot?` · ${SLOT_LABELS[slot]} 착용 중`:''}</span><h4>{item.rarity==='legendary'?'★ 전설 · ':''}{item.name}</h4><p>{item.stat}</p></div>
          <div className="inventory-actions">{item.slot==='ring'?<>
            <button disabled={slot==='ring1'} onClick={()=>wear(item.id,'ring1')} aria-label={`${item.name}, 반지 1에 착용`}>{slot==='ring1'?'반지 1 착용 중':'반지 1'}</button>
            <button disabled={slot==='ring2'} onClick={()=>wear(item.id,'ring2')} aria-label={`${item.name}, 반지 2에 착용`}>{slot==='ring2'?'반지 2 착용 중':'반지 2'}</button>
          </>:<button disabled={!!slot} onClick={()=>wear(item.id)} aria-label={`${item.name}, ${slot?'착용 중':'착용하기'}`}>{slot?'착용 중':'착용하기'}</button>}</div>
        </article>;
      })}</div>
      <p className="equipment-hint">반지는 서로 다른 2개를 착용할 수 있어요. 같은 반지를 다른 칸에 선택하면 이동합니다. 치명타 최대 75%.</p>
    </section>
  </>;
}
