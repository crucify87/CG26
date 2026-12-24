import type {AchievementDef,VoxeraState} from '../types/voxera';
import {hunterProgress} from './progression';

export function additionalGameAchievements(state:VoxeraState):AchievementDef[]{
 const level=hunterProgress(state.hunterXp).level;
 const inventory=new Set(state.inventoryIds).size;
 const equipped=Object.values(state.equippedIds).filter(Boolean).length;
 const placed=new Set(state.placedDecorIds).size;
 const definitions=[
  ...[10,50,100,300].map(max=>({
   id:'t_hunt_'+max,cat:'hunt' as const,title:max+'마리의 승리',
   desc:'몬스터를 누적 '+max+'마리 처치하세요.',value:state.kills,max,unit:'마리',reward:Math.round(max*12),targetView:'hunt' as const,
  })),
  ...[5,10,25,50].map(max=>({
   id:'t_level_'+max,cat:'hunt' as const,title:'헌터 Lv.'+max,
   desc:'사냥 경험치를 쌓아 캐릭터 '+max+'레벨을 달성하세요.',value:level,max,unit:'레벨',reward:max*100,targetView:'hunt' as const,
  })),
  ...[15,25,40].map(max=>({
   id:'t_collection_'+max,cat:'hunt' as const,title:'장비 도감 '+max+'종',
   desc:'서로 다른 장비 '+max+'종을 가방에 모으세요.',value:inventory,max,unit:'종',reward:max*45,targetView:'hunt' as const,
  })),
  ...[5,9].map(max=>({
   id:'t_equipment_'+max,cat:'hunt' as const,title:max===9?'빈틈없는 모험가':'출정 준비',
   desc:'장비 슬롯 '+max+'곳에 장비를 동시에 착용하세요.',value:equipped,max,unit:'곳',reward:max*130,targetView:'hunt' as const,
  })),
  ...[2000,3500,5000].map(max=>({
   id:'t_interior_'+max,cat:'life' as const,title:'인테리어 '+max+'점의 공간',
   desc:'공간을 꾸며 인테리어 지수 '+max+'점을 달성하세요.',value:state.deco,max,unit:'점',reward:Math.round(max*.4),targetView:'studio' as const,
  })),
  ...[8,15].map(max=>({
   id:'t_decor_'+max,cat:'life' as const,title:'나만의 공간 '+max+'종',
   desc:'서로 다른 인테리어 소품 '+max+'종을 방에 배치하세요.',value:placed,max,unit:'종',reward:max*85,targetView:'studio' as const,
  })),
  ...[90,100].map(max=>({
   id:'t_creativity_'+max,cat:'life' as const,title:max===100?'영감의 정점':'취미의 발견',
   desc:'취미를 즐기고 창의력을 '+max+'까지 올리세요.',value:state.creativity,max,unit:'점',reward:max*12,targetView:'studio' as const,
  })),
 ];
 return definitions.map(({value,reward,...definition})=>({
  ...definition,cur:Math.min(definition.max,Math.max(0,value||0)),
  rewardPts:reward,rewardLabel:'게임 골드 +'+reward.toLocaleString()+' G',
 }));
}
