export type ArtifactRarity = 'Common' | 'Rare' | 'Epic' | 'Legendary' | 'Mythic';

export type ArtifactEffectKey =
  | 'CHRONOS_TIME'
  | 'PROMETHEUS_SIGHT'
  | 'SUN_AEGIS'
  | 'HERMES_SPRINT'
  | 'TRANSMUTE_WALL'
  | 'ASTRAL_BLINK'
  | 'CHALICE_HEAL'
  | 'SHADOW_VEIL';

export interface ArtifactItem {
  id: string;
  name: string;
  title: string;
  rarity: ArtifactRarity;
  type: 'active' | 'passive';
  lore: string;
  powerDescription: string;
  cooldown: number; // in seconds
  duration?: number; // in seconds
  effectKey: ArtifactEffectKey;
  iconName: string;
  imagePath?: string;
  discovered: boolean;
  discoveredFloor?: number;
}

export type Direction = 'up' | 'down' | 'left' | 'right';

export interface Cell {
  x: number;
  y: number;
  walls: {
    top: boolean;
    right: boolean;
    bottom: boolean;
    left: boolean;
  };
  visited: boolean;
  isExit?: boolean;
  isStart?: boolean;
  hasKey?: boolean;
  hasGate?: {
    requiredKeys: number;
    unlocked: boolean;
  };
  hasTrap?: 'spikes' | 'teleport' | 'snare' | null;
  trapTriggered?: boolean;
  artifactId?: string;
  hasManaCrystal?: boolean;
  manaCollected?: boolean;
  explored: boolean;
}

export interface Guardian {
  id: string;
  name: string;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  direction: Direction;
  patrolRoute: { x: number; y: number }[];
  currentRouteIndex: number;
  sightRadius: number;
  alert: 'idle' | 'hunting';
}

export interface ActiveEffect {
  key: ArtifactEffectKey;
  name: string;
  expiresAt: number;
  durationTotal: number;
}

export interface PlayerStats {
  x: number;
  y: number;
  renderX: number;
  renderY: number;
  hp: number;
  maxHp: number;
  mana: number;
  maxMana: number;
  keys: number;
  score: number;
  speed: number;
  direction: Direction;
  isMoving: boolean;
  baseLightRadius: number;
}

export interface FloorInfo {
  number: number;
  name: string;
  subtitle: string;
  width: number;
  height: number;
  artifactsAvailable: number;
  guardiansCount: number;
  trapsCount: number;
  accentColor: string;
}

export type GameScreen = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'VICTORY' | 'GAME_OVER' | 'FLOOR_TRANSITION';
