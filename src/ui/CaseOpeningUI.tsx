import React, { useState, useRef, useEffect } from 'react';
import { motion, useAnimation } from 'motion/react';
import { GameState } from '../core/GameState';
import { AudioSystem } from '../systems/AudioSystem';
import { WeaponId, SkinId, Skin } from '../types/game';
import { WEAPON_DEFS } from '../data/weapons';
import { X, Sparkles, Gift, Check, ShieldAlert } from 'lucide-react';

interface CaseOpeningUIProps {
  onClose: () => void;
}

interface RouletteItem {
  id: string;
  weaponId: WeaponId;
  skinId: SkinId;
  name: string;
  weaponName: string;
  rarity: Skin['rarity'];
  colorHex: string;
  isSpecialGold?: boolean;
}

const RARITY_COLORS: Record<Skin['rarity'], { bg: string; text: string; border: string; glow: string }> = {
  'Consumer': { bg: 'bg-gray-800', text: 'text-gray-300', border: 'border-gray-500', glow: 'shadow-gray-500/20' },
  'Industrial': { bg: 'bg-sky-900/60', text: 'text-sky-300', border: 'border-sky-500', glow: 'shadow-sky-500/30' },
  'Mil-Spec': { bg: 'bg-blue-900/60', text: 'text-blue-400', border: 'border-blue-500', glow: 'shadow-blue-500/40' },
  'Restricted': { bg: 'bg-purple-900/60', text: 'text-purple-300', border: 'border-purple-500', glow: 'shadow-purple-500/40' },
  'Classified': { bg: 'bg-pink-900/60', text: 'text-pink-300', border: 'border-pink-500', glow: 'shadow-pink-500/50' },
  'Covert': { bg: 'bg-red-900/60', text: 'text-red-400', border: 'border-red-500', glow: 'shadow-red-500/60' },
  'Exceedingly Rare': { bg: 'bg-amber-900/80', text: 'text-amber-300', border: 'border-amber-400', glow: 'shadow-amber-400/80' },
};

const POSSIBLE_CASE_ITEMS: Omit<RouletteItem, 'id'>[] = [
  { weaponId: 'usps', skinId: 'hyper_beast', name: 'Hyper Beast', weaponName: 'USP-S', rarity: 'Covert', colorHex: '#eb4b4b' },
  { weaponId: 'm4a1s', skinId: 'printstream', name: 'Printstream', weaponName: 'M4A1-S', rarity: 'Covert', colorHex: '#eb4b4b' },
  { weaponId: 'ak47', skinId: 'case_hardened', name: 'Case Hardened', weaponName: 'AK-47', rarity: 'Classified', colorHex: '#d32ce6' },
  { weaponId: 'awp', skinId: 'dragon_lore', name: 'Dragon Lore', weaponName: 'AWP', rarity: 'Covert', colorHex: '#eb4b4b' },
  { weaponId: 'deagle', skinId: 'crimson_web', name: 'Crimson Web', weaponName: 'Desert Eagle', rarity: 'Classified', colorHex: '#d32ce6' },
  { weaponId: 'knife_butterfly', skinId: 'doppler_p2', name: 'Doppler Phase 2', weaponName: 'Butterfly Knife', rarity: 'Exceedingly Rare', colorHex: '#ffd700', isSpecialGold: true },
  { weaponId: 'knife_karambit', skinId: 'fade', name: 'Fade 99%', weaponName: 'Karambit Knife', rarity: 'Exceedingly Rare', colorHex: '#ffd700', isSpecialGold: true },
  { weaponId: 'usps', skinId: 'doppler_p2', name: 'Doppler', weaponName: 'USP-S', rarity: 'Restricted', colorHex: '#8847ff' },
  { weaponId: 'glock18', skinId: 'fade', name: 'Fade', weaponName: 'Glock-18', rarity: 'Restricted', colorHex: '#8847ff' },
  { weaponId: 'p250', skinId: 'asiimov', name: 'Asiimov', weaponName: 'P250', rarity: 'Mil-Spec', colorHex: '#4b69ff' },
  { weaponId: 'nova', skinId: 'hyper_beast', name: 'Hyper Beast', weaponName: 'Nova', rarity: 'Mil-Spec', colorHex: '#4b69ff' },
  { weaponId: 'mp9_mac10', skinId: 'starlight_protector', name: 'Starlight', weaponName: 'MP9', rarity: 'Mil-Spec', colorHex: '#4b69ff' },
];

export const CaseOpeningUI: React.FC<CaseOpeningUIProps> = ({ onClose }) => {
  const gameState = GameState.getInstance();
  const controls = useAnimation();
  const [items, setItems] = useState<RouletteItem[]>([]);
  const [isSpinning, setIsSpinning] = useState(false);
  const [winningItem, setWinningItem] = useState<RouletteItem | null>(null);
  const audioSystem = AudioSystem.getInstance();

  const ITEM_WIDTH = 160; // card width + margin
  const WINNING_INDEX = 42;

  const generateRouletteItems = () => {
    const list: RouletteItem[] = [];
    for (let i = 0; i < 55; i++) {
      let candidate: Omit<RouletteItem, 'id'>;
      const rand = Math.random();
      if (rand < 0.012) {
        candidate = POSSIBLE_CASE_ITEMS.find((x) => x.isSpecialGold) || POSSIBLE_CASE_ITEMS[0];
      } else if (rand < 0.06) {
        candidate = POSSIBLE_CASE_ITEMS.filter((x) => x.rarity === 'Covert')[Math.floor(Math.random() * 2)];
      } else if (rand < 0.20) {
        candidate = POSSIBLE_CASE_ITEMS.filter((x) => x.rarity === 'Classified')[Math.floor(Math.random() * 2)];
      } else if (rand < 0.50) {
        candidate = POSSIBLE_CASE_ITEMS.filter((x) => x.rarity === 'Restricted')[Math.floor(Math.random() * 2)];
      } else {
        candidate = POSSIBLE_CASE_ITEMS.filter((x) => x.rarity === 'Mil-Spec')[Math.floor(Math.random() * 3)];
      }

      list.push({
        ...candidate,
        id: `spin_${i}_${Math.random()}`,
      });
    }
    return list;
  };

  useEffect(() => {
    setItems(generateRouletteItems());
  }, []);

  const handleOpenCase = async () => {
    if (isSpinning) return;
    setIsSpinning(true);
    setWinningItem(null);

    const rouletteList = generateRouletteItems();
    setItems(rouletteList);

    const winner = rouletteList[WINNING_INDEX];
    audioSystem.playUIClick();

    // Calculate exact target position so winning item centers under arrow
    const containerWidth = 800; // approximate viewbox
    const randomOffsetWithinCard = (Math.random() - 0.5) * 60; // slight random variation inside card
    const targetX = -(WINNING_INDEX * ITEM_WIDTH - containerWidth / 2 + ITEM_WIDTH / 2 + randomOffsetWithinCard);

    // Audio tick loop during deceleration
    let tickCount = 0;
    const tickInterval = setInterval(() => {
      tickCount++;
      if (tickCount < 35) {
        audioSystem.playUIClick();
      }
    }, 110);

    await controls.start({
      x: targetX,
      transition: {
        duration: 5.5,
        ease: [0.12, 0.8, 0.2, 1], // Realistic CS2 damped ease-out
      },
    });

    clearInterval(tickInterval);
    audioSystem.playHeadshotDink();
    setWinningItem(winner);
    setIsSpinning(false);

    // Save awarded skin to persistent inventory
    gameState.addInventoryItem(winner.weaponId, winner.skinId);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex flex-col items-center justify-center p-4 select-none pointer-events-auto">
      {/* Top Bar */}
      <div className="w-full max-w-4xl flex items-center justify-between mb-6 border-b border-white/10 pb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400">
            <Gift className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black uppercase tracking-wider text-white flex items-center gap-2">
              Revolution Weapon Case
              <span className="text-xs bg-amber-500 text-black px-2 py-0.5 rounded font-black">OFFICIAL</span>
            </h2>
            <p className="text-xs text-gray-400">Contains 1 of 12 Special Weapon Skins & Knives</p>
          </div>
        </div>
        <button
          onClick={onClose}
          disabled={isSpinning}
          className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-gray-300 hover:text-white transition cursor-pointer"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      {/* ROULETTE TRACK CONTAINER */}
      <div className="w-full max-w-4xl bg-[#0f1216]/90 border border-white/10 rounded-2xl p-6 relative overflow-hidden shadow-2xl">
        {/* Top Center Arrow Indicator */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center">
          <div className="w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-t-[16px] border-t-amber-400 drop-shadow-[0_0_12px_rgba(251,191,36,0.8)]"></div>
        </div>

        {/* Bottom Center Arrow Indicator */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center">
          <div className="w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-b-[16px] border-b-amber-400 drop-shadow-[0_0_12px_rgba(251,191,36,0.8)]"></div>
        </div>

        {/* Center Target Vertical Line */}
        <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-0.5 bg-amber-400/60 z-20 pointer-events-none shadow-[0_0_15px_#f59e0b]"></div>

        {/* Roulette Motion Track */}
        <div className="w-full overflow-hidden py-6">
          <motion.div animate={controls} className="flex space-x-3" style={{ x: 0 }}>
            {items.map((item, idx) => {
              const rarityStyle = RARITY_COLORS[item.rarity];
              const isWinnerCard = winningItem?.id === item.id;

              return (
                <div
                  key={item.id}
                  className={`w-[150px] h-[190px] shrink-0 rounded-xl border-2 ${rarityStyle.bg} ${rarityStyle.border} ${
                    isWinnerCard ? 'ring-4 ring-amber-400 scale-105 shadow-2xl' : ''
                  } p-3 flex flex-col justify-between relative overflow-hidden transition-all duration-300`}
                >
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] font-extrabold uppercase text-gray-300 tracking-wider">
                      {item.weaponName}
                    </span>
                    <span className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded ${rarityStyle.bg} ${rarityStyle.text}`}>
                      {item.rarity === 'Exceedingly Rare' ? '★ GOLD' : item.rarity}
                    </span>
                  </div>

                  <div className="my-auto flex flex-col items-center justify-center">
                    <div className="w-20 h-14 rounded-lg bg-black/40 border border-white/10 flex items-center justify-center font-black text-amber-300 text-xs text-center shadow-inner">
                      {item.weaponId.toUpperCase().replace('_', ' ')}
                    </div>
                  </div>

                  <div>
                    <div className="text-xs font-black text-white truncate">{item.name}</div>
                    <div className={`text-[10px] font-bold ${rarityStyle.text} uppercase truncate`}>
                      {item.rarity}
                    </div>
                  </div>

                  {/* Bottom Rarity Bar */}
                  <div className="absolute bottom-0 left-0 right-0 h-1.5" style={{ backgroundColor: item.colorHex }} />
                </div>
              );
            })}
          </motion.div>
        </div>
      </div>

      {/* Action Controls */}
      <div className="mt-8 flex flex-col items-center space-y-4">
        {!winningItem ? (
          <button
            onClick={handleOpenCase}
            disabled={isSpinning}
            className={`px-10 py-4 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:brightness-110 active:scale-95 text-black font-black text-lg tracking-widest uppercase shadow-2xl transition cursor-pointer flex items-center space-x-3 ${
              isSpinning ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            <Sparkles className="w-6 h-6" />
            <span>{isSpinning ? 'OPENING CASE...' : 'UNLOCK CASE (KEY $2.50)'}</span>
          </button>
        ) : (
          <div className="flex flex-col items-center space-y-3 animate-fade-in">
            <div className="text-center">
              <div className="text-xs uppercase font-extrabold text-amber-400 tracking-widest">CONGRATULATIONS! YOU UNBOXED:</div>
              <div className="text-2xl font-black text-white">{winningItem.weaponName} | {winningItem.name}</div>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={handleOpenCase}
                className="px-6 py-2.5 rounded-xl bg-amber-500 text-black font-black text-xs hover:bg-amber-400 cursor-pointer"
              >
                OPEN ANOTHER CASE
              </button>
              <button
                onClick={onClose}
                className="px-6 py-2.5 rounded-xl bg-white/20 text-white font-black text-xs hover:bg-white/30 cursor-pointer"
              >
                INSPECT IN INVENTORY
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
