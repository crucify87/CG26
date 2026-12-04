import { ALL_GEAR } from '../data/voxeraData';
import type { EquipmentIds, EquippedSlot, GearItem } from '../types/voxera';
export const SLOT_LABELS: Record<EquippedSlot, string> = { weapon: '무기', helmet: '머리', armor: '갑옷', shield: '방패', boots: '신발', belt: '벨트', ring1: '반지 1', ring2: '반지 2', necklace: '목걸이' };
export const SLOTS = Object.keys(SLOT_LABELS) as EquippedSlot[];
export const STARTER_KIT = ['starter_helmet','starter_shield','starter_boots','starter_belt','starter_ring1','starter_ring2','starter_necklace'];
const emptyEquipment = (): EquipmentIds => ({ weapon:null,helmet:null,armor:null,shield:null,boots:null,belt:null,ring1:null,ring2:null,necklace:null });
export const fitsSlot = (item: GearItem, slot: EquippedSlot) => item.slot === (slot === 'ring1' || slot === 'ring2' ? 'ring' : slot);
export function migrateEquipment(saved: Partial<EquipmentIds> & { acc?: string | null }, inventory: string[]): EquipmentIds {
  const result=emptyEquipment();
  const candidates={...saved};
  const legacy=ALL_GEAR.find(g=>g.id===saved.acc);
  if (legacy?.slot==='ring' && !candidates.ring1) candidates.ring1=legacy.id;
  if (legacy?.slot==='necklace' && !candidates.necklace) candidates.necklace=legacy.id;
  for(const slot of SLOTS) {
    const item=ALL_GEAR.find(g=>g.id===candidates[slot]);
    if(item && inventory.includes(item.id) && fitsSlot(item,slot) && !Object.values(result).includes(item.id)) result[slot]=item.id;
  }
  return result;
}
export function equipItem(ids: EquipmentIds, inventory: string[], id: string, requested?: EquippedSlot): EquipmentIds {
  const item=ALL_GEAR.find(g=>g.id===id);
  if(!item || !inventory.includes(id)) return ids;
  const existing=SLOTS.find(s=>ids[s]===id);
  const slot=requested ?? (item.slot==='ring' ? existing ?? (!ids.ring1?'ring1':!ids.ring2?'ring2':'ring1') : item.slot);
  if(!fitsSlot(item,slot)) return ids;
  const next={...ids};
  for(const key of SLOTS) if(next[key]===id) next[key]=null;
  next[slot]=id;
  return next;
}
export function equipmentStats(ids: EquipmentIds) {
  const seen=new Set<string>();
  return SLOTS.reduce((stats,slot)=>{
    const item=ALL_GEAR.find(g=>g.id===ids[slot]);
    if(item && fitsSlot(item,slot) && !seen.has(item.id)) {seen.add(item.id);stats.atk+=item.atk;stats.def+=item.def;stats.crit=Math.min(75,stats.crit+item.crit);}
    return stats;
  },{atk:15,def:0,crit:10});
}
