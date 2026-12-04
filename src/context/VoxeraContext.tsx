import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  ALL_GEAR,
  INITIAL_HR_REQUESTS,
  INITIAL_TRANSACTIONS,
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
import { equipmentStats, equipItem, migrateEquipment, STARTER_KIT } from '../utils/equipment';

const STORE_KEY = 'voxera_work_life_v1';

const DEFAULT_STATE: VoxeraState = {
  points: 3200,
  peakPoints: 3200,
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
  perks: ['coffee'],
  usedPerks: [],
  placedDecorIds: ['desk_monitor'],
  claimedTrophies: [],
  simAchUnlocked: false,
  creativity: 50,
  energy: 85,
  achievementMood: 70,
  transactions: INITIAL_TRANSACTIONS,
  hrRequests: INITIAL_HR_REQUESTS,
  totalIssued: 142800,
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
      const inventoryIds = [...new Set([...(Array.isArray(parsed.inventoryIds) ? parsed.inventoryIds : DEFAULT_STATE.inventoryIds), ...STARTER_KIT])];
      const equippedIds = migrateEquipment(parsed.equippedIds || DEFAULT_STATE.equippedIds, inventoryIds);
      return {
        ...DEFAULT_STATE,
        ...parsed,
        peakPoints: Math.max(3200, parsed.points || 0, parsed.peakPoints || 0),
        equippedIds,
        weaponName: ALL_GEAR.find(g=>g.id===equippedIds.weapon)?.name || '맨손',
        inventoryIds,
        perks: Array.isArray(parsed.perks) ? parsed.perks : DEFAULT_STATE.perks,
        usedPerks: Array.isArray(parsed.usedPerks) ? parsed.usedPerks : DEFAULT_STATE.usedPerks,
        placedDecorIds: Array.isArray(parsed.placedDecorIds)
          ? parsed.placedDecorIds
          : DEFAULT_STATE.placedDecorIds,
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
      };
    }
  } catch {
    // Fallback to default state
  }
  return DEFAULT_STATE;
}

interface VoxeraContextValue {
  state: VoxeraState;
  activeView: AppView;
  setActiveView: (view: AppView) => void;
  achievements: AchievementDef[];
  doneAchievementsCount: number;
  inventory: GearItem[];
  equipped: Record<EquippedSlot, GearItem | null>;
  hunterStats: { atk: number; def: number; crit: number };
  earnWorkPoints: (delta: number, title: string, subtitle?: string) => void;
  redeemPerk: (couponId: string) => { ok: boolean; message: string };
  useCouponInWallet: (couponId: string) => { ok: boolean; message: string };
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
    dropId: string
  ) => GearItem;
  equipGear: (gearId: string, slot?: EquippedSlot) => GearItem | undefined;
  unequipGear: (slot: EquippedSlot) => void;
  claimTrophy: (id: string, rewardPts: number, title: string) => boolean;
  unlockSimAchievement: () => boolean;
  decideHrRequest: (id: number, status: HrRequestStatus) => void;
  grantHrBonus: (target: 'jiwoo' | 'all', amount: number, reason: string) => string;
  toggleDarkMode: () => void;
  toggleMuted: () => void;
}

const VoxeraContext = createContext<VoxeraContextValue | null>(null);

export function VoxeraProvider({ children }: { children: React.ReactNode }) {
  const [state, updateState] = useState<VoxeraState>(loadInitialState);
  const currentState = useRef(state);
  const setState = (update: (prev: VoxeraState) => VoxeraState) => {
    const result = update(currentState.current);
    const next = { ...result, peakPoints: Math.max(currentState.current.peakPoints, result.points) };
    currentState.current = next;
    updateState(next);
  };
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
    return equipmentStats(state.equippedIds);
  }, [state.equippedIds]);

  const achievements = useMemo<AchievementDef[]>(() => {
    const pts = state.peakPoints;
    const perksCnt = state.perks.length;
    const kills = state.kills || 0;
    const hasGear = state.weaponName && !['훈련용 목검', '맨손'].includes(state.weaponName) ? 1 : 0;
    const deco = state.deco || 780;

    return [
      {
        id: 't_pts3000',
        cat: 'work',
        title: '첫 복지 포인트 3,000 P 달성',
        desc: '사내 업무 또는 사냥으로 복지 포인트 3,000P를 모으세요.',
        cur: Math.min(pts, 3000),
        max: 3000,
        unit: 'P',
        rewardPts: 300,
        rewardLabel: '보너스 +300 P',
        targetView: 'studio',
      },
      {
        id: 't_perk1',
        cat: 'work',
        title: '사내 복지몰 첫 혜택 교환',
        desc: '사내 복지몰에서 카페 쿠폰이나 식대 등 혜택을 1회 이상 교환하세요.',
        cur: Math.min(perksCnt, 1),
        max: 1,
        unit: '회',
        rewardPts: 400,
        rewardLabel: '보너스 +400 P',
        targetView: 'wallet',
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
        rewardLabel: '보너스 +500 P',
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
        rewardLabel: '보너스 +600 P',
        targetView: 'hunt',
      },
      {
        id: 't_deco1000',
        cat: 'life',
        title: '오피스 인테리어 1,000 P 달성',
        desc: '데스크와 라운지 인테리어 지수를 1,000P 이상으로 꾸미세요.',
        cur: Math.min(deco, 1000),
        max: 1000,
        unit: 'P',
        rewardPts: 500,
        rewardLabel: '보너스 +500 P',
        targetView: 'studio',
      },
      {
        id: 't_pts5000',
        cat: 'life',
        title: '워케이션 마스터 (5,000 P)',
        desc: '복지 포인트 5,000P를 달성해 유급 휴가 및 워케이션을 준비하세요.',
        cur: Math.min(pts, 5000),
        max: 5000,
        unit: 'P',
        rewardPts: 1000,
        rewardLabel: '보너스 +1,000 P',
        targetView: 'wallet',
      },
    ];
  }, [state.peakPoints, state.perks.length, state.kills, state.weaponName, state.deco]);

  const doneAchievementsCount = useMemo(
    () => achievements.filter((a) => a.cur >= a.max || state.claimedTrophies.includes(a.id)).length,
    [achievements, state.claimedTrophies]
  );

  const earnWorkPoints = (delta: number, title: string, subtitle = '업무 완료 적립') => {
    playVoxelSound('coin', state.muted);
    setState((prev) => {
      const nextCount = prev.workCompletedCount + (delta > 0 ? 1 : 0);
      const nextSkill = Math.min(10, 4 + Math.floor(nextCount / 2));
      const newTx: PointTransaction = {
        id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title,
        subtitle,
        amount: delta,
        timestamp: formatNowTime(),
      };
      return {
        ...prev,
        points: prev.points + delta,
        workCompletedCount: nextCount,
        workSkillLevel: nextSkill,
        achievementMood: Math.min(100, prev.achievementMood + 6),
        creativity: Math.min(100, prev.creativity + 4),
        deptBonus: prev.deptBonus + Math.max(0, delta),
        totalIssued: prev.totalIssued + Math.max(0, delta),
        transactions: delta > 0 ? [newTx, ...prev.transactions].slice(0, 16) : prev.transactions,
      };
    });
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
        message: '복지 포인트가 부족해요! 사내 업무나 몬스터 사냥으로 포인트를 모아보세요.',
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
              user: '지우 · 프로덕트 디자인팀',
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

  const buyDecor = (
    decorId: string,
    cost: number,
    decoGain: number,
    title: string
  ): { ok: boolean; message: string } => {
    if (currentState.current.placedDecorIds.includes(decorId)) {
      return { ok: true, message: `[${title}] 항목은 이미 오피스에 배치되어 있어요!` };
    }
    if (currentState.current.points < cost) {
      playVoxelSound('hit', state.muted);
      return {
        ok: false,
        message: '복지 포인트가 부족해요! 업무를 완료해 포인트를 모아보세요.',
      };
    }

    playVoxelSound('redeem', state.muted);
    setState((prev) => {
      const newTx: PointTransaction = {
        id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title,
        subtitle: `인테리어 배치 (+${decoGain} P)`,
        amount: -cost,
        timestamp: formatNowTime(),
      };
      return {
        ...prev,
        points: prev.points - cost,
        deco: prev.deco + decoGain,
        placedDecorIds: [...prev.placedDecorIds, decorId],
        transactions: [newTx, ...prev.transactions].slice(0, 16),
      };
    });

    return { ok: true, message: `[${title}]을(를) 오피스에 배치했어요! (인테리어 +${decoGain} P)` };
  };

  const enjoyHobby = (creativityBoost: number, energyBoost: number) => {
    playVoxelSound('coin', state.muted);
    setState((prev) => ({
      ...prev,
      creativity: Math.min(100, prev.creativity + creativityBoost),
      energy: Math.min(100, prev.energy + energyBoost),
    }));
  };

  const recordMonsterKill = (
    monsterName: string,
    zoneName: string,
    reward: number,
    dropId: string
  ): GearItem => {
    const dropItem = ALL_GEAR.find((g) => g.id === dropId) || ALL_GEAR[3];
    playVoxelSound('victory', state.muted);
    setState((prev) => {
      const nextInventory = prev.inventoryIds.includes(dropItem.id)
        ? prev.inventoryIds
        : [dropItem.id, ...prev.inventoryIds];
      const newTx: PointTransaction = {
        id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: `${zoneName} · ${monsterName}`,
        subtitle: '몬스터 처치 보상',
        amount: reward,
        timestamp: formatNowTime(),
      };
      return {
        ...prev,
        points: prev.points + reward,
        kills: prev.kills + 1,
        inventoryIds: nextInventory,
        deptBonus: prev.deptBonus + reward,
        totalIssued: prev.totalIssued + reward,
        transactions: [newTx, ...prev.transactions].slice(0, 16),
      };
    });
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
    setState((prev) => {
      const newTx: PointTransaction = {
        id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: `업적 보상 · ${title}`,
        subtitle: '업적 달성 보너스',
        amount: rewardPts,
        timestamp: formatNowTime(),
      };
      return {
        ...prev,
        points: prev.points + rewardPts,
        claimedTrophies: [...prev.claimedTrophies, id],
        deptBonus: prev.deptBonus + rewardPts,
        totalIssued: prev.totalIssued + rewardPts,
        transactions: [newTx, ...prev.transactions].slice(0, 16),
      };
    });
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

  const grantHrBonus = (target: 'jiwoo' | 'all', amount: number, reason: string): string => {
    playVoxelSound('victory', state.muted);
    const cleanReason = reason.trim() || '특별 복지 보너스';
    setState((prev) => {
      const issuedDelta = target === 'jiwoo' ? amount : amount * 48;
      const newTx: PointTransaction = {
        id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: `HR 특별 지급 · ${cleanReason}`,
        subtitle: target === 'jiwoo' ? '지우 계정 지급' : '전 직원 일괄 지급',
        amount,
        timestamp: formatNowTime(),
      };
      return {
        ...prev,
        points: prev.points + amount,
        totalIssued: prev.totalIssued + issuedDelta,
        deptBonus: prev.deptBonus + amount,
        transactions: [newTx, ...prev.transactions].slice(0, 16),
      };
    });

    return target === 'jiwoo'
      ? `지우 계정에 특별 복지 포인트 +${amount.toLocaleString()} P (${cleanReason})를 즉시 지급했습니다!`
      : `전체 임직원 48명에게 +${amount.toLocaleString()} P (${cleanReason}) 일괄 지급 완료!`;
  };

  const toggleDarkMode = () => {
    setState((prev) => ({ ...prev, darkMode: !prev.darkMode }));
  };

  const toggleMuted = () => {
    setState((prev) => ({ ...prev, muted: !prev.muted }));
  };

  const value: VoxeraContextValue = {
    state,
    activeView,
    setActiveView,
    achievements,
    doneAchievementsCount,
    inventory,
    equipped,
    hunterStats,
    earnWorkPoints,
    redeemPerk,
    useCouponInWallet,
    buyDecor,
    enjoyHobby,
    recordMonsterKill,
    equipGear,
    unequipGear,
    claimTrophy,
    unlockSimAchievement,
    decideHrRequest,
    grantHrBonus,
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
