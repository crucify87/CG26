import {HunterProgress} from './HunterProgress';
import {monsterExperience} from '../utils/progression';
import { GearImage } from './GearImage';
import type { GearItem } from '../types/voxera';
import { ALL_GEAR } from '../data/voxeraData';
import { HUNT_STAGES, LEGENDARY_DROP_RATE, rollHuntDrop } from '../utils/huntWaves';
import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Crosshair, FlaskConical, Heart, Pause, Play, RotateCcw, Sparkles, Swords, Zap } from 'lucide-react';
import type { HuntingZone } from '../types/voxera';
import { combatStep, createCombat, FIELD, SKILL_COST } from '../utils/combat';
import type { CombatAction, CombatState, CombatStats, Position } from '../utils/combat';
import { CombatSprite } from './CombatSprite';
import { playVoxelSound } from '../utils/sound';
import './hunting.css';

type Props = { playerName: string; zone: HuntingZone; stats: CombatStats; muted: boolean; onKill: (name: string, zoneName: string, reward: number, drop: string, experience:number) => unknown };
const positionStyle = (p: Position) => ({ left: `${(p.x + .5) / FIELD.width * 100}%`, top: `${(p.y + .5) / FIELD.height * 100}%` });

export function HuntingArena({ playerName, zone, stats, muted, onKill }: Props) {
  const stage=HUNT_STAGES[zone.id];
  const [xpGain,setXpGain]=useState(0);
  const [loot,setLoot]=useState<GearItem[]>([]);
  const [battle, setBattle] = useState(() => createCombat(zone,1,stats));
  const current = useRef(battle);
  const config = useRef({ stats, muted, onKill });
  config.current = { stats, muted, onKill };
  const facing=useRef(1);
  const rewarded = useRef(new Set<number>());
  const field = useRef<HTMLDivElement>(null);
  const hold = useRef<ReturnType<typeof setInterval> | null>(null);
  const commit = (next: CombatState) => { current.current = next; setBattle(next); };
  const act = (action: CombatAction) => {
    const previous = current.current;
    const next = combatStep(previous, action, config.current.stats);
    if (next === previous) return;
    if(next.attackAt!==previous.attackAt){const victim=previous.enemies.filter(e=>e.hp>0).sort((a,b)=>Math.hypot(a.x-previous.hero.x,a.y-previous.hero.y)-Math.hypot(b.x-previous.hero.x,b.y-previous.hero.y))[0];if(victim)facing.current=victim.x<previous.hero.x?-1:1;}
    for (const enemy of next.enemies) {
      if (enemy.hp === 0 && !rewarded.current.has(enemy.id)) {
        rewarded.current.add(enemy.id);
        const drop = rollHuntDrop(zone,!!enemy.info.boss,Math.random(),Math.random());
        const item=ALL_GEAR.find(g=>g.id===drop);
        if(item)setLoot(previous=>[item,...previous].slice(0,4));
        const experience=monsterExperience(enemy.info.level||stage.level,!!enemy.info.boss);
        setXpGain(previous=>previous+experience);
        config.current.onKill(enemy.info.name, zone.name, enemy.info.reward, drop,experience);
      }
    }
    if (next.hero.hp < previous.hero.hp) playVoxelSound('hit', config.current.muted);
    else if (action.type === 'attack' && next.attackAt !== previous.attackAt) playVoxelSound(action.skill ? 'crit' : 'click', config.current.muted);
    else if (action.type === 'potion' && next.potions < previous.potions) playVoxelSound('coin', config.current.muted);
    commit(next);
  };
  const actionRef = useRef(act); actionRef.current = act;
  useEffect(() => {
    const timer = setInterval(() => { if (!document.hidden) actionRef.current({ type: 'tick' }); }, 125);
    const visibility = () => { if (document.hidden) { actionRef.current({ type: 'pause' }); if (hold.current) clearInterval(hold.current); hold.current = null; } };
    document.addEventListener('visibilitychange', visibility);
    return () => { clearInterval(timer); if (hold.current) clearInterval(hold.current); document.removeEventListener('visibilitychange', visibility); };
  }, []);
  const stopHold = () => { if (hold.current) clearInterval(hold.current); hold.current = null; };
  const move = (dx: number, dy: number) => act({ type: 'move', dx, dy });
  const startHold = (dx: number, dy: number) => { stopHold(); move(dx, dy); hold.current = setInterval(() => actionRef.current({ type: 'move', dx, dy }), 130); };
  const attack = (skill: boolean) => act({ type: 'attack', skill, roll: Math.random() });
  const reset = (nextWave: boolean) => {
    stopHold(); rewarded.current.clear(); setLoot([]); setXpGain(0); commit(createCombat(zone, nextWave ? (current.current.wave===stage.waves?1:current.current.wave + 1) : current.current.wave,config.current.stats));
  };
  const fighting = battle.status === 'fighting';
  const alive = battle.enemies.filter(e => e.hp > 0);
  const target = [...alive].sort((a,b) => Math.hypot(a.x - battle.hero.x,a.y - battle.hero.y) - Math.hypot(b.x - battle.hero.x,b.y - battle.hero.y))[0];
  const keyDown = (event: React.KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const map: Record<string, [number,number]> = { ArrowUp: [0,-1], w: [0,-1], ArrowDown: [0,1], s: [0,1], ArrowLeft: [-1,0], a: [-1,0], ArrowRight: [1,0], d: [1,0] };
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (map[key]) { event.preventDefault(); move(...map[key]); }
    else if (key === 'j' || (key === ' ' && event.target === field.current)) { event.preventDefault(); attack(false); }
    else if (key === 'k') { event.preventDefault(); attack(true); }
    else if (key === 'h') { event.preventDefault(); act({ type: 'potion' }); }
    else if (key === 'Escape') { event.preventDefault(); act({ type: 'pause' }); }
  };

  return <section className="hunting-game" data-status={battle.status} aria-label="실시간 몬스터 사냥" onKeyDown={keyDown}>
    <div className="hunt-game-top"><div><span className="hunt-eyebrow">던전 Lv.{stage.level+battle.wave-1} · WAVE {battle.wave} / {stage.waves}{battle.wave===stage.waves?' · BOSS':''}</span><h2>{zone.name}</h2></div><button className="hunt-icon-button" disabled={!fighting && battle.status !== 'paused'} onClick={() => act({ type: fighting ? 'pause' : 'start' })} aria-label={fighting ? '전투 일시정지' : '전투 재개'}>{fighting ? <Pause size={17}/> : <Play size={17}/>}</button></div>
    <p className="combat-help">최종 {stage.waves}웨이브: {stage.boss.name} · 보스 처치 시 전설 장비 {LEGENDARY_DROP_RATE*100}% 확률<br/>전설 보상: {ALL_GEAR.find(g=>g.id===stage.legend)?.name}</p>
    <HunterProgress/>
    {xpGain>0&&<p className="hunt-xp-gain" role="status">이번 웨이브 +{xpGain.toLocaleString()} EXP · 누적 경험치에 저장되었습니다.</p>}
    <div className="hunter-vitals" aria-label="내 전투 상태">
      <div><div><span><Heart size={13}/> 내 HP</span><strong data-testid="hero-hp">{battle.hero.hp} / {battle.hero.maxHp}</strong></div><div className="vital-track" role="progressbar" aria-label="내 HP" aria-valuenow={battle.hero.hp} aria-valuemin={0} aria-valuemax={battle.hero.maxHp}><i style={{width:`${battle.hero.hp/battle.hero.maxHp*100}%`}}/></div></div>
      <div><div><span><Zap size={13}/> 내 MP</span><strong data-testid="hero-mp">{battle.hero.mp} / {battle.hero.maxMp}</strong></div><div className="vital-track mp" role="progressbar" aria-label="내 MP" aria-valuenow={battle.hero.mp} aria-valuemin={0} aria-valuemax={battle.hero.maxMp}><i style={{width:`${battle.hero.mp/battle.hero.maxMp*100}%`}}/></div></div>
    </div>
    <div className={`combat-field zone-${zone.id}`} style={{backgroundImage: `linear-gradient(#0b172a22,#0b172a33),url("${zone.img}")`}} ref={field} tabIndex={0} role="group" aria-label="전투 필드. 방향키 또는 WASD 이동, J 공격, K 필살기, H 회복, Escape 일시정지">
      <div className="field-grid" aria-hidden="true"/>
      <span className="field-tag">{zone.diff} · 남은 몬스터 {alive.length} / {battle.enemies.length}</span>
      {[{x:0,y:0},{x:8,y:0},{x:0,y:6},{x:8,y:6}].map((p,i)=><span className="field-decoration" style={positionStyle(p)} key={i} aria-hidden="true">{zone.id===0?'♣':zone.id===1?'◆':zone.id===2?'▥':'▲'}</span>)}
      {battle.enemies.map(enemy=><div key={enemy.id} className={`field-entity monster-entity ${enemy.info.boss?'is-boss':''} ${enemy.warning && enemy.hp>0 ? 'is-warning':''} ${enemy.hp===0?'is-defeated':''} ${battle.effects.some(fx=>fx.type==='hit'&&fx.x===enemy.x&&fx.y===enemy.y&&battle.clock-fx.at<250)?'is-hit':''}`} style={positionStyle(enemy)} aria-label={`${enemy.info.name}, HP ${enemy.hp} / ${enemy.maxHp}`}>
        {enemy.warning && enemy.hp>0 && <div className="attack-warning" aria-hidden="true"/>}
        <span className="entity-name">{enemy.info.boss?'BOSS · ':''}Lv.{enemy.info.level} {enemy.info.name}</span><span className="enemy-health"><i style={{width:`${enemy.hp/enemy.maxHp*100}%`}}/></span><CombatSprite kind={enemy.info.kind}/>
      </div>)}
      <div className={`field-entity hero-entity ${battle.status==='defeated'?'is-defeated':''} ${battle.effects.some(fx=>fx.type==='hurt'&&battle.clock-fx.at<250)?'is-hit':''}`} data-testid="hero-position" data-x={battle.hero.x} data-y={battle.hero.y} style={positionStyle(battle.hero)}><span className="entity-name hero-name">{playerName} · 나</span><div className="hero-facing" style={{transform: `scaleX(${facing.current})`}}><CombatSprite key={battle.attackAt} kind="hero" attack={battle.clock-battle.attackAt<(battle.attackKind==='skill'?650:375)?battle.attackKind:undefined}/></div>
        {battle.clock-battle.attackAt<375 && <span key={battle.attackAt} className={`hero-strike ${battle.attackKind}`} aria-hidden="true"/>}
      </div>
      {battle.effects.map(fx=><span key={fx.id} style={positionStyle(fx)} className={`damage-float ${fx.type}`} aria-hidden="true">{fx.text}</span>)}
      {!fighting && <div className="combat-overlay"><span className="overlay-symbol">{battle.status==='victory'?<Sparkles/>:battle.status==='defeated'?<Heart/>:<Swords/>}</span><h3>{({ ready: '사냥을 시작할까요?', paused: '잠시 쉬어가는 중', victory: battle.wave===stage.waves?'최종 보스 토벌 완료!':'웨이브 클리어!', defeated: '다시 도전해보세요' } as Record<string,string>)[battle.status]}</h3><p>{battle.status==='ready'?'이동하며 공격하고, 붉은 원을 피하세요.':battle.status==='victory'?'게임 골드와 장비가 지급되었습니다. 복지 포인트와 별개입니다.':battle.status==='defeated'?'HP가 모두 소진됐어요. 회복 후 다시 출발하세요.':'전투가 멈춰 있습니다. 준비되면 이어서 플레이하세요.'}</p>
        {battle.status==='ready'||battle.status==='paused'?<button className="hunt-primary" onClick={()=>{act({type:'start'}); field.current?.focus({preventScroll:true});}}><Play size={15}/>{battle.status==='paused'?'전투 재개':'전투 시작'}</button>:<button className="hunt-primary" onClick={()=>reset(battle.status==='victory')}><RotateCcw size={15}/>{battle.status==='victory'?(battle.wave===stage.waves?'1웨이브부터 다시 도전':'다음 웨이브'):'회복 후 재도전'}</button>}
      </div>}
    </div>
    <div className="combat-target"><Crosshair size={15}/><span>{target ? `가까운 적 · ${target.info.name}` : '모든 몬스터 처치 완료'}</span><strong>{target ? `${target.hp} / ${target.maxHp} HP` : 'CLEAR'}</strong></div>
    <div className="combat-controls">
      <div className="movement-pad" aria-label="이동 조작">
        {([{label:'위로 이동',dx:0,dy:-1,Icon:ArrowUp,area:'up'}, {label:'왼쪽으로 이동',dx:-1,dy:0,Icon:ArrowLeft,area:'left'}, {label:'아래로 이동',dx:0,dy:1,Icon:ArrowDown,area:'down'}, {label:'오른쪽으로 이동',dx:1,dy:0,Icon:ArrowRight,area:'right'}]).map(({label,dx,dy,Icon,area})=><button key={area} style={{gridArea:area}} aria-label={label} disabled={!fighting} onPointerDown={e=>{e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); startHold(dx,dy);}} onPointerUp={stopHold} onPointerCancel={stopHold} onLostPointerCapture={stopHold} onClick={e=>{if(e.detail===0)move(dx,dy);}}><Icon size={19}/></button>)}
      </div>
      <div className="combat-actions"><button className="attack-button" disabled={!fighting} onClick={()=>attack(false)}><Swords size={19}/><strong>기본 공격</strong><small>J · MP +5</small></button><button className="skill-button" disabled={!fighting||battle.hero.mp<SKILL_COST} onClick={()=>attack(true)}><Sparkles size={19}/><strong>광역 필살기</strong><small>K · MP -25</small></button><button className="potion-button" disabled={!fighting||!battle.potions} onClick={()=>act({type:'potion'})}><FlaskConical size={19}/><strong>회복 물약</strong><small>H · {battle.potions}개</small></button></div>
    </div>
    <p className="combat-help">PC: 방향키 / WASD 이동 · J 공격 · K 필살기 · H 회복<br/>터치: 방향 버튼을 길게 눌러 이동 · 기본 공격 사거리 1칸 / 필살기 3칸</p>
    {loot.length>0&&<div className="hunt-loot" role="status">{loot.map((item,i)=><div key={i} className='hunt-loot-entry'><GearImage item={item}/><p className={item.rarity==='legendary'?'legendary-loot':''}>{item.rarity==='legendary'?'★ 전설 획득! ':'장비 획득 · '}{item.name}</p></div>)}</div>}
    <div className="combat-log" role="log" aria-live="polite" aria-relevant="text"><strong>전투 기록</strong>{battle.log.map((entry,i)=><p key={`${i}-${entry}`}>{entry}</p>)}</div>
  </section>;
}
