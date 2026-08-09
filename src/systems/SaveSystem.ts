import { GameSettings, Loadout, InventoryItem, SceneryId, Faction } from '../types/game';

const SAVE_KEY_SETTINGS = 'cs2_webgl_settings_v1';
const SAVE_KEY_LOADOUT = 'cs2_webgl_loadout_v1';
const SAVE_KEY_INVENTORY = 'cs2_webgl_inventory_v1';
const SAVE_KEY_SCENERY = 'cs2_webgl_scenery_v1';
const SAVE_KEY_FACTION = 'cs2_webgl_faction_v1';

export const DEFAULT_SETTINGS: GameSettings = {
  sensitivity: 2.2,
  zoomSensitivity: 1.0,
  volume: 0.8,
  musicVolume: 0.4,
  enableHaptics: true,
  graphicsQuality: 'HIGH',
  enableBloom: true,
  enableSSAO: true,
  enableSmokeCarving: true,
  fov: 75,
  crosshair: {
    style: 'classic',
    size: 4,
    thickness: 2,
    gap: -1,
    outline: true,
    dot: false,
    color: '#00ff66',
    alpha: 1.0,
  },
  forceTouchControls: false,
};

export const DEFAULT_LOADOUT: Loadout = {
  ctPrimary: 'm4a1s',
  ctSecondary: 'usps',
  ctKnife: 'knife_karambit',
  tPrimary: 'ak47',
  tSecondary: 'deagle',
  tKnife: 'knife_butterfly',
  equippedSkins: {
    'ak47': 'case_hardened',
    'm4a1s': 'printstream',
    'awp': 'dragon_lore',
    'deagle': 'printstream',
    'usps': 'hyper_beast',
    'knife_default': 'vanilla',
    'knife_butterfly': 'doppler_p2',
    'knife_karambit': 'fade',
  },
};

export const DEFAULT_INVENTORY: InventoryItem[] = [
  { id: 'inv_1', weaponId: 'knife_karambit', skinId: 'fade', wear: 0.012, floatValue: 0.012, stattrak: true, stattrakKills: 1337, acquiredAt: Date.now() - 10000000 },
  { id: 'inv_2', weaponId: 'knife_butterfly', skinId: 'doppler_p2', wear: 0.008, floatValue: 0.008, stattrak: true, stattrakKills: 842, acquiredAt: Date.now() - 9000000 },
  { id: 'inv_3', weaponId: 'ak47', skinId: 'case_hardened', wear: 0.045, floatValue: 0.045, stattrak: true, stattrakKills: 4521, nametag: 'Blue Gem #661', acquiredAt: Date.now() - 8000000 },
  { id: 'inv_4', weaponId: 'awp', skinId: 'dragon_lore', wear: 0.015, floatValue: 0.015, stattrak: false, stattrakKills: 0, acquiredAt: Date.now() - 7000000 },
  { id: 'inv_5', weaponId: 'm4a1s', skinId: 'printstream', wear: 0.021, floatValue: 0.021, stattrak: true, stattrakKills: 1290, acquiredAt: Date.now() - 6000000 },
  { id: 'inv_6', weaponId: 'deagle', skinId: 'printstream', wear: 0.033, floatValue: 0.033, stattrak: true, stattrakKills: 902, acquiredAt: Date.now() - 5000000 },
  { id: 'inv_7', weaponId: 'usps', skinId: 'hyper_beast', wear: 0.028, floatValue: 0.028, stattrak: false, stattrakKills: 0, acquiredAt: Date.now() - 4000000 },
  { id: 'inv_8', weaponId: 'ak47', skinId: 'asiimov', wear: 0.05, floatValue: 0.05, stattrak: false, stattrakKills: 0, acquiredAt: Date.now() - 3000000 },
  { id: 'inv_9', weaponId: 'knife_karambit', skinId: 'crimson_web', wear: 0.061, floatValue: 0.061, stattrak: true, stattrakKills: 204, acquiredAt: Date.now() - 2000000 },
  { id: 'inv_10', weaponId: 'ak47', skinId: 'gold_arabesque', wear: 0.009, floatValue: 0.009, stattrak: false, stattrakKills: 0, acquiredAt: Date.now() - 1000000 },
];

export class SaveSystem {
  static loadSettings(): GameSettings {
    try {
      const data = localStorage.getItem(SAVE_KEY_SETTINGS);
      if (data) {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(data) };
      }
    } catch (e) {
      console.warn('Failed to load settings:', e);
    }
    return { ...DEFAULT_SETTINGS };
  }

  static saveSettings(settings: GameSettings): void {
    try {
      localStorage.setItem(SAVE_KEY_SETTINGS, JSON.stringify(settings));
    } catch (e) {
      console.warn('Failed to save settings:', e);
    }
  }

  static loadLoadout(): Loadout {
    try {
      const data = localStorage.getItem(SAVE_KEY_LOADOUT);
      if (data) {
        const parsed = JSON.parse(data);
        return {
          ...DEFAULT_LOADOUT,
          ...parsed,
          equippedSkins: { ...DEFAULT_LOADOUT.equippedSkins, ...(parsed.equippedSkins || {}) }
        };
      }
    } catch (e) {
      console.warn('Failed to load loadout:', e);
    }
    return { ...DEFAULT_LOADOUT };
  }

  static saveLoadout(loadout: Loadout): void {
    try {
      localStorage.setItem(SAVE_KEY_LOADOUT, JSON.stringify(loadout));
    } catch (e) {
      console.warn('Failed to save loadout:', e);
    }
  }

  static loadInventory(): InventoryItem[] {
    try {
      const data = localStorage.getItem(SAVE_KEY_INVENTORY);
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Failed to load inventory:', e);
    }
    return [...DEFAULT_INVENTORY];
  }

  static saveInventory(inventory: InventoryItem[]): void {
    try {
      localStorage.setItem(SAVE_KEY_INVENTORY, JSON.stringify(inventory));
    } catch (e) {
      console.warn('Failed to save inventory:', e);
    }
  }

  static loadScenery(): SceneryId {
    try {
      const data = localStorage.getItem(SAVE_KEY_SCENERY);
      if (data && ['ancient', 'anubis', 'dust2', 'inferno', 'italy', 'mirage', 'nuke', 'overpass'].includes(data)) {
        return data as SceneryId;
      }
    } catch (e) {
      console.warn('Failed to load scenery:', e);
    }
    return 'dust2';
  }

  static saveScenery(scenery: SceneryId): void {
    try {
      localStorage.setItem(SAVE_KEY_SCENERY, scenery);
    } catch (e) {
      console.warn('Failed to save scenery:', e);
    }
  }

  static loadFaction(): Faction {
    try {
      const data = localStorage.getItem(SAVE_KEY_FACTION);
      if (data === 'CT' || data === 'T') return data;
    } catch (e) {
      console.warn('Failed to load faction:', e);
    }
    return 'CT';
  }

  static saveFaction(faction: Faction): void {
    try {
      localStorage.setItem(SAVE_KEY_FACTION, faction);
    } catch (e) {
      console.warn('Failed to save faction:', e);
    }
  }
}
