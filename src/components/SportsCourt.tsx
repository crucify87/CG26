import {LifeCharacter} from './LifeCharacter';
import {AnimalAthlete} from './AnimalAthlete';
import {ANIMAL_ROSTER,sportsAnimalPose} from '../utils/sportsCharacterMotion';
import {useId,useRef} from 'react';
import type {Point,SportsState} from '../utils/sportsSimulation';
import {BASEBALL_ZONE,inStrikeZone} from '../utils/sportsSimulation';

function BaseballBat({game:s}:{game:SportsState}){
 const age=s.time-s.actionAt;
 const progress=Math.max(0,Math.min(1,age/.48));
 const aiming=Math.atan2(s.player.y-86,s.player.x-67)*180/Math.PI;
 const swinging=age>=0&&age<.48;
 const angle=swinging?aiming-90+Math.sin(progress*Math.PI/2)*175:-65+Math.sin(s.time*3)*2;
 return <g transform={`translate(67 86) rotate(${angle})`}>
  {swinging&&<path d="M8-9Q23-8 22 5" fill="none" stroke="#fff0bf" strokeWidth="2.7" opacity={(1-progress)*.5}/>}
  <path d="M0-.65L6-.8Q9-1.8 13-1.8H20Q22 0 20 1.8H13Q9 1.8 6 .8L0 .65Z" fill="#c99657" stroke="#694626" strokeWidth=".35"/>
  <path d="M8-.7L19-.9" fill="none" stroke="#ffe3ad" strokeWidth=".45"/>
  <path d="M0 0H6" stroke="#403848" strokeWidth="1.5"/>
  {[1,2,3,4,5].map(x=><path key={x} d={`M${x}-.6l.5 1.2`} stroke="#d6c5ac" strokeWidth=".22"/>)}
  <ellipse rx=".6" ry="1.2" fill="#78512f"/>
  <ellipse cx="3" rx="1.1" ry="1" fill="#eee0ca"/>
  <ellipse cx="5" rx="1.1" ry="1" fill="#eee0ca"/>
 </g>;
}

function Athlete({at,number,time,action=false,sport,opponent=false,batting=false,personal=false,facing=1,preparing=false,running=false,phase,phaseAge,keeper=false}:{at:Point;color:string;number:string;time:number;moving?:boolean;action?:boolean;sport:string;opponent?:boolean;batting?:boolean;personal?:boolean;facing?:number;preparing?:boolean;running?:boolean;phase?:string;phaseAge?:number;keeper?:boolean}){
 const previous=useRef({x:at.x,y:at.y,time,facing:1,moving:false});
 if(previous.current.time!==time){const dx=at.x-previous.current.x,dy=at.y-previous.current.y;previous.current={x:at.x,y:at.y,time,facing:Math.abs(dx)>.005?(dx>0?1:-1):previous.current.facing,moving:Math.hypot(dx,dy)>.005};}
 const moving=running&&previous.current.moving;
 const pose=sportsAnimalPose({running,moved:moving,sport,phase,phaseAge,action,keeper});
 const animal=ANIMAL_ROSTER[Math.abs(Number(number)||0)%ANIMAL_ROSTER.length];
 return <g transform={`translate(${at.x} ${at.y})`}>
  <ellipse cy="3" rx="4.5" ry="1.8" fill="#07192940"/>
  <foreignObject x="-7" y="-11" width="14" height="14">{personal?<LifeCharacter key={action?'action':preparing?'prepare':'rest'} facing={facing} pose={action?(sport==='soccer'?'kick':sport==='basketball'?'throw':'swing'):preparing?'prepare':moving?'walk':'idle'}/>:<AnimalAthlete kind={animal} pose={pose} facing={previous.current.facing}/>}</foreignObject>
  {sport==='tennis'&&<g transform={`rotate(${action?-85:opponent?-20:15} 4 -3)`}><path d="M4-2l3-4" stroke="#e4e8ed" strokeWidth=".8"/><ellipse cx="9" cy="-9" rx="2.5" ry="3.8" fill="#c7e56e33" stroke="#c7e56e" strokeWidth=".8"/><path d="M7-11h4M7-9h4M7-7h4M8-12v6M10-12v6" stroke="#eaf0be" strokeWidth=".15"/></g>}
 </g>;
}

export function SportsCourt({game:s,moving,running=true}:{game:SportsState;moving:boolean;running?:boolean}){
 const id=useId().replace(/:/g,'');const soccer=s.sport==='soccer',basket=s.sport==='basketball',base=s.sport==='baseball',tennis=s.sport==='tennis';
 const previous=useRef({x:s.player.x,y:s.player.y,time:s.time,facing:1,moving:false});
 if(previous.current.time!==s.time){const dx=s.player.x-previous.current.x,dy=s.player.y-previous.current.y;previous.current={x:s.player.x,y:s.player.y,time:s.time,facing:Math.abs(dx)>.005?(dx>0?1:-1):previous.current.facing,moving:Math.hypot(dx,dy)>.005};}
 const actualMoving=running&&moving&&previous.current.moving;const action=running&&s.time-s.actionAt<.48;
 return <svg viewBox="0 0 160 110" className={'detailed-sports-court court-'+s.sport} role="img" aria-label={{soccer:'여우와 곰 수비수, 곰 골키퍼가 있는 축구장',baseball:'고양이 투수와 다양한 동물 야수가 있는 야구장',basketball:'여우 수비수와 3점 라인이 있는 농구 코트',tennis:'곰 상대 선수와 네트가 있는 테니스 코트'}[s.sport]}>
  <defs><linearGradient id={id+'ground'} x2="0" y2="1"><stop stopColor={basket?'#c99865':tennis?'#4c8292':base?'#367852':'#356f4f'}/><stop offset="1" stopColor={basket?'#9d683e':tennis?'#315b78':base?'#1b563d':'#1d523e'}/></linearGradient><pattern id={id+'wood'} width="12" height="3" patternUnits="userSpaceOnUse"><path d="M0 0h12v3H0z" fill="none" stroke="#7f552b22" strokeWidth=".25"/></pattern><pattern id={id+'net'} width="2" height="2" patternUnits="userSpaceOnUse"><path d="M0 0h2v2H0z" stroke="#e3ecf699" fill="none" strokeWidth=".15"/></pattern></defs>
  <rect width="160" height="110" rx="3" fill="#182d40"/>
  {[0,1,2].map(row=><g key={row}>{Array.from({length:32},(_,i)=><rect key={i} x={2+i*5} y={1+row*1.7} width="3" height="1" rx=".4" fill={['#7e9ca8','#d7ac6a','#6e8ba0','#b67b8d'][(i+row)%4]} opacity=".65"/>)}</g>)}
  <rect x="7" y="7" width="146" height="96" rx="2" fill={`url(#${id}ground)`}/>
  {soccer&&<>
   {[0,1,2,3,4,5,6].map(i=><rect key={i} x="9" y={9+i*13} width="142" height="6.5" fill="#ffffff05"/>)}
   <g fill="none" stroke="#e2eed4bd" strokeWidth=".45"><path d="M12 10h136v90H12z M12 66h136"/><circle cx="80" cy="66" r="12"/><path d="M40 10v24h80V10M62 10v10h36V10M63 34a19 19 0 0 0 34 0"/><circle cx="80" cy="27" r=".7" fill="white"/></g>
   <path d="M54 10V6h52v4" fill={`url(#${id}net)`} stroke="white" strokeWidth="1"/><rect x="54" y="6" width="52" height="4" fill={`url(#${id}net)`}/>
   {s.phase==='possession'&&<><path d={`M${s.ball.x} ${s.ball.y}L${80+s.aim*24} 10`} stroke="#ffe19c" strokeDasharray="1 2" strokeWidth=".5" opacity=".65"/><circle cx={80+s.aim*24} cy="10" r="2" fill="none" stroke="#ffe19c" strokeWidth=".6"/></>}
   {s.defenders.map((p,i)=><Athlete key={i} at={p} color="#dc7265" number={String(i+4)} time={s.time} running={running} moving sport={s.sport}/>)}
   <Athlete at={s.opponent} color="#edbc66" number="1" time={s.time} running={running} moving={s.phase==='flight'} sport={s.sport} keeper/>
  </>}
  {basket&&<>
   <rect x="9" y="9" width="142" height="92" fill={`url(#${id}wood)`}/>
   <g fill="none" stroke="#fff2d8c7" strokeWidth=".55"><path d="M16 13h128v86H16z M16 96h128M64 13v30h32V13"/><path d="M64 43a16 16 0 0 0 32 0"/><circle cx="80" cy="43" r="16" strokeDasharray="1.2 1"/><path d="M34 13v10a46 46 0 0 0 92 0V13"/></g>
   <path d="M67 17h26v2H67z" fill="#f1f4f8"/><path d="M72 20l2 9h12l2-9" fill={`url(#${id}net)`} stroke="#f1f4f8" strokeWidth=".45"/><ellipse cx="80" cy="23" rx="5" ry="1.4" fill="none" stroke="#e85b35" strokeWidth="1"/>
   <text x="80" y="91" textAnchor="middle" fill="#fff2d847" fontSize="6" fontWeight="800" letterSpacing="2">CG26 COURT</text>
   <Athlete at={s.opponent} color="#dc7265" number="24" time={s.time} running={running} moving sport={s.sport}/>
   {s.phase==='possession'&&<path d={`M${s.player.x} ${s.player.y}L80 23`} stroke="#fff6" strokeWidth=".3" strokeDasharray="1 2"/>}
  </>}
  {base&&<>
   <path d="M80 94L15 33Q80-14 145 33z" fill="#3e8a60" stroke="#eadab899" strokeWidth="1"/>
   <path d="M80 94L45 59 80 24l35 35z" fill="#bd936a"/><path d="M80 86L53 59l27-27 27 27z" fill="#397858"/>
   <path d="M80 94L15 33M80 94l65-61" stroke="#f7e8d8" strokeWidth=".55"/>
   {[{x:80,y:31},{x:53,y:59},{x:107,y:59}].map((p,i)=><rect key={i} x={p.x-1.5} y={p.y-1.5} width="3" height="3" fill="white" transform={`rotate(45 ${p.x} ${p.y})`}/>)}
   <ellipse cx="80" cy="43" rx="6" ry="3" fill="#b78b63"/><path d="M77 88h6v3l-3 2-3-2z" fill="white"/>
   <rect x={BASEBALL_ZONE.left} y={BASEBALL_ZONE.top} width={BASEBALL_ZONE.right-BASEBALL_ZONE.left} height={BASEBALL_ZONE.bottom-BASEBALL_ZONE.top} fill="#16354d50" stroke="#fff4bf" strokeWidth=".55"/>
   {[1,2].map(i=><g key={i} stroke="#fff4bf88" strokeWidth=".22">
    <path d={`M${BASEBALL_ZONE.left+i*(BASEBALL_ZONE.right-BASEBALL_ZONE.left)/3} ${BASEBALL_ZONE.top}V${BASEBALL_ZONE.bottom}`}/>
    <path d={`M${BASEBALL_ZONE.left} ${BASEBALL_ZONE.top+i*(BASEBALL_ZONE.bottom-BASEBALL_ZONE.top)/3}H${BASEBALL_ZONE.right}`}/>
   </g>)}
   {s.phase==='reset'&&['BALL','WALK','STRIKE','STRIKE OUT'].includes(s.event)&&<circle cx={s.target.x} cy={s.target.y} r="1.8" fill="none" stroke={inStrikeZone(s.target)?'#ffb895':'#96daff'} strokeWidth=".6"/>}
   <g stroke="#f5d58e" strokeWidth=".5"><path d={`M${s.player.x-3} ${s.player.y}h6M${s.player.x} ${s.player.y-3}v6`}/><circle cx={s.player.x} cy={s.player.y} r="4" fill="#ffda7b22"/></g>
   <Athlete at={{x:80,y:43}} color="#dc7265" number="18" time={s.time} running={running} action={s.phase==='pitch'} phase={s.phase} phaseAge={s.time-s.phaseAt} sport="baseball" opponent/>
   <Athlete at={{x:63,y:89}} color="#729cff" number="26" time={s.time} running={running} action={action} sport="baseball" batting personal/>
   <BaseballBat game={s}/>
   {[{x:36,y:32},{x:80,y:16},{x:124,y:32},{x:47,y:63},{x:112,y:63}].map((p,i)=><Athlete key={i} at={p} color="#dc7265" number={String(i+3)} time={s.time} running={running} sport="baseball"/>)}
  </>}
  {tennis&&<>
   <rect x="36" y="10" width="88" height="90" fill="#326c86"/>
   <g fill="none" stroke="#e1f1f4cc" strokeWidth=".5"><path d="M36 12h88v86H36z M44 12v86M116 12v86M44 35h72M44 72h72M80 35v37M36 54h88"/></g>
   <path d="M34 53h92v3H34z" fill={`url(#${id}net)`} stroke="#d7e5e9" strokeWidth=".5"/><path d="M33 51v6M127 51v6" stroke="#1e3546" strokeWidth="1.5"/>
   <text x="80" y="106" textAnchor="middle" fill="#d9eef555" fontSize="3" letterSpacing="1.2">CG26 TENNIS CLUB</text>
   <Athlete at={s.opponent} color="#edbc66" number="1" time={s.time} running={running} moving sport="tennis" action={s.ball.vy>0&&s.ball.y<30} opponent/>
   {s.phase==='rally'&&s.ball.vy>0&&<ellipse cx={Math.max(44,Math.min(116,s.ball.x+s.ball.vx*(87-s.ball.y)/s.ball.vy))} cy="87" rx="4" ry="1.5" fill="none" stroke="#e7eea377" strokeDasharray="1 1" strokeWidth=".4"/>}
  </>}
  {!base&&<Athlete at={s.player} color="#729cff" number="26" time={s.time} running={running} moving={actualMoving} action={action} preparing={s.charging} facing={previous.current.facing} sport={s.sport} personal/>}
  {s.trail.map((p,i)=><circle key={i} cx={p.x} cy={p.y} r={Math.max(.2,1.4-i*.15)} fill={tennis?'#e9fb89':'#fff3c3'} opacity={(8-i)*.055}/>)}
  <ellipse cx={s.ball.x} cy={s.ball.y+.5} rx={1.6+s.ball.z*.03} ry=".7" fill="#10233366"/>
  <g transform={`translate(${s.ball.x} ${s.ball.y-s.ball.z}) rotate(${s.time*200})`}>
   <circle r={basket?2:1.35} fill={basket?'#efa850':tennis?'#d9f25e':'#fcf6e9'} stroke="#1d314d" strokeWidth=".25"/>
   {basket?<path d="M-2 0h4M0-2v4M-1.2-1.6q2 .8 2.4 3.2" stroke="#6d492e" strokeWidth=".2" fill="none"/>:base?<path d="M-.7-1q1 .7 0 2M.7-1q-1 .7 0 2" stroke="#cb7566" strokeWidth=".25" fill="none"/>:soccer?<path d="M0-1l1 .7-.4 1h-1.2l-.4-1z" fill="#25364d"/>:<path d="M-1-1q2 1 2 2" stroke="#ffffc9" strokeWidth=".35" fill="none"/>}
  </g>
 </svg>;
}
