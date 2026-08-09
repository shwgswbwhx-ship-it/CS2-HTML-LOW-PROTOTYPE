import React, { useState, useEffect } from 'react';
import { GameState } from '../core/GameState';
import { SceneryId, Faction, WeaponId, SkinId, MenuTab } from '../types/game';
import { SKINS } from '../assets/SkinData';
import { AudioSystem } from '../systems/AudioSystem';
import { CaseOpeningUI } from './CaseOpeningUI';
import { 
  Play, 
  Package, 
  Shield, 
  ShoppingBag, 
  Newspaper, 
  Settings as SettingsIcon, 
  Home, 
  Power, 
  UserCheck, 
  Eye, 
  Sparkles, 
  Sliders, 
  Crosshair,
  Volume2,
  Smartphone,
  ChevronDown
} from 'lucide-react';

interface Props {
  onStartMatch: () => void;
  onInspectItem: (weaponId: WeaponId, skinId: SkinId) => void;
}

export const CS2MenuUI: React.FC<Props> = ({ onStartMatch, onInspectItem }) => {
  const gameState = GameState.getInstance();
  const [, setTick] = useState(0);

  useEffect(() => {
    const unsubscribe = gameState.subscribe(() => setTick((t) => t + 1));
    return unsubscribe;
  }, [gameState]);

  const activeTab = gameState.activeTab;
  const scenery = gameState.currentScenery;
  const faction = gameState.currentFaction;

  const playClick = () => AudioSystem.getInstance().playUIClick();

  // Selected map for match launch
  const [selectedMap, setSelectedMap] = useState<SceneryId>('dust2');
  const [showCaseModal, setShowCaseModal] = useState(false);

  return (
    <div className="relative w-full h-full flex flex-col justify-between pointer-events-none select-none overflow-hidden font-sans text-white">
      {/* CASE OPENING ROULETTE MODAL */}
      {showCaseModal && (
        <CaseOpeningUI onClose={() => setShowCaseModal(false)} />
      )}

      {/* --- TOP NAVIGATION BAR --- */}
      <header className="pointer-events-auto bg-gradient-to-b from-black/90 via-black/70 to-transparent px-4 py-3 flex items-center justify-between border-b border-white/10 backdrop-blur-md z-30">
        {/* Left Utilities */}
        <div className="flex items-center space-x-2 sm:space-x-4">
          <button 
            onClick={() => { playClick(); gameState.setTab('PLAY'); }}
            className="p-3 bg-white/5 hover:bg-white/15 active:bg-white/20 rounded-lg transition border border-white/10 text-gray-300 hover:text-white"
            title="Home"
          >
            <Home className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
          <button 
            onClick={() => { playClick(); gameState.setTab('SETTINGS'); }}
            className={`p-3 rounded-lg transition border ${activeTab === 'SETTINGS' ? 'bg-amber-500/20 border-amber-500/50 text-amber-400' : 'bg-white/5 hover:bg-white/15 border-white/10 text-gray-300 hover:text-white'}`}
            title="Settings"
          >
            <SettingsIcon className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
          <button 
            onClick={() => { playClick(); window.location.reload(); }}
            className="p-3 bg-red-500/10 hover:bg-red-500/25 active:bg-red-500/40 rounded-lg transition border border-red-500/30 text-red-400"
            title="Quit Game"
          >
            <Power className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        </div>

        {/* Center Main Tabs */}
        <nav className="flex items-center space-x-1 sm:space-x-3 overflow-x-auto no-scrollbar py-1">
          {[
            { id: 'PLAY', label: 'PLAY', icon: Play, cyrillic: 'ИГРАТЬ' },
            { id: 'INVENTORY', label: 'INVENTORY', icon: Package, cyrillic: 'ИНВЕНТАРЬ' },
            { id: 'LOADOUT', label: 'LOADOUT', icon: Shield, cyrillic: 'СНАРЯЖЕНИЕ' },
            { id: 'STORE', label: 'STORE', icon: ShoppingBag, cyrillic: 'МАГАЗИН' },
            { id: 'NEWS', label: 'NEWS', icon: Newspaper, cyrillic: 'НОВОСТИ' },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => { playClick(); gameState.setTab(tab.id as MenuTab); }}
                className={`min-h-[48px] min-w-[48px] px-3 sm:px-5 py-2 rounded-xl font-bold tracking-wider text-xs sm:text-sm flex items-center space-x-2 transition cursor-pointer ${
                  isActive 
                    ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-black shadow-lg shadow-amber-500/25 scale-105' 
                    : 'bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white border border-white/5'
                }`}
              >
                <Icon className={`w-4 h-4 sm:w-5 sm:h-5 ${isActive ? 'text-black' : 'text-amber-400'}`} />
                <span className="hidden md:inline">{tab.label}</span>
                <span className="md:hidden text-[10px]">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Side CS2 Logo (Friends Panel Excluded per user spec) */}
        <div className="flex items-center space-x-3 pr-2">
          <div className="text-right hidden sm:block">
            <div className="font-extrabold tracking-widest text-amber-400 text-sm">COUNTER-STRIKE 2</div>
            <div className="text-[10px] text-gray-400 font-mono">WEBGL SUB-TICK ENGINE</div>
          </div>
          <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center font-black text-black text-lg shadow-md border border-amber-300/40">
            CS2
          </div>
        </div>
      </header>

      {/* --- TAB VIEW CONTENTS --- */}
      <div className="flex-1 pointer-events-auto overflow-y-auto px-4 sm:px-8 py-6 z-20">
        {/* PLAY TAB */}
        {activeTab === 'PLAY' && (
          <div className="max-w-5xl mx-auto space-y-6 bg-black/60 backdrop-blur-xl p-6 sm:p-8 rounded-2xl border border-white/10 shadow-2xl">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-white/10 pb-4 gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-black tracking-wider text-amber-400 flex items-center gap-3">
                  <Play className="w-8 h-8 text-amber-500" />
                  MATCHMAKING & PRACTICE
                </h1>
                <p className="text-xs sm:text-sm text-gray-400 mt-1">
                  Select game mode, background scenery, and deploy into sub-tick WebGL simulation.
                </p>
              </div>
              <button
                onClick={() => { playClick(); onStartMatch(); }}
                className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 text-black font-black text-lg tracking-widest rounded-xl shadow-xl shadow-amber-500/30 hover:scale-105 transition transform cursor-pointer border border-amber-300/50"
              >
                DEPLOY INTO MATCH
              </button>
            </div>

            {/* Map Selection Grid */}
            <div>
              <h2 className="text-sm font-bold text-gray-300 mb-3 tracking-wider">ACTIVE DUTY MAP POOL</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { id: 'dust2', name: 'Dust II', desc: 'Desert A-Site' },
                  { id: 'mirage', name: 'Mirage', desc: 'Connector Courtyard' },
                  { id: 'inferno', name: 'Inferno', desc: 'Banana Alley' },
                  { id: 'ancient', name: 'Ancient', desc: 'Aztec Stone Courtyard' },
                  { id: 'nuke', name: 'Nuke', desc: 'Nuclear Facility' },
                  { id: 'anubis', name: 'Anubis', desc: 'Canal Sandstone' },
                  { id: 'italy', name: 'Italy', desc: 'Tuscan Street' },
                  { id: 'overpass', name: 'Overpass', desc: 'Canal Bridge' },
                ].map((mapItem) => {
                  const isSelected = selectedMap === mapItem.id;
                  return (
                    <button
                      key={mapItem.id}
                      onClick={() => {
                        playClick();
                        setSelectedMap(mapItem.id as SceneryId);
                        gameState.setScenery(mapItem.id as SceneryId);
                      }}
                      className={`p-4 rounded-xl text-left border transition cursor-pointer relative overflow-hidden ${
                        isSelected 
                          ? 'bg-amber-500/20 border-amber-400 text-amber-300 ring-2 ring-amber-500/50' 
                          : 'bg-white/5 border-white/10 hover:bg-white/10 text-gray-300'
                      }`}
                    >
                      <div className="font-extrabold text-base tracking-wide">{mapItem.name}</div>
                      <div className="text-xs text-gray-400 mt-1">{mapItem.desc}</div>
                      {isSelected && (
                        <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-amber-400 shadow-md shadow-amber-400"></span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* INVENTORY TAB */}
        {activeTab === 'INVENTORY' && (
          <div className="max-w-6xl mx-auto space-y-6 bg-black/60 backdrop-blur-xl p-6 sm:p-8 rounded-2xl border border-white/10 shadow-2xl">
            <div className="flex justify-between items-center border-b border-white/10 pb-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-black tracking-wider text-amber-400 flex items-center gap-3">
                  <Package className="w-8 h-8 text-amber-500" />
                  INVENTORY & SKINS
                </h1>
                <p className="text-xs sm:text-sm text-gray-400 mt-1">
                  Examine weapon float values, StatTrak kill counters, and inspect items in 3D.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {gameState.inventory.map((item) => {
                const skin = SKINS[item.skinId] || SKINS.vanilla;
                return (
                  <div
                    key={item.id}
                    className="p-4 rounded-xl bg-gradient-to-b from-white/10 to-white/5 border border-white/10 hover:border-amber-400/50 transition transform hover:-translate-y-1 flex flex-col justify-between group shadow-lg relative"
                  >
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <span 
                          className="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider text-black"
                          style={{ backgroundColor: skin.colorHex }}
                        >
                          {skin.rarity}
                        </span>
                        {item.stattrak && (
                          <span className="text-[10px] font-mono text-orange-400 bg-orange-950/80 px-1.5 py-0.5 rounded border border-orange-500/30">
                            StatTrak™ {item.stattrakKills}
                          </span>
                        )}
                      </div>
                      <div className="font-black text-base text-white mt-1 group-hover:text-amber-300 transition">
                        {item.weaponId.toUpperCase()}
                      </div>
                      <div className="text-xs text-gray-300 font-medium">{skin.name}</div>
                      <div className="text-[10px] text-gray-400 font-mono mt-1">
                        Float: {item.floatValue.toFixed(4)}
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-white/10 flex justify-between items-center">
                      <button
                        onClick={() => {
                          playClick();
                          gameState.equipSkin(item.weaponId, item.skinId);
                        }}
                        className="px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-black font-bold text-xs rounded transition border border-amber-500/40 cursor-pointer"
                      >
                        EQUIP
                      </button>
                      <button
                        onClick={() => {
                          playClick();
                          onInspectItem(item.weaponId, item.skinId);
                        }}
                        className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-gray-200 font-bold text-xs rounded transition flex items-center space-x-1 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>INSPECT</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* LOADOUT TAB */}
        {activeTab === 'LOADOUT' && (
          <div className="max-w-5xl mx-auto space-y-6 bg-black/60 backdrop-blur-xl p-6 sm:p-8 rounded-2xl border border-white/10 shadow-2xl">
            <div className="flex justify-between items-center border-b border-white/10 pb-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-black tracking-wider text-amber-400 flex items-center gap-3">
                  <Shield className="w-8 h-8 text-amber-500" />
                  LOADOUT CONFIGURATION
                </h1>
                <p className="text-xs sm:text-sm text-gray-400 mt-1">
                  Assign equipped weapons and knife models for Counter-Terrorist and Terrorist factions.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* CT Loadout */}
              <div className="p-5 rounded-xl bg-blue-950/30 border border-blue-500/30 space-y-4">
                <h2 className="font-extrabold text-blue-400 text-lg tracking-wider border-b border-blue-500/20 pb-2">
                  COUNTER-TERRORIST (CT)
                </h2>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">PRIMARY RIFLE</label>
                  <select
                    value={gameState.loadout.ctPrimary}
                    onChange={(e) => gameState.equipWeaponSlot('CT', 'primary', e.target.value as WeaponId)}
                    className="w-full bg-black/60 border border-blue-500/40 rounded-lg p-3 text-sm text-white font-bold"
                  >
                    <option value="m4a1s">M4A1-S</option>
                    <option value="awp">AWP</option>
                    <option value="ak47">AK-47 (Bonus)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">SECONDARY PISTOL</label>
                  <select
                    value={gameState.loadout.ctSecondary}
                    onChange={(e) => gameState.equipWeaponSlot('CT', 'secondary', e.target.value as WeaponId)}
                    className="w-full bg-black/60 border border-blue-500/40 rounded-lg p-3 text-sm text-white font-bold"
                  >
                    <option value="usps">USP-S</option>
                    <option value="deagle">Desert Eagle</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">EQUIPPED KNIFE</label>
                  <select
                    value={gameState.loadout.ctKnife}
                    onChange={(e) => gameState.equipWeaponSlot('CT', 'knife', e.target.value as WeaponId)}
                    className="w-full bg-black/60 border border-blue-500/40 rounded-lg p-3 text-sm text-white font-bold"
                  >
                    <option value="knife_karambit">Karambit Knife</option>
                    <option value="knife_butterfly">Butterfly Knife</option>
                    <option value="knife_default">Default Tactical Knife</option>
                  </select>
                </div>
              </div>

              {/* T Loadout */}
              <div className="p-5 rounded-xl bg-red-950/30 border border-red-500/30 space-y-4">
                <h2 className="font-extrabold text-red-400 text-lg tracking-wider border-b border-red-500/20 pb-2">
                  TERRORIST (T)
                </h2>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">PRIMARY RIFLE</label>
                  <select
                    value={gameState.loadout.tPrimary}
                    onChange={(e) => gameState.equipWeaponSlot('T', 'primary', e.target.value as WeaponId)}
                    className="w-full bg-black/60 border border-red-500/40 rounded-lg p-3 text-sm text-white font-bold"
                  >
                    <option value="ak47">AK-47</option>
                    <option value="awp">AWP</option>
                    <option value="m4a1s">M4A1-S (Bonus)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">SECONDARY PISTOL</label>
                  <select
                    value={gameState.loadout.tSecondary}
                    onChange={(e) => gameState.equipWeaponSlot('T', 'secondary', e.target.value as WeaponId)}
                    className="w-full bg-black/60 border border-red-500/40 rounded-lg p-3 text-sm text-white font-bold"
                  >
                    <option value="deagle">Desert Eagle</option>
                    <option value="usps">USP-S</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">EQUIPPED KNIFE</label>
                  <select
                    value={gameState.loadout.tKnife}
                    onChange={(e) => gameState.equipWeaponSlot('T', 'knife', e.target.value as WeaponId)}
                    className="w-full bg-black/60 border border-red-500/40 rounded-lg p-3 text-sm text-white font-bold"
                  >
                    <option value="knife_butterfly">Butterfly Knife</option>
                    <option value="knife_karambit">Karambit Knife</option>
                    <option value="knife_default">Default Tactical Knife</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STORE TAB */}
        {activeTab === 'STORE' && (
          <div className="max-w-4xl mx-auto space-y-6 bg-black/60 backdrop-blur-xl p-6 sm:p-8 rounded-2xl border border-white/10 shadow-2xl text-center">
            <h1 className="text-2xl sm:text-3xl font-black tracking-wider text-amber-400 flex items-center justify-center gap-3">
              <ShoppingBag className="w-8 h-8 text-amber-500" />
              CS2 REVOLUTION CASE OPENING
            </h1>

            <div className="p-8 rounded-2xl bg-gradient-to-b from-amber-500/10 to-amber-950/20 border border-amber-500/30 max-w-lg mx-auto space-y-6">
              <div className="text-xl font-black text-amber-300">REVOLUTION WEAPON CASE</div>
              <div className="w-32 h-32 mx-auto bg-amber-500/20 rounded-2xl border border-amber-400/40 flex items-center justify-center shadow-2xl">
                <Sparkles className="w-16 h-16 text-amber-400" />
              </div>

              <button
                onClick={() => { playClick(); setShowCaseModal(true); }}
                className="w-full py-4 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-black text-lg tracking-widest rounded-xl shadow-xl transition transform active:scale-95 cursor-pointer"
              >
                LAUNCH CASE OPENING ROULETTE
              </button>
            </div>
          </div>
        )}

        {/* NEWS TAB */}
        {activeTab === 'NEWS' && (
          <div className="max-w-4xl mx-auto space-y-6 bg-black/60 backdrop-blur-xl p-6 sm:p-8 rounded-2xl border border-white/10 shadow-2xl">
            <h1 className="text-2xl sm:text-3xl font-black tracking-wider text-amber-400 flex items-center gap-3">
              <Newspaper className="w-8 h-8 text-amber-500" />
              CS2 UPDATES & PATCH NOTES
            </h1>

            <div className="space-y-4">
              {[
                { title: 'Sub-Tick & Volumetric Smoke Revolution', date: 'August 2026', desc: 'Volumetric smokes now seamlessly react to bullet carving and explosion shockwaves in real time.' },
                { title: 'Counter-Strike 2 Major Championship Announcement', date: 'July 2026', desc: 'The world’s best teams prepare for the upcoming CS2 Major tournament.' },
              ].map((news, idx) => (
                <div key={idx} className="p-5 rounded-xl bg-white/5 border border-white/10">
                  <div className="text-xs font-mono text-amber-400">{news.date}</div>
                  <div className="font-extrabold text-lg text-white mt-1">{news.title}</div>
                  <div className="text-xs text-gray-300 mt-2">{news.desc}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SETTINGS TAB */}
        {activeTab === 'SETTINGS' && (
          <div className="max-w-4xl mx-auto space-y-6 bg-black/60 backdrop-blur-xl p-6 sm:p-8 rounded-2xl border border-white/10 shadow-2xl">
            <h1 className="text-2xl sm:text-3xl font-black tracking-wider text-amber-400 flex items-center gap-3">
              <Sliders className="w-8 h-8 text-amber-500" />
              GAME & CROSSHAIR SETTINGS
            </h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4 p-5 rounded-xl bg-white/5 border border-white/10">
                <h2 className="font-extrabold text-amber-400 text-base flex items-center gap-2">
                  <Crosshair className="w-5 h-5" /> CROSSHAIR CUSTOMIZER
                </h2>
                <div>
                  <label className="text-xs text-gray-300 block mb-1">COLOR</label>
                  <input
                    type="color"
                    value={gameState.settings.crosshair.color}
                    onChange={(e) => gameState.updateSettings({
                      crosshair: { ...gameState.settings.crosshair, color: e.target.value }
                    })}
                    className="w-full h-10 rounded border border-white/20 bg-transparent cursor-pointer"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-300 block mb-1">SIZE ({gameState.settings.crosshair.size})</label>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={gameState.settings.crosshair.size}
                    onChange={(e) => gameState.updateSettings({
                      crosshair: { ...gameState.settings.crosshair, size: Number(e.target.value) }
                    })}
                    className="w-full"
                  />
                </div>
              </div>

              <div className="space-y-4 p-5 rounded-xl bg-white/5 border border-white/10">
                <h2 className="font-extrabold text-amber-400 text-base flex items-center gap-2">
                  <Smartphone className="w-5 h-5" /> MOBILE & INPUT
                </h2>
                <div>
                  <label className="text-xs text-gray-300 block mb-1">
                    SENSITIVITY ({gameState.settings.sensitivity})
                  </label>
                  <input
                    type="range"
                    min="0.5"
                    max="5.0"
                    step="0.1"
                    value={gameState.settings.sensitivity}
                    onChange={(e) => gameState.updateSettings({ sensitivity: Number(e.target.value) })}
                    className="w-full"
                  />
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="text-sm font-bold text-gray-300">FORCE VIRTUAL TOUCH HUD</span>
                  <input
                    type="checkbox"
                    checked={gameState.settings.forceTouchControls}
                    onChange={(e) => gameState.updateSettings({ forceTouchControls: e.target.checked })}
                    className="w-5 h-5 rounded cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* --- INTERACTIVE SCENERY CONTEXT MENU (BOTTOM CENTER / AGENT OVERLAY) --- */}
      <footer className="pointer-events-auto bg-gradient-to-t from-black via-black/80 to-transparent p-4 sm:p-6 border-t border-white/10 backdrop-blur-md z-30">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Agent Card Preview */}
          <div className="flex items-center space-x-3 bg-white/5 border border-white/10 p-2.5 rounded-xl">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-black text-black ${faction === 'CT' ? 'bg-blue-500' : 'bg-red-500'}`}>
              {faction}
            </div>
            <div>
              <div className="font-extrabold text-sm text-white">{faction === 'CT' ? 'SAS AGENT LANCE' : 'PHOENIX ENFORCER'}</div>
              <div className="text-[10px] text-gray-400 uppercase tracking-widest">{faction === 'CT' ? 'COUNTER-TERRORIST' : 'TERRORIST'}</div>
            </div>
            <button
              onClick={() => { playClick(); gameState.setFaction(faction === 'CT' ? 'T' : 'CT'); }}
              className="ml-2 px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-black font-extrabold text-xs rounded transition border border-amber-500/40 cursor-pointer flex items-center space-x-1"
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>TOGGLE FACTION</span>
            </button>
          </div>

          {/* Dynamic Dropdown Selectors */}
          <div className="flex flex-wrap items-center justify-center gap-3 w-full md:w-auto">
            {/* Scenery Selector */}
            <div className="flex items-center space-x-2 bg-black/60 border border-white/15 px-3 py-2 rounded-xl">
              <span className="text-xs text-amber-400 font-bold uppercase tracking-wider">SCENERY:</span>
              <select
                value={scenery}
                onChange={(e) => { playClick(); gameState.setScenery(e.target.value as SceneryId); }}
                className="bg-transparent text-xs font-black text-white focus:outline-none cursor-pointer"
              >
                <option value="dust2" className="bg-gray-900">Dust II</option>
                <option value="mirage" className="bg-gray-900">Mirage</option>
                <option value="inferno" className="bg-gray-900">Inferno</option>
                <option value="ancient" className="bg-gray-900">Ancient</option>
                <option value="nuke" className="bg-gray-900">Nuke</option>
                <option value="anubis" className="bg-gray-900">Anubis</option>
                <option value="italy" className="bg-gray-900">Italy</option>
                <option value="overpass" className="bg-gray-900">Overpass</option>
              </select>
            </div>

            {/* Weapon Selector */}
            <div className="flex items-center space-x-2 bg-black/60 border border-white/15 px-3 py-2 rounded-xl">
              <span className="text-xs text-amber-400 font-bold uppercase tracking-wider">WEAPON:</span>
              <select
                value={faction === 'CT' ? gameState.loadout.ctPrimary : gameState.loadout.tPrimary}
                onChange={(e) => {
                  playClick();
                  gameState.equipWeaponSlot(faction, 'primary', e.target.value as WeaponId);
                }}
                className="bg-transparent text-xs font-black text-white focus:outline-none cursor-pointer"
              >
                <option value="ak47" className="bg-gray-900">AK-47</option>
                <option value="m4a1s" className="bg-gray-900">M4A1-S</option>
                <option value="awp" className="bg-gray-900">AWP</option>
                <option value="deagle" className="bg-gray-900">Desert Eagle</option>
                <option value="usps" className="bg-gray-900">USP-S</option>
                <option value="knife_karambit" className="bg-gray-900">Karambit Knife</option>
                <option value="knife_butterfly" className="bg-gray-900">Butterfly Knife</option>
              </select>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
