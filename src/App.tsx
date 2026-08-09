import React, { useEffect, useRef, useState } from 'react';
import { Engine } from './core/Engine';
import { GameState } from './core/GameState';
import { InputManager } from './systems/InputManager';
import { AudioSystem } from './systems/AudioSystem';
import { WEAPON_DEFS } from './data/weapons';
import { CS2MenuUI } from './ui/CS2MenuUI';
import { CS2GameplayHUD } from './ui/CS2GameplayHUD';
import { WeaponId, SkinId } from './types/game';
import * as THREE from 'three';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<Engine | null>(null);
  const gameState = GameState.getInstance();
  const inputManager = InputManager.getInstance();

  const [isPlaying, setIsPlaying] = useState(false);
  const [inspectModalItem, setInspectModalItem] = useState<{ weaponId: WeaponId; skinId: SkinId } | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    // Initialize 3D Engine
    const engine = new Engine(canvasRef.current);
    engineRef.current = engine;

    // Load default scenery and faction
    const activeWeapon = gameState.currentFaction === 'CT' ? gameState.loadout.ctPrimary : gameState.loadout.tPrimary;
    engine.loadSceneryAndFaction(
      gameState.currentScenery,
      gameState.currentFaction,
      activeWeapon,
      gameState.loadout.equippedSkins[activeWeapon] || 'vanilla'
    );

    // Subscribe to state changes
    const unsubscribe = gameState.subscribe(() => {
      setIsPlaying(gameState.isPlaying);

      if (engineRef.current) {
        engineRef.current.setMainMenuMode(!gameState.isPlaying);
        const currentActiveWeapon = gameState.playerStats.currentWeapon;
        engineRef.current.loadSceneryAndFaction(
          gameState.currentScenery,
          gameState.currentFaction,
          currentActiveWeapon,
          gameState.loadout.equippedSkins[currentActiveWeapon] || 'vanilla'
        );
      }
    });

    // Sub-Tick Simulation Loop
    let lastTime = performance.now();
    let animationFrameId: number;

    const animate = (currentTime: number) => {
      const deltaTime = Math.min(0.1, (currentTime - lastTime) / 1000);
      lastTime = currentTime;

      if (engineRef.current) {
        // Process Gameplay Movement & Shooting
        if (gameState.isPlaying) {
          const moveSpeed = 4.8 * deltaTime;

          // Keyboard / Touch WASD Translation
          const inputState = inputManager.state;
          const mouseDelta = inputManager.consumeMouseDelta();

          // Camera Look Aim
          const sens = gameState.settings.sensitivity * 0.002;
          engine.yaw -= mouseDelta.x * sens;
          engine.pitch = Math.max(-Math.PI * 0.48, Math.min(Math.PI * 0.48, engine.pitch - mouseDelta.y * sens));

          // Calculate Direction
          const forward = new THREE.Vector3(-Math.sin(engine.yaw), 0, -Math.cos(engine.yaw)).normalize();
          const right = new THREE.Vector3(Math.cos(engine.yaw), 0, -Math.sin(engine.yaw)).normalize();

          let moveDir = new THREE.Vector3();

          if (inputState.moveForward) moveDir.add(forward);
          if (inputState.moveBackward) moveDir.sub(forward);
          if (inputState.moveRight) moveDir.add(right);
          if (inputState.moveLeft) moveDir.sub(right);

          // Mobile Touch Joystick Vector
          if (inputState.touchMoveVector.x !== 0 || inputState.touchMoveVector.y !== 0) {
            moveDir.addScaledVector(right, inputState.touchMoveVector.x);
            moveDir.addScaledVector(forward, inputState.touchMoveVector.y);
          }

          if (moveDir.lengthSq() > 0) {
            moveDir.normalize();
            engine.playerPosition.addScaledVector(moveDir, moveSpeed);
          }

          // Inspect Key Handler (F Key)
          if (inputState.inspect && !engine.weaponManager.isInspecting) {
            engine.weaponManager.triggerInspect();
          }
        }

        engine.update(deltaTime);
        engine.render();
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    animationFrameId = requestAnimationFrame(animate);

    // Global Keydown Listeners for In-Game Shortcuts (B, 1, 2, 3, R)
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!gameState.isPlaying) return;

      if (e.key === 'b' || e.key === 'B') {
        gameState.isBuyMenuOpen = !gameState.isBuyMenuOpen;
        gameState.notify();
      } else if (e.key === '1') {
        const primary = gameState.currentFaction === 'CT' ? gameState.loadout.ctPrimary : gameState.loadout.tPrimary;
        gameState.switchWeapon(primary);
      } else if (e.key === '2') {
        const secondary = gameState.currentFaction === 'CT' ? gameState.loadout.ctSecondary : gameState.loadout.tSecondary;
        gameState.switchWeapon(secondary);
      } else if (e.key === '3') {
        const knife = gameState.currentFaction === 'CT' ? gameState.loadout.ctKnife : gameState.loadout.tKnife;
        gameState.switchWeapon(knife);
      } else if (e.key === 'r' || e.key === 'R') {
        gameState.reload();
        AudioSystem.getInstance().playReloadSound();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      cancelAnimationFrame(animationFrameId);
      unsubscribe();
    };
  }, [gameState, inputManager]);

  const handleStartMatch = () => {
    gameState.startMatch();
    if (canvasRef.current) {
      inputManager.requestPointerLock(canvasRef.current);
    }
  };

  const handleLeaveMatch = () => {
    inputManager.exitPointerLock();
    gameState.leaveMatch();
  };

  const handleFire = () => {
    if (!engineRef.current) return;
    if (!gameState.canShoot()) return;

    const shotSuccess = gameState.shoot();
    if (!shotSuccess) return;

    const currWeapon = gameState.playerStats.currentWeapon;
    const def = WEAPON_DEFS[currWeapon] || WEAPON_DEFS.ak47;

    AudioSystem.getInstance().playWeaponFire(currWeapon, engineRef.current.weaponManager.isSilenced);
    engineRef.current.weaponManager.applyRecoil();

    // Hitscan shooting against bot entities in 3D scene
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(new THREE.Vector2(0, 0), engineRef.current.camera);

    const botGroup = engineRef.current.botManager.getGroup();
    const intersects = raycaster.intersectObjects(botGroup.children, true);

    if (intersects.length > 0) {
      const hitObj = intersects[0];
      const hitPoint = hitObj.point;

      // Find hit bot by checking position distance
      gameState.bots.forEach((bot) => {
        if (!bot.isAlive) return;
        const botPos = new THREE.Vector3(bot.position[0], bot.position[1], bot.position[2]);
        const dist = botPos.distanceTo(new THREE.Vector3(hitPoint.x, 0, hitPoint.z));

        if (dist < 1.0) {
          const isHeadshot = hitPoint.y > 1.4;
          const damage = isHeadshot ? def.damage * 3.0 : def.damage;

          if (isHeadshot) {
            AudioSystem.getInstance().playHeadshotDink();
          }

          gameState.damageBot(bot.id, damage, isHeadshot);
        }
      });
    }
  };

  const handleSecondaryFire = () => {
    if (!engineRef.current) return;
    const currWeapon = gameState.playerStats.currentWeapon;
    const def = WEAPON_DEFS[currWeapon];

    // ADS Scope Restriction: ONLY SNIPER RIFLES CAN SCOPE
    if (def && def.hasScope) {
      engineRef.current.isScoping = !engineRef.current.isScoping;
      gameState.playerStats.isScoping = engineRef.current.isScoping;
      engineRef.current.handleResize();
      gameState.notify();
    }
  };

  const handleReload = () => {
    gameState.reload();
    AudioSystem.getInstance().playReloadSound();
  };

  const handleInspect = () => {
    if (engineRef.current) {
      engineRef.current.weaponManager.triggerInspect();
    }
  };

  const handleThrowSmoke = () => {
    if (!engineRef.current) return;
    const spawnPos = engineRef.current.playerPosition.clone().add(
      new THREE.Vector3(0, -0.5, -3).applyQuaternion(engineRef.current.camera.quaternion)
    );
    engineRef.current.smokeSystem.spawnSmokeGrenade(spawnPos);
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-black select-none">
      {/* 3D WebGL Canvas Layer */}
      <canvas
        ref={canvasRef}
        onClick={() => {
          if (isPlaying && canvasRef.current) {
            inputManager.requestPointerLock(canvasRef.current);
          }
        }}
        className="absolute inset-0 w-full h-full cursor-crosshair z-0"
      />

      {/* CS2 Main Menu UI Overlay */}
      {!isPlaying && (
        <CS2MenuUI
          onStartMatch={handleStartMatch}
          onInspectItem={(weaponId, skinId) => setInspectModalItem({ weaponId, skinId })}
        />
      )}

      {/* CS2 Gameplay HUD Overlay */}
      {isPlaying && (
        <CS2GameplayHUD
          onLeaveMatch={handleLeaveMatch}
          onFire={handleFire}
          onSecondaryFire={handleSecondaryFire}
          onReload={handleReload}
          onInspect={handleInspect}
          onThrowSmoke={handleThrowSmoke}
          onToggleSilencer={() => engineRef.current?.weaponManager.toggleSilencer()}
        />
      )}

      {/* Inspect Item Modal */}
      {inspectModalItem && (
        <div className="absolute inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-6 z-50">
          <div className="bg-gray-900 border border-amber-500/40 p-6 rounded-2xl max-w-md w-full text-center space-y-4">
            <h2 className="text-xl font-black text-amber-400">
              INSPECTING: {inspectModalItem.weaponId.toUpperCase()}
            </h2>
            <div className="text-sm text-gray-300">
              Skin: {inspectModalItem.skinId}
            </div>
            <button
              onClick={() => setInspectModalItem(null)}
              className="px-6 py-2 bg-amber-500 text-black font-bold rounded-lg cursor-pointer hover:bg-amber-400 transition"
            >
              CLOSE INSPECT
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
