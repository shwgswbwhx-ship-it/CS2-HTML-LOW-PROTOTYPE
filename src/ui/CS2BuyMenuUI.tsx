import React, { useState, useEffect } from 'react';
import { GameState } from '../core/GameState';
import { WEAPON_DEFS } from '../data/weapons';
import { WeaponId } from '../types/game';
import { ShoppingBag, Shield, Crosshair, Zap, DollarSign, X, Clock } from 'lucide-react';
import { AudioSystem } from '../systems/AudioSystem';

interface CS2BuyMenuUIProps {
  onClose: () => void;
}

interface BuyColumn {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  items: WeaponId[];
}

export const CS2BuyMenuUI: React.FC<CS2BuyMenuUIProps> = ({ onClose }) => {
  const gameState = GameState.getInstance();
  const faction = gameState.currentFaction;
  const money = gameState.playerStats.money;
  const [buyTimer, setBuyTimer] = useState(20);

  useEffect(() => {
    const timer = setInterval(() => {
      setBuyTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const playClick = () => AudioSystem.getInstance().playUIClick();

  const handleBuy = (weaponId: WeaponId) => {
    playClick();
    const success = gameState.buyWeapon(weaponId);
    if (!success) {
      AudioSystem.getInstance().playEmptyClick();
    }
  };

  const columns: BuyColumn[] = [
    {
      title: '1. EQUIPMENT',
      icon: Shield,
      items: ['kevlar', 'kevlar_helmet', 'zeus', 'defuse_kit'],
    },
    {
      title: '2. PISTOLS',
      icon: Zap,
      items: [
        faction === 'CT' ? 'usps' : 'glock18',
        'dual_berettas',
        'p250',
        'fiveseven_tec9',
        'deagle',
      ],
    },
    {
      title: '3. MID-TIER',
      icon: Crosshair,
      items: ['nova', 'xm1014', 'mp9_mac10', 'p90', 'ump45'],
    },
    {
      title: '4. RIFLES',
      icon: Crosshair,
      items: ['famas_galil', faction === 'CT' ? 'm4a1s' : 'ak47', 'aug_sg553', 'awp'],
    },
    {
      title: '5. GRENADES',
      icon: ShoppingBag,
      items: ['incendiary_molotov', 'flashbang', 'he_grenade', 'smoke', 'decoy'],
    },
  ];

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-xl z-50 flex items-center justify-center p-3 font-sans text-white pointer-events-auto select-none">
      <div className="w-full max-w-7xl bg-[#0f1216]/95 border border-white/10 rounded-2xl p-5 shadow-2xl flex flex-col justify-between space-y-4 max-h-[92vh] overflow-y-auto">
        {/* Header Bar */}
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center space-x-3">
            <div className="px-3 py-1.5 rounded-xl bg-amber-500 text-black font-black text-xs uppercase tracking-wider flex items-center space-x-1">
              <span>BUY MENU</span>
            </div>
            <div className="text-xs text-gray-400 font-mono flex items-center space-x-1">
              <DollarSign className="w-4 h-4 text-green-400" />
              <span>CURRENT FUNDS: <strong className="text-green-400 text-sm font-bold">${money}</strong></span>
            </div>
          </div>

          {/* Top Center Buy Timer */}
          <div className="flex items-center space-x-2 bg-amber-500/10 border border-amber-500/30 px-4 py-1.5 rounded-full text-amber-300 text-xs font-mono font-bold">
            <Clock className="w-3.5 h-3.5 animate-pulse" />
            <span>BUY TIME REMAINING: 00:{buyTimer < 10 ? `0${buyTimer}` : buyTimer}</span>
          </div>

          <button
            onClick={() => { playClick(); onClose(); }}
            className="p-1.5 bg-white/10 hover:bg-white/20 text-gray-300 hover:text-white rounded-xl border border-white/10 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 5-Column CS2 Buy Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {columns.map((col, colIdx) => {
            const ColumnIcon = col.icon;
            return (
              <div key={col.title} className="bg-[#151921]/90 border border-white/10 rounded-xl p-3 flex flex-col space-y-2">
                <div className="flex items-center space-x-2 text-xs font-black text-amber-400 uppercase tracking-wider border-b border-white/10 pb-2">
                  <ColumnIcon className="w-3.5 h-3.5" />
                  <span>{col.title}</span>
                </div>

                <div className="flex flex-col space-y-2">
                  {col.items.map((wId) => {
                    const def = WEAPON_DEFS[wId];
                    if (!def) return null;
                    const canAfford = money >= def.price;
                    const isEquipped = gameState.playerStats.currentWeapon === wId;

                    return (
                      <button
                        key={wId}
                        disabled={!canAfford}
                        onClick={() => handleBuy(wId as WeaponId)}
                        className={`p-2.5 rounded-lg border text-left transition flex flex-col justify-between group relative cursor-pointer ${
                          isEquipped
                            ? 'bg-amber-500/20 border-amber-400/80 shadow-md'
                            : canAfford
                            ? 'bg-white/5 hover:bg-white/15 border-white/10 hover:border-amber-400'
                            : 'bg-black/40 border-white/5 opacity-40 cursor-not-allowed'
                        }`}
                      >
                        <div className="flex justify-between items-center w-full">
                          <span className="text-xs font-bold text-white group-hover:text-amber-300 transition truncate max-w-[100px]">
                            {def.name}
                          </span>
                          <span className={`text-xs font-mono font-black ${canAfford ? 'text-green-400' : 'text-red-400'}`}>
                            {def.price === 0 ? 'FREE' : `$${def.price}`}
                          </span>
                        </div>

                        {/* Sub description / stats */}
                        <div className="mt-1 flex items-center justify-between text-[10px] text-gray-400 font-mono">
                          <span>{def.category}</span>
                          {def.damage > 0 && <span>DMG: {def.damage}</span>}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer Note */}
        <div className="border-t border-white/10 pt-2 flex items-center justify-between text-xs text-gray-400 font-mono">
          <span>Press <strong className="text-amber-400 font-bold">B</strong> or tap <strong className="text-amber-400 font-bold">X</strong> to close buy menu</span>
          <span className="text-gray-500">Auto-persists purchased weapons to next rounds</span>
        </div>
      </div>
    </div>
  );
};
