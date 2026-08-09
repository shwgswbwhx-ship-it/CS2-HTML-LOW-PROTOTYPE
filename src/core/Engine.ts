import * as THREE from 'three';
import { LightingManager } from '../graphics/Lighting';
import { PostProcessingManager } from '../graphics/PostProcessing';
import { WeaponManager } from '../entities/WeaponManager';
import { AgentManager } from '../entities/Agent';
import { BotManager } from '../entities/BotManager';
import { EnvironmentManager } from '../entities/Environment';
import { SmokeSystem } from '../effects/SmokeSystem';
import { GameState } from './GameState';
import { SceneryId, Faction, WeaponId, SkinId } from '../types/game';

export class Engine {
  public scene: THREE.Scene;
  public camera: THREE.PerspectiveCamera;
  public renderer: THREE.WebGLRenderer;

  public lighting: LightingManager;
  public postProcessing: PostProcessingManager;
  public weaponManager: WeaponManager;
  public agentManager: AgentManager;
  public botManager: BotManager;
  public environmentManager: EnvironmentManager;
  public smokeSystem: SmokeSystem;

  // View Camera Parameters
  public playerPosition = new THREE.Vector3(0, 1.65, 0); // Default standing eye height
  public pitch = 0; // Look Up/Down
  public yaw = 0;   // Look Left/Right
  public isScoping = false;

  private isMainMenu = true;
  private menuOrbitAngle = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.05, 500);

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false,
    });

    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    this.lighting = new LightingManager(this.scene);
    this.postProcessing = new PostProcessingManager(this.renderer);
    this.weaponManager = new WeaponManager();
    this.agentManager = new AgentManager();
    this.botManager = new BotManager();
    this.environmentManager = new EnvironmentManager();
    this.smokeSystem = new SmokeSystem();

    // Add subsystem groups to scene
    this.scene.add(this.environmentManager.getGroup());
    this.scene.add(this.agentManager.getGroup());
    this.scene.add(this.botManager.getGroup());
    this.scene.add(this.smokeSystem.getGroup());

    // Weapon viewmodel is attached directly to the camera so it follows view rotation
    this.camera.add(this.weaponManager.getGroup());
    this.scene.add(this.camera);

    this.handleResize();
    window.addEventListener('resize', () => this.handleResize());
  }

  public setMainMenuMode(isMenu: boolean) {
    this.isMainMenu = isMenu;
    this.agentManager.getGroup().visible = isMenu;
    this.weaponManager.getGroup().visible = !isMenu;
  }

  public loadSceneryAndFaction(sceneryId: SceneryId, faction: Faction, weaponId: WeaponId, skinId: SkinId) {
    this.lighting.applySceneryPreset(sceneryId);
    this.environmentManager.loadScenery(sceneryId);
    this.agentManager.setFaction(faction);
    this.weaponManager.loadWeapon(weaponId, skinId);

    // Position Agent model in main menu center
    const agentGroup = this.agentManager.getGroup();
    agentGroup.position.set(0, 0, -2.8);
    agentGroup.rotation.y = 0.2;
  }

  public handleResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.fov = this.isScoping ? 25 : 75;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  public update(deltaTime: number) {
    this.environmentManager.update(deltaTime);
    this.smokeSystem.update(deltaTime);

    if (this.isMainMenu) {
      // Main Menu Cinematic Camera Orbit around Agent
      this.menuOrbitAngle += deltaTime * 0.15;
      const radius = 3.2;
      const camX = Math.sin(this.menuOrbitAngle * 0.5) * 0.6;
      const camZ = 0.5;

      this.camera.position.set(camX, 1.35, camZ);
      this.camera.lookAt(0, 1.1, -2.8);

      this.agentManager.update(deltaTime);
    } else {
      // Gameplay Camera positioning
      const euler = new THREE.Euler(0, 0, 0, 'YXZ');
      euler.x = this.pitch;
      euler.y = this.yaw;
      this.camera.quaternion.setFromEuler(euler);
      this.camera.position.copy(this.playerPosition);

      this.weaponManager.update(deltaTime);

      // Sync and animate 3D bots during gameplay
      const gameState = GameState.getInstance();
      this.botManager.syncBots(gameState.bots);
      this.botManager.update(deltaTime, gameState.bots);
    }
  }

  public render() {
    this.postProcessing.render(this.scene, this.camera);
  }
}
