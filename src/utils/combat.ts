import {COMBAT_SKILLS} from '../data/combatSkills';
import {HUNT_DIFFICULTIES,type HuntDifficulty} from '../data/huntDifficulty';
import {dungeonChallenge} from '../data/huntEndgame';
import type {CombatSkillId} from '../data/combatSkills';
import {enemyAttackProfile,enemyAttackCells,enemyAttackArea,enemyThreatens,type EnemyAttackArea} from './enemyAttacks';
import { HUNT_STAGES, waveMonsters } from './huntWaves';
import type { HuntingZone, MonsterInfo } from '../types/voxera';

export const FIELD = { width: 9, height: 7 };
export const SKILL_COST = 25;
export type Position = { x: number; y: number };
export type CombatStats = { atk: number; def: number; crit: number; maxHp?:number; maxMp?:number };
export type Enemy = Position & { id: number; info: MonsterInfo; hp: number; maxHp: number; nextAction: number; warning: boolean; warningCells?:Position[];warningArea?:EnemyAttackArea;attackArea?:EnemyAttackArea;attackCells?:Position[];attackCycle?:number;attackTarget?:Position; velocityY?:number; slowUntil?:number; movedAt?:number; travelMs?:number; attackAt?:number };
export type CombatState = {
  difficulty?:HuntDifficulty;
  regionalTempo?:number;
  side?:{zoneId:number;velocityY:number;velocityX?:number;simulationTime?:number;lastGrounded?:number;jumpBufferUntil?:number;landedAt?:number;grounded:boolean;jumpHeld:boolean;tickRemainder:number;hazardReady:number;facing:number;resumeVictory?:boolean;exit?:'town'|'next'};
  hero: Position & { hp: number; mp: number; maxHp:number; maxMp:number }; enemies: Enemy[];
  status: 'ready' | 'fighting' | 'paused' | 'victory' | 'defeated';
  clock: number; cooldown: number; moveAt: number; potions: number; wave: number;
  log: string[]; effects: { id: number; x: number; y: number; text: string; type: 'hit' | 'hurt' | 'heal'; at: number }[];
  skillReady: Partial<Record<CombatSkillId,number>>; shieldUntil:number; lastSkill:CombatSkillId|null; castAt:number;
  sequence: number; attackKind: 'basic' | 'skill'; attackAt: number;
};
export type CombatAction = { type: 'start' | 'pause' | 'tick' | 'potion' }
  | { type:'cast'; skillId:CombatSkillId; roll?:number }
  | { type: 'move'; dx: number; dy: number }
  | { type: 'attack'; skill: boolean; roll?: number };
export const distance = (a: Position, b: Position) => Math.hypot(a.x - b.x, a.y - b.y);
export function createCombat(zone: HuntingZone, wave = 1, stats?:CombatStats,difficulty:HuntDifficulty='low'): CombatState {
  wave=Math.max(1,Math.min(HUNT_STAGES[zone.id].waves,Math.floor(wave)||1));
  const maxHp=stats?.maxHp||200,maxMp=stats?.maxMp||100;
  const setting=HUNT_DIFFICULTIES[difficulty];
  return {
    difficulty,regionalTempo:1-dungeonChallenge(zone.id)*.018,
    hero: { x: 2, y: 3, hp: maxHp, mp: maxMp, maxHp, maxMp },
    enemies: waveMonsters(zone,wave).map((monster, id) => {
      const info={...monster,attack:Math.round(monster.attack*setting.attack),reward:Math.round(monster.reward*setting.reward)};
      const hp=Math.round(info.maxHp*(1+(wave-1)*.12)*setting.hp);
      return {id,info,x:6+id%3,y:Math.floor(id/3),hp,maxHp:hp,nextAction:Math.round((1100+id*350)*setting.tempo),warning:false};
    }),
    status: 'ready', clock: 0, cooldown: 0, moveAt: 0, potions: setting.potions, wave,
    log: ['전투를 시작하세요. 붉은 원이 나타나면 이동해 공격을 피하세요.'],
    effects: [], skillReady:{},shieldUntil:0,lastSkill:null,castAt:-10000, sequence: 0, attackKind: 'basic', attackAt: -1000,
  };
}
function log(state: CombatState, message: string) { state.log = [message, ...state.log].slice(0, 4); }
function effect(state: CombatState, position: Position, text: string, type: 'hit' | 'hurt' | 'heal') {
  state.effects.push({ ...position, id: ++state.sequence, text, type, at: state.clock });
}
export function combatStep(previous: CombatState, action: CombatAction, stats: CombatStats): CombatState {
  const maxHp=stats.maxHp||200,maxMp=stats.maxMp||100;
  if(previous.hero.maxHp!==maxHp||previous.hero.maxMp!==maxMp){
    previous={...previous,hero:{...previous.hero,maxHp,maxMp,hp:previous.hero.hp>0?Math.min(maxHp,previous.hero.hp+Math.max(0,maxHp-previous.hero.maxHp)):0,mp:Math.min(maxMp,previous.hero.mp+Math.max(0,maxMp-previous.hero.maxMp))}};
  }
  if (action.type === 'start') return previous.status === 'ready' || previous.status === 'paused'
    ? { ...previous, status: 'fighting', log: ['사냥 시작! 방향키 / WASD로 이동하세요.', ...previous.log].slice(0, 4) } : previous;
  if (action.type === 'pause') return previous.status === 'fighting' ? { ...previous, status: 'paused' } : previous;
  if (previous.status !== 'fighting') return previous;
  const state = { ...previous, hero: { ...previous.hero }, enemies: previous.enemies.map(e => ({ ...e })), effects: previous.effects.filter(e => previous.clock - e.at < 1200) };
  if (action.type === 'move') {
    // Reject invalid input; movement and attacks have independent cooldowns.
    if (Math.abs(action.dx) + Math.abs(action.dy) !== 1 || state.clock < state.moveAt) return previous;
    const next = { x: Math.max(0, Math.min(FIELD.width - 1, state.hero.x + action.dx)), y: Math.max(0, Math.min(FIELD.height - 1, state.hero.y + action.dy)) };
    if (state.enemies.some(e => e.hp > 0 && e.x === next.x && e.y === next.y)) return previous;
    state.hero = { ...state.hero, ...next }; state.moveAt = state.clock + 125;
  } else if (action.type === 'potion') {
    if (!state.potions || (state.hero.hp === maxHp && state.hero.mp === maxMp)) return previous;
    state.potions--; state.hero.hp = Math.min(maxHp, state.hero.hp + Math.max(70,Math.round(maxHp*.35))); state.hero.mp = Math.min(maxMp, state.hero.mp + Math.max(35,Math.round(maxMp*.35)));
    effect(state, state.hero, '+HP · MP', 'heal'); log(state, '회복 물약: 최대 HP·MP의 35% 회복');
  } else if (action.type === 'cast') {
    const skill=COMBAT_SKILLS.find(s=>s.id===action.skillId);
    if(!skill || state.clock<state.cooldown)return previous;
    if(state.clock<(state.skillReady[skill.id]||0)){log(state,skill.name+' 재사용 대기 중입니다.');return state;}
    if(state.hero.mp<skill.cost){log(state,'MP가 부족합니다. 기본 공격으로 MP를 회복하세요.');return state;}
    if(skill.id==='heal'&&state.hero.hp===maxHp){log(state,'HP가 가득 차 있습니다.');return state;}
    const targets=state.enemies.filter(e=>e.hp>0&&distance(e,state.hero)<=skill.range).sort((a,b)=>distance(a,state.hero)-distance(b,state.hero));
    if(skill.range>0&&!targets.length){log(state,'사거리 밖입니다. 몬스터에게 가까이 이동하세요.');return state;}
    state.hero.mp-=skill.cost;state.skillReady={...state.skillReady,[skill.id]:state.clock+skill.cooldown};
    state.cooldown=state.clock+500;state.lastSkill=skill.id;state.castAt=state.clock;state.attackKind='skill';state.attackAt=state.clock;
    if(skill.id==='heal'){const amount=Math.min(maxHp-state.hero.hp,Math.round(maxHp*.35));state.hero.hp+=amount;effect(state,state.hero,'+'+amount+' HP','heal');log(state,skill.name+': HP +'+amount);}
    else if(skill.id==='guard'){state.shieldUntil=state.clock+6000;effect(state,state.hero,'피해 -60%','heal');log(state,'수호 장벽: 6초간 받는 피해 60% 감소');}
    else{
      const crit=(action.roll??.5)*100<Math.min(75,stats.crit);
      const base=skill.id==='fire'?stats.atk*2+30:stats.atk+(skill.id==='nova'?38:18);
      const damage=Math.round(base*(crit?1.5:1));
      for(const enemy of skill.id==='fire'?targets.slice(0,1):targets){enemy.hp=Math.max(0,enemy.hp-damage);if(skill.id==='frost')enemy.slowUntil=state.clock+4000;effect(state,enemy,(crit?'CRIT ':'')+'-'+damage,'hit');log(state,skill.name+' · '+enemy.info.name+'에게 '+damage+' 피해'+(skill.id==='frost'?' · 둔화':''));}
      if(state.enemies.every(e=>e.hp===0)){state.status='victory';log(state,'사냥 완료! 모든 몬스터를 처치했습니다.');}
    }
  } else if (action.type === 'attack') {
    if (state.clock < state.cooldown) return previous;
    if (action.skill && state.hero.mp < SKILL_COST) { log(state, 'MP가 부족합니다. 기본 공격 적중 또는 회복 물약으로 MP를 회복하세요.'); return state; }
    const targets = state.enemies.filter(e => e.hp > 0 && distance(e, state.hero) <= (action.skill ? 3.3 : 1.5)).sort((a,b) => distance(a,state.hero) - distance(b,state.hero));
    if (!targets.length) { log(state, '사거리 밖입니다. 몬스터에게 가까이 이동하세요.'); return state; }
    const crit = (action.roll ?? .5) * 100 < Math.min(75, stats.crit);
    const damage = Math.round((stats.atk + (action.skill ? 38 : 12)) * (crit ? 1.5 : 1));
    state.hero.mp = action.skill ? state.hero.mp - SKILL_COST : Math.min(maxMp, state.hero.mp + 5);
    state.cooldown = state.clock + (action.skill ? 750 : 375); state.attackAt = state.clock; state.attackKind = action.skill ? 'skill' : 'basic';
    for (const enemy of action.skill ? targets : targets.slice(0, 1)) {
      enemy.hp = Math.max(0, enemy.hp - damage); effect(state, enemy, `${crit ? 'CRIT ' : ''}-${damage}`, 'hit');
      log(state, enemy.hp ? `${enemy.info.name}에게 ${damage} 피해!` : `${enemy.info.name} 처치! +${enemy.info.reward} G · 장비 획득`);
    }
    if (state.enemies.every(e => e.hp === 0)) { state.status = 'victory'; log(state, '사냥 완료! 모든 몬스터를 처치했습니다.'); }
  } else if (action.type === 'tick') {
    state.clock += 125;
    const tempo=HUNT_DIFFICULTIES[state.difficulty??'low'].tempo*(state.regionalTempo??1);
    if (state.clock % 1000 === 0) state.hero.mp = Math.min(maxMp, state.hero.mp + 1);
    for (const enemy of state.enemies) {
      if (enemy.hp === 0 || enemy.nextAction > state.clock) continue;
      const profile=enemyAttackProfile(enemy);
      if (enemy.warning) {
        if (enemyThreatens(enemy,state.hero)) {
          const rawDamage = Math.max(3, Math.round(enemy.info.attack * (1 + (state.wave - 1) * .08) * profile.multiplier - stats.def * .65));
          const damage=state.shieldUntil>state.clock?Math.max(1,Math.round(rawDamage*.4)):rawDamage;
          state.hero.hp = Math.max(0, state.hero.hp - damage); effect(state, state.hero, `-${damage}`, 'hurt'); log(state, `${enemy.info.name}의 반격! HP -${damage}`);
        } else { effect(state, enemy, '회피!', 'heal'); }
        if(profile.pattern==='line'&&!state.side&&!enemy.info.boss&&enemy.attackTarget){
          const destination=enemy.attackTarget;
          if(distance(destination,state.hero)>0&&!state.enemies.some(other=>other.id!==enemy.id&&other.hp>0&&distance(other,destination)===0)){
            enemy.x=destination.x;enemy.y=destination.y;enemy.movedAt=state.clock;enemy.travelMs=250;
          }
        }
        enemy.attackAt=state.clock; enemy.warning = false;enemy.attackArea=enemy.warningArea;enemy.warningArea=undefined;enemy.attackCells=enemy.warningCells;enemy.warningCells=undefined;enemy.attackCycle=(enemy.attackCycle??0)+1;
        enemy.nextAction = state.clock + Math.round(profile.cooldown*tempo);
      } else if (distance(enemy, state.hero) <= profile.range) {
        enemy.warning = true;
        if(state.side)enemy.warningArea=enemyAttackArea(enemy,state.hero);
        else enemy.warningCells=enemyAttackCells(enemy,state.hero);
        enemy.attackTarget={x:state.hero.x,y:state.hero.y};
        enemy.nextAction = state.clock + Math.max(250,Math.round(profile.windup*tempo));
      } else {
        if(state.side){enemy.nextAction=state.clock+125;continue;}
        const dx = Math.sign(state.hero.x - enemy.x), dy = Math.sign(state.hero.y - enemy.y);
        const candidates = Math.abs(state.hero.x - enemy.x) >= Math.abs(state.hero.y - enemy.y)
          ? [{ x: enemy.x + dx, y: enemy.y }, { x: enemy.x, y: enemy.y + dy }]
          : [{ x: enemy.x, y: enemy.y + dy }, { x: enemy.x + dx, y: enemy.y }];
        const next = candidates.find(p => !(p.x === state.hero.x && p.y === state.hero.y) && !state.enemies.some(other => other.id !== enemy.id && other.hp > 0 && other.x === p.x && other.y === p.y));
        if (next&&(enemy.x!==next.x||enemy.y!==next.y)) { enemy.x = next.x; enemy.y = next.y; enemy.movedAt=state.clock;enemy.travelMs=(enemy.info.kind==='wolf'||enemy.info.kind==='bat'?500:750)*((enemy.slowUntil||0)>state.clock?2:1)-50; }
        enemy.nextAction = state.clock + (enemy.info.kind === 'wolf' || enemy.info.kind === 'bat' ? 500 : 750)*((enemy.slowUntil||0)>state.clock?2:1);
      }
      if (state.hero.hp === 0) { state.status = 'defeated'; log(state, '쓰러졌습니다. 회복 후 재도전할 수 있습니다.'); break; }
    }
  }
  return state;
}
