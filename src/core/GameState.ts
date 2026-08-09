import { 
  MenuTab, 
  SceneryId, 
  Faction, 
  WeaponId, 
  SkinId, 
  Loadout, 
  InventoryItem, 
  GameSettings, 
  PlayerStats, 
  KillfeedEntry,
  BotEntity
} from '../types/game';
import { SaveSystem } from '../systems/SaveSystem';
import { WEAPON_DEFS } from '../data/weapons';

export class GameState {
  private static instance: GameState;

  public activeTab: MenuTab = 'PLAY';
  public currentScenery: SceneryId;
  public currentFaction: Faction;
  public settings: GameSettings;
  public loadout: Loadout;
  public inventory: InventoryItem[];

  public isPlaying = false;
  public isBuyMenuOpen = false;
  public isScoreboardOpen = false;
  public isInspectModalOpen = false;
  public inspectingItem: InventoryItem | null = null;

  public playerStats: PlayerStats = {
    health: 100,
    armor: 100,
    hasHelmet: true,
    kills: 0,
    deaths: 0,
    assists: 0,
    score: 0,
    money: 16000,
    currentWeapon: 'ak47',
    currentSkin: 'case_hardened',
    ammoInClip: 30,
    reserveAmmo: 90,
    isReloading: false,
    isScoping: false,
    isSilenced: false,
    isCrouching: false,
    isInspecting: false,
    isDefusing: false,
    hasBomb: true,
  };

  public killfeed: KillfeedEntry[] = [];
  public bots: BotEntity[] = [];

  private listeners: (() => void)[] = [];

  private constructor() {
    this.settings = SaveSystem.loadSettings();
    this.loadout = SaveSystem.loadLoadout();
    this.inventory = SaveSystem.loadInventory();
    this.currentScenery = SaveSystem.loadScenery();
    this.currentFaction = SaveSystem.loadFaction();
  }

  public static getInstance(): GameState {
    if (!GameState.instance) {
      GameState.instance = new GameState();
    }
    return GameState.instance;
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  public notify() {
    this.listeners.forEach((l) => l());
  }

  public setTab(tab: MenuTab) {
    this.activeTab = tab;
    this.notify();
  }

  public setScenery(scenery: SceneryId) {
    this.currentScenery = scenery;
    SaveSystem.saveScenery(scenery);
    this.notify();
  }

  public setFaction(faction: Faction) {
    this.currentFaction = faction;
    SaveSystem.saveFaction(faction);
    this.notify();
  }

  public equipSkin(weaponId: WeaponId, skinId: SkinId) {
    this.loadout.equippedSkins[weaponId] = skinId;
    SaveSystem.saveLoadout(this.loadout);
    this.notify();
  }

  public equipWeaponSlot(faction: Faction, category: 'primary' | 'secondary' | 'knife', weaponId: WeaponId) {
    if (faction === 'CT') {
      if (category === 'primary') this.loadout.ctPrimary = weaponId;
      if (category === 'secondary') this.loadout.ctSecondary = weaponId;
      if (category === 'knife') this.loadout.ctKnife = weaponId;
    } else {
      if (category === 'primary') this.loadout.tPrimary = weaponId;
      if (category === 'secondary') this.loadout.tSecondary = weaponId;
      if (category === 'knife') this.loadout.tKnife = weaponId;
    }
    SaveSystem.saveLoadout(this.loadout);
    this.notify();
  }

  public updateSettings(newSettings: Partial<GameSettings>) {
    this.settings = { ...this.settings, ...newSettings };
    SaveSystem.saveSettings(this.settings);
    this.notify();
  }

  public addKillfeedEntry(entry: Omit<KillfeedEntry, 'id' | 'timestamp'>) {
    const fullEntry: KillfeedEntry = {
      ...entry,
      id: `kf_${Date.now()}_${Math.random()}`,
      timestamp: Date.now(),
    };
    this.killfeed.unshift(fullEntry);
    if (this.killfeed.length > 6) {
      this.killfeed.pop();
    }
    this.notify();
  }

  public activeRoundLoadout: {
    primary?: WeaponId;
    secondary: WeaponId;
    knife: WeaponId;
  } = {
    primary: 'ak47',
    secondary: 'usps',
    knife: 'knife_default',
  };

  public switchWeapon(weaponId: WeaponId) {
    const def = WEAPON_DEFS[weaponId] || WEAPON_DEFS.ak47;
    const skinId = this.loadout.equippedSkins[weaponId] || 'vanilla';

    this.playerStats.currentWeapon = weaponId;
    this.playerStats.currentSkin = skinId;
    this.playerStats.ammoInClip = def.magazineSize;
    this.playerStats.reserveAmmo = def.maxAmmo;
    this.playerStats.isReloading = false;
    this.playerStats.isScoping = false;

    this.notify();
  }

  public cycleNextWeapon() {
    const current = this.playerStats.currentWeapon;
    const currentDef = WEAPON_DEFS[current];

    if (currentDef?.isKnife) {
      if (this.activeRoundLoadout.primary) {
        this.switchWeapon(this.activeRoundLoadout.primary);
      } else {
        this.switchWeapon(this.activeRoundLoadout.secondary);
      }
    } else if (currentDef?.category === 'Pistol') {
      this.switchWeapon(this.activeRoundLoadout.knife);
    } else {
      // Rifle, Mid-Tier, Heavy or Grenade -> switch to secondary pistol
      this.switchWeapon(this.activeRoundLoadout.secondary);
    }
  }

  public canShoot(): boolean {
    const def = WEAPON_DEFS[this.playerStats.currentWeapon] || WEAPON_DEFS.ak47;
    if (def.isKnife) return true;
    return this.playerStats.ammoInClip > 0 && !this.playerStats.isReloading;
  }

  public shoot(): boolean {
    const def = WEAPON_DEFS[this.playerStats.currentWeapon] || WEAPON_DEFS.ak47;
    if (def.isKnife) return true;

    if (this.playerStats.ammoInClip <= 0) {
      this.reload();
      return false;
    }

    this.playerStats.ammoInClip -= 1;
    this.notify();
    return true;
  }

  public reload() {
    const def = WEAPON_DEFS[this.playerStats.currentWeapon] || WEAPON_DEFS.ak47;
    if (def.isKnife || this.playerStats.isReloading) return;
    if (this.playerStats.reserveAmmo <= 0 || this.playerStats.ammoInClip >= def.magazineSize) return;

    this.playerStats.isReloading = true;
    this.notify();

    setTimeout(() => {
      const needed = def.magazineSize - this.playerStats.ammoInClip;
      const transfer = Math.min(needed, this.playerStats.reserveAmmo);
      this.playerStats.ammoInClip += transfer;
      this.playerStats.reserveAmmo -= transfer;
      this.playerStats.isReloading = false;
      this.notify();
    }, def.reloadTime * 1000);
  }

  public damageBot(botId: string, damageAmount: number, isHeadshot: boolean) {
    const bot = this.bots.find((b) => b.id === botId);
    if (!bot || !bot.isAlive) return;

    bot.health -= damageAmount;
    if (bot.health <= 0) {
      bot.health = 0;
      bot.isAlive = false;
      this.playerStats.kills += 1;
      this.playerStats.score += isHeadshot ? 300 : 200;
      this.playerStats.money += 300;

      this.addKillfeedEntry({
        attackerName: 'PLAYER',
        victimName: bot.name,
        weaponId: this.playerStats.currentWeapon,
        isHeadshot,
        isWallbang: false,
      });
    }
    this.notify();
  }

  public buyWeapon(weaponId: WeaponId): boolean {
    const def = WEAPON_DEFS[weaponId];
    if (!def) return false;

    if (this.playerStats.money >= def.price) {
      this.playerStats.money -= def.price;

      if (weaponId === 'kevlar') {
        this.playerStats.armor = 100;
      } else if (weaponId === 'kevlar_helmet') {
        this.playerStats.armor = 100;
        this.playerStats.hasHelmet = true;
      } else if (weaponId === 'defuse_kit') {
        this.playerStats.isDefusing = false;
      } else if (def.category === 'Rifle' || def.category === 'Mid-Tier') {
        this.activeRoundLoadout.primary = weaponId;
        this.switchWeapon(weaponId);
      } else if (def.category === 'Pistol') {
        this.activeRoundLoadout.secondary = weaponId;
        this.switchWeapon(weaponId);
      } else {
        this.switchWeapon(weaponId);
      }

      this.notify();
      return true;
    }
    return false;
  }

  public addInventoryItem(weaponId: WeaponId, skinId: SkinId) {
    const newItem: InventoryItem = {
      id: `inv_${Date.now()}`,
      weaponId,
      skinId,
      wear: 0.015,
      floatValue: 0.015,
      stattrak: Math.random() > 0.5,
      stattrakKills: 0,
      acquiredAt: Date.now(),
    };
    this.inventory.unshift(newItem);
    SaveSystem.saveInventory(this.inventory);
    this.notify();
  }

  public startMatch() {
    this.isPlaying = true;
    this.playerStats.health = 100;
    this.playerStats.armor = 100;
    this.playerStats.kills = 0;
    this.playerStats.deaths = 0;
    this.playerStats.money = 16000;

    // Equip active primary weapon
    const activeWeapon = this.currentFaction === 'CT' ? this.loadout.ctPrimary : this.loadout.tPrimary;
    const activeSkin = this.loadout.equippedSkins[activeWeapon] || 'vanilla';

    this.playerStats.currentWeapon = activeWeapon;
    this.playerStats.currentSkin = activeSkin;

    // Spawn Bot Enemies
    this.bots = [
      { id: 'bot_1', name: 'Bot Vitaliy', faction: this.currentFaction === 'CT' ? 'T' : 'CT', health: 100, position: [-4, 0, -12], rotationY: 0, isAlive: true, weaponId: 'ak47' },
      { id: 'bot_2', name: 'Bot Sasha', faction: this.currentFaction === 'CT' ? 'T' : 'CT', health: 100, position: [0, 0, -15], rotationY: 0.4, isAlive: true, weaponId: 'awp' },
      { id: 'bot_3', name: 'Bot Dima', faction: this.currentFaction === 'CT' ? 'T' : 'CT', health: 100, position: [5, 0, -10], rotationY: -0.5, isAlive: true, weaponId: 'deagle' },
    ];

    this.notify();
  }

  public leaveMatch() {
    this.isPlaying = false;
    this.isBuyMenuOpen = false;
    this.isScoreboardOpen = false;
    this.notify();
  }
}
