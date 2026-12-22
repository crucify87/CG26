import {EXPANSION_ZONES} from './huntExpansion';
export const DUNGEON_THEMES=[
 {eyebrow:'EMERALD SANCTUARY',atmosphere:'이끼 낀 유적 · 반딧불 · 고목의 그늘',story:'숲의 수호석을 따라 고대 성소로 향합니다. 늑대와 박쥐가 빠르게 접근하니 측면으로 이동해 거리를 벌리세요.',bossSkill:'대지 강타',particle:'leaf'},
 {eyebrow:'FROSTBOUND SUMMIT',atmosphere:'빙정 동굴 · 눈발 · 서리 문양',story:'얼어붙은 석조 길 끝에 빙하 군주가 기다립니다. 넓은 서리 공격은 충분히 예고되니 푸른 결정 사이로 위치를 바꿔보세요.',bossSkill:'서리 폭발',particle:'snow'},
 {eyebrow:'NEON RELIC SECTOR',atmosphere:'부서진 회로 · 홀로그램 · 에너지 코어',story:'잠들었던 기계 유적의 방어 시스템이 깨어났습니다. 작은 기계와 센티넬을 먼저 정리하고 전자기 충격의 범위를 피하세요.',bossSkill:'전자기 충격',particle:'data'},
 {eyebrow:'EMBER ABYSS',atmosphere:'흑요석 제단 · 용암 균열 · 불씨',story:'흑요석 제단을 지키는 용왕이 거대한 화염을 준비합니다. 보스의 체력이 낮아지면 격노하므로 물약과 MP를 남겨두세요.',bossSkill:'용염 폭발',particle:'ember'},
 ...EXPANSION_ZONES.map(entry=>entry.theme),
] as const;
