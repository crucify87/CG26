export const HUNT_DIFFICULTIES = {
 low: {name:'하',hp:1,attack:1,tempo:1,reward:1,potions:3},
 medium: {name:'중',hp:1.8,attack:1.6,tempo:.85,reward:1.4,potions:3},
 high: {name:'상',hp:3,attack:2.4,tempo:.7,reward:1.9,potions:2},
 hardcore: {name:'하드코어',hp:4.8,attack:3.5,tempo:.55,reward:2.6,potions:1},
} as const;

export type HuntDifficulty=keyof typeof HUNT_DIFFICULTIES;
