import {useCloudGame} from '../hooks/useCloudGame';
import {applyGameSave} from '../utils/cloudGame';
import {migrateGameWallet} from '../utils/gameWallet';
import {awardHunterXp,hunterCombatStats,hunterProgress as getHunterProgress,migrateHunterXp} from '../utils/progression';
import type {HunterCombatStats} from '../utils/progression';
import { DECOR_ITEMS, migrateDecor, placeDecor, purchaseDecor } from '../utils/decor';
import type {DecorPlacement} from '../utils/decor';
import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  ALL_GEAR,
  WELFARE_CATALOG,
} from '../data/voxeraData';
import type {
  AchievementDef,
  AppView,
  GearItem,
  EquippedSlot,
  HrRequestStatus,
  PointTransaction,
  VoxeraState,
} from '../types/voxera';
import { playVoxelSound } from '../utils/sound';
import { couponStatus, resolveHrRequest } from '../utils/welfare';
import { ACTIVITY_POLICIES, seoulToday } from '../data/activityPolicies';
import { awardGameCoins, buildActivityRequest, resolveActivity, validateActivity } from '../utils/rewards';
import type { ActivityRequest,ActivitySubmission,MemberRole } from '../types/voxera';
import { DEFAULT_MEMBERS, DEFAULT_TEAMS, SELF_ID, resetMemberPoints, grantMemberPoints, migratePersonnel, saveMember, saveTeam, snapshotApplicants, teamLabel } from '../utils/personnel';
import type { CompanyMember } from '../types/voxera';
import { equipItem, migrateEquipment, STARTER_KIT } from '../utils/equipment';

const STORE_KEY = 'voxera_work_life_v1';

const DEFAULT_STATE: VoxeraState = {
  hunterXp: 0,
  teams: DEFAULT_TEAMS, members: DEFAULT_MEMBERS, pointGrants: [],
  gameCoins: 3200, gamePeakCoins: 3200, activityRequests: [], gameTransactions: [], walletSeparationVersion: 1,
  points: 0,
  peakPoints: 0,
  deco: 780,
  kills: 0,
  workSkillLevel: 4,
  workCompletedCount: 0,
  weaponName: '훈련용 목검',
  equippedIds: {
    weapon: 'starter_sword',
    armor: 'starter_armor',
    helmet: null, shield: null, boots: null, belt: null, ring1: null, ring2: null, necklace: null,
  },
  inventoryIds: ['starter_sword', 'starter_dagger', 'starter_armor', ...STARTER_KIT],
  perks: [],
  usedPerks: [],
  placedDecorIds: ['desk_monitor'],
  decorLayout: migrateDecor(['desk_monitor'],undefined),
  claimedTrophies: [],
  simAchUnlocked: false,
  creativity: 50,
  energy: 85,
  achievementMood: 70,
  transactions: [],
  hrRequests: [],
  totalIssued: 0,
  deptBonus: 0,
  darkMode: false,
  muted: false,
};

function formatNowTime(): string {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `방금 ${hh}:${mm}`;
}

function loadInitialState(): VoxeraState {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<VoxeraState>;
      const personnel = migratePersonnel(parsed);
      const inventoryIds = [...new Set([...(Array.isArray(parsed.inventoryIds) ? parsed.inventoryIds : DEFAULT_STATE.inventoryIds), ...STARTER_KIT])];
      const equippedIds = migrateEquipment(parsed.equippedIds || DEFAULT_STATE.equippedIds, inventoryIds);
      return migrateGameWallet({
        ...DEFAULT_STATE,
        ...parsed,
        walletSeparationVersion: parsed.walletSeparationVersion,
        ...personnel,
        hunterXp: migrateHunterXp(parsed),
        pointGrants: Array.isArray(parsed.pointGrants) ? parsed.pointGrants : [],
        peakPoints: Math.max(0, parsed.points || 0, parsed.peakPoints || 0),
        gameCoins: Number.isFinite(parsed.gameCoins) ? parsed.gameCoins! : 3200,
        gamePeakCoins: Math.max(3200, parsed.gameCoins || 0, parsed.gamePeakCoins || 0),
        activityRequests: snapshotApplicants(Array.isArray(parsed.activityRequests) ? parsed.activityRequests : [],personnel.members,personnel.teams),
        equippedIds,
        weaponName: ALL_GEAR.find(g=>g.id===equippedIds.weapon)?.name || '맨손',
        inventoryIds,
        perks: Array.isArray(parsed.perks) ? parsed.perks : DEFAULT_STATE.perks,
        usedPerks: Array.isArray(parsed.usedPerks) ? parsed.usedPerks : DEFAULT_STATE.usedPerks,
        placedDecorIds: Array.isArray(parsed.placedDecorIds)
          ? parsed.placedDecorIds
          : DEFAULT_STATE.placedDecorIds,
        decorLayout: migrateDecor(Array.isArray(parsed.placedDecorIds)?parsed.placedDecorIds:DEFAULT_STATE.placedDecorIds,parsed.decorLayout),
        claimedTrophies: Array.isArray(parsed.claimedTrophies)
          ? parsed.claimedTrophies
          : DEFAULT_STATE.claimedTrophies,
        transactions:
          Array.isArray(parsed.transactions) && parsed.transactions.length > 0
            ? parsed.transactions
            : DEFAULT_STATE.transactions,
        hrRequests:
          Array.isArray(parsed.hrRequests) && parsed.hrRequests.length > 0
            ? parsed.hrRequests
            : DEFAULT_STATE.hrRequests,
      });
    }
  } catch {
    // Fallback to default state
  }
  return DEFAULT_STATE;
}

interface VoxeraContextValue {
  cloud: ReturnType<typeof useCloudGame>;
  state: VoxeraState;
  profile: CompanyMember & {teamName:string};
  updateMember: (id:string|undefined,name:string,teamId:string,role?:MemberRole) => {ok:boolean;message:string};
  updateTeam: (id:string|undefined,name:string) => {ok:boolean;message:string};
  activeView: AppView;
  setActiveView: (view: AppView) => void;
  achievements: AchievementDef[];
  doneAchievementsCount: number;
  inventory: GearItem[];
  equipped: Record<EquippedSlot, GearItem | null>;
  hunterStats: HunterCombatStats;
  hunterProgress: ReturnType<typeof getHunterProgress>;
  earnGameCoins: (delta: number, title: string, subtitle?: string) => void;
  redeemPerk: (couponId: string) => { ok: boolean; message: string };
  useCouponInWallet: (couponId: string) => { ok: boolean; message: string };
  moveDecor: (id:string,position:DecorPlacement|null) => void;
  buyDecor: (
    decorId: string,
    cost: number,
    decoGain: number,
    title: string
  ) => { ok: boolean; message: string };
  enjoyHobby: (creativityBoost: number, energyBoost: number) => void;
  recordMonsterKill: (
    monsterName: string,
    zoneName: string,
    reward: number,
    dropId: string,
    experience: number
  ) => GearItem;
  equipGear: (gearId: string, slot?: EquippedSlot) => GearItem | undefined;
  unequipGear: (slot: EquippedSlot) => void;
  claimTrophy: (id: string, rewardPts: number, title: string) => boolean;
  unlockSimAchievement: () => boolean;
  decideHrRequest: (id: number, status: HrRequestStatus) => void;
  resetHrPoints: (target:string) => string;
  grantHrBonus: (target: string, amount: number, reason: string) => string;
  submitActivity: (input: ActivitySubmission) => {ok:boolean;message:string};
  reviewActivity: (id:string,status:'approved'|'rejected',note:string) => boolean;
  toggleDarkMode: () => void;
  toggleMuted: () => void;
}

const VoxeraContext = createContext<VoxeraContextValue | null>(null);

export function VoxeraProvider({ children }: { children: React.ReactNode }) {
  const [state, updateState] = useState<VoxeraState>(loadInitialState);
  const currentState = useRef(state);
  const setState = (update: (prev: VoxeraState) => VoxeraState) => {
    const result = update(currentState.current);
    const next = { ...result, peakPoints: Math.max(currentState.current.peakPoints, result.points), members: result.members.map(m=>m.id===SELF_ID?{...m,points:result.points}:m) };
    currentState.current = next;
    updateState(next);
  };
  const cloud=useCloudGame(state,game=>{const next=applyGameSave(currentState.current,game);currentState.current=next;updateState(next);});
  const self = state.members.find(m=>m.id===SELF_ID)!;
  const profile = {...self,teamName:teamLabel(state.teams,self.teamId)};
  const [activeView, setActiveView] = useState<AppView>('studio');

  useEffect(() => {
    // Coalesce rapid actions and serialize only after the interaction has painted.
    let idle: number | undefined;
    const timer = window.setTimeout(() => {
      const persist = () => {
        try { localStorage.setItem(STORE_KEY, JSON.stringify(currentState.current)); } catch { /* Storage may be unavailable. */ }
      };
      if ('requestIdleCallback' in window) idle = window.requestIdleCallback(persist, { timeout: 1000 });
      else persist();
    }, 150);
    return () => {
      window.clearTimeout(timer);
      if (idle !== undefined) window.cancelIdleCallback(idle);
    };
  }, [state]);

  useEffect(() => {
    const flush = () => {
      try { localStorage.setItem(STORE_KEY, JSON.stringify(currentState.current)); } catch { /* Keep the app usable without storage. */ }
    };
    const onVisibility = () => { if (document.visibilityState === 'hidden') flush(); };
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      flush();
      window.removeEventListener('pagehide', flush);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.darkMode);
  }, [state.darkMode]);

  const inventory = useMemo(() => {
    return state.inventoryIds
      .map((id) => ALL_GEAR.find((g) => g.id === id))
      .filter((g): g is GearItem => Boolean(g));
  }, [state.inventoryIds]);

  const equipped = useMemo(() => {
    return Object.fromEntries(Object.entries(state.equippedIds).map(([slot,id])=>[slot,ALL_GEAR.find(g=>g.id===id)||null])) as Record<EquippedSlot,GearItem|null>;
  }, [state.equippedIds]);

  const hunterStats = useMemo(() => {
    return hunterCombatStats(state.equippedIds,state.hunterXp);
  }, [state.equippedIds,state.hunterXp]);
  const hunterProgress=getHunterProgress(state.hunterXp);

  const achievements = useMemo<AchievementDef[]>(() => {
    const pts = state.gamePeakCoins;
    const perksCnt = state.workCompletedCount;
    const kills = state.kills || 0;
    const hasGear = state.weaponName && !['훈련용 목검', '맨손'].includes(state.weaponName) ? 1 : 0;
    const deco = state.deco || 780;

    return [
      {
        id: 't_pts3000',
        cat: 'work',
        title: '게임 골드 3,000 G 달성',
        desc: '게임 활동과 사냥으로 골드를 모으세요. 복지 포인트와 별개입니다.',
        cur: Math.min(pts, 3000),
        max: 3000,
        unit: 'G',
        rewardPts: 300,
        rewardLabel: '게임 골드 +300 G',
        targetView: 'studio',
      },
      {
        id: 't_perk1',
        cat: 'work',
        title: '라이프 첫 가상 직업 활동',
        desc: '마이 하우스에서 가상 직업 활동을 1회 완료하세요.',
        cur: Math.min(perksCnt, 1),
        max: 1,
        unit: '회',
        rewardPts: 400,
        rewardLabel: '게임 골드 +400 G',
        targetView: 'myhouse',
      },
      {
        id: 't_hunt3',
        cat: 'hunt',
        title: '몬스터 헌터 입문 (3마리 처치)',
        desc: '복셀 사냥터에서 몬스터 3마리를 처치해 사내 활력을 높이세요.',
        cur: Math.min(kills, 3),
        max: 3,
        unit: '마리',
        rewardPts: 500,
        rewardLabel: '게임 골드 +500 G',
        targetView: 'hunt',
      },
      {
        id: 't_gear1',
        cat: 'hunt',
        title: '희귀 무기 장착 완료',
        desc: '기본 목검 외의 검·단검·활·총·도끼 무기를 획득해 장착하세요.',
        cur: hasGear,
        max: 1,
        unit: '개',
        rewardPts: 600,
        rewardLabel: '게임 골드 +600 G',
        targetView: 'hunt',
      },
      {
        id: 't_deco1000',
        cat: 'life',
        title: '인테리어 지수 1,000점 달성',
        desc: '게임 속 인테리어 지수를 1,000점 이상으로 꾸미세요.',
        cur: Math.min(deco, 1000),
        max: 1000,
        unit: '점',
        rewardPts: 500,
        rewardLabel: '게임 골드 +500 G',
        targetView: 'studio',
      },
      {
        id: 't_pts5000',
        cat: 'life',
        title: '게임 골드 수집가 (5,000 G)',
        desc: '게임 골드 5,000 G를 모아 라이프 콘텐츠를 즐기세요.',
        cur: Math.min(pts, 5000),
        max: 5000,
        unit: 'G',
        rewardPts: 1000,
        rewardLabel: '게임 골드 +1,000 G',
        targetView: 'myhouse',
      },
    ];
  }, [state.gamePeakCoins, state.workCompletedCount, state.kills, state.weaponName, state.deco]);

  const doneAchievementsCount = useMemo(
    () => achievements.filter((a) => a.cur >= a.max || state.claimedTrophies.includes(a.id)).length,
    [achievements, state.claimedTrophies]
  );

  const earnGameCoins = (delta: number, _title: string, _subtitle = '가상 직업 활동') => {
    playVoxelSound('coin',state.muted);
    setState(prev=>({...awardGameCoins(prev,delta,_title,_subtitle), workCompletedCount:prev.workCompletedCount+1,
      workSkillLevel:Math.min(10,4+Math.floor((prev.workCompletedCount+1)/2)),
      achievementMood:Math.min(100,prev.achievementMood+6),creativity:Math.min(100,prev.creativity+4)}));
  };

  const redeemPerk = (couponId: string): { ok: boolean; message: string } => {
    const coupon = WELFARE_CATALOG.find((c) => c.id === couponId);
    if (!coupon) return { ok: false, message: '존재하지 않는 복지 항목입니다.' };

    const live = currentState.current;
    if (live.perks.includes(couponId) && !live.usedPerks.includes(couponId)) {
      return { ok: false, message: '이미 보유하거나 승인 대기 중인 혜택입니다. 복지 지갑에서 확인하세요.' };
    }

    if (live.points < coupon.cost) {
      playVoxelSound('hit', state.muted);
      return {
        ok: false,
        message: '복지 포인트가 부족해요! 실제 사내 활동을 제출하고 HR 승인을 받아보세요.',
      };
    }

    playVoxelSound('redeem', state.muted);
    setState((prev) => {
      const nextPerks = prev.perks.includes(couponId) ? prev.perks : [...prev.perks, couponId];
      const nextUsed = prev.usedPerks.filter((id) => id !== couponId);
      const newTx: PointTransaction = {
        id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: coupon.title,
        subtitle: '복지몰 쿠폰 교환',
        amount: -coupon.cost,
        timestamp: formatNowTime(),
      };
      const nextHr = coupon.requiresApproval
        ? [
            {
              id: Date.now(),
              memberId: SELF_ID,
              user: `${profile.name} · ${profile.teamName}`,
              perk: coupon.title,
              cost: coupon.cost,
              status: 'pending' as HrRequestStatus,
              couponId: coupon.id,
              chargedToAccount: true,
            },
            ...prev.hrRequests,
          ]
        : prev.hrRequests;

      return {
        ...prev,
        points: prev.points - coupon.cost,
        perks: nextPerks,
        usedPerks: nextUsed,
        transactions: [newTx, ...prev.transactions].slice(0, 16),
        hrRequests: nextHr,
      };
    });

    return {
      ok: true,
      message: coupon.requiresApproval
        ? `[${coupon.title}] 발급 및 HR 승인 대기열에 등록되었습니다!`
        : `[${coupon.title}] 발급 완료! 복지 지갑에서 바코드를 바로 사용할 수 있어요.`,
    };
  };

  const useCouponInWallet = (couponId: string): { ok: boolean; message: string } => {
    const coupon = WELFARE_CATALOG.find((c) => c.id === couponId);
    if (!coupon) return { ok: false, message: '쿠폰 정보를 찾을 수 없습니다.' };

    const live = currentState.current;
    if (!live.perks.includes(couponId)) {
      return redeemPerk(couponId);
    }

    if (couponStatus(live, coupon) === 'pending') {
      return { ok: false, message: 'HR 승인 대기 중입니다. 승인 완료 후 사용할 수 있어요.' };
    }
    if (couponStatus(live, coupon) === 'rejected') {
      return { ok: false, message: '반려된 혜택입니다. 다시 신청해 주세요.' };
    }
    if (live.usedPerks.includes(couponId)) {
      return { ok: true, message: '이미 사용 완료 처리된 복지 쿠폰입니다.' };
    }

    playVoxelSound('coin', state.muted);
    setState((prev) => ({
      ...prev,
      usedPerks: [...prev.usedPerks, couponId],
    }));

    return { ok: true, message: `[${coupon.title}] 복지 혜택 사용 처리가 완료되었습니다!` };
  };

  const buyDecor = (id:string,_cost:number,_gain:number,_title:string):{ok:boolean;message:string} => {
    const before=currentState.current;const item=DECOR_ITEMS.find(i=>i.id===id);
    if(!item)return {ok:false,message:'소품 정보를 찾을 수 없습니다.'};
    if(before.placedDecorIds.includes(id))return {ok:true,message:'보유한 소품입니다. 방에서 위치를 선택해 배치하세요.'};
    const next=purchaseDecor(before,id);
    if(next===before)return {ok:false,message:'게임 골드가 부족하거나 소품의 해금 조건을 충족하지 못했습니다.'};
    setState(()=>next);playVoxelSound('redeem',before.muted);
    return {ok:true,message:item.name+' 구매 완료! 원하는 위치로 옮겨 배치하세요.'};
  };
  const moveDecor=(id:string,position:DecorPlacement|null)=>setState(prev=>placeDecor(prev,id,position));

  const enjoyHobby = (creativityBoost: number, energyBoost: number) => {
    playVoxelSound('coin', state.muted);
    setState((prev) => ({
      ...prev,
      creativity: Math.min(100, prev.creativity + creativityBoost),
      energy: Math.min(100, prev.energy + energyBoost),
    }));
  };

  const recordMonsterKill = (monsterName: string, zoneName: string, reward: number, dropId: string, experience: number): GearItem => {
    const dropItem=ALL_GEAR.find(g=>g.id===dropId)||ALL_GEAR.find(g=>g.id==='sword1')!;
    playVoxelSound('victory',state.muted);
    setState(prev=>({...awardHunterXp(awardGameCoins(prev,reward,zoneName+' · '+monsterName,'몬스터 처치 보상'),experience),kills:prev.kills+1,
      inventoryIds:prev.inventoryIds.includes(dropItem.id)?prev.inventoryIds:[dropItem.id,...prev.inventoryIds]}));
    return dropItem;
  };

  const equipGear = (gearId: string, slot?: EquippedSlot): GearItem | undefined => {
    const gear = ALL_GEAR.find((g) => g.id === gearId);
    if (!gear || !currentState.current.inventoryIds.includes(gearId)) return undefined;
    const nextIds = equipItem(currentState.current.equippedIds, currentState.current.inventoryIds, gearId, slot);
    if(nextIds === currentState.current.equippedIds) return undefined;
    playVoxelSound('click', state.muted);
    setState((prev) => ({
      ...prev,
      weaponName: gear.slot === 'weapon' ? gear.name : prev.weaponName,
      equippedIds: nextIds,
    }));
    return gear;
  };

  const unequipGear = (slot: EquippedSlot) => {
    playVoxelSound('click', state.muted);
    setState(prev=>({...prev, equippedIds:{...prev.equippedIds,[slot]:null}, weaponName:slot==='weapon'?'맨손':prev.weaponName}));
  };

  const claimTrophy = (id: string, rewardPts: number, title: string): boolean => {
    const achievement = achievements.find((a) => a.id === id);
    if (!achievement || achievement.cur < achievement.max || currentState.current.claimedTrophies.includes(id)) return false;
    rewardPts = achievement.rewardPts;
    title = achievement.title;
    playVoxelSound('victory', state.muted);
    setState(prev=>({...awardGameCoins(prev,rewardPts,title,'게임 업적 보상'),claimedTrophies:[...prev.claimedTrophies,id]}));
    return true;
  };

  const unlockSimAchievement = (): boolean => {
    if (state.simAchUnlocked) return false;
    playVoxelSound('victory', state.muted);
    setState((prev) => ({
      ...prev,
      simAchUnlocked: true,
      creativity: Math.max(prev.creativity, 80),
      achievementMood: Math.min(100, prev.achievementMood + 15),
    }));
    return true;
  };

  const decideHrRequest = (id: number, status: HrRequestStatus) => {
    playVoxelSound(status === 'approved' ? 'coin' : 'click', state.muted);
    setState((prev) => resolveHrRequest(prev, id, status, formatNowTime()));
  };

  const grantHrBonus = (target: string, amount: number, reason: string): string => {
    const before=currentState.current;
    const next=grantMemberPoints(before,target,amount,reason,crypto.randomUUID(),formatNowTime());
    if(next===before)return '지급 대상·사유·포인트를 확인해 주세요.';
    setState(()=>next);playVoxelSound('victory',state.muted);
    const label=target==='all' ? '등록 임직원 '+before.members.length+'명' : target.startsWith('team:') ? teamLabel(before.teams,target.slice(5))+' '+next.pointGrants[0].memberIds.length+'명' : before.members.find(m=>m.id===target)?.name;
    return label+'에게 1인당 '+amount.toLocaleString()+' P를 지급했습니다.';
  };
  const resetHrPoints = (target:string) => {
    const before=currentState.current;
    const next=resetMemberPoints(before,target,crypto.randomUUID(),formatNowTime());
    if(next===before)return '초기화할 복지 포인트가 없습니다.';
    setState(()=>next);
    return '선택한 대상의 복지 포인트 잔액을 0 P로 초기화했습니다.';
  };
  const updateMember = (id:string|undefined,name:string,teamId:string,role?:MemberRole) => {
    const before=currentState.current;const next=saveMember(before,id||crypto.randomUUID(),name,teamId,role);
    if(next===before)return {ok:false,message:'이름은 1~30자로 입력하고 소속 팀을 선택해 주세요.'};
    setState(()=>next);return {ok:true,message:'이름·소속 팀·직급을 저장했습니다.'};
  };
  const updateTeam = (id:string|undefined,name:string) => {
    const before=currentState.current;const next=saveTeam(before,id||crypto.randomUUID(),name);
    if(next===before)return {ok:false,message:'팀 이름을 1~40자로 입력해 주세요. 같은 이름의 팀은 중복 등록할 수 없습니다.'};
    setState(()=>next);return {ok:true,message:'사내 팀을 저장했습니다.'};
  };

  const submitActivity = (input: Pick<ActivityRequest,'policyId'|'date'|'evidence'|'reference'>) => {
    const clean={...input,evidence:input.evidence.trim(),reference:input.reference.trim()};
    const error=validateActivity(currentState.current,clean,seoulToday());
    if(error)return {ok:false,message:error};
    const request=buildActivityRequest(currentState.current,clean,crypto.randomUUID(),new Date().toISOString());
    setState(prev=>({...prev,activityRequests:[request,...prev.activityRequests]}));
    return {ok:true,message:request.kind==='recommendation'?'추천을 제출했습니다. HR 승인 후 추천받은 당사자에게 포인트가 지급됩니다.':'활동을 제출했습니다. HR 승인 후 복지 포인트가 적립됩니다.'};
  };
  const reviewActivity = (id:string,status:'approved'|'rejected',note:string) => {
    const before=currentState.current;
    const next=resolveActivity(before,id,status,note,formatNowTime());
    if(next===before)return false;
    setState(()=>next);return true;
  };

  const toggleDarkMode = () => {
    setState((prev) => ({ ...prev, darkMode: !prev.darkMode }));
  };

  const toggleMuted = () => {
    setState((prev) => ({ ...prev, muted: !prev.muted }));
  };

  const value: VoxeraContextValue = {
    cloud,
    state,
    profile,
    updateMember,
    updateTeam,
    activeView,
    setActiveView,
    achievements,
    doneAchievementsCount,
    inventory,
    equipped,
    hunterStats,
    hunterProgress,
    earnGameCoins,
    redeemPerk,
    useCouponInWallet,
    buyDecor,
    moveDecor,
    enjoyHobby,
    recordMonsterKill,
    equipGear,
    unequipGear,
    claimTrophy,
    unlockSimAchievement,
    decideHrRequest,
    grantHrBonus,
    resetHrPoints,
    submitActivity,
    reviewActivity,
    toggleDarkMode,
    toggleMuted,
  };

  return <VoxeraContext.Provider value={value}>{children}</VoxeraContext.Provider>;
}

export function useVoxera(): VoxeraContextValue {
  const ctx = useContext(VoxeraContext);
  if (!ctx) throw new Error('useVoxera must be used within VoxeraProvider');
  return ctx;
}
