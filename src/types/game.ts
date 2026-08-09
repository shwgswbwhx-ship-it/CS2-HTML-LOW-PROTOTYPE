export type Faction = 'CT' | 'T';

export type WeaponCategory = 'Rifle' | 'Pistol' | 'Knife' | 'Grenade' | 'Mid-Tier' | 'Equipment';

export type WeaponId = 
  | 'ak47' 
  | 'm4a1s' 
  | 'awp' 
  | 'deagle' 
  | 'usps' 
  | 'glock18'
  | 'dual_berettas'
  | 'p250'
  | 'fiveseven_tec9'
  | 'nova'
  | 'xm1014'
  | 'mp9_mac10'
  | 'p90'
  | 'ump45'
  | 'famas_galil'
  | 'aug_sg553'
  | 'knife_default' 
  | 'knife_butterfly' 
  | 'knife_karambit'
  | 'smoke'
  | 'he_grenade'
  | 'flashbang'
  | 'incendiary_molotov'
  | 'decoy'
  | 'kevlar'
  | 'kevlar_helmet'
  | 'zeus'
  | 'defuse_kit';

export type SkinId = 
  | 'vanilla' 
  | 'fade' 
  | 'doppler_p2' 
  | 'case_hardened' 
  | 'asiimov' 
  | 'crimson_web' 
  | 'dragon_lore'
  | 'printstream'
  | 'hyper_beast'
  | 'gold_arabesque';

export type SceneryId = 
  | 'ancient' 
  | 'anubis' 
  | 'dust2' 
  | 'inferno' 
  | 'italy' 
  | 'mirage' 
  | 'nuke' 
  | 'overpass';

export type MenuTab = 'PLAY' | 'INVENTORY' | 'LOADOUT' | 'STORE' | 'NEWS' | 'SETTINGS';

export type GameMode = 'COMPETITIVE' | 'DEATHMATCH' | 'INSPECT_ARENA' | 'TARGET_PRACTICE';

export interface Skin {
  id: SkinId;
  name: string;
  rarity: 'Consumer' | 'Industrial' | 'Mil-Spec' | 'Restricted' | 'Classified' | 'Covert' | 'Exceedingly Rare';
  colorHex: string;
  metalness: number;
  roughness: number;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  patternType: 'gradient' | 'marble' | 'case' | 'geometric' | 'web' | 'dragon' | 'matte' | 'iridescent';
}

export interface WeaponDef {
  id: WeaponId;
  name: string;
  category: WeaponCategory;
  price: number;
  damage: number;
  fireRate: number; // rounds per second
  magazineSize: number;
  maxAmmo: number;
  reloadTime: number; // seconds
  recoilAmount: number;
  spread: number;
  moveSpeed: number; // relative to 1.0
  hasScope: boolean;
  isKnife: boolean;
  canSilencerToggle?: boolean;
  description: string;
  availableSkins: SkinId[];
}

export interface InventoryItem {
  id: string;
  weaponId: WeaponId;
  skinId: SkinId;
  wear: number; // 0.0 (Factory New) to 1.0 (Battle-Scarred)
  floatValue: number;
  stattrak: boolean;
  stattrakKills: number;
  nametag?: string;
  acquiredAt: number;
}

export interface Loadout {
  ctPrimary: WeaponId;
  ctSecondary: WeaponId;
  ctKnife: WeaponId;
  tPrimary: WeaponId;
  tSecondary: WeaponId;
  tKnife: WeaponId;
  equippedSkins: Record<string, SkinId>; // weaponId_faction or weaponId -> skinId
}

export interface AgentCard {
  id: string;
  name: string;
  faction: Faction;
  title: string;
  patch: string;
  avatarUrl?: string;
}

export interface CrosshairSettings {
  style: 'classic' | 'static' | 'dot';
  size: number;
  thickness: number;
  gap: number;
  outline: boolean;
  dot: boolean;
  color: string;
  alpha: number;
}

export interface GameSettings {
  sensitivity: number;
  zoomSensitivity: number;
  volume: number;
  musicVolume: number;
  enableHaptics: boolean;
  graphicsQuality: 'LOW' | 'MEDIUM' | 'HIGH' | 'ULTRA';
  enableBloom: boolean;
  enableSSAO: boolean;
  enableSmokeCarving: boolean;
  fov: number;
  crosshair: CrosshairSettings;
  forceTouchControls: boolean;
}

export interface KillfeedEntry {
  id: string;
  attacker: string;
  attackerFaction: Faction;
  victim: string;
  victimFaction: Faction;
  weaponId: WeaponId;
  headshot: boolean;
  wallbang: boolean;
  throughSmoke: boolean;
  timestamp: number;
}

export interface PlayerStats {
  health: number;
  armor: number;
  hasHelmet: boolean;
  kills: number;
  deaths: number;
  assists: number;
  score: number;
  money: number;
  currentWeapon: WeaponId;
  currentSkin: SkinId;
  ammoInClip: number;
  reserveAmmo: number;
  isReloading: boolean;
  isScoping: boolean;
  isSilenced: boolean;
  isCrouching: boolean;
  isInspecting: boolean;
  isDefusing: boolean;
  hasBomb: boolean;
}

export interface BotEntity {
  id: string;
  name: string;
  faction: Faction;
  health: number;
  position: [number, number, number];
  rotationY: number;
  isAlive: boolean;
  weaponId: WeaponId;
}

export interface CaseItem {
  id: string;
  name: string;
  image: string;
  price: number;
  contains: { weaponId: WeaponId; skinId: SkinId; rarity: Skin['rarity'] }[];
}
