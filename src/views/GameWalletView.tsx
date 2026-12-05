import {useVoxera} from '../context/VoxeraContext';
export function GameWalletView(){
 const {state,setActiveView}=useVoxera();
 return <main className="achievements-page flex-1 w-full mx-auto flex flex-col gap-6" aria-label="게임 골드 지갑">
 <section className="game-wallet-balance"><span>GAME WALLET · 게임 전용</span><h2>보유 게임 골드</h2><strong>{state.gameCoins.toLocaleString()} G</strong><p>사냥·가상 직업·게임 업적으로 모은 골드는 인테리어 소품 구매에 사용합니다.</p></section>
 <section className="game-wallet-links" aria-label="게임 골드 획득과 사용처">
 <button onClick={()=>setActiveView('hunt')}><strong>몬스터 사냥</strong><span>몬스터를 처치하고 골드·경험치·장비 획득 →</span></button>
 <button onClick={()=>setActiveView('trophies')}><strong>게임 업적 보상</strong><span>달성한 게임 업적의 골드 보상 수령 →</span></button>
 <button onClick={()=>setActiveView('myhouse')}><strong>인테리어 꾸미기</strong><span>게임 골드로 소품을 구매하고 자유롭게 배치 →</span></button>
 </section><p className="achievement-separation">사내 복지 포인트 P와 별도로 관리됩니다. 게임 골드는 사내 쿠폰 교환에 사용하거나 복지 포인트로 전환할 수 없습니다.</p>
 <section className="game-wallet-balance"><h2>게임 골드 적립·사용 내역</h2>{(state.gameTransactions||[]).length?(state.gameTransactions||[]).map(tx=><article key={tx.id} className="flex items-center justify-between gap-3 border-b py-3"><div><h3>{tx.title}</h3><p>{tx.subtitle} · {tx.timestamp}</p></div><b className="whitespace-nowrap">{tx.amount>0?'+':''}{tx.amount.toLocaleString()} G</b></article>):<p>아직 게임 골드 거래 내역이 없습니다. 사냥 보상과 게임 업적 보상, 소품 구매가 여기에 기록됩니다.</p>}</section></main>;
}
