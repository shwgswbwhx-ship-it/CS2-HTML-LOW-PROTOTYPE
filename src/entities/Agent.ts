import * as THREE from 'three';
import { Faction } from '../types/game';

export class AgentManager {
  private agentGroup: THREE.Group;
  private currentFaction: Faction = 'CT';
  private agentMesh: THREE.Group | null = null;
  private idleTime = 0;

  constructor() {
    this.agentGroup = new THREE.Group();
    this.agentGroup.name = 'Agent3DModel';
  }

  public getGroup(): THREE.Group {
    return this.agentGroup;
  }

  public setFaction(faction: Faction) {
    this.currentFaction = faction;
    this.buildAgentModel();
  }

  public update(deltaTime: number) {
    this.idleTime += deltaTime;
    if (this.agentMesh) {
      // Idle breathing and subtle weight shift
      this.agentMesh.position.y = Math.sin(this.idleTime * 1.5) * 0.015;
      this.agentMesh.rotation.y = Math.sin(this.idleTime * 0.8) * 0.03;
    }
  }

  private buildAgentModel() {
    while (this.agentGroup.children.length > 0) {
      this.agentGroup.remove(this.agentGroup.children[0]);
    }

    const group = new THREE.Group();

    const isCT = this.currentFaction === 'CT';
    const primaryColor = isCT ? 0x1b263b : 0x5c3a21; // Navy SAS vs Phoenix Tan/Brown
    const vestColor = isCT ? 0x0d1b2a : 0x3d0c02;
    const skinColor = 0xe0ac69;

    const bodyMat = new THREE.MeshStandardMaterial({ color: primaryColor, roughness: 0.7 });
    const vestMat = new THREE.MeshStandardMaterial({ color: vestColor, roughness: 0.5, metalness: 0.2 });
    const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.6 });
    const helmetMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.3, metalness: 0.6 });
    const visorMat = new THREE.MeshStandardMaterial({ color: 0x00b4d8, roughness: 0.1, metalness: 0.9 });

    // Torso & Tactical Vest
    const torsoGeo = new THREE.BoxGeometry(0.5, 0.7, 0.28);
    const torso = new THREE.Mesh(torsoGeo, bodyMat);
    torso.position.y = 1.05;
    group.add(torso);

    const vestGeo = new THREE.BoxGeometry(0.52, 0.45, 0.32);
    const vest = new THREE.Mesh(vestGeo, vestMat);
    vest.position.y = 1.08;
    group.add(vest);

    // Head / Helmet / Mask
    const headGeo = new THREE.SphereGeometry(0.16, 16, 16);
    const head = new THREE.Mesh(headGeo, skinMat);
    head.position.y = 1.55;
    group.add(head);

    if (isCT) {
      // CT Tactical Helmet & Visor
      const helmetGeo = new THREE.SphereGeometry(0.18, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.65);
      const helmet = new THREE.Mesh(helmetGeo, helmetMat);
      helmet.position.y = 1.57;
      group.add(helmet);

      const visorGeo = new THREE.BoxGeometry(0.2, 0.08, 0.12);
      const visor = new THREE.Mesh(visorGeo, visorMat);
      visor.position.set(0, 1.55, 0.11);
      group.add(visor);
    } else {
      // T Balaclava Mask & Headband
      const maskGeo = new THREE.SphereGeometry(0.165, 16, 16);
      const maskMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.9 });
      const mask = new THREE.Mesh(maskGeo, maskMat);
      mask.position.y = 1.55;
      group.add(mask);
    }

    // Arms
    const armGeo = new THREE.CylinderGeometry(0.07, 0.06, 0.6, 12);
    const leftArm = new THREE.Mesh(armGeo, bodyMat);
    leftArm.position.set(-0.32, 1.05, 0.05);
    leftArm.rotation.z = 0.2;
    leftArm.rotation.x = -0.3;
    group.add(leftArm);

    const rightArm = new THREE.Mesh(armGeo, bodyMat);
    rightArm.position.set(0.32, 1.05, 0.05);
    rightArm.rotation.z = -0.2;
    rightArm.rotation.x = -0.3;
    group.add(rightArm);

    // Gloved Hands
    const gloveMat = new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.8 });
    const handGeo = new THREE.SphereGeometry(0.075, 12, 12);

    const leftHand = new THREE.Mesh(handGeo, gloveMat);
    leftHand.position.set(-0.25, 0.75, 0.2);
    group.add(leftHand);

    const rightHand = new THREE.Mesh(handGeo, gloveMat);
    rightHand.position.set(0.25, 0.75, 0.2);
    group.add(rightHand);

    // Legs
    const legGeo = new THREE.CylinderGeometry(0.09, 0.08, 0.7, 12);
    const leftLeg = new THREE.Mesh(legGeo, bodyMat);
    leftLeg.position.set(-0.15, 0.35, 0);
    group.add(leftLeg);

    const rightLeg = new THREE.Mesh(legGeo, bodyMat);
    rightLeg.position.set(0.15, 0.35, 0);
    group.add(rightLeg);

    // Boots
    const bootGeo = new THREE.BoxGeometry(0.12, 0.12, 0.22);
    const bootMat = new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.9 });

    const leftBoot = new THREE.Mesh(bootGeo, bootMat);
    leftBoot.position.set(-0.15, 0.06, 0.04);
    group.add(leftBoot);

    const rightBoot = new THREE.Mesh(bootGeo, bootMat);
    rightBoot.position.set(0.15, 0.06, 0.04);
    group.add(rightBoot);

    group.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    this.agentMesh = group;
    this.agentGroup.add(group);
  }
}
