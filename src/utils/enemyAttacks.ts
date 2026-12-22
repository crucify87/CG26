import {EXPANSION_ZONES} from '../data/huntExpansion';
const expandedAttacks=new Map<MonsterInfo['kind'],{name:string;range:number}>(EXPANSION_ZONES.map(({stage,region})=>[stage.boss.kind,{name:region.bossSkill,range:region.range}]));
import type {MonsterInfo} from '../types/voxera';
export function enemyAttackProfile(enemy:{info:MonsterInfo;hp:number;maxHp:number}){
 const boss=!!enemy.info.boss;const enraged=boss&&enemy.hp>0&&enemy.hp<=enemy.maxHp*.35;
 const custom=expandedAttacks.get(enemy.info.kind);
 const names:Partial<Record<MonsterInfo['kind'],string>>={golem:'대지 강타',yeti:'서리 폭발',robot:'전자기 충격',dragon:'용염 폭발'};
 const ranges:Partial<Record<MonsterInfo['kind'],number>>={golem:2,yeti:2.3,robot:2.5,dragon:2.8};
 return {name:boss?custom?.name||names[enemy.info.kind]||'광역 강타':'근접 공격',range:boss?custom?.range||ranges[enemy.info.kind]||2:1.5,windup:boss?1100:750,cooldown:enraged?650:875,multiplier:enraged?1.25:1,enraged};
}
