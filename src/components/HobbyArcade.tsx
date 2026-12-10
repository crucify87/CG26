import {LifeCharacter} from './LifeCharacter';
import { useEffect, useRef, useState } from 'react';
import { useVoxera } from '../context/VoxeraContext';
import { judgeNote, makeChart } from '../utils/hobbyGames';
import { SPORTS } from '../utils/sportsSimulation';
import { SportsGame } from './SportsGame';
import type { Sport } from '../utils/sportsSimulation';
import './hobby-arcade.css';
import './rhythm-feedback.css';

export function HobbyArcade(){
 const {enjoyHobby,state}=useVoxera();
 const [mode,setMode]=useState<Sport|'rhythm'>('soccer');
 const [reward,setReward]=useState('');
 return <section className="hobby-arcade" aria-label="직접 플레이하는 취미 게임">
  <div className="arcade-heading"><span>HOBBY ARCADE</span><h2>직접 즐기는 스포츠 & 리듬</h2><p>종목마다 다른 움직임과 경기 규칙 · 스포츠 60초 / 음악 120 BPM</p></div>
  <div className="arcade-tabs" aria-label="취미 게임 선택">{([...Object.keys(SPORTS),'rhythm'] as (Sport|'rhythm')[]).map(id=><button type="button" key={id} aria-pressed={mode===id} onClick={()=>{setMode(id);setReward('');}}>{id==='rhythm'?'♫ 음악 리듬':SPORTS[id].name}</button>)}</div>
  {mode==='rhythm'?<RhythmGame key={mode} muted={state.muted} onFinish={score=>{if(score>0){enjoyHobby(15,5);setReward('리듬 완주! 창의력 +15 · 컨디션 +5');}else setReward('다음에는 노트를 맞혀보세요!');}}/>:<SportsGame key={mode} sport={mode} onFinish={score=>{if(score>0){enjoyHobby(4,15);setReward('운동 완료! 창의력 +4 · 컨디션 +15');}else setReward('다시 도전해서 첫 득점을 올려보세요!');}}/>}
  <p className="arcade-reward" role="status">{reward||'점수를 얻고 경기를 끝내면 취미 능력치가 올라갑니다. 복지 포인트와 별개입니다.'}</p>
 </section>;
}

function RhythmGame({muted,onFinish}:{muted:boolean;onFinish:(score:number)=>void}){
 const {profile}=useVoxera();
 const [notes,setNotes]=useState(makeChart);const live=useRef(notes);const [elapsed,setElapsed]=useState(0);const elapsedRef=useRef(0);const [running,setRunning]=useState(false);const [done,setDone]=useState(false);
 const [score,setScore]=useState(0);const scoreRef=useRef(0);const [combo,setCombo]=useState(0);const comboRef=useRef(0);const [feedback,setFeedback]=useState('노트가 판정선에 닿으면 같은 레인을 누르세요.');
 const [flashes,setFlashes]=useState<Record<number,{judgement:string;at:number;id:number}>>({});const flashId=useRef(0);
 const field=useRef<HTMLDivElement>(null);const audio=useRef<AudioContext|null>(null);const master=useRef<GainNode|null>(null);const audioOffset=useRef(0);const origin=useRef(0);const finish=useRef(onFinish);finish.current=onFinish;
 const clock=()=>audio.current?audio.current.currentTime+audioOffset.current:performance.now()/1000-origin.current;
 const stop=()=>{setFlashes({});setRunning(false);void audio.current?.close().catch(()=>{});audio.current=null;};
 useEffect(()=>{if(master.current)master.current.gain.value=muted?0:1;},[muted]);
 useEffect(()=>()=>{void audio.current?.close().catch(()=>{});},[]);
 const start=()=>{
  setFlashes({});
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
  if(!running)return;let frame=0;let lastPaint=0;
  const tick=()=>{const time=clock();elapsedRef.current=time;if(time-lastPaint>=1/60){setElapsed(time);lastPaint=time;}let missed=false;
   const next=live.current.map(n=>{if(!n.judged&&n.time<time-.18){missed=true;return {...n,judged:'miss' as const};}return n;});
   if(missed){live.current=next;setNotes(next);comboRef.current=0;setCombo(0);setFeedback('MISS');}
   if(time>=19){setDone(true);stop();finish.current(scoreRef.current);return;}frame=requestAnimationFrame(tick);
  };frame=requestAnimationFrame(tick);const pause=()=>{if(document.hidden)stop();};document.addEventListener('visibilitychange',pause);
  return()=>{cancelAnimationFrame(frame);document.removeEventListener('visibilitychange',pause);};
 },[running]);
 const hit=(lane:number)=>{if(!running)return;const at=clock();const result=judgeNote(live.current,lane,at);setFlashes(previous=>({...previous,[lane]:{judgement:result.judgement,at,id:++flashId.current}}));live.current=result.notes;setNotes(result.notes);scoreRef.current+=result.points;setScore(scoreRef.current);comboRef.current=result.points?comboRef.current+1:0;setCombo(comboRef.current);setFeedback(result.judgement);};
 const hits=notes.filter(n=>n.judged==='perfect'||n.judged==='good').length;
 return <div><div className="rhythm-character"><LifeCharacter pose={running?'dance':'idle'} name={profile.name}/><div><strong>{profile.name}의 리듬 스테이지</strong><p>{running?'박자에 맞춰 함께 움직여요!':'내 캐릭터와 함께 연주해요.'}</p></div></div><div className="arcade-score"><strong>♫ NEON GROOVE · 120 BPM</strong><span>{score}점 · {combo} COMBO</span></div>
  <div className="rhythm-field" ref={field} tabIndex={0} role="group" aria-label="음악 리듬 게임. A S D F 키로 각 레인의 노트를 맞추세요." onKeyDown={e=>{const lane=['a','s','d','f'].indexOf(e.key.toLowerCase());if(lane>=0){e.preventDefault();if(!e.repeat)hit(lane);}}}>
   <div className="rhythm-lanes">{[0,1,2,3].map(lane=><div className="rhythm-lane" key={lane}><span>{['A','S','D','F'][lane]}</span></div>)}</div>
   {notes.filter(n=>!n.judged&&n.time-elapsed<2&&n.time-elapsed>-.2).map(n=><div key={n.time} className={'rhythm-note lane-'+n.lane} style={{left:n.lane*25+2+'%',top:`calc(${80-(n.time-elapsed)*38}% - 6px)`}}/>)}
   <div className="rhythm-hit-line"/>
   <div className="rhythm-receptors" aria-hidden="true">{['A','S','D','F'].map((letter,lane)=><span key={letter} className={'rhythm-receptor lane-color-'+lane}>{letter}</span>)}</div>
   {Object.entries(flashes).filter(([,flash])=>running&&elapsed-flash.at<.45).map(([lane,flash])=><div key={flash.id} data-judgement={flash.judgement} className="rhythm-hit-fx" style={{left:Number(lane)*25+'%'}} aria-hidden="true"><i className="rhythm-lane-flash"/><i className="rhythm-hit-ring"/>{flash.judgement!=='MISS'&&<><i className="rhythm-hit-spark spark-left"/><i className="rhythm-hit-spark spark-right"/></>}<span>{flash.judgement}</span></div>)}
   <strong key={flashId.current} className="rhythm-judgement" data-judgement={feedback}>{running?feedback:''}</strong>
   {!running&&<div className="arcade-overlay"><h3>{done?'연주 완료!':'음악 리듬 챌린지'}</h3><p>{done?hits+' / 32 노트 적중 · '+score+'점':'4개 레인 · A S D F · 터치 지원'}</p><button onClick={start}>{done?'다시 연주':elapsed>0?'이어하기':'리듬 시작'}</button></div>}
  </div>
  <div className="rhythm-buttons">{['A','S','D','F'].map((key,lane)=><button key={key} data-judgement={running&&flashes[lane]&&elapsed-flashes[lane].at<.45?flashes[lane].judgement:undefined} disabled={!running} onPointerDown={e=>{e.preventDefault();hit(lane);}} onClick={e=>{if(e.detail===0)hit(lane);}} aria-label={(lane+1)+'번 레인 '+key}><span>{key}</span>{running&&flashes[lane]&&elapsed-flashes[lane].at<.45&&<i key={flashes[lane].id} className="rhythm-key-glow" aria-hidden="true"/>}</button>)}</div>
  <div className="arcade-score"><span>진행 {Math.min(19,elapsed).toFixed(1)} / 19초 · 적중 {hits}/32</span><button disabled={!running} onClick={stop}>일시정지</button></div>
  <p className="arcade-help">판정선에 노트가 닿을 때 A·S·D·F 또는 해당 터치 버튼을 누르세요. PERFECT ±75ms / GOOD ±180ms. {muted?'현재 음소거 상태입니다. 상단 소리 버튼으로 켤 수 있습니다.':'직접 만든 신디사이저 멜로디와 박자를 따라 연주하세요.'}</p>
 </div>;
}
