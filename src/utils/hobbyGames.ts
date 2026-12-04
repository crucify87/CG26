export type RhythmNote={lane:number;time:number;judged?:'perfect'|'good'|'miss'};
export const makeChart=():RhythmNote[]=>Array.from({length:32},(_,i)=>({lane:[0,1,2,3,2,0,3,1][i%8],time:2+i*.5}));
export function judgeNote(notes:RhythmNote[],lane:number,time:number){
 const index=notes.findIndex(n=>n.lane===lane&&!n.judged&&Math.abs(n.time-time)<=.18);
 if(index<0)return {notes,points:0,judgement:'MISS'};
 const perfect=Math.abs(notes[index].time-time)<=.075;
 return {notes:notes.map((n,i)=>i===index?{...n,judged:perfect?'perfect' as const:'good' as const}:n),points:perfect?100:60,judgement:perfect?'PERFECT':'GOOD'};
}
