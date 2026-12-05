import type {PointTransaction,VoxeraState} from '../types/voxera';
export function isLegacyGameTransaction(tx:PointTransaction){return tx.title!=='복지 포인트 초기화' && /몬스터 처치 보상|게임 업적|업적 보상|가상 직업|인테리어 구매/.test(tx.subtitle)||/몬스터 처치 보상/.test(tx.title);}
export function migrateGameWallet(s:VoxeraState):VoxeraState{
 if(s.walletSeparationVersion===1)return s;
 const legacy=s.transactions.filter(isLegacyGameTransaction);
 const existing=s.gameTransactions||[];
 const moved=legacy.filter(t=>!existing.some(g=>g.id===t.id));
 const reset=s.transactions.findIndex(t=>t.title==='복지 포인트 초기화'||t.subtitle==='관리자 잔액 초기화');
 const active=s.transactions.slice(0,reset<0?undefined:reset).filter(isLegacyGameTransaction).reduce((sum,t)=>sum+t.amount,0);
 const points=Math.max(0,s.points-active);
 const gameCoins=Math.max(0,s.gameCoins+moved.reduce((sum,t)=>sum+t.amount,0));
 return {...s,walletSeparationVersion:1,points,members:s.members.map(m=>m.id==='self'?{...m,points}:m),gameCoins,gamePeakCoins:Math.max(s.gamePeakCoins,gameCoins),transactions:s.transactions.filter(t=>!isLegacyGameTransaction(t)),gameTransactions:[...existing,...moved].slice(0,100)};
}
export function gameTransaction(title:string,subtitle:string,amount:number):PointTransaction{return {id:'game-'+crypto.randomUUID(),title,subtitle,amount,timestamp:new Date().toLocaleString('ko-KR',{timeZone:'Asia/Seoul'})};}
