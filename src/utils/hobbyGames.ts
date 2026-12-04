export type Sport = 'soccer'|'baseball'|'basketball'|'tennis';
export type SportsState = {sport:Sport;time:number;score:number;attempts:number;player:{x:number;y:number};ball:{x:number;y:number;vx:number;vy:number};shot:boolean;cooldown:number;message:string;done:boolean;shotQuality:number};
export const SPORTS = {
 soccer:{name:'축구',action:'슛',help:'방향키로 드리블하고 Space로 슛! 골키퍼를 피해 골대 안으로 넣으세요.'},
 baseball:{name:'야구',action:'스윙',help:'← →로 타자 위치를 조절하고 공이 타격선에 올 때 Space로 스윙하세요.'},
 basketball:{name:'농구',action:'슛',help:'← →로 슈팅 위치를 잡고 게이지가 초록 영역일 때 Space로 슛하세요.'},
 tennis:{name:'테니스',action:'강타',help:'← →로 라켓을 이동해 공을 받으세요. 공이 가까울 때 Space로 강타할 수 있어요.'},
} as const;
export const clamp=(v:number,min:number,max:number)=>Math.max(min,Math.min(max,v));
export const goalieX=(time:number)=>50+Math.sin(time*1.8)*17;
export const shotPower=(time:number)=>(Math.sin(time*3)+1)/2;
export function createSports(sport:Sport):SportsState{return {sport,time:0,score:0,attempts:0,player:{x:50,y:82},ball:{x:50,y:sport==='tennis'?25:10,vx:18,vy:45},shot:false,cooldown:0,message:'30초 동안 최고 점수에 도전하세요!',done:false,shotQuality:0};}
export function sportsAction(s:SportsState):SportsState{
 if(s.done||s.cooldown>s.time)return s;
 if(s.sport==='soccer')return s.shot?s:{...s,shot:true,attempts:s.attempts+1,ball:{x:s.player.x,y:s.player.y-5,vx:0,vy:-95},cooldown:s.time+.45,message:'슛!'};
 if(s.sport==='basketball')return s.shot?s:{...s,shot:true,attempts:s.attempts+1,shotQuality:Math.abs(shotPower(s.time)-.7),ball:{x:s.player.x,y:78,vx:s.player.x,vy:s.time},cooldown:s.time+.8,message:'공이 날아갑니다!'};
 if(s.sport==='baseball'){
  const error=Math.abs(s.ball.y-77);const hit=error<13&&Math.abs(s.ball.x-s.player.x)<13;
  return {...s,attempts:s.attempts+1,score:s.score+(hit?(error<5?3:1):0),ball:{...s.ball,x:50+Math.sin(s.time*2)*24,y:5},cooldown:s.time+.65,message:hit?(error<5?'홈런! +3':'안타! +1'):'헛스윙! 타격선을 기다려보세요.'};
 }
 if(Math.abs(s.ball.y-84)<15&&Math.abs(s.ball.x-s.player.x)<17&&s.ball.vy>0)return {...s,score:s.score+1,ball:{...s.ball,vy:-75,vx:(s.ball.x-s.player.x)*4},cooldown:s.time+.5,message:'강력한 리턴!'};
 return {...s,cooldown:s.time+.25,message:'공이 라켓 가까이 올 때 강타하세요.'};
}
export function sportsTick(s:SportsState,dt:number,dx:number,dy:number):SportsState{
 if(s.done)return s;
 const delta=clamp(dt,0,.05);const time=s.time+delta;
 let n={...s,time,player:{x:clamp(s.player.x+dx*45*delta,12,88),y:clamp(s.player.y+(s.sport==='soccer'?dy*40*delta:0),35,88)},ball:{...s.ball}};
 if(time>=30)return {...n,time:30,done:true,message:'경기 종료! 최종 '+n.score+'점'};
 if(s.sport==='soccer'){
  if(!s.shot)n.ball={x:n.player.x,y:n.player.y-5,vx:0,vy:0};
  else {n.ball.y+=n.ball.vy*delta;
   if(n.ball.y<=15){const goal=n.ball.x>=30&&n.ball.x<=70&&Math.abs(n.ball.x-goalieX(time))>7;n={...n,shot:false,score:n.score+(goal?1:0),message:goal?'골! +1':'골키퍼 선방 또는 골대 밖!'};}
  }
 }else if(s.sport==='baseball'){
  if(time>=s.cooldown)n.ball.y+=52*delta;
  if(n.ball.y>95)n={...n,ball:{...n.ball,x:50+Math.sin(time*2)*24,y:5},message:'스트라이크! 다음 공을 기다리세요.'};
 }else if(s.sport==='basketball'&&s.shot){
  const p=clamp((time-s.ball.vy)/.8,0,1);
  const aim=75+(s.shotQuality<.12?0:(s.shotQuality-.12)*40);n.ball.x=s.ball.vx+(aim-s.ball.vx)*p;n.ball.y=78-55*p-45*Math.sin(p*Math.PI);
  if(p>=1){const goal=s.shotQuality<.12;n={...n,shot:false,score:n.score+(goal?2:0),message:goal?'클린 슛! +2':'아쉬워요! 초록 게이지에 맞춰보세요.'};}
 }else if(s.sport==='tennis'){
  n.ball.x+=n.ball.vx*delta;n.ball.y+=n.ball.vy*delta;
  if(n.ball.x<7||n.ball.x>93){n.ball.x=clamp(n.ball.x,7,93);n.ball.vx*=-1;}
  if(n.ball.vy>0&&n.ball.y>=84){
   if(Math.abs(n.ball.x-n.player.x)<15){n.ball.y=83;n.ball.vy=-Math.min(80,Math.abs(n.ball.vy)+3);n.ball.vx=(n.ball.x-n.player.x)*3;n.score++;n.message='리턴 성공! +1';}
   else n={...n,attempts:n.attempts+1,ball:{x:50,y:20,vx:Math.sin(time)*25,vy:45},message:'공을 놓쳤어요. 다시 서브!'};
  }else if(n.ball.y<=15){n.ball.y=15;n.ball.vy=Math.abs(n.ball.vy);n.ball.vx=Math.sin(time*2)*35;}
 }
 return n;
}
export type RhythmNote={lane:number;time:number;judged?:'perfect'|'good'|'miss'};
export const makeChart=():RhythmNote[]=>Array.from({length:32},(_,i)=>({lane:[0,1,2,3,2,0,3,1][i%8],time:2+i*.5}));
export function judgeNote(notes:RhythmNote[],lane:number,time:number){
 const index=notes.findIndex(n=>n.lane===lane&&!n.judged&&Math.abs(n.time-time)<=.18);
 if(index<0)return {notes,points:0,judgement:'MISS'};
 const perfect=Math.abs(notes[index].time-time)<=.075;
 return {notes:notes.map((n,i)=>i===index?{...n,judged:perfect?'perfect' as const:'good' as const}:n),points:perfect?100:60,judgement:perfect?'PERFECT':'GOOD'};
}
