import {useState} from 'react';
import {ActivityPanel} from '../components/ActivityPanel';
import {useVoxera} from '../context/VoxeraContext';
import {WELFARE_CATALOG} from '../data/voxeraData';
import './company-activities.css';
export function CompanyActivitiesView(){
 const {state,setActiveView,redeemPerk}=useVoxera();const [tab,setTab]=useState<'activity'|'perks'>('activity');const [message,setMessage]=useState('실제 사내 활동·동료 추천 → HR 승인 → 사내 포인트 P 적립');
 const handleRedeem=(id:string)=>setMessage(redeemPerk(id).message);
 return <main className="company-activities-page w-full" aria-label="사내 활동·성과 및 복지">
 <section className="company-summary" aria-label="사내 복지 현황"><div><span>사내 복지 포인트</span><strong>{state.points.toLocaleString()} P</strong><small>실제 사내 활동의 HR 승인으로 적립</small></div><button onClick={()=>setActiveView('companyTrophies')}><span>사내 업적</span><strong>기여·승인 실적 확인 →</strong></button><button onClick={()=>setActiveView('wallet')}><span>사내 쿠폰·포인트</span><strong>쿠폰 {state.perks.length}건 · 내역 보기 →</strong></button></section>
 <div className="company-section-heading"><h2>사내 활동·성과와 복지</h2><p>실제 업무 기여와 복지 혜택을 관리하는 사내 전용 공간입니다.</p></div>
 <div className="company-activity-tabs" role="tablist" aria-label="사내 활동 및 복지 분류"><button role="tab" id="company-activity-tab" aria-controls="company-activity-panel" aria-selected={tab==='activity'} onClick={()=>setTab('activity')}>활동·성과 · 동료 추천</button><button role="tab" id="company-perks-tab" aria-controls="company-perks-panel" aria-selected={tab==='perks'} onClick={()=>setTab('perks')}>사내 복지몰 ({WELFARE_CATALOG.length})</button></div>
 <p className="company-activity-message" role="status">{message}</p>
 {tab==='activity'?<div id="company-activity-panel" role="tabpanel" aria-labelledby="company-activity-tab"><ActivityPanel/></div>:<div id="company-perks-panel" role="tabpanel" aria-labelledby="company-perks-tab"><div  className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
            {WELFARE_CATALOG.map((perk) => {
              const isOwned = state.perks.includes(perk.id);
              return (
                <article
                  key={perk.id}
                  className="voxel-shadow-sm p-4 bg-light-surface dark:bg-dark-surface-container-low border-2 border-light-outline dark:border-dark-outline rounded flex flex-col justify-between gap-4 h-full"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 bg-light-tertiary-container text-light-on-tertiary-container border-2 border-light-outline rounded-sm font-label text-[11px] font-bold tabular-nums">
                        {perk.cat} · {perk.cost.toLocaleString()} P
                      </span>
                      <span className="font-label text-[11px] font-bold text-light-secondary dark:text-dark-secondary">
                        {isOwned ? '발급 완료' : '교환 가능'}
                      </span>
                    </div>
                    <h3 className="font-title text-base font-bold text-light-on-surface dark:text-dark-on-surface mt-2">
                      {perk.title}
                    </h3>
                    <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                      {perk.desc}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleRedeem(perk.id)}
                      className="voxel-shadow-sm flex-1 py-2 bg-light-tertiary-container text-light-on-tertiary-container border-2 border-light-outline rounded font-label text-sm font-bold cursor-pointer"
                    >
                      {isOwned ? '추가 교환' : '포인트로 교환'}
                    </button>
                    {isOwned && (
                      <button
                        type="button"
                        onClick={() => setActiveView('wallet')}
                        className="voxel-shadow-sm px-3 py-2 bg-light-secondary-container text-light-on-secondary-container border-2 border-light-outline rounded font-label text-xs font-bold cursor-pointer whitespace-nowrap"
                      >
                        바코드
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div></div>}
 </main>;
}
