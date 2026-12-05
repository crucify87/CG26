import {useState} from 'react';
import {ACTIVITY_POLICIES,RECOMMENDATION_POLICIES,seoulToday} from '../data/activityPolicies';
import {useVoxera} from '../context/VoxeraContext';
import {MEMBER_ROLES,SELF_ID,memberRole,teamLabel} from '../utils/personnel';
import {activityAwardAmount} from '../utils/rewards';
import './activities.css';

export function ActivityPanel({review=false}:{review?:boolean}){
 const {state,profile,submitActivity,reviewActivity}=useVoxera();
 const [kind,setKind]=useState<'self'|'recommendation'>('self');
 const [authorId,setAuthorId]=useState(SELF_ID);const [recipientId,setRecipientId]=useState('');const [teamId,setTeamId]=useState('all');
 const [policyId,setPolicyId]=useState<string>('learning');const [date,setDate]=useState(seoulToday);const [evidence,setEvidence]=useState('');const [reference,setReference]=useState('');const [note,setNote]=useState('');const [message,setMessage]=useState('');
 const recommendation=kind==='recommendation';const policy=ACTIVITY_POLICIES.find(p=>p.id===policyId)!;
 const policies=ACTIVITY_POLICIES.filter(p=>recommendation?RECOMMENDATION_POLICIES.includes(p.id):p.id!=='character');
 const recipients=state.members.filter(m=>m.id!==authorId&&(teamId==='all'||m.teamId===teamId));const recipient=state.members.find(m=>m.id===recipientId);
 const describe=(id:string)=>{const m=state.members.find(m=>m.id===id);return m?m.name+' · '+teamLabel(state.teams,m.teamId)+' · '+MEMBER_ROLES[memberRole(m.role)]:'';};
 const decide=(id:string,status:'approved'|'rejected')=>{
  if(status==='rejected'&&!note.trim()){setMessage('반려 사유를 검토 메모에 입력해 주세요.');return;}
  if(reviewActivity(id,status,note)){setMessage(status==='approved'?'승인 완료. 아래 내역에서 당사자와 실제 지급 포인트를 확인하세요.':'반려 완료. 포인트는 지급되지 않습니다.');setNote('');}
 };
 return <section className="activity-panel" aria-label={review?'실제 활동 승인':'실제 활동·성과 제출'}>
  <div className="activity-heading"><div><span>WORK CONTRIBUTIONS & RECOGNITION</span><h2>{review?'활동·동료 추천 승인':'실제 사내 활동·성과와 동료 추천'}</h2><p>사원·팀장·임원이 기여를 추천 → HR 검토 → 추천받은 당사자에게 복지 포인트 지급</p></div><strong>{state.activityRequests.filter(r=>r.status==='pending').length}건 대기</strong></div>
  {!review&&<>
   <div className="activity-mode" aria-label="활동 제출 방식"><button type="button" aria-pressed={!recommendation} onClick={()=>{setKind('self');setPolicyId('learning');setMessage('');}}>내 활동 제출</button><button type="button" aria-pressed={recommendation} onClick={()=>{setKind('recommendation');setPolicyId('collaboration');setMessage('');}}>동료 추천하기</button></div>
   {recommendation&&<div className="recommendation-intro"><strong>좋은 기여를 동료의 포인트로 연결하세요.</strong><p>협업 지원, 프로젝트 기여, 존중·배려·책임감을 보여준 구체적인 행동을 추천해 주세요. 직급과 관계없이 참여할 수 있습니다.</p></div>}
   <div className={'activity-policies '+(recommendation?'recommendation-policies':'')}>{policies.map(p=><button type="button" key={p.id} aria-pressed={policyId===p.id} onClick={()=>setPolicyId(p.id)}><span>{p.category}</span><strong>{p.title}</strong><small>승인 시 당사자 +{p.points} P</small></button>)}</div>
   <form className="activity-form" onSubmit={e=>{e.preventDefault();const result=submitActivity({kind,memberId:recommendation?recipientId:SELF_ID,recommenderId:recommendation?authorId:SELF_ID,policyId,date,evidence,reference});setMessage(result.message);if(result.ok){setEvidence('');setReference('');}}}>
    {recommendation&&<div className="recommendation-people">
     <label>추천 작성자<select required value={authorId} onChange={e=>{setAuthorId(e.target.value);if(recipientId===e.target.value)setRecipientId('');}}>{state.members.map(m=><option key={m.id} value={m.id}>{describe(m.id)}</option>)}</select><small>현재 기기 명단에서 작성자를 선택합니다. 실계정 인증·기기 간 공유는 아직 연결되지 않았습니다. 직급은 이름·팀 설정에서 변경할 수 있습니다.</small></label>
     <label>추천 대상 팀<select value={teamId} onChange={e=>{setTeamId(e.target.value);setRecipientId('');}}><option value="all">모든 팀</option>{state.teams.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
     <label>추천받을 당사자<select required value={recipientId} onChange={e=>setRecipientId(e.target.value)}><option value="">포인트를 받을 동료를 선택하세요</option>{recipients.map(m=><option key={m.id} value={m.id}>{describe(m.id)}</option>)}</select><small>{recipients.length?'추천 작성자 자신은 대상에서 제외됩니다.':'이름·팀 설정에서 다른 임직원을 등록하거나 다른 팀을 선택해 주세요.'}</small></label>
    </div>}
    <div className="activity-selected"><strong>{policy.title}</strong><p>{policy.description}</p>{recommendation&&<p className="recommendation-recipient">지급 대상: {recipient?describe(recipient.id):'동료 선택 필요'} · 승인 시 {policy.points} P</p>}</div>
    <label>실제 활동일<input type="date" required value={date} max={seoulToday()} onChange={e=>setDate(e.target.value)}/></label>
    <label>{recommendation?'추천 사유·구체적인 기여':'활동 내용·성과 근거'}<textarea required minLength={10} maxLength={3000} rows={4} value={evidence} onChange={e=>setEvidence(e.target.value)} placeholder={recommendation?'예: 다른 팀의 긴급 장애를 함께 해결하고, 재발 방지 문서를 공유하여 동료들의 업무를 도왔습니다.':'무엇을 했고 어떤 결과가 있었는지 작성해 주세요.'}/></label>
    <label>참고 자료 링크 <small>선택 · 보고서, 완료 자료, 동료에게 공유한 자료 등</small><input type="url" value={reference} maxLength={2000} onChange={e=>setReference(e.target.value)} placeholder="https://..."/></label>
    <div className="activity-submit"><p>제출만으로는 적립되지 않습니다. 같은 대상·유형·활동일의 포인트는 1회 지급하며, 추가 추천은 기록으로 남습니다.</p><button type="submit">{recommendation?'동료 추천 · 승인 요청':'활동 제출 · 승인 요청'}</button></div>
   </form>
  </>}
  {review&&<label className="activity-review-note">검토 메모 <small>반려 시 사유 필수</small><textarea value={note} maxLength={1000} onChange={e=>setNote(e.target.value)} rows={2} placeholder="추천된 기여의 확인 내용 또는 보완할 사항을 기록하세요."/></label>}
  <p className="activity-message" role="status">{message}</p><h3>{review?'활동·추천 검토 내역':'활동·추천 참여 내역'}</h3>
  <div className="activity-requests">{state.activityRequests.length===0?<p className="activity-empty">아직 제출한 활동이나 추천이 없습니다.</p>:state.activityRequests.map(request=>{
   const points=request.status==='approved'?(request.awardedPoints??ACTIVITY_POLICIES.find(p=>p.id===request.policyId)?.points??0):activityAwardAmount(state,request);
   const nominated=request.kind==='recommendation';
   return <article className="activity-request" key={request.id}>
    <div className="activity-request-top"><div><span>{request.date} · {nominated?'동료 추천':'내 활동'} · 지급 대상 {request.applicantName||profile.name} · {request.applicantTeam||profile.teamName}{request.applicantRole?' · '+MEMBER_ROLES[memberRole(request.applicantRole)]:''}</span><h4>{request.title}</h4></div><strong className={'activity-badge '+request.status}>{request.status==='pending'?'승인 대기':request.status==='approved'?(points?'승인 · +'+points+' P':'승인 · 중복 지급 없음'):'반려 · 미지급'}</strong></div>
    {nominated&&<p className="recommendation-author">추천자: {request.recommenderName} · {request.recommenderTeam} · {MEMBER_ROLES[memberRole(request.recommenderRole)]} → {request.applicantName}</p>}
    <p className="activity-evidence">{request.evidence}</p>{request.reference&&<a href={request.reference} target="_blank" rel="noreferrer">참고 자료 열기 ↗</a>}
    {request.reviewNote&&<p className="activity-review-result">검토: {request.reviewNote} · {request.reviewedAt}</p>}
    {review&&request.status==='pending'&&<div className="activity-decisions"><button onClick={()=>decide(request.id,'rejected')}>반려</button><button onClick={()=>decide(request.id,'approved')}>{points?'승인 · 당사자 '+points+' P 지급':'승인 · 추가 추천 기록'}</button></div>}
   </article>;
  })}</div>
 </section>;
}
