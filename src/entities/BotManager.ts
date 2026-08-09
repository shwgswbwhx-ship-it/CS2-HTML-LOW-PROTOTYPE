import * as THREE from 'three';
import { BotEntity, Faction } from '../types/game';

export class BotManager {
  private botGroup: THREE.Group;
  private botMeshes: Map<string, THREE.Group> = new Map();

  constructor() {
    this.botGroup = new THREE.Group();
    this.botGroup.name = 'BotEntitiesGroup';
  }

  public getGroup(): THREE.Group {
    return this.botGroup;
  }

  public syncBots(bots: BotEntity[]) {
    // Remove dead or missing bots
    const activeIds = new Set(bots.map((b) => b.id));
    this.botMeshes.forEach((mesh, id) => {
      if (!activeIds.has(id)) {
        this.botGroup.remove(mesh);
        this.botMeshes.delete(id);
      }
    });

    // Spawn or update bots
    bots.forEach((bot) => {
      let mesh = this.botMeshes.get(bot.id);
      if (!mesh) {
        mesh = this.buildBotMesh(bot.faction, bot.weaponId);
        this.botGroup.add(mesh);
        this.botMeshes.set(bot.id, mesh);
      }

      mesh.visible = bot.isAlive;
      mesh.position.set(bot.position[0], bot.position[1], bot.position[2]);
      mesh.rotation.y = bot.rotationY;
    });
  }

  public update(deltaTime: number, bots: BotEntity[]) {
    bots.forEach((bot) => {
      if (!bot.isAlive) return;

      // Subtle bot movement animation / breathing
      const mesh = this.botMeshes.get(bot.id);
      if (mesh) {
        mesh.position.y = bot.position[1] + Math.sin(Date.now() * 0.003) * 0.02;
      }
    });
  }

  private buildBotMesh(faction: Faction, weaponId: string): THREE.Group {
    const group = new THREE.Group();
    const isCT = faction === 'CT';

    const primaryColor = isCT ? 0x1b263b : 0x4a2810; // Blue SAS vs Phoenix Tan
    const vestColor = isCT ? 0x0d1b2a : 0x221105;
    const skinColor = 0xd89c5e;

    const bodyMat = new THREE.MeshStandardMaterial({ color: primaryColor, roughness: 0.7 });
    const vestMat = new THREE.MeshStandardMaterial({ color: vestColor, roughness: 0.5, metalness: 0.2 });
    const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.6 });
    const maskMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.8 });

    // Torso
    const torsoGeo = new THREE.BoxGeometry(0.5, 0.7, 0.28);
    const torso = new THREE.Mesh(torsoGeo, bodyMat);
    torso.position.y = 1.05;
    group.add(torso);

    // Tactical Vest
    const vestGeo = new THREE.BoxGeometry(0.52, 0.45, 0.32);
    const vest = new THREE.Mesh(vestGeo, vestMat);
    vest.position.y = 1.08;
    group.add(vest);

    // Head with Helmet or Balaclava
    const headGeo = new THREE.SphereGeometry(0.16, 16, 16);
    const head = new THREE.Mesh(headGeo, isCT ? skinMat : maskMat);
    head.position.y = 1.55;
    group.add(head);

    if (isCT) {
      const helmetGeo = new THREE.SphereGeometry(0.18, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.65);
      const helmet = new THREE.Mesh(helmetGeo, maskMat);
      helmet.position.y = 1.57;
      group.add(helmet);
    }

    // Arms holding gun
    const armGeo = new THREE.CylinderGeometry(0.065, 0.055, 0.6, 12);
    const leftArm = new THREE.Mesh(armGeo, bodyMat);
    leftArm.position.set(-0.3, 1.05, 0.1);
    leftArm.rotation.set(-0.6, 0.3, 0.2);
    group.add(leftArm);

    const rightArm = new THREE.Mesh(armGeo, bodyMat);
    rightArm.position.set(0.3, 1.05, 0.1);
    rightArm.rotation.set(-0.6, -0.3, -0.2);
    group.add(rightArm);

    // Simple 3D Bot Weapon Model in hand
    const gunGeo = new THREE.BoxGeometry(0.05, 0.08, 0.45);
    const gunMat = new THREE.MeshStandardMaterial({ color: 0x222222, metalness: 0.8 });
    const botGun = new THREE.Mesh(gunGeo, gunMat);
    botGun.position.set(0, 0.95, -0.25);
    group.add(botGun);

    // Legs
    const legGeo = new THREE.CylinderGeometry(0.085, 0.075, 0.7, 12);
    const leftLeg = new THREE.Mesh(legGeo, bodyMat);
    leftLeg.position.set(-0.15, 0.35, 0);
    group.add(leftLeg);

    const rightLeg = new THREE.Mesh(legGeo, bodyMat);
    rightLeg.position.set(0.15, 0.35, 0);
    group.add(rightLeg);

    group.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    return group;
  }
}
