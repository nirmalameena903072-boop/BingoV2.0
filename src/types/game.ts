/**
 * BINGO V 2.0 — Core Game Type Definitions
 * ----------------------------------------
 * Single source of truth for every domain model that flows between
 * Firebase, the UI shell, and (later) the gameplay engine.
 *
 * Keep this file dependency-free. No Firebase imports here — timestamps
 * are modeled as `number` (epoch ms) so the type layer stays portable.
 */

/* ------------------------------------------------------------------ */
/* Rank & Progression                                                  */
/* ------------------------------------------------------------------ */

export type RankTier =
  | 'Bronze'
  | 'Silver'
  | 'Gold'
  | 'Platinum'
  | 'Diamond'
  | 'Grandmaster'
  | 'Void Emperor';

/** Ordered ladder — index 0 is the entry tier. */
export const RANK_TIERS: readonly RankTier[] = [
  'Bronze',
  'Silver',
  'Gold',
  'Platinum',
  'Diamond',
  'Grandmaster',
  'Void Emperor',
] as const;

/* ------------------------------------------------------------------ */
/* Match Configuration                                                 */
/* ------------------------------------------------------------------ */

export type GameMode = 'solo' | 'duo' | 'triple' | 'squad';

export const GAME_MODES: readonly GameMode[] = [
  'solo',
  'duo',
  'triple',
  'squad',
] as const;

export type QueueType = 'ranked' | 'unranked' | 'bot-training';

export type BotDifficulty =
  | 'Easy'
  | 'Medium'
  | 'Hard'
  | 'Extreme'
  | "You Can't Even Play";

export const BOT_DIFFICULTIES: readonly BotDifficulty[] = [
  'Easy',
  'Medium',
  'Hard',
  'Extreme',
  "You Can't Even Play",
] as const;

/* ------------------------------------------------------------------ */
/* Cosmetics                                                           */
/* ------------------------------------------------------------------ */

export type CosmeticSlot =
  | 'theme'
  | 'cutAnim'
  | 'frame'
  | 'intro'
  | 'emote';

export type CosmeticRarity =
  | 'standard'
  | 'rare'
  | 'epic'
  | 'legendary'
  | 'void';

export interface CosmeticItem {
  id: string;
  name: string;
  slot: CosmeticSlot;
  rarity: CosmeticRarity;
  /** Price in coins (0 = granted by default / not for sale). */
  priceCoins: number;
  /** Price in void shards (premium currency). */
  priceVoidShards: number;
  /** Short flavor text shown in the locker. */
  description: string;
  /** Optional preview swatch / asset key. */
  previewKey?: string;
}

export interface EquippedCosmetics {
  theme: string;
  cutAnim: string;
  frame: string;
  intro: string;
  emotes: string[];
}

/* ------------------------------------------------------------------ */
/* Redeem Codes                                                        */
/* ------------------------------------------------------------------ */

export interface RedeemCode {
  code: string;
  /** Reward payload keyed by currency / cosmetic id. */
  rewards: {
    coins?: number;
    voidShards?: number;
    rp?: number;
    cosmeticIds?: string[];
  };
  /** Max total redemptions across all users (0 = unlimited). */
  maxUses: number;
  /** Number of times this code has been redeemed so far. */
  usedCount: number;
  /** Epoch ms after which the code is invalid (null = never expires). */
  expiresAt: number | null;
  isActive: boolean;
}

/* ------------------------------------------------------------------ */
/* User Profile (Firestore `users/{uid}`)                              */
/* ------------------------------------------------------------------ */

export interface UserProfile {
  uid: string;
  username: string;
  /** 4-digit display tag, stored without the leading '#'. */
  tag: string;
  isGuest: boolean;

  rp: number;
  rankTier: RankTier;
  coins: number;
  voidShards: number;

  wins: number;
  losses: number;
  winStreak: number;
  bestStreak: number;

  equipped: EquippedCosmetics;
  unlockedCosmetics: string[];

  friends: string[];
  isBanned: boolean;

  /** Epoch ms — normalized from Firestore serverTimestamp on read. */
  createdAt: number | null;
}

/* ------------------------------------------------------------------ */
/* Room / Match State (Realtime Database `rooms/{roomId}`)             */
/* ------------------------------------------------------------------ */

export type RoomStatus =
  | 'waiting'
  | 'countdown'
  | 'in-progress'
  | 'finished'
  | 'abandoned';

export interface RoomPlayer {
  uid: string;
  username: string;
  tag: string;
  rankTier: RankTier;
  isBot: boolean;
  botDifficulty?: BotDifficulty;
  ready: boolean;
  /** Seat index 0..N — determines board position / turn order. */
  seat: number;
  /** Live score snapshot for HUD rendering. */
  score: number;
  connected: boolean;
}

export interface RoomState {
  roomId: string;
  mode: GameMode;
  queueType: QueueType;
  status: RoomStatus;
  /** 6-char join code for private rooms (null for matchmade rooms). */
  joinCode: string | null;
  hostUid: string;
  maxPlayers: number;
  players: Record<string, RoomPlayer>;
  /** Server-authoritative epoch ms for phase transitions. */
  phaseEndsAt: number | null;
  createdAt: number;
  /** Winner uid once status === 'finished'. */
  winnerUid: string | null;
}

/* ------------------------------------------------------------------ */
/* Auth / Session helpers                                              */
/* ------------------------------------------------------------------ */

/** Result of the admin-gate lookup against `config/admins`. */
export interface AdminConfig {
  /** Array of uids permitted to see the Admin tab. */
  uids: string[];
}