export const COMBAT_SKILLS=[
 {id:'nova',name:'회전 참격',key:'K',cost:25,cooldown:4500,range:3.3,description:'주변 적 전체에 공격력 +38 피해',symbol:'✦'},
 {id:'fire',name:'화염창',key:'L',cost:18,cooldown:3000,range:5,description:'가장 가까운 적에게 공격력 ×2 +30 피해',symbol:'🔥'},
 {id:'frost',name:'서리 파동',key:'U',cost:22,cooldown:6000,range:3.3,description:'주변 적에 피해 · 4초간 이동 50% 둔화',symbol:'❄'},
 {id:'heal',name:'치유의 빛',key:'I',cost:30,cooldown:10000,range:0,description:'최대 HP의 35% 회복',symbol:'✚'},
 {id:'guard',name:'수호 장벽',key:'O',cost:20,cooldown:12000,range:0,description:'6초간 받는 피해 60% 감소',symbol:'⬡'},
] as const;
export type CombatSkillId=typeof COMBAT_SKILLS[number]['id'];
