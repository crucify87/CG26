import type {GearSlot} from '../types/voxera';

// Entries follow the recommended level order, starting after the clockwork workshop.
export const ENDGAME_REGIONS = [
 {
  key:'aqueduct',name:'수정 수로',particle:'bubble',light:'#83ddee',
  atmosphere:'청수정 아치 · 지하 수로',story:'수정 도롱뇽의 돌진을 넘고 수로를 지키는 청정 악어에게 도전하세요.',
  bossSkill:'수정 급류',monsters:['서리수정 도롱뇽','석영 갑각게','수로 파수 거북','수정 왕관 악어'],
  loot:['격류의 수정 방패','shield'],
 },
 {
  key:'forge',name:'흑요석 용광로',particle:'ember',light:'#ff9364',
  atmosphere:'검은 철제 발판 · 타오르는 용광로',story:'분출 타이밍을 살피며 움직이세요. 용광로 군주의 파동은 직선으로 뻗습니다.',
  bossSkill:'흑요석 폭쇄',monsters:['잿불 멧돼지','석탄 갑주 딱정벌레','용철 정령','용광로 군주 미노타우로스'],
  loot:['흑요석 단조 도끼','weapon'],
 },
 {
  key:'moonlibrary',name:'달빛 봉인 도서관',particle:'starlight',light:'#bbaefb',
  atmosphere:'달빛 창문 · 봉인된 서가',story:'달깃 올빼미의 장판을 피하고 달나방 사서의 고리 공격 안쪽으로 이동하세요.',
  bossSkill:'봉인 해제',monsters:['종이술 여우','봉인서 미믹','달깃 올빼미','달나방 대사서'],
  loot:['은월 봉인서 목걸이','necklace'],
 },
 {
  key:'amberhive',name:'호박석 군락',particle:'pollen',light:'#ffd271',
  atmosphere:'육각 벌집 · 송진 웅덩이',story:'가시를 넘으며 벌떼의 원거리 공격을 피하세요. 여왕벌의 충격파 타이밍을 살피세요.',
  bossSkill:'여왕의 공명',monsters:['호박석 말벌','송진 갑옷 개미','꿀방울 슬라임','황금 군락 여왕벌'],
  loot:['호박석 여왕관','helmet'],
 },
 {
  key:'aurora',name:'오로라 관측소',particle:'snow',light:'#91f2cb',
  atmosphere:'극광 · 얼어붙은 망원경',story:'극광 여우의 돌진은 점프로 피하고, 별사슴이 공격하는 동안 발판을 이용하세요.',
  bossSkill:'극광의 맥동',monsters:['극광 흰여우','빙광 수리','망원경 정찰기','극광 별사슴'],
  loot:['극광 뿔 관','helmet'],
 },
 {
  key:'belltower',name:'침몰한 종탑',particle:'bubble',light:'#71bde7',
  atmosphere:'잠긴 계단 · 푸른 청동종',story:'종소리가 울리면 발밑의 예고 범위에서 벗어나세요.',
  bossSkill:'심연의 종소리',monsters:['산호 소라게','청동종 파수꾼','메아리 박쥐','침몰 종탑의 가고일'],
  loot:['침몰한 종탑의 나팔','necklace'],
 },
 {
  key:'mirage',name:'신기루 대상 도시',particle:'sand',light:'#e7a5e2',
  atmosphere:'보랏빛 모래 · 등불 시장',story:'전갈의 돌진과 등불 진의 투사체가 교차합니다. 공격 사이에 이동하세요.',
  bossSkill:'사구의 환영',monsters:['자색 사막 전갈','신기루 모래고양이','등불 진','대상왕 사막코브라'],
  loot:['신기루 왕뱀 반지','ring'],
 },
 {
  key:'reactor',name:'폭풍 반응로',particle:'data',light:'#81cbff',
  atmosphere:'고압 코일 · 푸른 낙뢰',story:'촘촘한 분출 함정 사이를 통과하고 우레 코뿔소의 직선 파동을 피하세요.',
  bossSkill:'과전압 방전',monsters:['구리 전류 토끼','뇌전 갑옷 황소','코일 말벌 드론','우레 코뿔소'],
  loot:['폭풍 도체창','weapon'],
 },
 {
  key:'gravity',name:'중력 균열 심연',particle:'starlight',light:'#ca9bff',
  atmosphere:'부유 암석 · 보랏빛 특이점',story:'높은 발판과 연속 함정을 넘어 리바이어던의 고리 공격에서 안전한 위치를 찾으세요.',
  bossSkill:'중력 붕괴',monsters:['먹빛 중력 문어','부유 수정핵','특이점 가오리','공허의 고리 리바이어던'],
  loot:['중력핵 구체 지팡이','weapon'],
 },
 {
  key:'dawn',name:'여명의 금빛 성채',particle:'pollen',light:'#fff0ac',
  atmosphere:'금빛 일출 · 대리석 성채',story:'연속 함정을 돌파한 뒤 태양 그리폰의 짧은 예고를 읽고 회피하세요.',
  bossSkill:'여명의 태양 폭발',monsters:['일출 불매','금갑 숫양','햇살 파수병','태양왕 황금 그리폰'],
  loot:['여명의 태양검','weapon'],
 },
] as const satisfies readonly {
 key:string;name:string;particle:string;light:string;atmosphere:string;story:string;bossSkill:string;
 monsters:readonly [string,string,string,string];loot:readonly [string,GearSlot];
}[];

export type EndgameMonsterKind=`${typeof ENDGAME_REGIONS[number]['key']}_${'charge'|'guard'|'caster'|'boss'}`;
export const ENDGAME_START_ID=11;

export function dungeonChallenge(zoneId:number){
 return Math.max(0,Math.min(ENDGAME_REGIONS.length,zoneId-ENDGAME_START_ID+1));
}
