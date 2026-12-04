import type {
  GearItem,
  HrRequest,
  HuntingZone,
  PointTransaction,
  WelfareCoupon,
} from '../types/voxera';

export const IMAGES = {
  apartment:
    'https://lh3.googleusercontent.com/aida/ALJJyrCXiPLbb-nljsGLbwvnyc8W1rTnkEFLSpu6Zb-qM945mt3iH_sywyonyjyp0yNu1fbiwQPMvMgOMEUORprYevDlBHkiSBXStfVUuDatPQHwwc6qjoYtcoGy5yfHLYn4jEI_2QT3ub_y48kqd967e6HfDMrFJZn4xcB0QnQ8u5baL1U_H7Sj_DIJTZqQO-OtbUme0qhBQUG9GNxpRIHo_-9txSvX7sa0wN8sKKI5iU8D-XEllwKkPEDSq27100bm',
  character:
    'https://lh3.googleusercontent.com/aida/ALJJyrDth-6mjg5as2-zqwCBtsX4zEvVmwSmcyhnPrzLjB0yHfKhIfO2qwfLrpEx0UHITj0eCSCQwWSGhZmxgZTPzXSaM-YCHVMjgPXaNXIgSAi56UTAe8pZteB8mOhze47be3oXOlPQLCzm1XklLM49EFWiawsuTz_xvp6qPx3J0nkeoulLwxC-Uni0UyXa_Bbu9G34CK_H-PYXlDKknNFAwaOvgvPh1UvASlBB51QCoYJPEKQGJc958ivw6J95G7iz1w',
  hobbyStudio:
    'https://lh3.googleusercontent.com/aida/ALJJyrBMmB6mj7ZsJGg5rJ5incS8CMmQ2Itcg8uRKOsHu1QAooF7K1DBNKOfB603iG4WcyszcABSvTELVuzOe332X7h17SNz81nyhIwpr0VjHnzEEhqH3rc3pwLL9k6EQzeHi87Oiqge9u7Bj9-soq7ii3jIQ6Vzyd6LkCePRoqXEoxjcIkHO2rK6vpEA_pbG3Fnqe9Zev9Q4uLA8WyRdpUwQop0cn0JwKqzeJiF_Go4RV-Uy1DzrJgc50SHR7QBFZejvMEG',
  forest:
    'https://lh3.googleusercontent.com/aida/ALJJyrAnVzhwWRjhESY3qStDEHSQkXHiiV8h9MhKYZj-BdrFZwMSwyIf8d5lj6NqgVVXpdrjOIu20wEPicqPE7-HHEKAYTiLNiNtgnOJCcNW0-HrmeKMZUNYMcTzO4EktytLqwV6xKQpapFmN7-PeW9GolM86X9C3mTcGjsvqdBa63ObkvlictuU2pqLG_Lp35pjU3xA3hnjDGK6XqzPiZjNx5-MOT7Ta2i_XgSg4cMbZ16AIoZbZvqDmk_CmyA_',
  ice:
    'https://lh3.googleusercontent.com/aida/ALJJyrAPbhqTFpvf6F4FLEIEEvpXbGBYNu7WrmqiAzDq7rFVer5OxdpQCXgbcm2Gs7WzzCpDEbRon5nqqCYXAHTokVoh2F3VdYTzGl7G9wbgYaJODeiMPSrb36YiEL8mRf6PSh9BPYyGKHhwt7OXcJ-KfefJy_kFYe23MD0xmdOX5sYJA2npv5Sknsu1gZ4WaKwkX4saCjytWohMA-mDn9e5gABA1Rqxg-brAsghgleiieYn2KFJEYOn5YyW',
  arena:
    'https://lh3.googleusercontent.com/aida/ALJJyrCpRJV7RZBy-qaiXAnwPDVIfW5uWjzCB4hUrLeawBiMNszdZaR98mHTzLWp0vyiLfT9xBrGhZYHITQab1Dw8j3jhiLILZ66bm7kpQI4xfD_hKm3ew3mj_EAlsqgPDqKhDgX1zCU57PTdQhlF9vY2Ysl2lQSZvrfpAE-Lvxi8NcUL6eP8SR3dQG8t-7BWT25GYkq8yoV8y9xFKuajLH_Mp5zp-1O1rM0BEjNNcKzASnIRMrAca6KnjP7P1k9E7A',
  volcano:
    'https://lh3.googleusercontent.com/aida/ALJJyrAgyVc1QqXsqi1-EzGcoN5aTgPKzzkOF9OXi5QcsWqJVfdq8t6b0pdG6tDcLajh0XdXIHgTn1zlI73Y6S0J5XlW2YFk-4v0ZDhvoA4NUBcCRp-G1Y1G3Zr_8oJjuKW8xL2WobT5m0iCfUrk1JdqJR8h2uYqXp_NLRELEnh-6VGfzEH36yv2JhX9RWNqhGm_PyxH5hAoLmULEoZdLjQGazmJeyqmlgX_CcVNzGL-TTwjGYsdmowCX078zHG2',
} as const;

export const HUNTING_ZONES: HuntingZone[] = [
  {
    id: 0,
    name: '에메랄드 고대 숲',
    diff: '초급',
    levelLabel: '초급 · Lv.1',
    dropHint: '검 · 단검 드롭',
    img: IMAGES.forest,
    monsters: [
      { tier: 'STAGE 1-1', kind: 'slime', attack: 12, name: '코발트 킹 슬라임', maxHp: 100, reward: 300 },
      { tier: 'STAGE 1-2', kind: 'wolf', attack: 16, name: '에메랄드 숲 늑대', maxHp: 130, reward: 380 },
      { tier: 'STAGE 1-3', kind: 'bat', attack: 10, name: '보랏빛 동굴 박쥐', maxHp: 75, reward: 240 },
    ],
    drops: ['sword1', 'dagger1', 'acc1'],
  },
  {
    id: 1,
    name: '프로스트 설산',
    diff: '중급',
    levelLabel: '중급 · Lv.10',
    dropHint: '활 · 갑옷 드롭',
    img: IMAGES.ice,
    monsters: [
      { tier: 'STAGE 2-1', kind: 'golem', attack: 22, name: '글리치 스톤 골렘', maxHp: 180, reward: 550 },
      { tier: 'STAGE 2-2', kind: 'yeti', attack: 25, name: '프로스트 설산 예티', maxHp: 220, reward: 680 },
      { tier: 'STAGE 2-3', kind: 'wisp', attack: 18, name: '서리불꽃 정령', maxHp: 140, reward: 460 },
    ],
    drops: ['bow1', 'armor1', 'acc1'],
  },
  {
    id: 2,
    name: '사이버 네온 유적',
    diff: '상급',
    levelLabel: '상급 · Lv.20',
    dropHint: '총 · 슈트 드롭',
    img: IMAGES.arena,
    monsters: [
      { tier: 'STAGE 3-1', kind: 'knight', attack: 28, name: '사이버 아머 나이트', maxHp: 260, reward: 820 },
      { tier: 'STAGE 3-2', kind: 'robot', attack: 32, name: '메카 센티넬', maxHp: 310, reward: 980 },
      { tier: 'STAGE 3-3', kind: 'spider', attack: 24, name: '네온 기계 거미', maxHp: 190, reward: 640 },
    ],
    drops: ['gun1', 'armor2', 'acc2'],
  },
  {
    id: 3,
    name: '엠버 화산 심연',
    diff: '보스',
    levelLabel: '보스 · Lv.30',
    dropHint: '도끼 · 목걸이 드롭',
    img: IMAGES.volcano,
    monsters: [
      { tier: 'STAGE 4-1', kind: 'lava', attack: 36, name: '용암 옵시디언 기사', maxHp: 350, reward: 1200 },
      { tier: 'BOSS', kind: 'dragon', attack: 42, name: '골든 엠버 드래곤', maxHp: 450, reward: 1800 },
      { tier: 'STAGE 4-3', kind: 'imp', attack: 27, name: '불씨 꼬마 악마', maxHp: 220, reward: 780 },
    ],
    drops: ['axe1', 'armor2', 'acc2'],
  },
];

export const ALL_GEAR: GearItem[] = [
  {
    id: 'starter_sword',
    slot: 'weapon',
    kind: '검',
    name: '훈련용 목검',
    atk: 10,
    def: 0,
    crit: 0,
    stat: '공격력 +10',
  },
  {
    id: 'starter_dagger',
    slot: 'weapon',
    kind: '단검',
    name: '철제 단검',
    atk: 14,
    def: 0,
    crit: 10,
    stat: '공격 +14 · 치명 +10%',
  },
  {
    id: 'starter_armor',
    slot: 'armor',
    kind: '방어구',
    name: '천 재킷',
    atk: 0,
    def: 5,
    crit: 0,
    stat: '방어력 +5',
  },
  {
    id: 'sword1',
    slot: 'weapon',
    kind: '검',
    name: '강철 장검',
    atk: 22,
    def: 0,
    crit: 5,
    stat: '공격력 +22',
  },
  {
    id: 'dagger1',
    slot: 'weapon',
    kind: '단검',
    name: '그림자 단검',
    atk: 18,
    def: 0,
    crit: 20,
    stat: '공격 +18 · 치명 +20%',
  },
  {
    id: 'bow1',
    slot: 'weapon',
    kind: '활',
    name: '컴포지트 활',
    atk: 26,
    def: 0,
    crit: 12,
    stat: '공격 +26 · 치명 +12%',
  },
  {
    id: 'gun1',
    slot: 'weapon',
    kind: '총',
    name: '플라즈마 라이플',
    atk: 34,
    def: 0,
    crit: 10,
    stat: '공격력 +34',
  },
  {
    id: 'axe1',
    slot: 'weapon',
    kind: '도끼',
    name: '버서커 배틀 액스',
    atk: 40,
    def: 0,
    crit: 8,
    stat: '공격력 +40',
  },
  {
    id: 'armor1',
    slot: 'armor',
    kind: '방어구',
    name: '코발트 플레이트 갑옷',
    atk: 0,
    def: 24,
    crit: 0,
    stat: '방어력 +24',
  },
  {
    id: 'armor2',
    slot: 'armor',
    kind: '방어구',
    name: '카본 택티컬 슈트',
    atk: 5,
    def: 30,
    crit: 5,
    stat: '방어 +30 · 공격 +5',
  },
  {
    id: 'acc1',
    slot: 'acc',
    kind: '악세서리',
    name: '루비 치명타 반지',
    atk: 4,
    def: 0,
    crit: 25,
    stat: '치명타 +25%',
  },
  {
    id: 'acc2',
    slot: 'acc',
    kind: '악세서리',
    name: '골든 헌터 목걸이',
    atk: 10,
    def: 10,
    crit: 10,
    stat: '올스탯 +10',
  },
];

export const WELFARE_CATALOG: WelfareCoupon[] = [
  {
    id: 'coffee',
    title: '사내 카페 아메리카노 쿠폰',
    cat: '사내 카페',
    cost: 300,
    code: 'VOX-2026-8841-CAFE',
    desc: '즉시 모바일 바코드 발급 · 동료 선물 가능',
  },
  {
    id: 'lunch',
    title: '점심 식대 1만원 지원권',
    cat: '식대 지원',
    cost: 800,
    code: 'VOX-2026-1092-MEAL',
    desc: '사내 식당 및 인근 제휴 맛집 결제 연동',
  },
  {
    id: 'leave',
    title: '2시간 조기 퇴근 / 반차권',
    cat: '유연 근무',
    cost: 2500,
    code: 'VOX-2026-4410-TIME',
    desc: 'HR 시스템 자동 연동 · 월 1회 사용 가능',
    requiresApproval: true,
  },
  {
    id: 'vacation',
    title: '리프레시 유급 휴가 1일권',
    cat: '프리미엄',
    cost: 5000,
    code: 'VOX-2026-9903-REST',
    desc: '연차 소진 없이 사용 · 워케이션 숙박 50% 할인',
    requiresApproval: true,
  },
];

export const INITIAL_HR_REQUESTS: HrRequest[] = [
  { id: 1, user: '지우 · 프로덕트 디자인팀', perk: '2시간 조기 퇴근 / 반차권', cost: 2500, status: 'pending', couponId: 'leave' },
  { id: 2, user: '민수 · 백엔드 플랫폼팀', perk: '리프레시 유급 휴가 1일권', cost: 5000, status: 'pending' },
  { id: 3, user: '서연 · AI 리서치팀', perk: '점심 식대 1만원 지원권 (3매)', cost: 2400, status: 'pending' },
  { id: 4, user: '준호 · QA 엔지니어링팀', perk: '사내 카페 아메리카노 (5매)', cost: 1500, status: 'approved' },
];

export const INITIAL_TRANSACTIONS: PointTransaction[] = [
  {
    id: 'tx-1',
    title: '사내 디자인 시스템 리뷰',
    subtitle: '업무 완료 적립',
    amount: 450,
    timestamp: '오늘 14:20',
  },
  {
    id: 'tx-2',
    title: '에메랄드 고대 숲 사냥',
    subtitle: '몬스터 처치 보상',
    amount: 300,
    timestamp: '오늘 12:45',
  },
  {
    id: 'tx-3',
    title: '사내 카페 아메리카노',
    subtitle: '복지몰 쿠폰 교환',
    amount: -300,
    timestamp: '오늘 10:15',
  },
];

export const POINT_EARN_POLICIES = [
  { label: '데일리 스탠드업 · 이슈 해결', reward: '+180 P', accent: 'primary' as const },
  { label: 'AI 업무 자동화 워크플로우', reward: '+320 P', accent: 'primary' as const },
  { label: '사내 디자인 시스템 리뷰', reward: '+450 P', accent: 'primary' as const },
  { label: '복셀 몬스터 사냥 (리프레시)', reward: '+300 ~ 1,800 P', accent: 'secondary' as const },
];
