import { useState } from 'react';
import { ACTIVITY_POLICIES, seoulToday } from '../data/activityPolicies';
import { useVoxera } from '../context/VoxeraContext';
import './activities.css';

export function ActivityPanel({ review = false }: { review?: boolean }) {
  const {state,profile,submitActivity,reviewActivity}=useVoxera();
  const [policyId,setPolicyId]=useState<string>(ACTIVITY_POLICIES[0].id);
  const [date,setDate]=useState(seoulToday);
  const [evidence,setEvidence]=useState('');
  const [reference,setReference]=useState('');
  const [note,setNote]=useState('');
  const [message,setMessage]=useState('');
  const policy=ACTIVITY_POLICIES.find(p=>p.id===policyId)!;
  const decide=(id:string,status:'approved'|'rejected')=>{
    if(status==='rejected'&&!note.trim()){setMessage('반려 사유를 검토 메모에 입력해 주세요.');return;}
    if(reviewActivity(id,status,note)){setMessage(status==='approved'?'승인 완료. 복지 포인트가 1회 적립되었습니다.':'반려 완료. 포인트는 지급되지 않습니다.');setNote('');}
  };
  return <section className="activity-panel" aria-label={review?'실제 활동 승인':'실제 활동·성과 제출'}>
    <div className="activity-heading"><div><span>WORK CONTRIBUTIONS</span><h2>{review?'실제 활동·성과 승인':'실제 사내 활동·성과'}</h2><p>실제 활동 기록 제출 → HR 검토 → 복지 포인트 적립. 게임 보상은 포함되지 않습니다.</p></div><strong>{state.activityRequests.filter(r=>r.status==='pending').length}건 대기</strong></div>
    {!review&&<>
      <div className="activity-policies">{ACTIVITY_POLICIES.map(p=><button key={p.id} aria-pressed={policyId===p.id} onClick={()=>setPolicyId(p.id)}><span>{p.category}</span><strong>{p.title}</strong><small>승인 시 +{p.points} P</small></button>)}</div>
      <form className="activity-form" onSubmit={e=>{e.preventDefault();const result=submitActivity({policyId,date,evidence,reference});setMessage(result.message);if(result.ok){setEvidence('');setReference('');}}}>
        <div className="activity-selected"><strong>{policy.title}</strong><p>{policy.description}</p></div>
        <label>실제 활동일<input type="date" required value={date} max={seoulToday()} onChange={e=>setDate(e.target.value)}/></label>
        <label>활동 내용·성과 근거<textarea required minLength={10} maxLength={3000} rows={4} value={evidence} onChange={e=>setEvidence(e.target.value)} placeholder="무엇을 했고 어떤 결과가 있었는지 작성해 주세요. 예: 팀 교육 세션을 진행하고 참석자 8명에게 자료를 공유했습니다."/></label>
        <label>참고 자료 링크 <small>선택 · 보고서, 수료증, 결과 자료 등</small><input type="url" value={reference} maxLength={2000} onChange={e=>setReference(e.target.value)} placeholder="https://..."/></label>
        <div className="activity-submit"><p>동일 유형·활동일은 1건만 신청할 수 있습니다. 제출만으로는 적립되지 않습니다.</p><button type="submit">활동 제출 · 승인 요청</button></div>
      </form>
    </>}
    {review&&<label className="activity-review-note">검토 메모 <small>반려 시 사유 필수</small><textarea value={note} maxLength={1000} onChange={e=>setNote(e.target.value)} rows={2} placeholder="활동 확인 내용 또는 보완이 필요한 내용을 기록하세요."/></label>}
    <p className="activity-message" role="status">{message}</p>
    <h3>{review?'활동 신청 내역':'나의 활동 신청 내역'}</h3>
    <div className="activity-requests">{state.activityRequests.length===0?<p className="activity-empty">아직 제출한 활동이 없습니다.</p>:state.activityRequests.map(request=>{
      const points=ACTIVITY_POLICIES.find(p=>p.id===request.policyId)?.points||0;
      return <article className="activity-request" key={request.id}>
        <div className="activity-request-top"><div><span>{request.date} · {request.applicantName||profile.name} · {request.applicantTeam||profile.teamName}</span><h4>{request.title}</h4></div><strong className={`activity-badge ${request.status}`}>{request.status==='pending'?'승인 대기':request.status==='approved'?`승인 · +${points} P`:'반려 · 미지급'}</strong></div>
        <p className="activity-evidence">{request.evidence}</p>
        {request.reference&&<a href={request.reference} target="_blank" rel="noreferrer">참고 자료 열기 ↗</a>}
        {request.reviewNote&&<p className="activity-review-result">검토: {request.reviewNote} · {request.reviewedAt}</p>}
        {review&&request.status==='pending'&&<div className="activity-decisions"><button onClick={()=>decide(request.id,'rejected')}>반려</button><button onClick={()=>decide(request.id,'approved')}>승인 · {points} P 지급</button></div>}
      </article>;
    })}</div>
  </section>;
}
