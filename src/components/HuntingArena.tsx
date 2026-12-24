import type {AvatarAppearance} from '../data/avatar';
import {HUNT_DIFFICULTIES,type HuntDifficulty} from '../data/huntDifficulty';
import {enemyMotion,heroIsMoving} from '../utils/battleMotion';
import {CinematicSprite} from './CinematicSprite';
import {CINEMATIC_BACKGROUNDS,HUNT_LIGHTS} from '../data/cinematicArt';
import './cinematic.css';
import {autoCombatDecision} from '../utils/autoCombat';
import './autonomous.css';
import {COMBAT_SKILLS} from '../data/combatSkills';
import type {CombatSkillId} from '../data/combatSkills';
import './combat-skills.css';
import {DungeonAtmosphere} from './DungeonAtmosphere';
import {DUNGEON_THEMES} from '../data/dungeonThemes';
import {enemyAttackProfile,enemyThreatens} from '../utils/enemyAttacks';
import './dungeon-details.css';
import {HunterProgress} from './HunterProgress';
import {monsterExperience} from '../utils/progression';
import { GearImage } from './GearImage';
import type { GearItem } from '../types/voxera';
import { ALL_GEAR } from '../data/voxeraData';
import { HUNT_STAGES, LEGENDARY_DROP_RATE, rollHuntDrop } from '../utils/huntWaves';
import {lazy,Suspense,useEffect,useRef,useState} from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Crosshair, FlaskConical, Heart, Pause, Play, RotateCcw, Sparkles, Swords, Zap } from 'lucide-react';
import type { HuntingZone } from '../types/voxera';
import { combatStep, createCombat, FIELD } from '../utils/combat';
import type { CombatAction, CombatState, CombatStats, Position } from '../utils/combat';
import { CombatSprite } from './CombatSprite';
import { playVoxelSound } from '../utils/sound';
import './hunting.css';
import './hunt-depth.css';
import './forest-battle.css';
import {projectForest} from './forestProjection';
const ForestBattleScene=lazy(()=>import('./ForestBattleScene'));
import type {CSSProperties} from 'react';

type Props = { difficulty?:HuntDifficulty; avatar?:AvatarAppearance|null; cinematic?:boolean; playerName: string; zone: HuntingZone; stats: CombatStats; muted: boolean; onKill: (name: string, zoneName: string, reward: number, drop: string, experience:number) => unknown };


export function HuntingArena({ playerName, zone, stats, muted, onKill,avatar,cinematic=false,difficulty='low' }: Props) {
  const stage=HUNT_STAGES[zone.id];
  const theme=DUNGEON_THEMES[zone.id];
  const [forestMode,setForestMode]=useState(true);
  const [forestAvailable,setForestAvailable]=useState<boolean|null>(null);
  const [forestAspect,setForestAspect]=useState(1);
  const [previewRabbit,setPreviewRabbit]=useState(false);
  const forestRequested=zone.id===0&&cinematic&&forestMode;
  const forestActive=forestRequested&&forestAvailable===true;
  const forestHero=forestActive&&(!avatar||previewRabbit);
  const positionStyle=(point:Position,height=0):CSSProperties=>{
    if(forestActive){
      const view=projectForest(point,forestAspect,height);
      return {left:view.x+'%',top:view.y+'%','--battle-depth':view.scale} as CSSProperties;
    }
    const row=(point.y+.5)/FIELD.height;
    const column=(point.x+.5)/FIELD.width;
    if(!cinematic)return {left:column*100+'%',top:row*100+'%'};
    return {left:50+(column-.5)*(78+22*row)+'%',top:26+row*70+'%','--battle-depth':.72+.36*row} as CSSProperties;
  };
  const [automatic,setAutomatic]=useState(false);const autoRef=useRef(false);const [autoReason,setAutoReason]=useState('수동 조작 중 · 자동 전투를 켜면 상황에 맞춰 행동합니다.');
  const manualAction=(action:CombatAction)=>{if(autoRef.current){autoRef.current=false;setAutomatic(false);setAutoReason('직접 조작하여 수동 전투로 전환했습니다.');}actionRef.current(action);};
  const [showGrid,setShowGrid]=useState(false);
  const [xpGain,setXpGain]=useState(0);
  const [loot,setLoot]=useState<GearItem[]>([]);
  const [battle, setBattle] = useState(() => createCombat(zone,1,stats,difficulty));
  const current = useRef(battle);
  const config = useRef({ stats, muted, onKill });
  config.current = { stats, muted, onKill };
  const facing=useRef(1);const evadeAt=useRef(-10000);
  const rewarded = useRef(new Set<number>());
  const field = useRef<HTMLDivElement>(null);
  const hold = useRef<ReturnType<typeof setInterval> | null>(null);
  const commit = (next: CombatState) => { current.current = next; setBattle(next); };
  const act = (action: CombatAction) => {
    const previous = current.current;
    const next = combatStep(previous, action, config.current.stats);
    if (next === previous) return;
    if(next.hero.x!==previous.hero.x||next.hero.y!==previous.hero.y){if(next.hero.x!==previous.hero.x)facing.current=next.hero.x<previous.hero.x?-1:1;const escaped=previous.enemies.some(e=>e.hp>0&&e.warning&&enemyThreatens(e,previous.hero)&&!enemyThreatens(e,next.hero));if(escaped)evadeAt.current=next.clock;}
    if(next.attackAt!==previous.attackAt){const victim=previous.enemies.filter(e=>e.hp>0).sort((a,b)=>Math.hypot(a.x-previous.hero.x,a.y-previous.hero.y)-Math.hypot(b.x-previous.hero.x,b.y-previous.hero.y))[0];if(victim)facing.current=victim.x<previous.hero.x?-1:1;}
    for (const enemy of next.enemies) {
      if (enemy.hp === 0 && !rewarded.current.has(enemy.id)) {
        rewarded.current.add(enemy.id);
        const drop = rollHuntDrop(zone,!!enemy.info.boss,Math.random(),Math.random());
        const item=ALL_GEAR.find(g=>g.id===drop);
        if(item)setLoot(previous=>[item,...previous].slice(0,4));
        const experience=Math.round(monsterExperience(enemy.info.level||stage.level,!!enemy.info.boss)*HUNT_DIFFICULTIES[difficulty].reward);
        setXpGain(previous=>previous+experience);
        config.current.onKill(enemy.info.name, zone.name, enemy.info.reward, drop,experience);
      }
    }
    if (next.hero.hp < previous.hero.hp) playVoxelSound('hit', config.current.muted);
    else if (action.type === 'attack' && next.attackAt !== previous.attackAt) playVoxelSound(action.skill ? 'crit' : 'click', config.current.muted);
    else if (action.type === 'cast' && next.castAt !== previous.castAt) playVoxelSound(action.skillId==='heal'||action.skillId==='guard'?'coin':'crit', config.current.muted);
    else if (action.type === 'potion' && next.potions < previous.potions) playVoxelSound('coin', config.current.muted);
    commit(next);
  };
  const actionRef = useRef(act); actionRef.current = act;
  useEffect(() => {
    const timer = setInterval(() => { if (!document.hidden){actionRef.current({type:'tick'});if(autoRef.current&&current.current.clock%250===0){const decision=autoCombatDecision(current.current);if(decision){setAutoReason(decision.reason);const action=decision.action;actionRef.current(action.type==='attack'||action.type==='cast'?{...action,roll:Math.random()}:action);}}} }, 125);
    const visibility = () => { if (document.hidden) { actionRef.current({ type: 'pause' }); if (hold.current) clearInterval(hold.current); hold.current = null; } };
    document.addEventListener('visibilitychange', visibility);
    return () => { clearInterval(timer); if (hold.current) clearInterval(hold.current); document.removeEventListener('visibilitychange', visibility); };
  }, []);
  const stopHold = () => { if (hold.current) clearInterval(hold.current); hold.current = null; };
  const move = (dx: number, dy: number) => manualAction({ type: 'move', dx, dy });
  const startHold = (dx: number, dy: number) => { stopHold(); move(dx, dy); hold.current = setInterval(() => actionRef.current({ type: 'move', dx, dy }), 130); };
  const cast = (skillId:CombatSkillId) => manualAction({type:'cast',skillId,roll:Math.random()});
  const attack = (skill: boolean) => manualAction({ type: 'attack', skill, roll: Math.random() });
  const reset = (nextWave: boolean) => {
    stopHold(); evadeAt.current=-10000;rewarded.current.clear(); setLoot([]); setXpGain(0); commit(createCombat(zone, nextWave ? (current.current.wave===stage.waves?1:current.current.wave + 1) : current.current.wave,config.current.stats,difficulty));
  };
  const fighting = battle.status === 'fighting';
  const boss=battle.enemies.find(e=>e.info.boss);
  const bossProfile=boss?enemyAttackProfile(boss):null;
  const defeated=battle.enemies.filter(e=>e.hp===0);
  const gold=defeated.reduce((sum,e)=>sum+e.info.reward,0);
  const battleTime=Math.floor(battle.clock/60000).toString().padStart(2,'0')+':'+Math.floor(battle.clock/1000%60).toString().padStart(2,'0');
  const alive = battle.enemies.filter(e => e.hp > 0);
  const target = [...alive].sort((a,b) => Math.hypot(a.x - battle.hero.x,a.y - battle.hero.y) - Math.hypot(b.x - battle.hero.x,b.y - battle.hero.y))[0];
  const keyDown = (event: React.KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const map: Record<string, [number,number]> = { ArrowUp: [0,-1], w: [0,-1], ArrowDown: [0,1], s: [0,1], ArrowLeft: [-1,0], a: [-1,0], ArrowRight: [1,0], d: [1,0] };
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (map[key]) { event.preventDefault(); move(...map[key]); }
    else if (key === 'j' || (key === ' ' && event.target === field.current)) { event.preventDefault(); attack(false); }
    else if (COMBAT_SKILLS.some(s=>s.key.toLowerCase()===key)) { event.preventDefault(); if(!event.repeat)cast(COMBAT_SKILLS.find(s=>s.key.toLowerCase()===key)!.id); }
    else if (key === 'h') { event.preventDefault(); manualAction({ type: 'potion' }); }
    else if (key === 'Escape') { event.preventDefault(); act({ type: 'pause' }); }
  };

  return <section className="hunting-game" data-status={battle.status} aria-label="실시간 몬스터 사냥" onKeyDown={keyDown}>
    <div className="hunt-game-top"><div><span className="hunt-eyebrow">던전 Lv.{stage.level+battle.wave-1} · WAVE {battle.wave} / {stage.waves}{battle.wave===stage.waves?' · BOSS':''}</span><h2>{zone.name}</h2></div><button className="hunt-icon-button" disabled={!fighting && battle.status !== 'paused'} onClick={() => act({ type: fighting ? 'pause' : 'start' })} aria-label={fighting ? '전투 일시정지' : '전투 재개'}>{fighting ? <Pause size={17}/> : <Play size={17}/>}</button></div>
    <div className="auto-combat-panel"><button type="button" aria-pressed={automatic} onClick={()=>{stopHold();autoRef.current=!autoRef.current;setAutomatic(autoRef.current);setAutoReason(autoRef.current?'자동 전투 대기 · 전투를 시작하면 이동·회피·스킬·회복을 판단합니다.':'수동 전투로 전환했습니다.');}}>{automatic?'자동 전투 켜짐':'자동 전투 켜기'}</button><p>{autoReason}<br/>직접 이동·공격하면 수동 전환 · 화면을 벗어나면 일시정지 · 다음 웨이브는 직접 시작</p></div>
    <div className="dungeon-briefing"><span>{theme.eyebrow}</span><p>{theme.story}</p><small>{theme.atmosphere}</small></div>
    <ol className="dungeon-wave-track" aria-label="던전 웨이브 진행">{Array.from({length:stage.waves},(_,i)=><li key={i} className={i+1<battle.wave?'is-cleared':i+1===battle.wave?'is-current':''}><span>{i+1===stage.waves?'BOSS':String(i+1).padStart(2,'0')}</span><small>{i+1<battle.wave?'완료':i+1===battle.wave?'현재':'대기'}</small></li>)}</ol>
    <p className="combat-help">최종 {stage.waves}웨이브: {stage.boss.name} · 보스 처치 시 전설 장비 {LEGENDARY_DROP_RATE*100}% 확률<br/>전설 보상: {ALL_GEAR.find(g=>g.id===stage.legend)?.name}</p>
    <HunterProgress/>
    {xpGain>0&&<p className="hunt-xp-gain" role="status">이번 웨이브 +{xpGain.toLocaleString()} EXP · 누적 경험치에 저장되었습니다.</p>}
    <div className="hunter-vitals" aria-label="내 전투 상태">
      <div><div><span><Heart size={13}/> 내 HP</span><strong data-testid="hero-hp">{battle.hero.hp} / {battle.hero.maxHp}</strong></div><div className="vital-track" role="progressbar" aria-label="내 HP" aria-valuenow={battle.hero.hp} aria-valuemin={0} aria-valuemax={battle.hero.maxHp}><i style={{width:`${battle.hero.hp/battle.hero.maxHp*100}%`}}/></div></div>
      <div><div><span><Zap size={13}/> 내 MP</span><strong data-testid="hero-mp">{battle.hero.mp} / {battle.hero.maxMp}</strong></div><div className="vital-track mp" role="progressbar" aria-label="내 MP" aria-valuenow={battle.hero.mp} aria-valuemin={0} aria-valuemax={battle.hero.maxMp}><i style={{width:`${battle.hero.mp/battle.hero.maxMp*100}%`}}/></div></div>
    </div>
    {boss&&<div className={'boss-health-panel '+(bossProfile?.enraged?'is-enraged':'')} aria-label="보스 전투 상태"><div><span>{boss.hp===0?'BOSS DEFEATED':bossProfile?.enraged?'ENRAGED · 격노':'FINAL WAVE · BOSS'}</span><strong>{boss.info.name}</strong><small>{boss.hp.toLocaleString()} / {boss.maxHp.toLocaleString()} HP</small></div><div className="boss-health-track" role="progressbar" aria-label={boss.info.name+' 체력'} aria-valuenow={boss.hp} aria-valuemin={0} aria-valuemax={boss.maxHp}><i style={{width:boss.hp/boss.maxHp*100+'%'}}/></div><p>{bossProfile?.name} · 붉은 범위 밖으로 이동 · HP 35% 이하 격노</p></div>}
    {zone.id===0&&cinematic&&<div className="forest-render-controls">
      <button type="button" aria-pressed={forestMode} onClick={()=>{setForestAvailable(null);setForestMode(value=>!value);}}>3D 숲 전투</button>
      {forestActive&&avatar&&<button type="button" aria-pressed={previewRabbit} onClick={()=>setPreviewRabbit(value=>!value)}>3D 토끼 미리보기</button>}
      <span role="status">{forestMode?(forestAvailable===false?'이 기기에서는 기존 전투 화면을 사용합니다.':forestActive?'3D 지형 · 실시간 조명':'3D 숲을 준비하는 중입니다.'):'기존 전투 화면'}</span>
    </div>}
    <div className={`combat-field zone-${zone.id} ${showGrid?'grid-visible':''} ${cinematic?'cinematic-field':''} ${forestActive?'forest-webgl':''}`} style={{'--hunt-light':HUNT_LIGHTS[zone.id],backgroundImage: `linear-gradient(#0b172a22,#0b172a33),url("${cinematic?CINEMATIC_BACKGROUNDS[zone.id]:zone.img}")`} as CSSProperties} ref={field} tabIndex={0} role="group" aria-label="전투 필드. 방향키 또는 WASD 이동, J 공격, K/L/U 공격 스킬, I 치유, O 장벽, H 물약, Escape 일시정지">
      {forestRequested&&<Suspense fallback={null}><ForestBattleScene battle={battle} heroFacing={facing.current} showHero={!avatar||previewRabbit} showGrid={showGrid} onAvailability={setForestAvailable} onAspect={setForestAspect}/></Suspense>}
      {!forestActive&&<DungeonAtmosphere zoneId={zone.id}/>}
      <div className="field-grid" aria-hidden="true"/>
      <button className="dungeon-grid-toggle" type="button" aria-pressed={showGrid} onClick={()=>setShowGrid(!showGrid)}>{showGrid?'격자 숨기기':'이동 격자'}</button>
      <span className="field-tag">{zone.diff} · 남은 몬스터 {alive.length} / {battle.enemies.length}</span>
      {battle.enemies.filter(enemy=>enemy.warning&&enemy.hp>0).map(enemy=>{
        const profile=enemyAttackProfile(enemy);
        return <div key={'warn-'+enemy.id} aria-hidden="true">
          {(enemy.warningCells??[]).map(cell=><i key={cell.x+','+cell.y} className="attack-danger-cell"
            style={{...positionStyle(cell),width:100/FIELD.width+'%',height:(cinematic?70:100)/FIELD.height+'%'}}/>)}
          <span className="attack-pattern-label" style={positionStyle(enemy)}>{profile.name} · {Math.max(0,(enemy.nextAction-battle.clock)/1000).toFixed(1)}s</span>
        </div>;
      })}
      {battle.enemies.filter(enemy=>enemy.hp>0&&enemy.attackAt!==undefined&&battle.clock-enemy.attackAt<375)
        .flatMap(enemy=>(enemy.attackCells??[]).map(cell=><i key={'impact-'+enemy.id+'-'+cell.x+'-'+cell.y}
          className="attack-danger-cell attack-impact-cell" aria-hidden="true"
          style={{...positionStyle(cell),width:100/FIELD.width+'%',height:(cinematic?70:100)/FIELD.height+'%'}}/>))}
      {cinematic&&battle.enemies.filter(enemy=>enemy.info.boss&&enemyMotion(enemy,battle.clock)==='strike').map(enemy=>
        <div key={'impact-'+enemy.id+'-'+enemy.attackAt} className="hunt-boss-impact" style={positionStyle(enemy)} aria-hidden="true"/>
      )}
      <div className="dungeon-minimap" role="img" aria-label={'전투 미니맵. 생존 몬스터 '+alive.length+'마리, 내 위치 '+battle.hero.x+','+battle.hero.y}><span>AREA MAP</span><svg viewBox="0 0 90 70"><path d="M1 1h88v68H1z" fill="#152c38bb" stroke="#b5d5dd55"/>{alive.map(e=><circle key={e.id} cx={(e.x+.5)*10} cy={(e.y+.5)*10} r={e.info.boss?4:2.5} fill={e.info.boss?'#ffcf75':'#ef9b8d'}/>)}<path d={'M'+((battle.hero.x+.5)*10)+' '+((battle.hero.y+.5)*10-4)+'l4 8h-8z'} fill="#a7d7ff"/></svg></div>
      {battle.enemies.filter(enemy=>enemy.hp>0).map(enemy=><div key={enemy.id} className={`field-entity monster-entity ${forestActive?'forest-mesh-entity':''} ${enemy.info.boss?'is-boss':''} ${enemy.warning && enemy.hp>0 ? 'is-warning':''} ${enemy.hp===0?'is-defeated':''} ${(enemy.slowUntil||0)>battle.clock?'is-slowed':''} ${enemyAttackProfile(enemy).enraged?'is-enraged':''} ${enemyMotion(enemy,battle.clock)==='walk'?'is-chasing':''} ${enemyMotion(enemy,battle.clock)==='strike'?'is-striking':''} ${battle.effects.some(fx=>fx.type==='hit'&&fx.x===enemy.x&&fx.y===enemy.y&&battle.clock-fx.at<250)?'is-hit':''}`} style={{...positionStyle(enemy,forestActive?(enemy.info.kind==='bat'?1.59:enemy.info.kind==='golem'?2.1:enemy.info.kind==='wolf'?1.24:.91):0),...(cinematic?{zIndex:10+enemy.y*2,'--enemy-travel':(enemy.travelMs||450)+'ms'}:{})}} aria-label={`${enemy.info.name}, HP ${enemy.hp} / ${enemy.maxHp}`}>

        <span className="entity-name">{enemy.info.boss?'BOSS · ':''}Lv.{enemy.info.level} {enemy.info.name}</span><span className="enemy-health"><i style={{width:`${enemy.hp/enemy.maxHp*100}%`}}/></span><div className="enemy-visual">{cinematic?<div className="enemy-facing" style={{transform:enemy.x<battle.hero.x?'scaleX(-1)':undefined}}><CinematicSprite kind={enemy.info.kind} boss={!!enemy.info.boss} motion={enemyMotion(enemy,battle.clock)} hurt={battle.effects.some(fx=>fx.type==='hit'&&fx.x===enemy.x&&fx.y===enemy.y&&battle.clock-fx.at<240)}/></div>:<CombatSprite kind={enemy.info.kind} boss={!!enemy.info.boss}/>}</div>
      </div>)}
      <div className={`field-entity hero-entity ${forestHero?'forest-mesh-entity':''} ${battle.status==='defeated'?'is-defeated':''} ${battle.effects.some(fx=>fx.type==='hurt'&&battle.clock-fx.at<250)?'is-hit':''}`} data-testid="hero-position" data-x={battle.hero.x} data-y={battle.hero.y} style={{...positionStyle(battle.hero,forestHero?2.48:0),...(cinematic?{zIndex:11+battle.hero.y*2}:{})}}><span className="entity-name hero-name">{playerName} · 나</span><div className="hero-facing" style={{transform: `scaleX(${facing.current})`}}>{cinematic||avatar?<CinematicSprite key={battle.attackAt} kind="hero" avatar={avatar} walking={fighting&&heroIsMoving(battle.clock,battle.moveAt)} hurt={battle.effects.some(fx=>fx.type==='hurt'&&battle.clock-fx.at<240)} evading={battle.clock-evadeAt.current<250} attack={battle.clock-battle.attackAt<(battle.attackKind==='skill'?650:375)?battle.attackKind:undefined}/>:<CombatSprite key={battle.attackAt} kind="hero" attack={battle.clock-battle.attackAt<(battle.attackKind==='skill'?650:375)?battle.attackKind:undefined}/>}</div>
        {!forestHero&&battle.clock-battle.attackAt<375 && <span key={battle.attackAt} className={`hero-strike ${battle.attackKind}`} aria-hidden="true"/>}
      </div>
      {battle.shieldUntil>battle.clock&&<div className="hero-shield" style={positionStyle(battle.hero)} aria-hidden="true"/>}
      {battle.clock-battle.castAt<650&&battle.lastSkill&&<div key={battle.castAt} className={'skill-burst skill-'+battle.lastSkill} style={positionStyle(battle.hero)} aria-hidden="true">{COMBAT_SKILLS.find(s=>s.id===battle.lastSkill)?.symbol}</div>}
      {battle.status==='victory'&&<div className="dungeon-clear-sigil" aria-hidden="true">✧</div>}
      {battle.effects.map(fx=><span key={fx.id} style={positionStyle(fx)} className={`damage-float ${fx.type}`} aria-hidden="true">{fx.text}</span>)}
      {!fighting && <div className="combat-overlay"><span className="overlay-symbol">{battle.status==='victory'?<Sparkles/>:battle.status==='defeated'?<Heart/>:<Swords/>}</span><h3>{({ ready: '사냥을 시작할까요?', paused: '잠시 쉬어가는 중', victory: battle.wave===stage.waves?'최종 보스 토벌 완료!':'웨이브 클리어!', defeated: '다시 도전해보세요' } as Record<string,string>)[battle.status]}</h3><p>{battle.status==='ready'?'이동하며 공격하고, 붉은 원을 피하세요.':battle.status==='victory'?'게임 골드와 장비가 지급되었습니다. 복지 포인트와 별개입니다.':battle.status==='defeated'?'HP가 모두 소진됐어요. 회복 후 다시 출발하세요.':'전투가 멈춰 있습니다. 준비되면 이어서 플레이하세요.'}</p>
        {battle.status==='ready'||battle.status==='paused'?<button className="hunt-primary" onClick={()=>{act({type:'start'}); field.current?.focus({preventScroll:true});}}><Play size={15}/>{battle.status==='paused'?'전투 재개':'전투 시작'}</button>:<button className="hunt-primary" onClick={()=>reset(battle.status==='victory')}><RotateCcw size={15}/>{battle.status==='victory'?(battle.wave===stage.waves?'1웨이브부터 다시 도전':'다음 웨이브'):'회복 후 재도전'}</button>}
      </div>}
    </div>
    <div className="dungeon-run-summary"><span>전투 <b>{battleTime}</b></span><span>처치 <b>{defeated.length}/{battle.enemies.length}</b></span><span>획득 <b>{gold.toLocaleString()} G</b></span><span>성장 <b>+{xpGain.toLocaleString()} EXP</b></span></div>
    <div className="combat-target"><Crosshair size={15}/><span>{target ? `가까운 적 · ${target.info.name}` : '모든 몬스터 처치 완료'}</span><strong>{target ? `${target.hp} / ${target.maxHp} HP` : 'CLEAR'}</strong></div>
    <div className="combat-controls">
      <div className="movement-pad" aria-label="이동 조작">
        {([{label:'위로 이동',dx:0,dy:-1,Icon:ArrowUp,area:'up'}, {label:'왼쪽으로 이동',dx:-1,dy:0,Icon:ArrowLeft,area:'left'}, {label:'아래로 이동',dx:0,dy:1,Icon:ArrowDown,area:'down'}, {label:'오른쪽으로 이동',dx:1,dy:0,Icon:ArrowRight,area:'right'}]).map(({label,dx,dy,Icon,area})=><button key={area} style={{gridArea:area}} aria-label={label} disabled={!fighting} onPointerDown={e=>{e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); startHold(dx,dy);}} onPointerUp={stopHold} onPointerCancel={stopHold} onLostPointerCapture={stopHold} onClick={e=>{if(e.detail===0)move(dx,dy);}}><Icon size={19}/></button>)}
      </div>
      <div className="combat-actions"><button className="attack-button" disabled={!fighting} onClick={()=>attack(false)}><Swords size={19}/><strong>기본 공격</strong><small>J · MP +5</small></button><button className="potion-button" disabled={!fighting||!battle.potions} onClick={()=>manualAction({type:'potion'})}><FlaskConical size={19}/><strong>회복 물약</strong><small>H · {battle.potions}개</small></button></div>
    </div>
    <div className="combat-skillbar" role="group" aria-label="전투 스킬">{COMBAT_SKILLS.map(skill=>{const remaining=Math.max(0,(battle.skillReady[skill.id]||0)-battle.clock);return <button key={skill.id} type="button" className={'combat-skill skill-'+skill.id} disabled={!fighting||remaining>0||battle.hero.mp<skill.cost||(skill.id==='heal'&&battle.hero.hp===battle.hero.maxHp)} onClick={()=>cast(skill.id)} aria-label={skill.name+' '+skill.key+' · MP '+skill.cost+' · '+skill.description}><span aria-hidden="true">{skill.symbol}</span><strong>{skill.name}</strong><small>{remaining>0?(remaining/1000).toFixed(1)+'초':skill.key+' · MP '+skill.cost}</small><p>{skill.description}</p><em>재사용 {skill.cooldown/1000}초</em></button>;})}</div>
    {battle.shieldUntil>battle.clock&&<p className="combat-buff" role="status">수호 장벽 · 피해 60% 감소 · {((battle.shieldUntil-battle.clock)/1000).toFixed(1)}초</p>}
    <p className="combat-help">PC: 방향키 / WASD 이동 · J 공격 · K 회전 참격 · L 화염창 · U 서리 · I 치유 · O 장벽 · H 물약<br/>터치: 방향 버튼을 길게 눌러 이동 · 스킬 버튼에 MP·사거리 효과·재사용 시간이 표시됩니다</p>
    {loot.length>0&&<div className="hunt-loot" role="status">{loot.map((item,i)=><div key={i} className='hunt-loot-entry'><GearImage item={item}/><p className={item.rarity==='legendary'?'legendary-loot':''}>{item.rarity==='legendary'?'★ 전설 획득! ':'장비 획득 · '}{item.name}</p></div>)}</div>}
    <details className="dungeon-codex"><summary>이번 웨이브 몬스터 정보 · {battle.enemies.length}마리</summary><div>{battle.enemies.map(e=><article key={e.id}>{cinematic?<CinematicSprite kind={e.info.kind} boss={!!e.info.boss}/>:<CombatSprite kind={e.info.kind} boss={!!e.info.boss}/>}<div><strong>{e.info.boss?'BOSS · ':''}{e.info.name}</strong><span>Lv.{e.info.level} · HP {e.maxHp.toLocaleString()} · 공격 {Math.round(e.info.attack*(1+(battle.wave-1)*.08)*enemyAttackProfile(e).multiplier)}</span><small>{e.info.reward.toLocaleString()} G · {monsterExperience(e.info.level||stage.level,!!e.info.boss).toLocaleString()} EXP{e.info.boss?' · 전설 드롭 20%':''}</small></div></article>)}</div></details>
    <div className="combat-log" role="log" aria-live="polite" aria-relevant="text"><strong>전투 기록</strong>{battle.log.map((entry,i)=><p key={`${i}-${entry}`}>{entry}</p>)}</div>
  </section>;
}
