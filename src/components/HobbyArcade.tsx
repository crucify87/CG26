import { useEffect, useRef, useState } from 'react';
import { useVoxera } from '../context/VoxeraContext';
import { createSports, goalieX, judgeNote, makeChart, shotPower, sportsAction, sportsTick, SPORTS } from '../utils/hobbyGames';
import type { Sport, SportsState } from '../utils/hobbyGames';
import './hobby-arcade.css';

export function HobbyArcade(){
 const {enjoyHobby,state}=useVoxera();
 const [mode,setMode]=useState<Sport|'rhythm'>('soccer');
 const [reward,setReward]=useState('');
 return <section className="hobby-arcade" aria-label="직접 플레이하는 취미 게임">
  <div className="arcade-heading"><span>HOBBY ARCADE</span><h2>직접 즐기는 스포츠 & 리듬</h2><p>운동은 30초 경기, 음악은 120 BPM 리듬 챌린지입니다.</p></div>
  <div className="arcade-tabs" aria-label="취미 게임 선택">{([...Object.keys(SPORTS),'rhythm'] as (Sport|'rhythm')[]).map(id=><button type="button" key={id} aria-pressed={mode===id} onClick={()=>{setMode(id);setReward('');}}>{id==='rhythm'?'♫ 음악 리듬':SPORTS[id].name}</button>)}</div>
  {mode==='rhythm'?<RhythmGame key={mode} muted={state.muted} onFinish={score=>{if(score>0){enjoyHobby(15,5);setReward('리듬 완주! 창의력 +15 · 컨디션 +5');}else setReward('다음에는 노트를 맞혀보세요!');}}/>:<SportsGame key={mode} sport={mode} onFinish={score=>{if(score>0){enjoyHobby(4,15);setReward('운동 완료! 창의력 +4 · 컨디션 +15');}else setReward('다시 도전해서 첫 득점을 올려보세요!');}}/>}
  <p className="arcade-reward" role="status">{reward||'점수를 얻고 경기를 끝내면 취미 능력치가 올라갑니다. 복지 포인트와 별개입니다.'}</p>
 </section>;
}

function SportsGame({sport,onFinish}:{sport:Sport;onFinish:(score:number)=>void}){
 const [game,setGame]=useState(()=>createSports(sport));const live=useRef(game);
 const [running,setRunning]=useState(false);const directions=useRef(new Set<string>());const field=useRef<HTMLDivElement>(null);
 const finish=useRef(onFinish);finish.current=onFinish;const rewarded=useRef(false);
 const commit=(s:SportsState)=>{live.current=s;setGame(s);};
 const action=()=>{if(running){commit(sportsAction(live.current));field.current?.focus({preventScroll:true});}};
 useEffect(()=>{
  if(!running)return;let frame=0;let previous=performance.now();
  const tick=(now:number)=>{const keys=directions.current;const next=sportsTick(live.current,(now-previous)/1000,Number(keys.has('right'))-Number(keys.has('left')),Number(keys.has('down'))-Number(keys.has('up')));previous=now;commit(next);
   if(next.done){setRunning(false);if(!rewarded.current){rewarded.current=true;finish.current(next.score);}return;}frame=requestAnimationFrame(tick);};
  frame=requestAnimationFrame(tick);const pause=()=>{if(document.hidden){setRunning(false);directions.current.clear();}};document.addEventListener('visibilitychange',pause);
  return ()=>{cancelAnimationFrame(frame);directions.current.clear();document.removeEventListener('visibilitychange',pause);};
 },[running]);
 const key=(k:string)=>({ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right',ArrowUp:'up',w:'up',ArrowDown:'down',s:'down'}[k]);
 const ball=game.sport==='basketball'&&!game.shot?{x:game.player.x+3,y:73}:game.ball;
 return <div>
  <div className="arcade-score"><strong>{SPORTS[sport].name} · {game.score}점</strong><span>남은 시간 {Math.ceil(30-game.time)}초</span></div>
  <div className="sports-field" ref={field} tabIndex={0} role="group" aria-label={SPORTS[sport].help}
   onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))directions.current.clear();}}
   onKeyDown={e=>{const k=key(e.key.toLowerCase().startsWith('arrow')?e.key:e.key.toLowerCase());if(k){e.preventDefault();directions.current.add(k);}if(e.code==='Space'){e.preventDefault();if(!e.repeat)action();}}}
   onKeyUp={e=>{const k=key(e.key.toLowerCase().startsWith('arrow')?e.key:e.key.toLowerCase());if(k){e.preventDefault();directions.current.delete(k);}}}>
   <svg viewBox="0 0 100 100" className={'sports-court court-'+sport} role="img" aria-label={SPORTS[sport].name+' 경기장'}>
    <rect width="100" height="100" rx="3" fill={sport==='basketball'?'#a66c46':sport==='baseball'?'#38664c':sport==='tennis'?'#376c94':'#327154'}/>
    <g fill="none" stroke="#f1f6e4" strokeWidth=".5" opacity=".65"><rect x="6" y="7" width="88" height="87"/><path d="M6 50h88"/><circle cx="50" cy="50" r="12"/></g>
    {sport==='soccer'&&<><path d="M30 15V5h40v10M30 8h40M40 5v10M50 5v10M60 5v10" fill="none" stroke="white" strokeWidth="1"/><path d="M23 7v24h54V7" fill="none" stroke="white" strokeWidth=".5"/><rect x={goalieX(game.time)-6} y="12" width="12" height="4" rx="1" fill="#ffb65d"/></>}
    {sport==='basketball'&&<><path d="M65 16h20v3H65z" fill="white"/><ellipse cx="75" cy="23" rx="6" ry="2" fill="none" stroke="#ff663f" strokeWidth="1.5"/><path d="M70 24l2 7h6l2-7" fill="none" stroke="white" strokeWidth=".6"/><path d="M40 15v30q35 25 50 0V15" fill="none" stroke="white" strokeWidth=".5"/></>}
    {sport==='baseball'&&<><path d="M50 27l28 27-28 28-28-28z" fill="#bd9067" stroke="#f5ede1" strokeWidth=".5"/><path d="M20 77h60" stroke="#ffd16c" strokeDasharray="2 2"/><rect x="47" y="22" width="6" height="9" rx="2" fill="#ffb65d"/><text x="50" y="93" textAnchor="middle" fill="white" fontSize="3">타격선에 맞춰 스윙</text></>}
    {sport==='tennis'&&<><path d="M16 10v80h68V10M16 50h68M50 10v80" stroke="white" strokeWidth=".6" fill="none"/><path d="M6 50h88" stroke="#c4dce9" strokeWidth="2"/><rect x={game.ball.x-7} y="12" width="14" height="3" rx="1" fill="#ffb65d"/></>}
    <g transform={'translate('+game.player.x+' '+game.player.y+')'}><ellipse cy="6" rx="5" ry="2" fill="#11233955"/><path d="M-3 1v6m6-6v6" stroke="#172d4d" strokeWidth="2"/><rect x="-4" y="-5" width="8" height="8" rx="2" fill="#729cff"/><circle cy="-7" r="3" fill="#ffe2b6"/>{sport==='tennis'&&<ellipse cx="7" cy="-2" rx="3" ry="5" fill="none" stroke="#d3efb0"/>}{sport==='baseball'&&<path d="M6 0l4-12" stroke="#ffe0a0" strokeWidth="2" transform={game.cooldown>game.time?'rotate(65 6 0)':undefined}/>}</g>
    <circle cx={ball.x} cy={ball.y} r={sport==='basketball'?2.3:1.6} fill={sport==='basketball'?'#ffb150':sport==='tennis'?'#dbff60':'white'} stroke="#21324c" strokeWidth=".4"/>
   </svg>
   {!running&&<div className="arcade-overlay"><h3>{game.done?'경기 종료 · '+game.score+'점':game.time>0?'잠시 쉬는 중':SPORTS[sport].name+' 챌린지'}</h3><p>{game.done?'다시 시작해 기록을 높여보세요.':'시작 후 방향 버튼과 '+SPORTS[sport].action+' 버튼으로 조작하세요.'}</p><button onClick={()=>{if(game.done){rewarded.current=false;commit(createSports(sport));}setRunning(true);field.current?.focus({preventScroll:true});}}>{game.done?'다시 시작':game.time>0?'이어하기':'경기 시작'}</button></div>}
  </div>
  {sport==='basketball'&&<div className="shot-meter" aria-label="슛 타이밍 게이지"><span>슛 타이밍</span><div><b/><i style={{left:shotPower(game.time)*100+'%'}}/></div><small>초록 영역에서 슛!</small></div>}
  <p className="arcade-feedback" role="status">{game.message}</p>
  <div className="sports-controls"><div className="sports-directions">{(['left','up','down','right'] as const).map((dir,i)=><button key={dir} aria-label={{left:'왼쪽 이동',right:'오른쪽 이동',up:'위로 이동',down:'아래로 이동'}[dir]} disabled={!running||sport!=='soccer'&&(dir==='up'||dir==='down')} onPointerDown={e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);directions.current.add(dir);}} onPointerUp={()=>directions.current.delete(dir)} onPointerCancel={()=>directions.current.delete(dir)} onLostPointerCapture={()=>directions.current.delete(dir)}>{['←','↑','↓','→'][i]}</button>)}</div><button className="arcade-action" disabled={!running} onClick={action}>{SPORTS[sport].action}<small>Space</small></button><button disabled={!running} onClick={()=>setRunning(false)}>일시정지</button></div>
  <p className="arcade-help">{SPORTS[sport].help} 모바일은 아래 버튼을 길게 눌러 이동하세요.</p>
 </div>;
}

function RhythmGame({muted,onFinish}:{muted:boolean;onFinish:(score:number)=>void}){
 const [notes,setNotes]=useState(makeChart);const live=useRef(notes);const [elapsed,setElapsed]=useState(0);const elapsedRef=useRef(0);const [running,setRunning]=useState(false);const [done,setDone]=useState(false);
 const [score,setScore]=useState(0);const scoreRef=useRef(0);const [combo,setCombo]=useState(0);const comboRef=useRef(0);const [feedback,setFeedback]=useState('노트가 판정선에 닿으면 같은 레인을 누르세요.');
 const field=useRef<HTMLDivElement>(null);const audio=useRef<AudioContext|null>(null);const master=useRef<GainNode|null>(null);const audioOffset=useRef(0);const origin=useRef(0);const finish=useRef(onFinish);finish.current=onFinish;
 const clock=()=>audio.current?audio.current.currentTime+audioOffset.current:performance.now()/1000-origin.current;
 const stop=()=>{setRunning(false);void audio.current?.close().catch(()=>{});audio.current=null;};
 useEffect(()=>{if(master.current)master.current.gain.value=muted?0:1;},[muted]);
 useEffect(()=>()=>{void audio.current?.close().catch(()=>{});},[]);
 const start=()=>{
  let from=elapsedRef.current;
  if(done){from=0;elapsedRef.current=0;setElapsed(0);live.current=makeChart();setNotes(live.current);scoreRef.current=0;setScore(0);comboRef.current=0;setCombo(0);setDone(false);}
  origin.current=performance.now()/1000-from;
  try{
   const ctx=new AudioContext();audio.current=ctx;audioOffset.current=from-ctx.currentTime;const output=ctx.createGain();output.gain.value=muted?0:1;output.connect(ctx.destination);master.current=output;void ctx.resume().catch(()=>{});
   const tone=(at:number,freq:number,duration:number,volume:number)=>{const osc=ctx.createOscillator();const gain=ctx.createGain();osc.type='triangle';osc.frequency.value=freq;gain.gain.setValueAtTime(volume,at);gain.gain.exponentialRampToValueAtTime(.001,at+duration);osc.connect(gain);gain.connect(output);osc.onended=()=>{osc.disconnect();gain.disconnect();};osc.start(at);osc.stop(at+duration);};
   const now=ctx.currentTime;
   for(let i=0;i<38;i++){const at=i*.5;if(at>=from)tone(now+at-from, i%4===0?110:220,.09,.07);}
   for(const note of live.current)if(note.time>=from)tone(now+note.time-from,[261.63,329.63,392,523.25][note.lane],.2,.1);
  }catch{setFeedback('소리 없이도 시각 노트로 플레이할 수 있습니다.');}
  setRunning(true);field.current?.focus({preventScroll:true});
 };
 useEffect(()=>{
  if(!running)return;let frame=0;
  const tick=()=>{const time=clock();elapsedRef.current=time;setElapsed(time);let missed=false;
   const next=live.current.map(n=>{if(!n.judged&&n.time<time-.18){missed=true;return {...n,judged:'miss' as const};}return n;});
   if(missed){live.current=next;setNotes(next);comboRef.current=0;setCombo(0);setFeedback('MISS');}
   if(time>=19){setDone(true);stop();finish.current(scoreRef.current);return;}frame=requestAnimationFrame(tick);
  };frame=requestAnimationFrame(tick);const pause=()=>{if(document.hidden)stop();};document.addEventListener('visibilitychange',pause);
  return()=>{cancelAnimationFrame(frame);document.removeEventListener('visibilitychange',pause);};
 },[running]);
 const hit=(lane:number)=>{if(!running)return;const result=judgeNote(live.current,lane,clock());live.current=result.notes;setNotes(result.notes);scoreRef.current+=result.points;setScore(scoreRef.current);comboRef.current=result.points?comboRef.current+1:0;setCombo(comboRef.current);setFeedback(result.judgement);};
 const hits=notes.filter(n=>n.judged==='perfect'||n.judged==='good').length;
 return <div><div className="arcade-score"><strong>♫ NEON GROOVE · 120 BPM</strong><span>{score}점 · {combo} COMBO</span></div>
  <div className="rhythm-field" ref={field} tabIndex={0} role="group" aria-label="음악 리듬 게임. D F J K 키로 각 레인의 노트를 맞추세요." onKeyDown={e=>{const lane=['d','f','j','k'].indexOf(e.key.toLowerCase());if(lane>=0){e.preventDefault();if(!e.repeat)hit(lane);}}}>
   <div className="rhythm-lanes">{[0,1,2,3].map(lane=><div className="rhythm-lane" key={lane}><span>{['D','F','J','K'][lane]}</span></div>)}</div>
   {notes.filter(n=>!n.judged&&n.time-elapsed<2&&n.time-elapsed>-.2).map(n=><div key={n.time} className={'rhythm-note lane-'+n.lane} style={{left:n.lane*25+2+'%',top:(78.2-(n.time-elapsed)*38)+'%'}}/>)}
   <div className="rhythm-hit-line"/><strong className="rhythm-judgement">{running?feedback:''}</strong>
   {!running&&<div className="arcade-overlay"><h3>{done?'연주 완료!':'음악 리듬 챌린지'}</h3><p>{done?hits+' / 32 노트 적중 · '+score+'점':'4개 레인 · D F J K · 터치 지원'}</p><button onClick={start}>{done?'다시 연주':elapsed>0?'이어하기':'리듬 시작'}</button></div>}
  </div>
  <div className="rhythm-buttons">{['D','F','J','K'].map((key,lane)=><button key={key} disabled={!running} onPointerDown={e=>{e.preventDefault();hit(lane);}} onClick={e=>{if(e.detail===0)hit(lane);}} aria-label={(lane+1)+'번 레인 '+key}>{key}</button>)}</div>
  <div className="arcade-score"><span>진행 {Math.min(19,elapsed).toFixed(1)} / 19초 · 적중 {hits}/32</span><button disabled={!running} onClick={stop}>일시정지</button></div>
  <p className="arcade-help">판정선에 노트가 닿을 때 D·F·J·K 또는 해당 터치 버튼을 누르세요. PERFECT ±75ms / GOOD ±180ms. {muted?'현재 음소거 상태입니다. 상단 소리 버튼으로 켤 수 있습니다.':'직접 만든 신디사이저 멜로디와 박자를 따라 연주하세요.'}</p>
 </div>;
}
