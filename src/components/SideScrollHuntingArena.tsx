import {useEffect,useId,useRef,useState,type CSSProperties,type KeyboardEvent} from 'react';
import type {AvatarAppearance} from '../data/avatar';
import type {GearItem,HuntingZone} from '../types/voxera';
import {type CombatAction,type CombatState,type CombatStats} from '../utils/combat';
import {createSideCombat,advanceSideCombat,sideAutoDecision,sideCombatAction,collectNewSideKills,SIDE_WORLD,sideTerrain,trapActive,trapBounds} from '../utils/sideScrollCombat';
import {COMBAT_SKILLS} from '../data/combatSkills';
import {HUNT_DIFFICULTIES,type HuntDifficulty} from '../data/huntDifficulty';
import {HUNT_STAGES,rollHuntDrop} from '../utils/huntWaves';
import {monsterExperience} from '../utils/progression';
import {enemyAttackProfile} from '../utils/enemyAttacks';
import type {EnemyAttackArea} from '../utils/enemyAttacks';
import {enemyMotion} from '../utils/battleMotion';
import {CINEMATIC_BACKGROUNDS,HUNT_LIGHTS} from '../data/cinematicArt';
import {ALL_GEAR} from '../data/voxeraData';
import {CinematicSprite} from './CinematicSprite';
import {CombatSprite} from './CombatSprite';
import {GearImage} from './GearImage';
import {HunterProgress} from './HunterProgress';
import './hunting.css';
import './combat-skills.css';
import './cinematic.css';
import './side-scroll-hunt.css';
import './autonomous.css';

type Props={
 zone:HuntingZone;stats:CombatStats;difficulty:HuntDifficulty;playerName:string;
 avatar?:AvatarAppearance|null;
 cinematic:boolean;
 onKill:(name:string,zone:string,reward:number,drop:string,experience:number)=>unknown;
 onTown:()=>void;
};
const sidePosition=(x:number,y:number):CSSProperties=>({left:x/SIDE_WORLD.width*100+'%',top:y/SIDE_WORLD.height*100+'%'});

function AttackShape({area,impact,glow}:{area:EnemyAttackArea;impact:boolean;glow:string}){
 const color=impact?'#fff0b5':'#ffb078';
 if(area.shape==='line')return <line x1={area.x} y1={area.y} x2={area.endX} y2={area.endY}
  stroke={color} strokeWidth={area.radius*2} strokeLinecap="round" opacity={impact?.7:.25}/>;
 if(area.shape==='ring')return <circle cx={area.x} cy={area.y} r={(area.radius+area.inner)/2}
  stroke={color} strokeWidth={area.radius-area.inner} fill="none" opacity={impact?.65:.25}/>;
 return <circle cx={area.x} cy={area.y} r={area.radius} fill={'url(#'+glow+')'}
  stroke={color} strokeWidth={impact?.08:.025} opacity={impact?.9:.55}/>;
}

export function SideScrollHuntingArena({zone,stats,difficulty,playerName,avatar,onKill,onTown,cinematic}:Props){
 const glowId='side-attack-'+useId().replace(/:/g,'');
 const [battle,setBattle]=useState(()=>createSideCombat(zone,1,stats,difficulty));
 const live=useRef(battle),config=useRef({stats,onKill,onTown});
 config.current={stats,onKill,onTown};
 const input=useRef(new Set<string>()),field=useRef<HTMLDivElement>(null);
 const rewarded=useRef(new Set<number>()),autoRef=useRef(false);
 const [automatic,setAutomatic]=useState(false),[autoNote,setAutoNote]=useState('수동 조작 중 · 자동 사냥을 켜면 이동·점프·공격·회복을 스스로 진행합니다.');
 const inputTimers=useRef(new Map<string,number>());
 const clearInput=()=>{input.current.clear();for(const timer of inputTimers.current.values())window.clearTimeout(timer);inputTimers.current.clear();};
 const stopAuto=(reason='직접 조작하여 수동 전투로 전환했습니다.')=>{if(autoRef.current){autoRef.current=false;setAutomatic(false);setAutoNote(reason);}clearInput();};
 const manualInput=(direction:string)=>{if(autoRef.current)stopAuto();input.current.add(direction);};
 const pulseInput=(direction:string)=>{manualInput(direction);const prev=inputTimers.current.get(direction);if(prev!==undefined)window.clearTimeout(prev);
  inputTimers.current.set(direction,window.setTimeout(()=>{input.current.delete(direction);inputTimers.current.delete(direction);},160));};
 const [loot,setLoot]=useState<GearItem[]>([]),[xp,setXp]=useState(0);
 const stage=HUNT_STAGES[zone.id],terrain=sideTerrain(zone.id);
 const commit=(next:CombatState,paint=true)=>{
  if(next===live.current)return;
  for(const enemy of collectNewSideKills(next,rewarded.current)){
   const drop=rollHuntDrop(zone,!!enemy.info.boss,Math.random(),Math.random());
   const item=ALL_GEAR.find(entry=>entry.id===drop);
   if(item)setLoot(previous=>[item,...previous].slice(0,4));
   const experience=Math.round(monsterExperience(enemy.info.level||stage.level,!!enemy.info.boss)*HUNT_DIFFICULTIES[difficulty].reward);
   setXp(previous=>previous+experience);
   config.current.onKill(enemy.info.name,zone.name,enemy.info.reward,drop,experience);
  }
  if(next.side?.exit&&!live.current.side?.exit){
   clearInput();
   if(next.side.exit==='town'){
    stopAuto('마을 귀환 · 자동 사냥 종료');
    live.current=next;setBattle(next);config.current.onTown();return;
   }
   rewarded.current.clear();setLoot([]);setXp(0);
   const fresh=createSideCombat(zone,next.wave+1,config.current.stats,difficulty);
   const upcoming=autoRef.current?sideCombatAction(fresh,{type:'start'},config.current.stats):fresh;
   live.current=upcoming;setBattle(upcoming);return;
  }
  if(next.status==='defeated'){stopAuto('캐릭터가 쓰러져 자동 사냥을 종료했습니다.');clearInput();}
  live.current=next;
  if(paint)setBattle(next);
 };
 const act=(action:CombatAction)=>{
  let previous=live.current;
  if((action.type==='attack'||action.type==='cast')&&previous.side){
   const target=previous.enemies.filter(enemy=>enemy.hp>0)
    .sort((a,b)=>Math.hypot(a.x-previous.hero.x,a.y-previous.hero.y)-Math.hypot(b.x-previous.hero.x,b.y-previous.hero.y))[0];
   if(target)previous={...previous,side:{...previous.side,facing:target.x<previous.hero.x?-1:1}};
  }
  commit(sideCombatAction(previous,action,config.current.stats));
 };
 const manualAct=(action:CombatAction)=>{if(autoRef.current)stopAuto();act(action);};
 const pause=()=>{stopAuto('일시정지 · 자동 사냥 종료');clearInput();act({type:'pause'});};
 const toggleAuto=()=>{if(autoRef.current){stopAuto('자동 사냥을 종료했습니다.');return;}if(live.current.status==='defeated'||live.current.side?.exit)return;clearInput();autoRef.current=true;setAutomatic(true);setAutoNote('자동 사냥 진행 중');if(live.current.status==='ready'||live.current.status==='paused')act({type:'start'});field.current?.focus({preventScroll:true});};
 const actions=useRef({act,pause,commit});actions.current={act,pause,commit};
 useEffect(()=>{
  if(battle.status!=='fighting'&&battle.status!=='victory')return;
  let frame=0,last=performance.now(),lastPaint=last;
  const tick=(now:number)=>{
   const pressed=input.current;
   const next=advanceSideCombat(live.current,(now-last)/1000,
    Number(pressed.has('right'))-Number(pressed.has('left')),pressed.has('jump'),config.current.stats,autoRef.current,Math.random);
   last=now;
   if(now-lastPaint>=1000/30||next.status!==live.current.status){lastPaint=now;actions.current.commit(next);}
   else actions.current.commit(next,false);
   if(!next.side?.exit&&next.status!=='defeated'&&['fighting','victory'].includes(live.current.status))frame=requestAnimationFrame(tick);
  };
  frame=requestAnimationFrame(tick);
  const blur=()=>actions.current.pause();
  const visibility=()=>{if(document.hidden)blur();};
  window.addEventListener('blur',blur);document.addEventListener('visibilitychange',visibility);
  return()=>{cancelAnimationFrame(frame);clearInput();window.removeEventListener('blur',blur);document.removeEventListener('visibilitychange',visibility);};
 },[battle.status,battle.wave]);
 const reset=()=>{
  stopAuto('수동 재도전 · 자동 사냥 종료');
  const nextWave=battle.status==='victory'?(battle.wave===stage.waves?1:battle.wave+1):battle.wave;
  clearInput();rewarded.current.clear();setLoot([]);setXp(0);
  commit(createSideCombat(zone,nextWave,config.current.stats,difficulty));
 };
 const running=battle.status==='fighting';
 const canTravel=running||battle.status==='victory';
 const camera=Math.max(0,Math.min(SIDE_WORLD.width-SIDE_WORLD.view,battle.hero.x-4));
 const horizontal=battle.side?.velocityX??0;
 const airborne=battle.side&&!battle.side.grounded;
 const jumpLean=airborne?Math.max(-12,Math.min(12,(battle.side?.velocityX??0)*2)):0;
 const landing=battle.side?.grounded&&(battle.side.simulationTime??0)-(battle.side.landedAt??-1)<.12;
 const pressedKey=(event:KeyboardEvent,down:boolean)=>{
  if(event.altKey||event.metaKey||event.ctrlKey)return;
  const key=event.key.toLowerCase();
  // Let focused buttons retain their native keyboard activation (including Space).
  if((key===' '||key==='enter')&&event.target instanceof HTMLElement&&event.target.closest('button,input,select,textarea'))return;
  const direction=({a:'left',arrowleft:'left',d:'right',arrowright:'right',w:'jump',arrowup:'jump',' ':'jump'} as Record<string,string>)[key];
  if(direction){event.preventDefault();if(down&&canTravel)manualInput(direction);else input.current.delete(direction);return;}
  if(!down||event.repeat)return;
  if(key==='escape'){event.preventDefault();pause();return;}
  if(!running)return;
  if(key==='j'){event.preventDefault();manualAct({type:'attack',skill:false,roll:Math.random()});}
  if(key==='h'){event.preventDefault();manualAct({type:'potion'});}
  const skill=COMBAT_SKILLS.find(entry=>entry.key.toLowerCase()===key);
  if(skill){event.preventDefault();manualAct({type:'cast',skillId:skill.id,roll:Math.random()});}
 };
 const boss=battle.enemies.find(enemy=>enemy.info.boss);
 return <section className="hunting-game side-hunt" data-status={battle.status} aria-label="횡스크롤 던전 전투"
  onKeyDown={event=>pressedKey(event,true)} onKeyUp={event=>pressedKey(event,false)}>
  <div className="hunt-game-top"><div><span className="hunt-eyebrow">Lv.{stage.level} · {HUNT_DIFFICULTIES[difficulty].name} · WAVE {battle.wave}/{stage.waves}</span><h2>{zone.name}</h2></div>
   <button className="hunt-primary" disabled={!canTravel&&battle.status!=='paused'} onClick={()=>{if(canTravel)pause();else{act({type:'start'});field.current?.focus({preventScroll:true});}}}>{canTravel?'일시정지':'재개'}</button>
  </div>
  <div className="auto-combat-panel"><button type="button" aria-pressed={automatic} disabled={battle.status==='defeated'} onClick={toggleAuto}>{automatic?'자동 사냥 켜짐 · 끄기':'자동 사냥 시작'}</button><p>{automatic?sideAutoDecision(battle).reason:autoNote}<br/>장애물 점프 · 공격·스킬·회복 · 다음 웨이브 자동 이동<br/>직접 조작·일시정지·화면 이탈 시 자동 사냥 종료</p></div>
  <HunterProgress/>
  <div className="hunter-vitals" aria-label="내 전투 상태">
   {(['hp','mp'] as const).map(type=><div key={type}><div><span>{type.toUpperCase()}</span><strong>{battle.hero[type]} / {type==='hp'?battle.hero.maxHp:battle.hero.maxMp}</strong></div>
    <div className={'vital-track '+(type==='mp'?'mp':'')} role="progressbar" aria-label={type.toUpperCase()} aria-valuemin={0} aria-valuemax={type==='hp'?battle.hero.maxHp:battle.hero.maxMp} aria-valuenow={battle.hero[type]}>
     <i style={{width:100*battle.hero[type]/(type==='hp'?battle.hero.maxHp:battle.hero.maxMp)+'%'}}/>
    </div></div>)}
  </div>
  {boss&&<div className="side-boss"><strong>{boss.info.name}</strong><span>{boss.hp} / {boss.maxHp} HP</span></div>}
  <div className="side-viewport" ref={field} tabIndex={0} role="group" aria-label="횡스크롤 전투 필드. A D 이동, Space 점프, J 공격"
   onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget))clearInput();}}
   style={{backgroundImage:'linear-gradient(#0c183238,#101a3933),url("'+CINEMATIC_BACKGROUNDS[zone.id]+'")',
    backgroundPosition:(50-camera/(SIDE_WORLD.width-SIDE_WORLD.view)*22)+'% center','--side-light':HUNT_LIGHTS[zone.id]} as CSSProperties}>
   <div className="side-world" style={{width:SIDE_WORLD.width/SIDE_WORLD.view*100+'%',transform:'translateX('+(-camera/SIDE_WORLD.width*100)+'%)'}}>
    <div className="side-distant-ridge" aria-hidden="true"/>
    {terrain.platforms.map((platform,i)=><div key={i} className={'side-platform side-'+platform.kind} aria-label={platform.kind==='crate'?'장애물':undefined}
     style={{...sidePosition(platform.x,platform.y),width:platform.width/SIDE_WORLD.width*100+'%',height:platform.height/SIDE_WORLD.height*100+'%'}}><i/></div>)}
    {terrain.traps.map((trap,i)=>{
     const bounds=trapBounds(trap);
     const active=battle.status!=='victory'&&trapActive(trap,battle.clock);
     const warning=battle.status!=='victory'&&trap.kind==='pulse'&&!active&&(battle.clock+trap.phase)%2600>=900;
     const label=trap.kind==='spikes'?'가시 함정':active?'분출 함정 · 작동 중':warning?'분출 함정 · 곧 분출':'분출 함정 · 대기';
     return <div key={i} className={'side-trap '+trap.kind+(active?' active':warning?' warning':'')}
      style={{...sidePosition(bounds.x,7),width:bounds.width/SIDE_WORLD.width*100+'%',height:bounds.height/SIDE_WORLD.height*100+'%'}} aria-label={label}>
      <svg viewBox="0 0 120 100" preserveAspectRatio="none" aria-hidden="true">
       {trap.kind==='spikes'?<><path d="M0 100L20 0L40 100L60 0L80 100L100 0L120 100Z" fill="#c6d5df" stroke="#586879" strokeWidth="3"/>
        <path d="M20 8L25 90M60 8L65 90M100 8L105 90" stroke="#eef9ff" strokeWidth="3"/></>:
        <><path className="side-flame" d="M5 96Q0 58 23 38Q19 70 41 57Q32 18 65 0Q53 40 87 34Q77 67 106 45Q122 73 115 96Z" fill="#ff9b45"/>
         <path className="side-flame" d="M25 96Q12 76 46 60Q35 79 65 44Q62 75 96 70Q111 87 95 96Z" fill="#ffe9a2"/>
         <path d="M0 97H120" stroke="#c5d0db" strokeWidth="7"/></>}
      </svg>
      {trap.kind==='pulse'&&<small>{active?'분출':warning?'위험 예고':'대기'}</small>}
     </div>;
    })}
    <span className="side-pit-label" style={sidePosition(16,8)}>낭떠러지</span>
    <svg viewBox="0 0 36 9" preserveAspectRatio="none" className="side-attack-effects" aria-hidden="true">
     <defs><radialGradient id={glowId}><stop stopColor="#fff4c0" stopOpacity=".55"/><stop offset=".65" stopColor="#ff914a" stopOpacity=".4"/><stop offset="1" stopColor="#ff7244" stopOpacity="0"/></radialGradient></defs>
     {battle.enemies.filter(enemy=>enemy.hp>0).map(enemy=>{
      const impact=enemy.attackAt!==undefined&&battle.clock-enemy.attackAt<375;
      const area=enemy.warning?enemy.warningArea:impact?enemy.attackArea:undefined;
      return area?<g key={enemy.id} className={enemy.warning?'side-area-warning':'side-area-impact'}>
       <AttackShape area={area} impact={!enemy.warning} glow={glowId}/>
       {impact&&area.shape==='target'&&<line x1={enemy.x} y1={enemy.y-.6} x2={area.x} y2={area.y}
        stroke="#ffe4b2" strokeWidth=".13" strokeLinecap="round" opacity=".7"/>}
      </g>:null;
     })}
     {battle.lastSkill==='fire'&&battle.clock-battle.castAt<375&&battle.effects.filter(effect=>effect.type==='hit'&&effect.at===battle.castAt).slice(0,1).map(effect=>
      <line key={'fire-'+effect.id} x1={battle.hero.x} y1={battle.hero.y-.65} x2={effect.x} y2={effect.y-.65}
       stroke="#ffe4ad" strokeWidth=".2" strokeLinecap="round"/>)}
    </svg>
    {battle.enemies.filter(enemy=>enemy.hp>0).map(enemy=><div key={enemy.id} className={'side-actor side-monster '+(enemy.info.boss?'side-boss-actor ':'')}
     style={sidePosition(enemy.x,enemy.y)} aria-label={enemy.info.name+', HP '+enemy.hp+'/'+enemy.maxHp}>
     <span className="side-name">{enemy.info.name}</span><span className="side-enemy-health"><i style={{width:enemy.hp/enemy.maxHp*100+'%'}}/></span>
     <div className="side-facing" style={{transform:enemy.x<battle.hero.x?'scaleX(-1)':undefined}}>
      {cinematic?<CinematicSprite kind={enemy.info.kind} boss={!!enemy.info.boss} motion={running?enemyMotion(enemy,battle.clock):'idle'}/>:
       <CombatSprite kind={enemy.info.kind} boss={!!enemy.info.boss}/>}
     </div>
     {enemy.warning&&<span className="side-attack-label">{enemyAttackProfile(enemy).name} · {((enemy.nextAction-battle.clock)/1000).toFixed(1)}초</span>}
    </div>)}
    <div className={'side-actor side-player '+(airborne?'is-jumping ':'')+
     (battle.effects.some(effect=>effect.type==='hurt'&&battle.clock-effect.at<250)?'is-hurt ':'')+(battle.status==='defeated'?'side-dead':'')}
     style={sidePosition(battle.hero.x,battle.hero.y)} data-testid="side-hero" data-x={battle.hero.x.toFixed(2)} data-y={battle.hero.y.toFixed(2)}>
     <span className="side-name">{playerName}</span>
     <div className="side-facing" style={{transform:'rotate('+jumpLean+'deg) scaleX('+(battle.side?.facing??1)+') scaleY('+(landing?.9:1)+')'}}>
      {cinematic||avatar?<CinematicSprite key={battle.attackAt} kind="hero" avatar={avatar} walking={canTravel&&Math.abs(horizontal)>.1&&!!battle.side?.grounded}
       jumping={!!airborne}
       hurt={battle.effects.some(effect=>effect.type==='hurt'&&battle.clock-effect.at<250)}
       attack={battle.clock-battle.attackAt<375?battle.attackKind:undefined}/>:
       <CombatSprite kind="hero" attack={battle.clock-battle.attackAt<375?battle.attackKind:undefined}/>}
      {battle.clock-battle.attackAt<375&&<i className="side-slash" aria-hidden="true"/>}
     </div>
     {battle.shieldUntil>battle.clock&&<i className="side-shield" aria-hidden="true"/>}
    </div>
    {battle.effects.map(effect=><span key={effect.id} className={'side-damage '+effect.type} style={sidePosition(effect.x,effect.y-1.3)}>{effect.text}</span>)}
    <div className="side-portal side-town-portal" style={sidePosition(.5,7)}><span>⌂</span><strong>← 마을</strong></div>
    <div className={'side-portal side-next-portal '+(battle.status==='victory'?'is-open':'is-locked')} style={sidePosition(35.3,7)}>
     <span>{battle.status==='victory'?'✧':'⌑'}</span><strong>{battle.status==='victory'?(battle.wave===stage.waves?'마을 →':'다음 웨이브 →'):'몬스터 처치 후 개방'}</strong>
    </div>
   </div>
   <span className="side-position">진행 {Math.round(battle.hero.x/SIDE_WORLD.width*100)}% · 남은 적 {battle.enemies.filter(enemy=>enemy.hp>0).length}</span>
   {!canTravel&&<div className="combat-overlay"><h3>{({ready:'횡스크롤 사냥을 시작할까요?',paused:'잠시 쉬어가는 중',defeated:'다시 도전해보세요'} as const)[battle.status as 'ready'|'paused'|'defeated']}</h3>
    <p>{battle.status==='ready'?'점프로 상자와 가시를 넘고, 발판을 타고 낭떠러지를 건너세요.':battle.status==='victory'?'게임 골드·경험치·장비가 지급되었습니다.':'준비되면 다시 출발하세요.'}</p>
    <button className="hunt-primary" onClick={()=>{if(battle.status==='ready'||battle.status==='paused')act({type:'start'});else reset();field.current?.focus({preventScroll:true});}}>
     {battle.status==='ready'?'전투 시작':battle.status==='paused'?'전투 재개':battle.status==='victory'?(battle.wave===stage.waves?'처음부터 다시':'다음 웨이브'):'회복 후 재도전'}
    </button></div>}
  </div>
  {battle.status==='victory'&&<p className="side-clear-message" role="status">웨이브 클리어! 오른쪽 끝 출구로 이동하면 {battle.wave===stage.waves?'마을로 귀환합니다.':'다음 웨이브로 진행합니다.'} 왼쪽 끝에서도 마을로 돌아갈 수 있습니다.</p>}
  <div className="side-touch-controls" aria-label="횡스크롤 이동 조작">
   {([{id:'left',label:'왼쪽',symbol:'←'},{id:'right',label:'오른쪽',symbol:'→'},{id:'jump',label:'점프',symbol:'↑ 점프'}]).map(control=><button key={control.id} disabled={!canTravel} aria-label={control.label}
    onPointerDown={event=>{event.preventDefault();event.currentTarget.setPointerCapture(event.pointerId);manualInput(control.id);}}
    onPointerUp={()=>input.current.delete(control.id)} onPointerCancel={()=>input.current.delete(control.id)} onLostPointerCapture={()=>input.current.delete(control.id)}
    onClick={event=>{if(event.detail===0&&canTravel)pulseInput(control.id);}}>{control.symbol}</button>)}
   <button disabled={!running} onClick={()=>manualAct({type:'attack',skill:false,roll:Math.random()})}>⚔ 공격 <small>J</small></button>
   <button disabled={!running||battle.potions===0} onClick={()=>manualAct({type:'potion'})}>물약 {battle.potions}<small>H</small></button>
  </div>
  <div className="combat-skillbar" role="group" aria-label="전투 스킬">
   {COMBAT_SKILLS.map(skill=>{
    const remaining=Math.max(0,(battle.skillReady[skill.id]??0)-battle.clock);
    return <button key={skill.id} className={'combat-skill skill-'+skill.id} disabled={!running||remaining>0||battle.hero.mp<skill.cost}
     onClick={()=>manualAct({type:'cast',skillId:skill.id,roll:Math.random()})}><span>{skill.symbol}</span><strong>{skill.name}</strong><small>{remaining>0?(remaining/1000).toFixed(1)+'초':skill.key+' · MP '+skill.cost}</small></button>;
   })}
  </div>
  <p className="combat-help">A/D 또는 ←/→ 이동 · Space/W/↑ 점프 · J 공격 · K/L/U 스킬 · I 치유 · O 장벽 · H 물약<br/>방향키와 점프를 함께 누르면 해당 방향으로 도약합니다. 공중에서 방향을 조절할 수 있습니다.<br/>왼쪽 끝 ← 마을 귀환 · 몬스터를 모두 처치한 뒤 오른쪽 끝 → 다음 웨이브 · 최종 웨이브는 마을 귀환</p>
  <p className="side-rewards">이번 웨이브 +{xp.toLocaleString()} EXP · {battle.enemies.filter(enemy=>enemy.hp===0).reduce((sum,enemy)=>sum+enemy.info.reward,0).toLocaleString()} G</p>
  {loot.length>0&&<div className="hunt-loot" role="status">{loot.map((item,i)=><div key={i} className="hunt-loot-entry"><GearImage item={item}/><p>{item.rarity==='legendary'?'★ 전설 획득 · ':''}{item.name}</p></div>)}</div>}
  <div className="combat-log" role="log"><strong>전투 기록</strong>{battle.log.map((entry,i)=><p key={i}>{entry}</p>)}</div>
 </section>;
}
