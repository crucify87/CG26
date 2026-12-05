import type { MemberRole, ActivityRequest, CompanyMember, CompanyTeam, VoxeraState } from '../types/voxera';
export const SELF_ID = 'self';
export const MEMBER_ROLES:Record<MemberRole,string>={employee:'사원',lead:'팀장',executive:'임원'};
export const memberRole=(role:unknown):MemberRole=>role==='lead'||role==='executive'?role:'employee';
export const DEFAULT_TEAMS: CompanyTeam[] = [{id:'design',name:'프로덕트 디자인팀'}];
export const DEFAULT_MEMBERS: CompanyMember[] = [{id:SELF_ID,name:'지우',teamId:'design',points:0}];
export const normalizeName = (name: string) => name.trim().replace(/\s+/g,' ');
export const teamLabel = (teams:CompanyTeam[],id:string) => teams.find(t=>t.id===id)?.name || '소속 미지정';
export function snapshotApplicants(requests:ActivityRequest[],members:CompanyMember[],teams:CompanyTeam[]) {
  return requests.map(request=>{
    const member=members.find(m=>m.id===(request.memberId||SELF_ID))||members.find(m=>m.id===SELF_ID)!;
    return {...request,memberId:request.memberId||member.id,applicantName:request.applicantName||member.name,applicantTeam:request.applicantTeam||teamLabel(teams,member.teamId)};
  });
}
export function migratePersonnel(saved: Partial<VoxeraState>) {
  const teams = Array.isArray(saved.teams) ? saved.teams.filter(t=>t&&typeof t.id==='string'&&typeof t.name==='string'&&normalizeName(t.name)) : [];
  const validTeams = teams.length ? [...new Map(teams.map(t=>[t.id,{id:t.id,name:normalizeName(t.name)}])).values()] : DEFAULT_TEAMS;
  const members = Array.isArray(saved.members) ? saved.members.filter(m=>m&&typeof m.id==='string'&&typeof m.name==='string'&&normalizeName(m.name)).map(m=>({...m,name:normalizeName(m.name),teamId:validTeams.some(t=>t.id===m.teamId)?m.teamId:validTeams[0].id,role:memberRole(m.role),points:Number.isFinite(m.points)?Math.max(0,m.points):0})) : [];
  const validMembers=[...new Map(members.map(m=>[m.id,m])).values()];
  if(!validMembers.some(m=>m.id===SELF_ID))validMembers.unshift({...DEFAULT_MEMBERS[0],role:'employee',teamId:validTeams[0].id});
  return {teams:validTeams,members:validMembers.map(m=>m.id===SELF_ID?{...m,points:saved.points||0}:m)};
}
export function saveTeam(state:VoxeraState,id:string,name:string):VoxeraState {
  const clean=normalizeName(name);
  if(!clean||clean.length>40||state.teams.some(t=>t.id!==id&&t.name.toLowerCase()===clean.toLowerCase()))return state;
  return {...state,teams:state.teams.some(t=>t.id===id)?state.teams.map(t=>t.id===id?{...t,name:clean}:t):[...state.teams,{id,name:clean}]};
}
export function saveMember(state:VoxeraState,id:string,name:string,teamId:string,role?:MemberRole):VoxeraState {
  const clean=normalizeName(name);
  if(!clean||clean.length>30||role&&!Object.hasOwn(MEMBER_ROLES,role)||!state.teams.some(t=>t.id===teamId))return state;
  const existing=state.members.find(m=>m.id===id);
  const member={id,name:clean,teamId,role:role||memberRole(existing?.role),points:id===SELF_ID?state.points:existing?.points||0};
  return {...state,members:existing?state.members.map(m=>m.id===id?member:m):[...state.members,member]};
}
export function grantMemberPoints(state:VoxeraState,target:string,amount:number,reason:string,id:string,timestamp:string):VoxeraState {
  const clean=reason.trim();
  const recipients=target==='all'?state.members:target.startsWith('team:')?state.members.filter(m=>m.teamId===target.slice(5)):state.members.filter(m=>m.id===target);
  if(!recipients.length||!Number.isSafeInteger(amount)||amount<=0||!clean||clean.length>500)return state;
  const selfIncluded=recipients.some(m=>m.id===SELF_ID);
  const selfDelta=selfIncluded?amount:0;
  const self=state.members.find(m=>m.id===SELF_ID)!;
  return {...state,points:state.points+selfDelta,peakPoints:Math.max(state.peakPoints,state.points+selfDelta),totalIssued:state.totalIssued+amount*recipients.length,
    deptBonus:state.deptBonus+recipients.filter(m=>m.teamId===self.teamId).length*amount,
    members:state.members.map(m=>recipients.some(r=>r.id===m.id)?{...m,points:(m.id===SELF_ID?state.points:m.points)+amount}:m),
    pointGrants:[{id,memberIds:recipients.map(m=>m.id),amount,reason:clean,timestamp},...state.pointGrants].slice(0,100),
    transactions:selfIncluded?[{id:`grant-${id}`,title:`HR 특별 지급 · ${clean}`,subtitle:`${self.name} · ${teamLabel(state.teams,self.teamId)}`,amount,timestamp},...state.transactions].slice(0,32):state.transactions};
}

export function resetMemberPoints(state:VoxeraState,target:string,id:string,timestamp:string):VoxeraState {
  const recipients=(target==='all'?state.members:target.startsWith('team:')?state.members.filter(m=>m.teamId===target.slice(5)):state.members.filter(m=>m.id===target)).filter(m=>(m.id===SELF_ID?state.points:m.points)>0);
  if(!recipients.length)return state;
  const own=recipients.some(m=>m.id===SELF_ID);
  return {...state,points:own?0:state.points,
    members:state.members.map(m=>recipients.some(r=>r.id===m.id)?{...m,points:0}:m),
    pointGrants:[...recipients.map(m=>({id:id+'-'+m.id,memberIds:[m.id],amount:-(m.id===SELF_ID?state.points:m.points),reason:'관리자 복지 포인트 초기화',timestamp})),...state.pointGrants].slice(0,100),
    transactions:own?[{id:'reset-'+id,title:'복지 포인트 초기화',subtitle:'관리자 잔액 초기화',amount:-state.points,timestamp},...state.transactions].slice(0,32):state.transactions};
}
