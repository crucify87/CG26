import type {MemberRole} from '../types/voxera';
import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useVoxera } from '../context/VoxeraContext';
import { SELF_ID, MEMBER_ROLES,memberRole, teamLabel } from '../utils/personnel';
import './people-settings.css';

export function PeopleSettings({open,onClose}:{open:boolean;onClose:()=>void}) {
  const {state,profile,updateMember,updateTeam}=useVoxera();
  const dialog=useRef<HTMLDialogElement>(null);
  const [tab,setTab]=useState<'profile'|'members'|'teams'>('profile');
  const [editId,setEditId]=useState<string|undefined>(SELF_ID);
  const [name,setName]=useState(profile.name);
  const [teamId,setTeamId]=useState(profile.teamId);
  const [role,setRole]=useState<MemberRole>(memberRole(profile.role));
  const [newTeam,setNewTeam]=useState('');
  const [message,setMessage]=useState('');
  useEffect(()=>{
    if(open){setTab('profile');setEditId(SELF_ID);setName(profile.name);setTeamId(profile.teamId);setRole(memberRole(profile.role));setMessage('');if(!dialog.current?.open)dialog.current?.showModal();}
    else if(dialog.current?.open)dialog.current.close();
  },[open]);
  const changeTab=(next:typeof tab)=>{
    setTab(next);setMessage('');setEditId(next==='profile'?SELF_ID:undefined);setName(next==='profile'?profile.name:'');setTeamId(profile.teamId);setRole(memberRole(profile.role));
  };
  return <dialog ref={dialog} className="people-dialog" onClose={onClose} aria-labelledby="people-settings-title">
    <div className="people-dialog-heading"><div><span>WORKSPACE SETTINGS</span><h2 id="people-settings-title">이름·소속 팀·직급 설정</h2></div><button className="utility-button" onClick={()=>dialog.current?.close()} aria-label="이름·팀 설정 닫기"><X size={20}/></button></div>
    <div className="people-tabs" role="tablist" aria-label="이름·팀 설정 분류">{([{id:'profile',label:'내 프로필'},{id:'members',label:'임직원·지급 대상'},{id:'teams',label:'사내 팀'}] as const).map(t=><button key={t.id} role="tab" aria-selected={tab===t.id} onClick={()=>changeTab(t.id)}>{t.label}</button>)}</div>
    {tab!=='teams'?<>
      <form className="people-form" onSubmit={e=>{e.preventDefault();const result=updateMember(editId,name,teamId,role);setMessage(result.message);if(result.ok&&tab==='members'){setEditId(undefined);setName('');}}}>
        <h3>{tab==='profile'?'내 이름·소속·직급':editId?'지급 대상 수정':'지급 대상 추가'}</h3>
        <label>{tab==='profile'?'표시 이름':'대상 이름'}<input value={name} onChange={e=>setName(e.target.value)} required maxLength={30} autoComplete="name" placeholder="이름을 입력해 주세요"/></label>
        <label>소속 팀<select value={teamId} onChange={e=>setTeamId(e.target.value)} required>{state.teams.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
        <label>직급<select value={role} onChange={e=>setRole(e.target.value as MemberRole)}>{Object.entries(MEMBER_ROLES).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
        <div className="people-form-actions">{tab==='members'&&editId&&<button type="button" onClick={()=>{setEditId(undefined);setName('');}}>취소</button>}<button type="submit">{tab==='profile'?'프로필 저장':editId?'대상 변경 저장':'대상 등록'}</button></div>
      </form>
      {tab==='members'&&<div className="people-member-list"><h3>등록된 임직원 · {state.members.length}명</h3>{state.members.map(member=><div key={member.id} className="people-member-row"><div><strong>{member.name}{member.id===SELF_ID&&<small>내 계정</small>}</strong><span>{teamLabel(state.teams,member.teamId)} · {MEMBER_ROLES[memberRole(member.role)]}</span></div><span className="people-points">{(member.id===SELF_ID?state.points:member.points).toLocaleString()} P</span><button onClick={()=>{setEditId(member.id);setName(member.name);setTeamId(member.teamId);setRole(memberRole(member.role));setMessage('대상 이름과 소속 팀을 수정한 뒤 저장해 주세요.');}}>수정</button></div>)}</div>}
    </>:<>
      <form className="people-form" onSubmit={e=>{e.preventDefault();const result=updateTeam(undefined,newTeam);setMessage(result.message);if(result.ok)setNewTeam('');}}><h3>사내 팀 추가</h3><label>새 팀 이름<input required maxLength={40} value={newTeam} onChange={e=>setNewTeam(e.target.value)} placeholder="예: 개발팀, 경영지원팀"/></label><div className="people-form-actions"><button type="submit">팀 추가</button></div></form>
      <div className="people-team-list"><h3>등록된 팀 · 이름 변경</h3>{state.teams.map(team=><form key={`${team.id}-${team.name}`} onSubmit={e=>{e.preventDefault();const data=new FormData(e.currentTarget);setMessage(updateTeam(team.id,String(data.get('teamName')||'')).message);}}><label>{state.members.filter(m=>m.teamId===team.id).length}명 소속<input name="teamName" defaultValue={team.name} maxLength={40} required aria-label={`${team.name} 이름 변경`}/></label><button type="submit">이름 변경</button></form>)}</div>
    </>}
    <p className="people-settings-message" role="status">{message}</p><p className="people-settings-note">설정과 임직원 명단은 현재 기기에 저장됩니다. 이름을 바꿔도 포인트·게임 기록은 유지되며, 제출된 활동은 당시 이름·팀·직급으로 기록됩니다.</p>
  </dialog>;
}
