import {useEffect,useRef,useState} from 'react';
import {useVoxera} from '../context/VoxeraContext';
import './hunter-progress.css';
export function HunterProgress({showStats=true}:{showStats?:boolean}){
 const {hunterProgress:p,hunterStats:s}=useVoxera();const previous=useRef(p.level);const [leveled,setLeveled]=useState(false);
 useEffect(()=>{if(p.level>previous.current){setLeveled(true);const timer=setTimeout(()=>setLeveled(false),3500);previous.current=p.level;return()=>clearTimeout(timer);}previous.current=p.level;},[p.level]);
 return <div className="hunter-progress" aria-label="캐릭터 성장 정보">
  <div className="hunter-progress-heading"><strong>캐릭터 Lv.{p.level.toLocaleString()}</strong><span role="status">{leveled?'LEVEL UP! 능력치가 상승했습니다.':'던전과 별개로 계속 성장합니다'}</span></div>
  <div className="hunter-xp-label"><span>EXP {p.xpInLevel.toLocaleString()} / {p.xpToNext.toLocaleString()}</span><small>다음 레벨까지 {p.remaining.toLocaleString()} EXP</small></div>
  <div className="hunter-xp-track" role="progressbar" aria-label="캐릭터 경험치" aria-valuenow={p.xpInLevel} aria-valuemin={0} aria-valuemax={p.xpToNext}><i style={{width:p.percent+'%'}}/></div>
  {showStats&&<div className="hunter-live-stats"><span>공격력<b>{s.atk.toLocaleString()}</b></span><span>방어력<b>{s.def.toLocaleString()}</b></span><span>치명타<b>{s.crit}%</b></span><span>최대 HP<b>{s.maxHp.toLocaleString()}</b></span><span>최대 MP<b>{s.maxMp.toLocaleString()}</b></span></div>}
  <p>레벨업: 공격 +3 · 방어 +1 · HP +12 · MP +4 · 레벨업 5회마다 치명타 +1% (최대 75%)</p>
 </div>;
}
