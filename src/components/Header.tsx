import {AvatarEditorLauncher} from './AvatarEditor';
import {AvatarCharacter} from './AvatarCharacter';
import {CloudAccount} from './CloudAccount';
import { useState } from 'react';
import { PeopleSettings } from './PeopleSettings';
import { House, LayoutDashboard, WalletCards, Coins, Swords, Trophy, ShieldCheck, Moon, Sun, Volume2, VolumeX, ChevronRight, UserRoundCog } from 'lucide-react';
import { useVoxera } from '../context/VoxeraContext';
import type { AppView } from '../types/voxera';
import { InstallApp } from './InstallApp';

const SECTIONS = [
  { id: 'studio', label: '스튜디오', title: '게임 스튜디오', description: '사냥·인테리어·스포츠·리듬 게임을 즐기는 나의 게임 공간입니다.', icon: LayoutDashboard },
  { id: 'myhouse', label: '마이 하우스', title: '마이 하우스', description: '나만의 공간을 꾸미고, 새로운 취미를 발견하세요.', icon: House },
  { id: 'wallet', label: '사내 쿠폰·포인트', title: '사내 쿠폰·복지 지갑', description: '실제 사내 활동으로 적립한 복지 포인트와 혜택을 관리하세요.', icon: WalletCards },
  { id: 'hunt', label: '몬스터 사냥', title: '몬스터 사냥', description: '잠깐의 리프레시. 몬스터를 처치하고 게임 골드와 장비를 모으세요.', icon: Swords },
  { id: 'trophies', label: '게임 업적', title: '게임 업적', description: '사냥과 라이프 활동의 업적을 달성하고 게임 골드를 받으세요.', icon: Trophy },
  { id: 'gameWallet', label: '게임 포인트', title: '게임 지갑', description: '게임 골드 잔액과 사용처를 확인하세요.', icon: Coins },
  { id: 'companyTrophies', label: '사내 업적', title: '사내 업적', description: '실제 사내 활동·프로젝트·협업의 승인 실적을 확인하세요.', icon: Trophy },
  { id: 'company', label: '사내 활동·성과', title: '사내 활동·성과', description: '실제 활동 제출·동료 추천·사내 복지 혜택을 관리하세요.', icon: LayoutDashboard },
  { id: 'hr', label: 'HR 관리', title: 'HR 관리', description: '복지 신청을 검토하고 포인트 지급 현황을 확인하세요.', icon: ShieldCheck },
] as const;

export function Header() {
  const { state, profile, activeView, setActiveView, toggleDarkMode, toggleMuted, doneAchievementsCount, achievements, hunterProgress } = useVoxera();
  const [settingsOpen,setSettingsOpen]=useState(false);
  const isCompany=['company','wallet','companyTrophies','hr'].includes(activeView);
  const section = SECTIONS.find((s) => s.id === activeView)!;
  const pending = state.hrRequests.filter((r) => r.status === 'pending').length + state.activityRequests.filter(r=>r.status==='pending').length;
  const navigate = (view: AppView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };
  return <>
    <PeopleSettings open={settingsOpen} onClose={()=>setSettingsOpen(false)}/>
    <aside className="workspace-sidebar" aria-label="워크스페이스">
      <button className="workspace-brand" onClick={() => navigate('studio')} aria-label="CG26 스튜디오 홈">
        <span className="brand-mark"><img src="/branding/cg26-icon-64.png" width="40" height="40" alt=""/></span><span>CG26<small>WORK & LIFE</small></span>
      </button>

      <nav className="workspace-navigation" aria-label="주요 화면 이동">
        {[{label:'게임 · 라이프',ids:['studio','myhouse','hunt','gameWallet','trophies']},{label:'사내 · 복지',ids:['company','companyTrophies','wallet','hr']}].map(group=><div key={group.label} className="workspace-nav-group" role="group" aria-label={group.label}><div className="sidebar-section-label">{group.label}</div>{group.ids.map(id=>SECTIONS.find(s=>s.id===id)!).map(({ id, label, icon: Icon }) => <button key={id} type="button" aria-current={activeView === id ? 'page' : undefined}
          className={`workspace-nav-item ${activeView === id ? 'is-active' : ''}`} onClick={() => navigate(id)}>
          <Icon size={19} strokeWidth={1.8}/><span>{label}</span>
          {id === 'hr' && pending > 0 && <span className="nav-count">{pending}</span>}
          {id === 'trophies' && <span className="nav-count achievement-count">게임 {doneAchievementsCount}/{achievements.length}</span>}
        </button>)}</div>)}
      </nav>
      <div className="sidebar-bottom">
        <div className="sidebar-note"><span className="note-icon"><Trophy size={19}/></span><strong>작은 성취가 쌓이는 곳</strong><p>일상의 미션을 즐기고<br/>나만의 라이프를 만들어보세요.</p></div>
        <button type="button" className="workspace-profile" onClick={()=>setSettingsOpen(true)} aria-label="내 프로필 이름·팀 수정"><span className="profile-avatar">{state.avatarAppearance?<AvatarCharacter appearance={state.avatarAppearance} portrait label={profile.name}/>:<img src="/branding/cg26-icon-64.png" width="34" height="34" alt="내 프로필"/>}</span><div><strong>{profile.name}</strong><small>{profile.teamName}</small></div><span className="profile-level" title="사냥 캐릭터 레벨">LV.{hunterProgress.level}</span></button>
      </div>
    </aside>
    <header className="workspace-topbar">
      <div className="workspace-breadcrumb"><span className="mobile-brand"><img src="/branding/cg26-icon-64.png" width="26" height="26" alt=""/> CG26</span><span className="desktop-breadcrumb">워크스페이스 <ChevronRight size={13}/></span><span className="breadcrumb-current">{section.label}</span></div>
      <div className="workspace-utilities">
        <button className="balance-pill" onClick={() => navigate(isCompany?'wallet':'gameWallet')} aria-label={isCompany?`사내 지갑, 잔액 ${state.points.toLocaleString()} 포인트`:`게임 지갑, 잔액 ${state.gameCoins.toLocaleString()} 골드`}><span>{isCompany?'P':'G'}</span>{(isCompany?state.points:state.gameCoins).toLocaleString()}<small>{isCompany?'사내 P':'게임 G'}</small></button>
        <button className="utility-button" onClick={()=>setSettingsOpen(true)} aria-label="이름·팀 설정"><UserRoundCog size={19}/></button>
        <CloudAccount/>
        <InstallApp/>
        <button className="utility-button" onClick={toggleDarkMode} aria-label={state.darkMode ? '라이트 모드 전환' : '다크 모드 전환'}>{state.darkMode ? <Sun size={19}/> : <Moon size={19}/>}</button>
        <button className="utility-button" onClick={toggleMuted} aria-label={state.muted ? '효과음 켜기' : '효과음 끄기'}>{state.muted ? <VolumeX size={19}/> : <Volume2 size={19}/>}</button>
      </div>
    </header>
    <div className="workspace-page-heading"><div><p>{isCompany?'COMPANY & WELFARE':'GAME & LIFE'}</p><h1>{section.title}</h1><span>{section.description}{['hunt','myhouse','trophies'].includes(activeView)&&` · 게임 골드 ${state.gameCoins.toLocaleString()} G`}</span></div>{isCompany?<div className="heading-status"><span/> 사내 활동 · 복지 관리</div>:<AvatarEditorLauncher/>}</div>
  </>;
}
