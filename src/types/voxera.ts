import type {AvatarAppearance} from '../data/avatar';
import type {EndgameMonsterKind} from '../data/huntEndgame';
import type { DecorLayout } from '../utils/decor';
export type AppView = 'studio' | 'company' | 'myhouse' | 'hunt' | 'wallet' | 'trophies' | 'companyTrophies' | 'gameWallet' | 'hr';

export type GearSlot = 'weapon' | 'helmet' | 'armor' | 'shield' | 'boots' | 'belt' | 'ring' | 'necklace';
export type EquippedSlot = Exclude<GearSlot, 'ring'> | 'ring1' | 'ring2';
export type EquipmentIds = Record<EquippedSlot, string | null>;

export interface GearItem {
  rarity?: 'legendary';
  image?: string;
  id: string;
  slot: GearSlot;
  kind: string;
  name: string;
  atk: number;
  def: number;
  crit: number;
  stat: string;
}

export interface MonsterInfo {
  boss?: boolean;
  level?: number;
  kind: 'slime' | 'wolf' | 'bat' | 'golem' | 'yeti' | 'wisp' | 'knight' | 'robot' | 'spider' | 'lava' | 'dragon' | 'imp'
    | 'scarab' | 'jackal' | 'sandworm' | 'sphinx' | 'crab' | 'jelly' | 'moray' | 'kraken'
    | 'cloudram' | 'skymanta' | 'rook' | 'thunderbird' | 'toadstool' | 'mantis' | 'caveslug' | 'mycelia'
    | 'orbeye' | 'comethare' | 'orbitserpent' | 'eclipsearchon'
    | 'thornhog' | 'petalmantis' | 'briarfae' | 'thornstag'
    | 'gearmouse' | 'cogknight' | 'hourglassowl' | 'clocklion' | EndgameMonsterKind;
  attack: number;
  tier: string;
  name: string;
  maxHp: number;
  reward: number;
}

export interface HuntingZone {
  id: number;
  name: string;
  diff: string;
  levelLabel: string;
  dropHint: string;
  img: string;
  monsters: MonsterInfo[];
  drops: string[];
}

export interface WelfareCoupon {
  id: string;
  title: string;
  cat: string;
  cost: number;
  code: string;
  desc: string;
  requiresApproval?: boolean;
}

export interface PointTransaction {
  id: string;
  title: string;
  subtitle: string;
  amount: number;
  timestamp: string;
}

export type HrRequestStatus = 'pending' | 'approved' | 'rejected';

export interface HrRequest {
  memberId?: string;
  id: number;
  user: string;
  perk: string;
  cost: number;
  status: HrRequestStatus;
  couponId?: string;
  chargedToAccount?: boolean;
}

export interface AchievementDef {
  id: string;
  cat: 'work' | 'hunt' | 'life';
  title: string;
  desc: string;
  cur: number;
  max: number;
  unit: string;
  rewardPts: number;
  rewardLabel: string;
  targetView: AppView;
}

export interface VoxeraState {
  avatarAppearance?: AvatarAppearance|null;
  gameTransactions?: PointTransaction[];
  walletSeparationVersion?: number;
  hunterXp: number;
  teams: CompanyTeam[];
  members: CompanyMember[];
  pointGrants: PointGrant[];
  gameCoins: number;
  gamePeakCoins: number;
  activityRequests: ActivityRequest[];
  points: number;
  peakPoints: number;
  deco: number;
  kills: number;
  workSkillLevel: number;
  workCompletedCount: number;
  weaponName: string;
  equippedIds: EquipmentIds;
  inventoryIds: string[];
  perks: string[];
  usedPerks: string[];
  placedDecorIds: string[];
  decorLayout: DecorLayout;
  claimedTrophies: string[];
  simAchUnlocked: boolean;
  creativity: number;
  energy: number;
  achievementMood: number;
  transactions: PointTransaction[];
  hrRequests: HrRequest[];
  totalIssued: number;
  deptBonus: number;
  darkMode: boolean;
  muted: boolean;
}

export type MemberRole='employee'|'lead'|'executive';
export interface ActivityRequest {
  kind?: 'self'|'recommendation';
  recommenderId?: string;
  recommenderName?: string;
  recommenderTeam?: string;
  recommenderRole?: MemberRole;
  applicantRole?: MemberRole;
  awardedPoints?: number;
  memberId?: string;
  applicantName?: string;
  applicantTeam?: string;
  id: string;
  policyId: string;
  title: string;
  date: string;
  evidence: string;
  reference: string;
  status: HrRequestStatus;
  submittedAt: string;
  reviewedAt?: string;
  reviewNote?: string;
}

export interface CompanyTeam { id: string; name: string; }
export interface CompanyMember { id: string; name: string; teamId: string; points: number; role?: MemberRole; }
export interface PointGrant { id: string; memberIds: string[]; amount: number; reason: string; timestamp: string; }

export type ActivitySubmission=Pick<ActivityRequest,'policyId'|'date'|'evidence'|'reference'|'kind'|'memberId'|'recommenderId'>;
