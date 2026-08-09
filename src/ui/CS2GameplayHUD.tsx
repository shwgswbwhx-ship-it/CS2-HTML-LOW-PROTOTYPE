import React, { useState, useEffect, useRef } from 'react';
import { GameState } from '../core/GameState';
import { InputManager } from '../systems/InputManager';
import { AudioSystem } from '../systems/AudioSystem';
import { WEAPON_DEFS } from '../data/weapons';
import { CS2BuyMenuUI } from './CS2BuyMenuUI';
import { 
  Shield, 
  Heart, 
  Crosshair, 
  ShoppingBag, 
  RotateCcw, 
  Eye, 
  Volume2, 
  ArrowUp, 
  ArrowDown, 
  Flame, 
  Zap, 
  Maximize2 
} from 'lucide-react';

interface Props {
  onLeaveMatch: () => void;
  onFire: () => void;
  onSecondaryFire: () => void;
  onReload: () => void;
  onInspect: () => void;
  onThrowSmoke: () => void;
  onToggleSilencer: () => void;
}

export const CS2GameplayHUD: React.FC<Props> = ({
  onLeaveMatch,
  onFire,
  onSecondaryFire,
  onReload,
  onInspect,
  onThrowSmoke,
  onToggleSilencer,
}) => {
  const gameState = GameState.getInstance();
  const inputManager = InputManager.getInstance();
  const [, setTick] = useState(0);

  // Touch joystick and camera look tracking refs
  const touchJoystickRef = useRef<HTMLDivElement>(null);
  const [touchJoystickPos, setTouchJoystickPos] = useState({ x: 0, y: 0 });
  const [isJoystickActive, setIsJoystickActive] = useState(false);
  const touchLookRef = useRef<HTMLDivElement>(null);
  const lastTouchPos = useRef<{ x: number; y: number } | null>(null);
  const joystickTouchId = useRef<number | null>(null);
  const lookTouchId = useRef<number | null>(null);

  useEffect(() => {
    const unsubscribe = gameState.subscribe(() => setTick((t) => t + 1));
    return unsubscribe;
  }, [gameState]);

  const stats = gameState.playerStats;
  const currentWeaponDef = WEAPON_DEFS[stats.currentWeapon] || WEAPON_DEFS.ak47;
  const isKnife = currentWeaponDef.isKnife;
  const hasScope = currentWeaponDef.hasScope;
  const crosshair = gameState.settings.crosshair;
  const isTouch = inputManager.isTouchDevice || gameState.settings.forceTouchControls;

  const playClick = () => AudioSystem.getInstance().playUIClick();

  // Handle Touch Joystick Movement (LEFT 50% OF SCREEN ONLY)
  const updateJoystickPosition = (touch: React.Touch | Touch) => {
    if (!touchJoystickRef.current) return;
    const rect = touchJoystickRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    let dx = touch.clientX - centerX;
    let dy = touch.clientY - centerY;
    const maxDist = 50;
    const dist = Math.hypot(dx, dy);

    if (dist > maxDist) {
      dx = (dx / dist) * maxDist;
      dy = (dy / dist) * maxDist;
    }

    setTouchJoystickPos({ x: dx, y: dy });

    inputManager.state.touchMoveVector = {
      x: dx / maxDist,
      y: -dy / maxDist,
    };
  };

  const handleJoystickTouchStart = (e: React.TouchEvent) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      if (touch.clientX <= window.innerWidth * 0.5 && joystickTouchId.current === null) {
        joystickTouchId.current = touch.identifier;
        setIsJoystickActive(true);
        updateJoystickPosition(touch);
        break;
      }
    }
  };

  const handleJoystickTouchMove = (e: React.TouchEvent) => {
    if (joystickTouchId.current === null) return;
    for (let i = 0; i < e.touches.length; i++) {
      const touch = e.touches[i];
      if (touch.identifier === joystickTouchId.current) {
        updateJoystickPosition(touch);
        break;
      }
    }
  };

  const handleJoystickTouchEnd = (e: React.TouchEvent) => {
    if (joystickTouchId.current === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      if (touch.identifier === joystickTouchId.current) {
        joystickTouchId.current = null;
        setIsJoystickActive(false);
        setTouchJoystickPos({ x: 0, y: 0 });
        inputManager.state.touchMoveVector = { x: 0, y: 0 };
        break;
      }
    }
  };

  // Handle Touch Camera Drag Look (RIGHT 50% OF SCREEN ONLY)
  const handleLookTouchStart = (e: React.TouchEvent) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      if (touch.clientX > window.innerWidth * 0.5 && lookTouchId.current === null) {
        lookTouchId.current = touch.identifier;
        lastTouchPos.current = { x: touch.clientX, y: touch.clientY };
        break;
      }
    }
  };

  const handleLookTouchMove = (e: React.TouchEvent) => {
    if (lookTouchId.current === null || !lastTouchPos.current) return;
    for (let i = 0; i < e.touches.length; i++) {
      const touch = e.touches[i];
      if (touch.identifier === lookTouchId.current) {
        const dx = touch.clientX - lastTouchPos.current.x;
        const dy = touch.clientY - lastTouchPos.current.y;

        inputManager.mouseDeltaX += dx * 1.5;
        inputManager.mouseDeltaY += dy * 1.5;

        lastTouchPos.current = { x: touch.clientX, y: touch.clientY };
        break;
      }
    }
  };

  const handleLookTouchEnd = (e: React.TouchEvent) => {
    if (lookTouchId.current === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      if (touch.identifier === lookTouchId.current) {
        lookTouchId.current = null;
        lastTouchPos.current = null;
        break;
      }
    }
  };

  return (
    <div className="relative w-full h-full pointer-events-none select-none overflow-hidden font-sans text-white">
      {/* --- IN-GAME BUY MENU OVERLAY --- */}
      {gameState.isBuyMenuOpen && (
        <CS2BuyMenuUI onClose={() => { gameState.isBuyMenuOpen = false; gameState.notify(); }} />
      )}

      {/* --- TOP SCORE & TIMELINE BANNER --- */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center space-x-4 bg-black/80 backdrop-blur-md px-6 py-2 rounded-2xl border border-white/10 shadow-2xl pointer-events-auto">
        <div className="flex items-center space-x-2">
          <span className="w-3 h-3 rounded-full bg-blue-500 shadow-md"></span>
          <span className="font-extrabold text-blue-400 text-lg">CT: 8</span>
        </div>
        <div className="font-mono font-black text-amber-400 text-xl tracking-wider">1:42</div>
        <div className="flex items-center space-x-2">
          <span className="font-extrabold text-red-400 text-lg">T: 7</span>
          <span className="w-3 h-3 rounded-full bg-red-500 shadow-md"></span>
        </div>
        <button
          onClick={() => { playClick(); gameState.isBuyMenuOpen = true; gameState.notify(); }}
          className="ml-4 px-3 py-1 bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs rounded transition flex items-center space-x-1 cursor-pointer"
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>BUY (B)</span>
        </button>
      </div>

      {/* --- TOP LEFT MINIMAP RADAR --- */}
      <div className="absolute top-4 left-4 w-28 h-28 sm:w-36 sm:h-36 rounded-2xl bg-black/85 border-2 border-white/15 overflow-hidden shadow-2xl backdrop-blur-md">
        <div className="w-full h-full relative flex items-center justify-center">
          {/* Radar Circles */}
          <div className="absolute w-20 h-20 rounded-full border border-green-500/30"></div>
          <div className="absolute w-10 h-10 rounded-full border border-green-500/20"></div>

          {/* Player Arrow */}
          <div className="w-3 h-3 bg-amber-400 rounded-full shadow-lg shadow-amber-400 z-10 animate-ping"></div>
          <div className="w-3 h-3 bg-amber-400 rounded-full shadow-lg z-20"></div>

          {/* Bot Dots */}
          {gameState.bots.map((bot) => (
            <div
              key={bot.id}
              className={`absolute w-2.5 h-2.5 rounded-full ${bot.faction === 'CT' ? 'bg-blue-400' : 'bg-red-500'}`}
              style={{
                top: `${Math.max(10, Math.min(90, 50 + bot.position[2] * 2))}%`,
                left: `${Math.max(10, Math.min(90, 50 + bot.position[0] * 2))}%`,
              }}
            ></div>
          ))}
        </div>
      </div>

      {/* --- TOP RIGHT CS2 KILLFEED LOGS --- */}
      <div className="absolute top-4 right-4 flex flex-col space-y-1.5 items-end max-w-sm">
        {gameState.killfeed.map((entry) => (
          <div
            key={entry.id}
            className="bg-black/85 backdrop-blur-md border border-white/10 px-3 py-1.5 rounded-lg text-xs flex items-center space-x-2 shadow-lg animate-fade-in"
          >
            <span className={`font-bold ${entry.attackerFaction === 'CT' ? 'text-blue-400' : 'text-red-400'}`}>
              {entry.attackerName}
            </span>
            <span className="text-amber-400 font-mono font-bold uppercase">{entry.weaponId}</span>
            {entry.isHeadshot && <span className="text-red-500 font-black">🎯</span>}
            <span className={`font-bold ${entry.victimFaction === 'CT' ? 'text-blue-400' : 'text-red-400'}`}>
              {entry.victimName}
            </span>
          </div>
        ))}
      </div>

      {/* --- CENTER CROSSHAIR OR AWP SCOPE OVERLAY --- */}
      {stats.isScoping && hasScope ? (
        <div className="absolute inset-0 bg-black/90 pointer-events-none flex items-center justify-center">
          <div className="w-80 h-80 sm:w-96 sm:h-96 rounded-full border-2 border-green-500/80 relative overflow-hidden flex items-center justify-center">
            <div className="absolute inset-0 bg-transparent"></div>
            <div className="w-full h-0.5 bg-black"></div>
            <div className="h-full w-0.5 bg-black absolute"></div>
            <div className="w-2 h-2 rounded-full bg-red-500 z-10"></div>
          </div>
        </div>
      ) : (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="relative">
            <div 
              className="absolute rounded-full"
              style={{
                width: `${crosshair.size * 3}px`,
                height: `${crosshair.thickness * 2}px`,
                backgroundColor: crosshair.color,
                top: '50%',
                left: '50%',
                transform: 'translate(-150%, -50%)',
              }}
            />
            <div 
              className="absolute rounded-full"
              style={{
                width: `${crosshair.size * 3}px`,
                height: `${crosshair.thickness * 2}px`,
                backgroundColor: crosshair.color,
                top: '50%',
                left: '50%',
                transform: 'translate(50%, -50%)',
              }}
            />
            <div 
              className="absolute rounded-full"
              style={{
                width: `${crosshair.thickness * 2}px`,
                height: `${crosshair.size * 3}px`,
                backgroundColor: crosshair.color,
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -150%)',
              }}
            />
            <div 
              className="absolute rounded-full"
              style={{
                width: `${crosshair.thickness * 2}px`,
                height: `${crosshair.size * 3}px`,
                backgroundColor: crosshair.color,
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, 50%)',
              }}
            />
          </div>
        </div>
      )}

      {/* --- BOTTOM LEFT HEALTH & ARMOR HUD --- */}
      <div className="absolute bottom-6 left-6 flex items-center space-x-4 bg-black/85 backdrop-blur-md px-5 py-3 rounded-2xl border border-white/10 shadow-2xl">
        <div className="flex items-center space-x-2">
          <Heart className="w-6 h-6 text-red-500 fill-red-500" />
          <span className="font-mono font-black text-2xl text-white">{stats.health}</span>
        </div>
        <div className="w-px h-8 bg-white/20" />
        <div className="flex items-center space-x-2">
          <Shield className="w-6 h-6 text-blue-400 fill-blue-400" />
          <span className="font-mono font-black text-2xl text-white">{stats.armor}</span>
        </div>
      </div>

      {/* --- BOTTOM RIGHT AMMO & WEAPON HUD (KNIVES HIDE AMMO COUNTERS) --- */}
      <div className="absolute bottom-6 right-6 flex items-center space-x-4 bg-black/85 backdrop-blur-md px-6 py-3 rounded-2xl border border-white/10 shadow-2xl">
        <div className="text-right">
          {!isKnife ? (
            <div className="font-mono font-black text-3xl text-amber-400">
              {stats.ammoInClip} <span className="text-base text-gray-400">/ {stats.reserveAmmo}</span>
            </div>
          ) : (
            <div className="font-mono font-black text-lg text-amber-400 uppercase tracking-widest">
              MELEE / KNIFE
            </div>
          )}
          <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
            {stats.currentWeapon} | {stats.currentSkin}
          </div>
        </div>
      </div>

      {/* --- MOBILE VIRTUAL JOYSTICK & TOUCH ACTION BUTTONS --- */}
      {isTouch && (
        <>
          {/* Left 50% Movement Joystick Area */}
          <div
            ref={touchJoystickRef}
            onTouchStart={handleJoystickTouchStart}
            onTouchMove={handleJoystickTouchMove}
            onTouchEnd={handleJoystickTouchEnd}
            className="absolute bottom-20 left-10 w-36 h-36 rounded-full bg-white/10 border-2 border-white/20 backdrop-blur-sm pointer-events-auto flex items-center justify-center touch-none"
          >
            <div
              className="w-14 h-14 rounded-full bg-amber-400/80 shadow-lg shadow-amber-400/50"
              style={{
                transform: `translate(${touchJoystickPos.x}px, ${touchJoystickPos.y}px)`,
              }}
            />
          </div>

          {/* Right 50% Screen Camera Look Touch Zone */}
          <div
            ref={touchLookRef}
            onTouchStart={handleLookTouchStart}
            onTouchMove={handleLookTouchMove}
            onTouchEnd={handleLookTouchEnd}
            className="absolute top-20 right-0 w-1/2 h-2/3 pointer-events-auto touch-none"
          />

          {/* On-Screen Mobile Action Buttons */}
          <div className="absolute bottom-24 right-10 flex flex-col space-y-3 pointer-events-auto">
            <div className="flex space-x-3">
              <button
                onClick={() => { inputManager.triggerHaptic(); onFire(); }}
                className="w-16 h-16 rounded-2xl bg-red-600/80 active:bg-red-500 text-white font-black text-lg border-2 border-red-400 flex items-center justify-center shadow-2xl cursor-pointer"
              >
                FIRE
              </button>
              {hasScope && (
                <button
                  onClick={() => { inputManager.triggerHaptic(); onSecondaryFire(); }}
                  className="w-14 h-14 rounded-2xl bg-blue-600/80 active:bg-blue-500 text-white font-bold text-xs border border-blue-400 flex items-center justify-center shadow-xl cursor-pointer"
                >
                  SCOPE
                </button>
              )}
            </div>

            <div className="flex space-x-3">
              {!isKnife && (
                <button
                  onClick={() => { inputManager.triggerHaptic(); onReload(); }}
                  className="w-12 h-12 rounded-xl bg-white/20 active:bg-white/40 text-white font-bold text-xs border border-white/30 flex items-center justify-center cursor-pointer"
                >
                  RELOAD
                </button>
              )}
              <button
                onClick={() => { inputManager.triggerHaptic(); onInspect(); }}
                className="w-12 h-12 rounded-xl bg-amber-500/30 active:bg-amber-500 text-amber-300 font-bold text-xs border border-amber-400 flex items-center justify-center cursor-pointer"
              >
                INSPECT
              </button>
              <button
                onClick={() => { 
                  inputManager.triggerHaptic(); 
                  gameState.cycleNextWeapon();
                  AudioSystem.getInstance().playUIClick();
                }}
                className="px-3 h-12 rounded-xl bg-amber-500/80 active:bg-amber-400 text-black font-black text-xs border border-amber-300 flex items-center justify-center cursor-pointer shadow-lg"
              >
                SWITCH WEAPON
              </button>
            </div>
          </div>
        </>
      )}

      {/* --- TOP EXIT MATCH BUTTON --- */}
      <button
        onClick={() => { playClick(); onLeaveMatch(); }}
        className="absolute top-4 left-1/2 translate-x-32 bg-red-500/20 hover:bg-red-500 text-red-300 hover:text-white font-bold text-xs px-3 py-1.5 rounded-lg border border-red-500/40 pointer-events-auto cursor-pointer"
      >
        EXIT MATCH
      </button>
    </div>
  );
};

