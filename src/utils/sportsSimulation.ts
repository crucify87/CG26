export type Sport='soccer'|'baseball'|'basketball'|'tennis';
export type Point={x:number;y:number};
export type Ball=Point&{z:number;vx:number;vy:number};
export type SportsState={
 sport:Sport;time:number;duration:number;done:boolean;score:number;opponentScore:number;
 player:Point;opponent:Point;defenders:Point[];ball:Ball;trail:Point[];
 phase:'possession'|'flight'|'reset'|'windup'|'pitch'|'batted'|'rally';
 phaseAt:number;actionAt:number;charging:boolean;charge:number;aim:number;stamina:number;
 start:Point;target:Point;flightDuration:number;power:number;shotValue:number;
 attempts:number;made:number;rally:number;bestRally:number;pitchNumber:number;pitchSwung:boolean;strikes:number;balls:number;outs:number;hits:number;
 message:string;event:string;eventAt:number;
};
export const SPORTS={
 soccer:{name:'축구',action:'슛',subtitle:'수비 돌파 & 조준 슈팅',help:'방향키/WASD로 드리블 · 조준 방향 선택 · Space를 누르고 있다 놓아 슛 · Shift로 대시. 수비수를 피해 골문을 노리세요.'},
 baseball:{name:'야구',action:'스윙',subtitle:'구종 읽기 & 정교한 타격',help:'방향키/WASD로 타격 커서 이동 · 공이 표시된 타격 구역에 도착하면 Space로 스윙. 가운데는 스트라이크, 바깥은 볼입니다. 직구·커브·체인지업을 구별하세요. 3아웃이면 종료됩니다.'},
 basketball:{name:'농구',action:'슛',subtitle:'드리블 & 거리별 릴리스',help:'방향키/WASD로 슈팅 위치 이동 · Space를 누르고 초록 영역에서 놓으면 슛. 3점 라인 밖에서는 3점! 수비수와 거리를 벌리세요.'},
 tennis:{name:'테니스',action:'리턴',subtitle:'상대 AI와 코스 공략',help:'방향키/WASD로 이동 · 공이 가까이 왔을 때 Space로 리턴 · 조준 방향으로 좌우 코스 공략 · Shift로 대시. 15·30·40·듀스 규칙으로 한 게임을 겨룹니다.'},
} as const;
// One source of truth for the overlay, the batting cursor and called pitches.
export const BASEBALL_ZONE={left:67,right:93,strikeLeft:70,strikeRight:90,top:79,bottom:92,plateY:91,contactY:86} as const;
export function baseballPitchCall(point:Point):'STRIKE'|'BALL'|null{
 const z=BASEBALL_ZONE;
 if(point.y<z.plateY||point.y>z.bottom)return null;
 return point.x>=z.strikeLeft&&point.x<=z.strikeRight?'STRIKE':'BALL';
}
export function baseballBatAngle(age:number){
 // Load, accelerate through contact, follow through, and ease back to the ready stance.
 const frames=[[0,-32],[.055,-62],[.19,112],[.40,145],[.72,-32]];
 if(age<0||age>=.72)return -32;
 for(let i=1;i<frames.length;i++)if(age<=frames[i][0]){
  const [a,x]=frames[i-1],[b,y]=frames[i];const t=(age-a)/(b-a);const u=t*t*(3-2*t);return x+(y-x)*u;
 }
 return -32;
}
export const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n));
const dist=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y);
const toward=(a:Point,b:Point,speed:number,dt:number):Point=>{const d=dist(a,b);const k=d?Math.min(1,speed*dt/d):0;return {x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k};};
const ballAt=(x:number,y:number):Ball=>({x,y,z:0,vx:0,vy:0});
export function createSports(sport:Sport):SportsState{
 const player={x:80,y:sport==='baseball'?86:82};
 return {sport,time:0,duration:60,done:false,score:0,opponentScore:0,player,opponent:{x:80,y:sport==='basketball'?64:17},defenders:[{x:62,y:47},{x:98,y:35}],
  ball:ballAt(80,sport==='baseball'?43:sport==='tennis'?22:78),trail:[],phase:sport==='baseball'?'windup':sport==='tennis'?'reset':'possession',phaseAt:0,actionAt:-10,
  charging:false,charge:0,aim:0,stamina:100,start:player,target:{x:80,y:10},flightDuration:1,power:0,shotValue:0,
  attempts:0,made:0,rally:0,bestRally:0,pitchNumber:0,pitchSwung:false,strikes:0,balls:0,outs:0,hits:0,
  message:sport==='tennis'?'상대 서브를 받아보세요.':sport==='baseball'?'투수의 와인드업을 지켜보세요.':'움직여 공간을 만들고 슛 버튼을 길게 눌렀다 놓으세요.',event:'',eventAt:-10};
}
export function idealCharge(s:SportsState){return s.sport==='basketball'?clamp(.38+dist(s.player,{x:80,y:23})*.005,.48,.86):.67;}
export function shotTolerance(s:SportsState){return s.sport==='basketball'?Math.max(.035,.105-dist(s.player,{x:80,y:23})*.00065-(dist(s.player,s.opponent)<13?.025:0)):.16;}
export function setSportsAim(s:SportsState,aim:number):SportsState{return s.done?s:{...s,aim:clamp(aim,-1,1)};}
function event(s:SportsState,message:string,label:string):SportsState{return {...s,message,event:label,eventAt:s.time};}
function resetPlay(s:SportsState,message:string,label:string):SportsState{return event({...s,phase:'reset',phaseAt:s.time,charging:false,charge:0},message,label);}
function baseballStrike(s:SportsState,message:string):SportsState{
 const out=s.strikes>=2;return resetPlay({...s,strikes:out?0:s.strikes+1,outs:s.outs+Number(out),balls:out?0:s.balls},out?'삼진 아웃! 다음 타자를 준비하세요.':message,out?'STRIKE OUT':'STRIKE');
}
function tennisPoint(s:SportsState,own:boolean,message:string):SportsState{
 const next=resetPlay({...s,score:s.score+Number(own),opponentScore:s.opponentScore+Number(!own),rally:0},message,own?'POINT!':'상대 득점');
 if(Math.max(next.score,next.opponentScore)>=4&&Math.abs(next.score-next.opponentScore)>=2)return {...next,done:true,message:own?'게임 승리! 코트의 주인공입니다.':'게임 종료. 코스를 바꿔 다시 도전해보세요.'};
 return next;
}
export function tennisScore(score:number,other:number){if(score>=4&&score-other>=2)return 'GAME';if(score>=3&&other>=3)return score===other?'DEUCE':score>other?'AD':'40';return ['0','15','30','40'][Math.min(score,3)];}
export const pitchName=(s:SportsState)=>['직구','커브','체인지업'][s.pitchNumber%3];
export function sportsPress(s:SportsState):SportsState{
 if(s.done)return s;
 if(s.sport==='soccer'||s.sport==='basketball')return s.phase==='possession'&&!s.charging?{...s,charging:true,charge:0}:s;
 if(s.time-s.actionAt<.35)return s;
 if(s.sport==='baseball'){
  if(s.phase!=='pitch'||s.pitchSwung)return s;
  const next={...s,pitchSwung:true,attempts:s.attempts+1,actionAt:s.time};
  const z=BASEBALL_ZONE;const timing=Math.abs(s.ball.y-z.contactY);const contact=dist(s.ball,s.player);
  // A missed swing is queued; the count changes only when the pitch reaches the plate.
  if(s.ball.y<z.top||s.ball.y>z.plateY||s.ball.x<z.left||s.ball.x>z.right||contact>9)return {...next,message:'헛스윙! 공이 홈플레이트에 도달하면 판정합니다.'};
  const quality=clamp(1-timing/12-contact/18,0,1);
  const value=quality>.82?4:quality>.57?2:quality>.27?1:0;
  const label=value===4?'HOME RUN!':value===2?'2루타!':value===1?'안타!':'뜬공 아웃';
  const target={x:clamp(80+s.aim*55+(s.ball.x-s.player.x)*3,10,150),y:value===4?4:value===2?22:40};
  return event({...next,phase:'batted',phaseAt:s.time,start:{x:s.ball.x,y:s.ball.y},target,flightDuration:1.65,power:quality,score:s.score+value,made:s.made+Number(value>0),hits:s.hits+Number(value>0),outs:s.outs+Number(!value),strikes:0,balls:0},label+(value?' +'+value+'점':''),label);
 }
 if(s.phase!=='rally'||s.ball.vy<=0)return s;
 if(s.ball.y<70||s.ball.y>96||dist(s.ball,s.player)>13)return event({...s,actionAt:s.time},'라켓이 닿지 않았어요. 공 가까이 이동한 뒤 타이밍을 맞추세요.','헛스윙');
 const timing=clamp(1-Math.abs(s.ball.y-s.player.y)/15,.1,1);
 const targetX=clamp(80+s.aim*32+(s.ball.x-s.player.x)*.45,33,127);
 const speed=48+timing*20;const vy=-speed;
 return event({...s,actionAt:s.time,power:timing,ball:{...s.ball,vx:(targetX-s.ball.x)/Math.max(.3,(s.ball.y-17)/speed),vy,z:3},rally:s.rally+1,bestRally:Math.max(s.bestRally,s.rally+1),attempts:s.attempts+1},timing>.7?'정확한 리턴! 반대 코스를 노려보세요.':'리턴! 상대가 공을 쫓습니다.','RETURN');
}
export function sportsRelease(s:SportsState):SportsState{
 if(s.done||!s.charging||s.phase!=='possession')return s;
 const power=clamp(s.charge,.12,1);const next={...s,charging:false,charge:0,actionAt:s.time,phaseAt:s.time,phase:'flight' as const,attempts:s.attempts+1,power,start:{...s.ball},trail:[]};
 if(s.sport==='soccer'){
  const target={x:80+s.aim*24,y:9};const speed=45+power*95;const duration=Math.max(.2,dist(s.ball,target)/speed);
  return event({...next,target,flightDuration:duration,ball:{...s.ball,vx:(target.x-s.ball.x)/duration,vy:(9-s.ball.y)/duration}},power>.92?'강력한 슛! 너무 높을 수 있어요.':'슛! 골키퍼를 피해 골문을 노립니다.','SHOT');
 }
 const distance=dist(s.player,{x:80,y:23});const error=power-idealCharge(s);const tolerance=shotTolerance(s);
 const good=Math.abs(error)<=tolerance;
 const target={x:good?80:80+Math.sign(error)*(5+Math.abs(error)*28),y:23};
 return event({...next,target,flightDuration:.9+distance*.009,shotValue:distance>46?3:2},good?'좋은 릴리스! 공이 림을 향합니다.':'릴리스가 '+(error<0?'빨랐어요.':'늦었어요.'),good?'NICE RELEASE':'SHOT');
}
export function sportsTick(s:SportsState,dt:number,dx:number,dy:number,dash=false):SportsState{
 if(s.done)return s;
 // Substeps preserve collision checks and time at low frame rates.
 const total=clamp(dt,0,.25);let next=s;let remaining=total;
 while(remaining>0){const step=Math.min(remaining,1/120);next=stepSports(next,step,dx,dy,dash);remaining-=step;if(next.done)break;}
 return next;
}
function stepSports(s:SportsState,dt:number,dx:number,dy:number,dash:boolean):SportsState{
 const time=Math.min(s.duration,s.time+dt);const mag=Math.hypot(dx,dy)||1;
 const sprint=dash&&s.stamina>1&&!s.charging&&s.sport!=='baseball';const speed=(s.sport==='baseball'?20:s.sport==='tennis'?42:27)*(sprint?1.65:1)*(s.charging?.45:1);
 const bounds=s.sport==='baseball'?[68,92,79,92]:s.sport==='tennis'?[33,127,65,94]:[18,142,s.sport==='soccer'?25:35,92];
 let n:SportsState={...s,time,player:{x:clamp(s.player.x+dx/mag*speed*dt,bounds[0],bounds[1]),y:clamp(s.player.y+dy/mag*speed*dt,bounds[2],bounds[3])},ball:{...s.ball},opponent:{...s.opponent},defenders:s.defenders.map(p=>({...p})),charging:s.charging,charge:s.charging?clamp(s.charge+dt*.85,0,1):s.charge,stamina:clamp(s.stamina+(sprint?-28:16)*dt,0,100)};
 if(time>=s.duration||s.outs>=3)return {...n,done:true,charging:false,message:'경기 종료! 최종 '+s.score+'점'};
 const age=time-s.phaseAt;
 if(s.phase==='reset'){
  if(age<1){
   if(s.sport==='basketball'){n.ball.x+=s.ball.vx*dt;n.ball.y+=s.ball.vy*dt;n.ball.z=Math.abs(Math.sin(age*Math.PI*2))*(1-age)*5;}
   return n;
  }
  if(s.sport==='baseball')return {...n,phase:'windup',phaseAt:time,pitchNumber:s.pitchNumber+1,pitchSwung:false,ball:ballAt(80,43),trail:[]};
  if(s.sport==='tennis')return {...n,phase:'rally',phaseAt:time,ball:{x:80,y:22,z:2,vx:(s.opponentScore%2?1:-1)*15,vy:36},player:{x:80,y:86},opponent:{x:80,y:18},trail:[],message:'상대 서브! 공에 맞춰 이동하고 리턴하세요.'};
  return {...n,phase:'possession',phaseAt:time,player:{x:80,y:82},ball:ballAt(80,78),defenders:[{x:55,y:46},{x:108,y:36}],trail:[],message:'다시 공격합니다. 방향과 슛 강도를 조절하세요.'};
 }
 if(s.sport==='soccer'){
  const predicted=s.phase==='flight'?s.target.x:s.player.x;
  n.opponent=toward(s.opponent,{x:clamp(predicted,57,103),y:15},s.phase==='flight'?22:12,dt);
  n.defenders=s.defenders.map((p,i)=>toward(p,s.phase==='possession'?{x:s.player.x+(i?6:-6),y:s.player.y-9}:{x:s.ball.x,y:clamp(s.ball.y,28,65)},i?11:14,dt));
  if(s.phase==='possession'){
   n.ball={...ballAt(n.player.x,n.player.y-4),z:Math.abs(Math.sin(time*9))*.5};
   if(n.defenders.some(p=>dist(p,n.ball)<4.5))return resetPlay({...n,opponentScore:s.opponentScore+1},'수비수에게 공을 빼앗겼어요. 대시로 공간을 만들어보세요.','TACKLE');
  }else if(s.phase==='flight'){
   n.ball.x+=s.ball.vx*dt;n.ball.y+=s.ball.vy*dt;n.ball.z=Math.sin(Math.PI*clamp(age/s.flightDuration,0,1))*s.power*5;
   if(n.defenders.some(p=>dist(p,n.ball)<4&&n.ball.z<3))return resetPlay(n,'수비수에게 슛이 막혔습니다. 빈 공간을 노려보세요.','BLOCK');
   if(n.ball.y<=16&&s.ball.y>16&&Math.abs(n.ball.x-n.opponent.x)<(s.power<.35?10:5))return resetPlay(n,'골키퍼 선방! 반대쪽 코스를 노려보세요.','SAVE');
   if(age>=s.flightDuration){const goal=n.ball.x>=54&&n.ball.x<=106&&s.power<=.92;
    return resetPlay({...n,score:s.score+Number(goal),made:s.made+Number(goal)},goal?'골! 코스를 정확히 공략했습니다.':'크로스바 위로 벗어났습니다. 강도를 낮춰보세요.',goal?'GOAL!':'OVER');}
  }
 }else if(s.sport==='basketball'){
  n.opponent=toward(s.opponent,{x:n.player.x,y:n.player.y-9},13,dt);
  if(s.phase==='possession')n.ball={...ballAt(n.player.x+4,n.player.y),z:Math.abs(Math.sin(time*9))*5};
  if(s.phase==='flight'){
   const p=clamp(age/s.flightDuration,0,1);n.ball={...s.ball,x:s.start.x+(s.target.x-s.start.x)*p,y:s.start.y+(23-s.start.y)*p,z:Math.sin(p*Math.PI)*(22+dist(s.start,s.target)*.08)};
   if(p>=1){const made=Math.abs(s.target.x-80)<3;return resetPlay({...n,ball:{...n.ball,vx:made?0:Math.sign(s.target.x-80)*14,vy:made?9:14},score:s.score+(made?s.shotValue:0),made:s.made+Number(made)},made?(s.shotValue===3?'3점 슛 성공!':'2점 슛 성공!'):'림을 맞고 튕겨 나왔습니다. 거리별 초록 구간을 확인하세요.',made?'+'+s.shotValue+' POINTS':'RIM OUT');}
  }
 }else if(s.sport==='baseball'){
  const kind=s.pitchNumber%3;const duration=[1.12,1.48,1.8][kind];const targetX=80+Math.sin(s.pitchNumber*2.7)*13;
  if(s.phase==='windup'&&age>=.8)return {...n,phase:'pitch',phaseAt:time,start:{x:80,y:43},target:{x:targetX,y:BASEBALL_ZONE.plateY},flightDuration:duration,message:pitchName(s)+'! 공의 궤적과 타이밍을 읽으세요.'};
  if(s.phase==='pitch'){
   const p=clamp(age/s.flightDuration,0,1);n.ball={...s.ball,x:80+(s.target.x-80)*p+(kind===1?Math.sin(p*Math.PI)*9:0),y:43+(BASEBALL_ZONE.plateY-43)*p,z:1.2*Math.sin(Math.PI*p)};
   if(p>=1){const called=baseballPitchCall(n.ball);if(s.pitchSwung)return baseballStrike(n,'헛스윙 스트라이크! 공이 홈플레이트에 도달했습니다.');if(called==='BALL'){const walk=s.balls>=3;return resetPlay({...n,balls:walk?0:s.balls+1,strikes:walk?0:s.strikes,score:s.score+Number(walk)},walk?'볼넷! +1점':'볼! 바깥 공을 잘 골랐습니다.',walk?'WALK':'BALL');}if(called==='STRIKE')return baseballStrike(n,'스트라이크 구역을 통과했습니다.');}
  }
  if(s.phase==='batted'){
   const p=clamp(age/s.flightDuration,0,1);n.ball={...s.ball,x:s.start.x+(s.target.x-s.start.x)*p,y:s.start.y+(s.target.y-s.start.y)*p,z:Math.sin(p*Math.PI)*(12+s.power*22)};
   if(p>=1)return {...n,phase:'reset',phaseAt:time};
  }
 }else if(s.sport==='tennis'&&s.phase==='rally'){
  n.ball.x+=s.ball.vx*dt;n.ball.y+=s.ball.vy*dt;n.ball.z=1.5+Math.abs(Math.sin(n.ball.y/100*Math.PI*2))*4;
  if(s.ball.vy<0){if(s.ball.y>54&&n.ball.y<=54&&s.power<.3)return tennisPoint(n,false,'리턴이 네트에 걸렸습니다. 공을 몸 가까이에서 맞혀보세요.');n.opponent=toward(s.opponent,{x:clamp(s.ball.x+s.ball.vx*Math.max(0,(s.ball.y-18)/-s.ball.vy),39,121),y:18},26,dt);
   if(n.ball.x<44||n.ball.x>116)return tennisPoint(n,false,'사이드라인 밖입니다. 코스와 타격 위치를 조절하세요.');
   if(n.ball.y<=20){if(Math.abs(n.ball.x-n.opponent.x)>8)return tennisPoint(n,true,'위닝 샷! 상대가 공을 따라오지 못했습니다.');
    const targetX=clamp(80+(s.player.x<80?31:-31)+Math.sin(s.time)*5,40,120);const speed=38+Math.min(24,s.rally*3);
    n.ball={...n.ball,y:21,vy:speed,vx:(targetX-n.ball.x)/((87-21)/speed)};n.message='상대 리턴! 빈 코트로 공이 옵니다.';}
  }else{n.opponent=toward(s.opponent,{x:80,y:18},14,dt);if(n.ball.x<36||n.ball.x>124)return tennisPoint(n,true,'상대의 공이 라인 밖으로 나갔습니다.');if(n.ball.y>99)return tennisPoint(n,false,'공을 놓쳤습니다. 라켓이 닿을 때 리턴을 눌러보세요.');}
 }
 if(s.phase!=='possession'&&s.phase!=='windup'&&Math.floor(time*24)!==Math.floor(s.time*24))n.trail=[{x:n.ball.x,y:n.ball.y-n.ball.z},...s.trail].slice(0,8);
 return n;
}
