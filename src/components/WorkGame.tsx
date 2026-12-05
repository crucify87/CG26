import {useRef,useState} from 'react';
import {ArrowDown,ArrowUp,ArrowLeft,ArrowRight,ClipboardList,Monitor,PackageCheck} from 'lucide-react';
import {WORK_JOBS,WORK_STATIONS,createWork,nearWork,moveWorker,interactWork,answerWork} from '../utils/workGame';
import type {WorkSession} from '../utils/workGame';
import './work-game.css';
export function WorkGame({unlocked,onComplete}:{unlocked:boolean;onComplete:(reward:number,title:string)=>void}){
 const [job,setJob]=useState(0);const [session,setSession]=useState<WorkSession|null>(null);const live=useRef<WorkSession|null>(null);const paid=useRef(false);const field=useRef<HTMLDivElement>(null);
 const definition=WORK_JOBS[job];
 const update=(next:WorkSession)=>{live.current=next;setSession(next);if(next.stage==='complete'&&!paid.current){paid.current=true;onComplete(definition.reward,definition.title);}};
 const start=()=>{paid.current=false;update(createWork());field.current?.focus({preventScroll:true});};
 const move=(dx:number,dy:number)=>{if(live.current)update(moveWorker(live.current,dx,dy));};
 const interact=()=>{if(live.current)update(interactWork(live.current));};
 const currentTask=session?.stage==='task'?definition.tasks[session.solved]:null;
 return <section className="work-game" aria-label="캐릭터 직업 체험">
 <h2>캐릭터와 함께 일하기</h2><p>① 의뢰 받기 → ② 작업 3개 완성 → ③ 납품하면 게임 골드 획득</p>
 <div className="work-jobs">{WORK_JOBS.map((j,i)=><button key={j.id} disabled={!!session&&session.stage!=='complete'||i===2&&!unlocked} aria-pressed={job===i} onClick={()=>{setJob(i);setSession(null);live.current=null;}}><strong>{j.title}</strong><small>{i===2&&!unlocked?'스페셜 업적 해금 필요':'완료 보상 '+j.reward+' G'}</small></button>)}</div>
 <div className="work-map" ref={field} tabIndex={0} role="group" aria-label="작업실. 방향키 또는 WASD 이동, E 작업" onKeyDown={e=>{if(e.altKey||e.ctrlKey||e.metaKey)return;const key=e.key.toLowerCase();const keys:Record<string,[number,number]>={arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0]};if(keys[key]){e.preventDefault();move(...keys[key]);}else if(key==='e'&&!e.repeat){e.preventDefault();interact();}}}>
 <div className="work-room-window" aria-hidden="true"/>
 {(['brief','task','deliver'] as const).map((id,i)=>{const pos=WORK_STATIONS[id];const Icon=[ClipboardList,Monitor,PackageCheck][i];return <div key={id} className={'work-station '+(session?.stage===id?'is-target':'')} style={{left:(pos.x+.5)/7*100+'%',top:(pos.y+.5)/5*100+'%'}}><Icon size={28}/><span>{i+1} {['의뢰 데스크','작업대','납품함'][i]}</span>{session?.stage===id&&<b>▼ 목표</b>}</div>;})}
 <div className={'work-character '+(session?.stage==='task'&&nearWork(session)?'is-working':'')} style={{left:((session?.x??1)+.5)/7*100+'%',top:((session?.y??3)+.5)/5*100+'%'}} role="img" aria-label={'내 캐릭터 위치 '+(session?.x??1)+','+(session?.y??3)}><svg viewBox="0 0 60 85" aria-hidden="true"><ellipse cx="30" cy="80" rx="20" ry="4" fill="#17253933"/><g className="worker-body"><path d="M20 60v17M40 60v17" stroke="#53679b" strokeWidth="8" strokeLinecap="round"/><path d="M18 45h24v20H18z" fill="#768ee6"/><path className="worker-hand" d="M18 49L9 59M42 49l9 10" stroke="#f2dfcb" strokeWidth="7" strokeLinecap="round"/><ellipse cx="21" cy="17" rx="6" ry="14" fill="#f5e8da"/><ellipse cx="39" cy="17" rx="6" ry="14" fill="#f5e8da"/><ellipse cx="30" cy="34" rx="21" ry="18" fill="#f5e8da"/><circle cx="23" cy="32" r="2.3" fill="#384155"/><circle cx="37" cy="32" r="2.3" fill="#384155"/><path d="M27 40q3 3 6 0" stroke="#986b64" fill="none" strokeWidth="2"/></g></svg><small>{session?.stage==='complete'?'납품 완료!':session?.stage==='task'&&nearWork(session)?definition.tool:'나'}</small></div>
 </div>
 {!session?<button className="work-primary" onClick={start}>의뢰 시작 · {definition.title}</button>:<>
 <ol className="work-steps" aria-label="작업 진행">{['의뢰 받기','작업 '+session.solved+'/3','납품'].map((label,i)=><li key={i} className={(['brief','task','deliver','complete'].indexOf(session.stage)>=i?'is-active':'')}>{label}</li>)}</ol>
 <p className="work-message" role="status">{session.message}</p>
 {session.stage!=='complete'&&<><div className="work-controls"><div className="work-movement" aria-label="작업실 이동">{[{label:'왼쪽',dx:-1,dy:0,Icon:ArrowLeft},{label:'위쪽',dx:0,dy:-1,Icon:ArrowUp},{label:'아래쪽',dx:0,dy:1,Icon:ArrowDown},{label:'오른쪽',dx:1,dy:0,Icon:ArrowRight}].map(({label,dx,dy,Icon})=><button key={label} onClick={()=>move(dx,dy)} aria-label={label+' 한 칸 이동'}><Icon size={18}/></button>)}</div><button className="work-primary" onClick={interact} disabled={!nearWork(session)}>{session.stage==='brief'?'의뢰 받기':session.stage==='deliver'?'완성품 납품':'작업 확인'} · E</button></div>
 {currentTask&&nearWork(session)&&<div className="work-task"><span>{definition.tool} · {session.solved+1}/3</span><h3>{currentTask.request}</h3>{currentTask.choices.map((choice,i)=><button key={choice} onClick={()=>{if(live.current)update(answerWork(live.current,job,i));}}>{choice}</button>)}</div>}
 <button className="work-cancel" onClick={()=>{live.current=null;setSession(null);}}>의뢰 취소 · 보상 없이 돌아가기</button></>}
 {session.stage==='complete'&&<div className="work-result"><strong>+{definition.reward} G · 게임 포인트에 적립</strong><button className="work-primary" onClick={start}>새 의뢰 시작</button></div>}
 </>}
 <p className="work-caption">PC: 작업실을 누른 뒤 방향키/WASD · E 작업 / 모바일: 방향 버튼과 작업 버튼<br/>게임 속 직업 체험입니다. 실제 사내 성과와 복지 포인트에는 반영되지 않습니다.</p>
 </section>;
}
