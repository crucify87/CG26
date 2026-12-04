import {useEffect,useRef,useState} from 'react';
import {useVoxera} from '../context/VoxeraContext';
import {playVoxelSound} from '../utils/sound';
import {createSports,idealCharge,pitchName,setSportsAim,shotTolerance,sportsPress,sportsRelease,sportsTick,SPORTS,tennisScore} from '../utils/sportsSimulation';
import type {Sport,SportsState} from '../utils/sportsSimulation';
import {SportsCourt} from './SportsCourt';
import './sports-game.css';

function readBest(sport:Sport){try{const value=Number(localStorage.getItem('cg26_sports_best_'+sport));return Number.isFinite(value)?Math.max(0,value):0;}catch{return 0;}}
const KEY:Record<string,string>={arrowleft:'left',a:'left',arrowright:'right',d:'right',arrowup:'up',w:'up',arrowdown:'down',s:'down',shift:'dash'};
export function SportsGame({sport,onFinish}:{sport:Sport;onFinish:(score:number)=>void}){
 const {state}=useVoxera();const [game,setGame]=useState(()=>createSports(sport));const live=useRef(game);const [running,setRunning]=useState(false);const active=useRef(false);const keys=useRef(new Set<string>());const field=useRef<HTMLDivElement>(null);const [best,setBest]=useState(()=>readBest(sport));
 const finish=useRef(onFinish);finish.current=onFinish;const rewarded=useRef(false);const muted=useRef(state.muted);muted.current=state.muted;
 const commit=(next:SportsState)=>{if(next===live.current)return;if(next.eventAt!==live.current.eventAt)playVoxelSound(['GOAL!','HOME RUN!','POINT!','+2 POINTS','+3 POINTS'].includes(next.event)?'coin':'click',muted.current);live.current=next;setGame(next);};
 const pause=()=>{active.current=false;keys.current.clear();commit({...live.current,charging:false,charge:0});setRunning(false);};
 const begin=()=>{if(active.current)commit(sportsPress(live.current));};
 const release=()=>{if(active.current)commit(sportsRelease(live.current));};
 const aim=(value:number)=>{commit(setSportsAim(live.current,value));field.current?.focus({preventScroll:true});};
 useEffect(()=>{
  if(!running)return;let frame=0;let last=performance.now();active.current=true;
  const tick=(now:number)=>{if(!active.current)return;const input=keys.current;const next=sportsTick(live.current,(now-last)/1000,Number(input.has('right'))-Number(input.has('left')),Number(input.has('down'))-Number(input.has('up')),input.has('dash'));last=now;commit(next);
   if(next.done){active.current=false;setRunning(false);keys.current.clear();if(!rewarded.current){rewarded.current=true;const record=Math.max(readBest(sport),next.score);try{localStorage.setItem('cg26_sports_best_'+sport,String(record));}catch{}setBest(record);finish.current(next.score);}return;}frame=requestAnimationFrame(tick);};
  frame=requestAnimationFrame(tick);const visibility=()=>{if(document.hidden)pause();};window.addEventListener('blur',pause);document.addEventListener('visibilitychange',visibility);
  return()=>{active.current=false;cancelAnimationFrame(frame);keys.current.clear();window.removeEventListener('blur',pause);document.removeEventListener('visibilitychange',visibility);};
 },[running]);
 const charged=sport==='soccer'||sport==='basketball';const ideal=idealCharge(game),tol=shotTolerance(game);const pct=game.attempts?Math.round(game.made/game.attempts*100):0;
 const own=sport==='tennis'?tennisScore(game.score,game.opponentScore):game.score;
 return <div className="sports-match" ref={field} tabIndex={0} role="group" aria-label={SPORTS[sport].help}
  onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget)){keys.current.clear();if(active.current&&live.current.charging)commit({...live.current,charging:false,charge:0});}}}
  onKeyDown={e=>{if(!active.current||e.altKey||e.ctrlKey||e.metaKey)return;const key=e.key.toLowerCase();if(KEY[key]){e.preventDefault();keys.current.add(KEY[key]);}if(e.code==='Space'){e.preventDefault();if(!e.repeat)begin();}if(!e.repeat&&(key==='q'||key==='e')){e.preventDefault();aim(Math.max(-1,Math.min(1,live.current.aim+(key==='q'?-.5:.5))));}}}
  onKeyUp={e=>{const key=e.key.toLowerCase();if(KEY[key]){e.preventDefault();keys.current.delete(KEY[key]);}if(e.code==='Space'){e.preventDefault();release();}}}>
  <div className="match-title"><div><span>CG26 SPORTS CLUB</span><h3>{SPORTS[sport].subtitle}</h3></div><span className="sports-best">최고 {best}점</span></div>
  <div className="match-scoreboard"><div><small>PLAYER 26</small><strong>{own}</strong></div><div className="match-clock"><span>{Math.floor(Math.ceil(game.duration-game.time)/60).toString().padStart(2,'0')}:{(Math.ceil(game.duration-game.time)%60).toString().padStart(2,'0')}</span><small>{sport==='tennis'?'SINGLES MATCH':sport==='baseball'?game.outs+' OUT · BATTING CHALLENGE':'60 SEC CHALLENGE'}</small></div><div><small>{sport==='tennis'?'OPPONENT':sport==='baseball'?'HITS':sport==='soccer'?'BALL LOST':'SHOTS'}</small><strong>{sport==='tennis'?tennisScore(game.opponentScore,game.score):sport==='baseball'?game.hits:sport==='soccer'?game.opponentScore:game.attempts}</strong></div></div>
  <div className="sports-match-field" data-sport={sport}>
   <SportsCourt game={game} moving={keys.current.size>0&&running}/>
   {game.time-game.eventAt<.9&&running&&<div className={'match-callout '+(game.event.includes('!')?'is-positive':'')} key={game.eventAt}>{game.event}</div>}
   <div className="match-live-tag"><i/>{running?'LIVE':game.done?'FINAL':'READY'} · {SPORTS[sport].name}</div>
   {!running&&<div className="arcade-overlay match-overlay"><span className="match-overlay-eyebrow">{game.done?'MATCH RESULT':SPORTS[sport].name.toUpperCase()}</span><h3>{game.done?(sport==='tennis'?(game.score>game.opponentScore?'게임 승리!':game.score===game.opponentScore?'무승부':'다음에는 승리를!'):game.score+'점 기록!'):game.time>0?'경기 일시정지':SPORTS[sport].subtitle}</h3><p>{game.done?game.message:SPORTS[sport].help}</p>{game.done&&<div className="match-result-stats"><span>{sport==='tennis'?'최장 랠리':sport==='baseball'?'안타':'성공 슛'}<strong>{sport==='tennis'?game.bestRally:game.made}</strong></span><span>{sport==='tennis'?'획득 포인트':'시도 횟수'}<strong>{sport==='tennis'?game.score:game.attempts}</strong></span></div>}<button onClick={()=>{if(game.done){rewarded.current=false;commit(createSports(sport));}active.current=true;setRunning(true);field.current?.focus({preventScroll:true});}}>{game.done?'다시 도전':game.time>0?'경기 재개':'경기 시작'}</button></div>}
  </div>
  <div className="match-telemetry">{sport==='baseball'?<><span>구종 <b>{pitchName(game)}</b></span><span>볼 <b>{game.balls}</b> · 스트라이크 <b>{game.strikes}</b></span><span>아웃 <b>{game.outs}/3</b></span></>:sport==='tennis'?<><span>랠리 <b>{game.rally}</b></span><span>최장 <b>{game.bestRally}</b></span><span>포인트 <b>{game.score} : {game.opponentScore}</b></span></>:<><span>성공 <b>{game.made}/{game.attempts}</b></span><span>성공률 <b>{pct}%</b></span><span>{sport==='basketball'?'현재 슛':'수비수'} <b>{sport==='basketball'?(Math.hypot(game.player.x-80,game.player.y-23)>46?'3점':'2점'):'2명 + GK'}</b></span></>}</div>
  {charged&&<div className="match-charge"><div><span>{game.charging?'놓으면 슛!':'슛 버튼을 길게 누르세요'}</span><b>{Math.round(game.charge*100)}%</b></div><div className="match-charge-track" role="progressbar" aria-label="슛 강도" aria-valuenow={Math.round(game.charge*100)} aria-valuemin={0} aria-valuemax={100}><span className="charge-sweetspot" style={{left:(ideal-tol)*100+'%',width:tol*200+'%'}}/><i style={{width:game.charge*100+'%'}}/><b style={{left:game.charge*100+'%'}}/></div><small>초록 영역에서 놓기{sport==='basketball'?' · 거리와 수비 압박에 따라 판정 구간 변화':' · Q/E 또는 아래 버튼으로 골문 조준'}</small></div>}
  {(sport==='soccer'||sport==='tennis')&&<div className="match-aim" aria-label="공격 코스 선택"><span>조준</span>{([-1,0,1] as const).map((v,i)=><button key={v} aria-pressed={game.aim===v} disabled={game.done} onClick={()=>aim(v)}>{['↖ 왼쪽','↑ 중앙','↗ 오른쪽'][i]}</button>)}</div>}
  <p className="match-commentary" role="status">{game.message}</p>
  <div className="match-controls"><div className="match-dpad" aria-label="이동 조작">{(['up','left','down','right'] as const).map((dir,i)=><button key={dir} style={{gridArea:dir}} disabled={!running} aria-label={{up:'위로 이동',left:'왼쪽 이동',down:'아래로 이동',right:'오른쪽 이동'}[dir]} onPointerDown={e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);keys.current.add(dir);}} onPointerUp={()=>keys.current.delete(dir)} onPointerCancel={()=>keys.current.delete(dir)} onLostPointerCapture={()=>keys.current.delete(dir)}>{['↑','←','↓','→'][i]}</button>)}</div>
   <button className={'match-action '+(game.charging?'is-charging':'')} disabled={!running} onPointerDown={e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);begin();}} onPointerUp={()=>release()} onPointerCancel={()=>{if(live.current.charging)commit({...live.current,charging:false,charge:0});}} onLostPointerCapture={()=>{if(live.current.charging)commit({...live.current,charging:false,charge:0});}} onClick={e=>{if(e.detail===0&&active.current){begin();if(charged){commit({...live.current,charge:.5});release();}}}}>{SPORTS[sport].action}<small>{charged?'누르기 → 놓기':'타이밍에 맞춰 누르기'}<br/>Space</small></button>
   {sport!=='baseball'&&<button className="match-dash" disabled={!running} onPointerDown={e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);keys.current.add('dash');}} onPointerUp={()=>keys.current.delete('dash')} onPointerCancel={()=>keys.current.delete('dash')} onLostPointerCapture={()=>keys.current.delete('dash')}>대시<small>Shift</small><span><i style={{width:game.stamina+'%'}}/></span></button>}
  </div><div className="match-footer"><p>PC: 방향키/WASD · Space {SPORTS[sport].action}{sport!=='baseball'?' · Shift 대시':''}</p><button disabled={!running} onClick={pause}>일시정지</button></div>
 </div>;
}
