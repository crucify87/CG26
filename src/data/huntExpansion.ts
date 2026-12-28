import type {GearItem,GearSlot,HuntingZone,MonsterInfo} from '../types/voxera';
import {ENDGAME_REGIONS,dungeonChallenge,type EndgameMonsterKind} from './huntEndgame';

type Region = {
 key:string;name:string;level:number;waves:number;particle:string;light:string;atmosphere:string;story:string;bossSkill:string;range:number;
 enemies:readonly (readonly [MonsterInfo['kind'],string])[];
 gear:readonly (readonly [string,GearSlot,string,number,number,number,string?])[];
};
const REGIONS:readonly Region[] = [
 {
  key:'sand',name:'황금 모래 왕릉',level:40,waves:6,particle:'sand',light:'#f5bd66',
  atmosphere:'사암 기둥 · 황금 모래 · 왕의 석관',story:'모래벌레를 피해 석관으로 접근하세요. 스핑크스가 모래 폭풍을 모으면 범위 밖으로 이동하세요.',
  bossSkill:'왕릉 모래 폭풍',range:2.45,
  enemies:[['scarab','황금 등껍질 풍뎅이'],['jackal','흑요석 자칼'],['sandworm','모래 이빨 벌레'],['sphinx','태양왕 스핑크스']],
  gear:[['khopesh','weapon','왕릉 초승달 검',78,12,14],['sun_shield','shield','사암 문장 방패',14,44,4],['sun_crown','helmet','태양왕의 석류석 왕관',37,39,19]],
 },
 {
  key:'deep',name:'진주 심해 궁전',level:50,waves:7,particle:'bubble',light:'#6ae6df',
  atmosphere:'산호 회랑 · 심해 기포 · 진주 왕좌',story:'산호 사이로 게와 해파리가 다가옵니다. 크라켄이 촉수를 들어 올리면 압력이 모이는 지점을 피하세요.',
  bossSkill:'심해 압력 붕괴',range:2.65,
  enemies:[['crab','청옥 갑각 게'],['jelly','자색 심해 해파리'],['moray','비취 산호 곰치'],['kraken','진주 군주 크라켄']],
  gear:[['pearl_armor','armor','진주 비늘 갑옷',18,58,6],['coral_pendant','necklace','산호 심장 목걸이',38,19,17],['tide_trident','weapon','해일의 오팔 삼지창',116,22,21]],
 },
 {
  key:'sky',name:'천둥 하늘 정원',level:60,waves:7,particle:'pollen',light:'#ffeab5',
  atmosphere:'구름 위 테라스 · 대리석 정원 · 번개 깃털',story:'부유 정원을 지키는 하늘 생물과 맞섭니다. 천둥새가 날개를 펼치면 낙뢰 범위를 확인하세요.',
  bossSkill:'백금 낙뢰',range:2.85,
  enemies:[['cloudram','구름뿔 숫양'],['skymanta','청람 하늘가오리'],['rook','폭풍갈기 까마귀'],['thunderbird','백금 날개 천둥새']],
  gear:[['wing_boots','boots','구름 날개 부츠',25,31,13],['lapis_bow','weapon','청금석 번개 활',108,16,20],['storm_mantle','armor','뇌운의 황금 망토',45,69,17]],
 },
 {
  key:'fungal',name:'보랏빛 균사 동굴',level:70,waves:8,particle:'spore',light:'#e9a3ff',
  atmosphere:'발광 균사 · 수정 포자 · 지하 버섯 숲',story:'균사가 퍼진 동굴 안에 버섯 여왕이 숨어 있습니다. 포자 구름이 생기면 빈틈으로 이동하세요.',
  bossSkill:'균사 포자 폭주',range:3,
  enemies:[['toadstool','진홍갓 버섯병'],['mantis','균사 낫 사마귀'],['caveslug','청록 동굴 민달팽이'],['mycelia','발광 균사 여왕 미셀리아']],
  gear:[['fungal_belt','belt','버섯가죽 벨트',31,38,12],['spore_ring','ring','초록 포자 반지',42,27,16],['mycelium_staff','weapon','환광 균사의 지팡이',145,28,24]],
 },
 {
  key:'eclipse',name:'일식의 별무리 성채',level:80,waves:8,particle:'starlight',light:'#e0b7ff',
  atmosphere:'일식 · 별가루 · 흑요석 궤도',story:'별빛이 끊긴 성채에서 궤도를 떠도는 생물과 맞섭니다. 일식 군주의 중력이 강해지면 공격 범위에서 빠져나오세요.',
  bossSkill:'일식 중력 와해',range:3.15,
  enemies:[['orbeye','고리눈 감시체'],['comethare','진홍 혜성 토끼'],['orbitserpent','비취 궤도 뱀'],['eclipsearchon','일식 군주 솔녹스']],
  gear:[['star_helmet','helmet','별강철 투구',38,52,12],['cosmic_guard','shield','성운 건틀릿 방패',35,68,10],['eclipse_ring','ring','일식의 태양 고리',63,47,28]],
 },
 {
  key:'thorn',name:'황혼의 가시 정원',level:90,waves:9,particle:'spore',light:'#f2a5cf',
  atmosphere:'장미 아치 · 발광 가시 · 황혼의 꽃길',story:'가시 고슴도치의 돌진과 요정의 씨앗 폭발을 피하세요. 가시 사슴 여왕은 원형 강타와 가시 직선 공격, 바깥 고리 공격을 번갈아 사용합니다.',
  bossSkill:'만개하는 가시 왕관',range:3.2,
  enemies:[['thornhog','장미 갑옷 고슴도치'],['petalmantis','진홍 꽃잎 사마귀'],['briarfae','황혼 가시 요정'],['thornstag','가시 사슴 여왕 로제리아']],
  gear:[['rose_rapier','weapon','황혼의 장미 레이피어',168,25,22],['vine_shield','shield','휘감는 가시 방패',35,94,15],['bloom_crown','helmet','만개한 여왕의 관',82,78,29]],
 },
 {
  key:'clock',name:'시간의 태엽 공방',level:100,waves:10,particle:'data',light:'#8de7ed',
  atmosphere:'황동 톱니 · 진자 회랑 · 청록 시간 코어',story:'태엽 쥐의 돌진과 시계 부엉이의 시간탄이 교차합니다. 크로노 사자의 직선 진동과 고리형 시간 파동은 예고된 안전지대로 이동해 피하세요.',
  bossSkill:'크로노 코어 붕괴',range:3.4,
  enemies:[['gearmouse','황동 태엽 쥐'],['cogknight','구리 톱니 기사'],['hourglassowl','모래시계 부엉이'],['clocklion','시간 군주 크로노 사자']],
  gear:[['gear_hammer','weapon','태엽 분쇄 전쟁 망치',192,37,24],['clock_boots','boots','진자 강철 부츠',46,86,19],['hourglass_amulet','necklace','영원의 모래시계',98,84,32]],
 },
 ...ENDGAME_REGIONS.map((region,i):Region=>{
  const [lootName,slot]=region.loot;
  const [atk,def,crit]=slot==='weapon'?[225+i*14,45+i*4,27+i]:
   slot==='shield'||slot==='helmet'?[48+i*6,118+i*9,24+i]:[108+i*8,95+i*6,33+i];
  return {
   ...region,level:110+i*10,waves:10+Math.floor(i/2),range:3.5+i*.12,
   enemies:(['charge','guard','caster','boss'] as const).map((role,j)=>[
    `${region.key}_${role}` as EndgameMonsterKind,region.monsters[j],
   ]),
   gear:[
    ['hammer','weapon',region.name+'의 강화 태엽 망치',202+i*12,39+i*3,24+i,'hunt_clock_gear_hammer'],
    ['boots','boots',region.name+'의 강화 강철 부츠',50+i*5,91+i*7,20+i,'hunt_clock_clock_boots'],
    ['legend',slot,lootName,atk,def,crit],
   ],
  };
 }),
];

const gearId=(key:string,name:string)=>'hunt_'+key+'_'+name;
const slots:Record<GearSlot,string>={weapon:'무기',shield:'방패',helmet:'투구',armor:'방어구',necklace:'목걸이',boots:'신발',belt:'벨트',ring:'반지'};
export const EXPANSION_GEAR:GearItem[]=REGIONS.flatMap(region=>region.gear.map(([id,slot,name,atk,def,crit,icon],index)=>({
 id:gearId(region.key,id),slot,name,atk,def,crit,
 kind:(index===2?'전설 ':'지역 ')+slots[slot],rarity:index===2?'legendary' as const:undefined,
 stat:'공격 +'+atk+' · 방어 +'+def+' · 치명 +'+crit+'%',
 image:'/hunting/loot/'+(icon??gearId(region.key,id))+'.webp',
})));
export const EXPANSION_ZONES=REGIONS.map((region,i)=>{
 const challenge=dungeonChallenge(i+4);
 const strength=1+challenge*.045;
 const monsters=region.enemies.slice(0,3).map(([kind,name],j):MonsterInfo=>({
  kind,name,tier:'STAGE '+(i+5)+'-'+(j+1),attack:Math.round((42+i*6+j*3)*strength),
  maxHp:Math.round((455+i*130+j*85)*strength),reward:1600+i*600+j*220,
 }));
 const zone:HuntingZone={id:i+4,name:region.name,diff:challenge?'심화 '+challenge+'단계':'고급',levelLabel:'권장 Lv.'+region.level,
  dropHint:region.gear.slice(0,2).map(entry=>slots[entry[1]]).join(' · ')+' 드롭',
  img:'/hunting/cinematic/'+region.key+'-arena-v1.webp',monsters,
  drops:region.gear.slice(0,2).map(([id])=>gearId(region.key,id)),
 };
 const [kind,name]=region.enemies[3];
 return {
  zone,region,
  atlas:'/hunting/cinematic/'+region.key+'-monsters-v1.webp',
  stage:{level:region.level,waves:region.waves,boss:{kind,name,maxHp:Math.round((1850+i*520)*strength),attack:Math.round((58+i*8)*strength),reward:8300+i*2500},legend:gearId(region.key,region.gear[2][0])},
  theme:{eyebrow:region.name,atmosphere:region.atmosphere,story:region.story,bossSkill:region.bossSkill,particle:region.particle},
 };
});
