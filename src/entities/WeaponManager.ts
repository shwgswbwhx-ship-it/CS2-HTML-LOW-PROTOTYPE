import * as THREE from 'three';
import { WeaponId, SkinId } from '../types/game';
import { AssetLoader } from '../assets/AssetLoader';
import { AudioSystem } from '../systems/AudioSystem';

export class WeaponManager {
  private weaponGroup: THREE.Group;
  private currentWeaponId: WeaponId = 'ak47';
  private currentSkinId: SkinId = 'vanilla';
  private activeMeshGroup: THREE.Group | null = null;

  // Parts reference for animations
  private balisongHandleLeft: THREE.Object3D | null = null;
  private balisongHandleRight: THREE.Object3D | null = null;
  private karambitRingPivot: THREE.Object3D | null = null;
  private suppressorMesh: THREE.Object3D | null = null;

  // Animation States
  public isInspecting = false;
  public isDrawing = false;
  public isSilenced = true;
  private inspectTime = 0;
  private drawTime = 0;
  private recoilOffset = new THREE.Vector3();
  private recoilRot = new THREE.Euler();

  constructor() {
    this.weaponGroup = new THREE.Group();
    this.weaponGroup.name = 'WeaponViewModel';
  }

  public getGroup(): THREE.Group {
    return this.weaponGroup;
  }

  public loadWeapon(weaponId: WeaponId, skinId: SkinId) {
    this.currentWeaponId = weaponId;
    this.currentSkinId = skinId;

    // Clear old weapon meshes
    while (this.weaponGroup.children.length > 0) {
      const child = this.weaponGroup.children[0];
      this.weaponGroup.remove(child);
    }

    this.balisongHandleLeft = null;
    this.balisongHandleRight = null;
    this.karambitRingPivot = null;
    this.suppressorMesh = null;

    const skinMat = AssetLoader.getInstance().getSkinMaterial(skinId);

    // Build specific 3D mesh based on weapon type
    switch (weaponId) {
      case 'knife_butterfly':
        this.activeMeshGroup = this.buildButterflyKnife(skinMat);
        break;
      case 'knife_karambit':
        this.activeMeshGroup = this.buildKarambitKnife(skinMat);
        break;
      case 'knife_default':
        this.activeMeshGroup = this.buildDefaultKnife(skinMat);
        break;
      case 'ak47':
        this.activeMeshGroup = this.buildAK47(skinMat);
        break;
      case 'm4a1s':
        this.activeMeshGroup = this.buildM4A1S(skinMat);
        break;
      case 'awp':
        this.activeMeshGroup = this.buildAWP(skinMat);
        break;
      case 'deagle':
        this.activeMeshGroup = this.buildDeagle(skinMat);
        break;
      case 'usps':
        this.activeMeshGroup = this.buildUSPS(skinMat);
        break;
      default:
        this.activeMeshGroup = this.buildDefaultKnife(skinMat);
        break;
    }

    if (this.activeMeshGroup) {
      // Build and attach PBR Tactical Arms & Gloves
      const armsGroup = this.buildFirstPersonArms(weaponId);
      this.activeMeshGroup.add(armsGroup);
      this.weaponGroup.add(this.activeMeshGroup);
    }

    this.triggerDrawAnimation();
  }

  public triggerInspect() {
    this.isInspecting = true;
    this.inspectTime = 0;
    AudioSystem.getInstance().playInspectClick(this.currentWeaponId);
  }

  public triggerDrawAnimation() {
    this.isDrawing = true;
    this.drawTime = 0;
    AudioSystem.getInstance().playInspectClick(this.currentWeaponId);
  }

  public toggleSilencer(): boolean {
    if (this.currentWeaponId !== 'm4a1s' && this.currentWeaponId !== 'usps') return false;
    this.isSilenced = !this.isSilenced;
    if (this.suppressorMesh) {
      this.suppressorMesh.visible = this.isSilenced;
    }
    return this.isSilenced;
  }

  public applyRecoil() {
    this.recoilOffset.z = 0.08;
    this.recoilOffset.y = 0.03;
    this.recoilRot.x = 0.12;
    this.recoilRot.z = (Math.random() - 0.5) * 0.06;
  }

  public update(deltaTime: number) {
    // Damp recoil
    this.recoilOffset.lerp(new THREE.Vector3(0, 0, 0), deltaTime * 15);
    this.recoilRot.x += (0 - this.recoilRot.x) * deltaTime * 15;
    this.recoilRot.z += (0 - this.recoilRot.z) * deltaTime * 15;

    // Default viewmodel base positioning per weapon category
    const basePos = new THREE.Vector3(0.25, -0.20, -0.42);
    const baseRot = new THREE.Euler(0, -0.05, 0);

    if (this.currentWeaponId === 'awp') {
      basePos.set(0.22, -0.22, -0.48);
    } else if (this.currentWeaponId.startsWith('knife_')) {
      basePos.set(0.18, -0.16, -0.35);
      baseRot.set(0.05, -0.1, 0);
    } else if (this.currentWeaponId === 'deagle' || this.currentWeaponId === 'usps') {
      basePos.set(0.20, -0.18, -0.38);
    }

    // Apply draw animation transition
    if (this.isDrawing) {
      this.drawTime += deltaTime * 4.0;
      if (this.drawTime >= 1.0) {
        this.drawTime = 1.0;
        this.isDrawing = false;
      }
      const t = this.drawTime;
      basePos.y -= (1 - t) * 0.4;
      baseRot.x -= (1 - t) * 0.6;
    }

    // Apply Inspect animations per weapon class
    if (this.isInspecting) {
      this.inspectTime += deltaTime * 2.2;
      const t = this.inspectTime;

      if (this.currentWeaponId === 'knife_butterfly') {
        // Balisong handles flip & spin
        const angle = Math.sin(t * Math.PI) * Math.PI * 2;
        if (this.balisongHandleLeft) this.balisongHandleLeft.rotation.z = angle * 0.5;
        if (this.balisongHandleRight) this.balisongHandleRight.rotation.z = -angle * 0.5;

        baseRot.y = Math.sin(t * Math.PI * 2) * 0.8;
        baseRot.z = Math.cos(t * Math.PI * 2) * 0.4;
        basePos.z = -0.4 + Math.sin(t * Math.PI * 2) * 0.1;
      } else if (this.currentWeaponId === 'knife_karambit') {
        // Karambit finger-ring 360 spin
        if (this.karambitRingPivot) {
          this.karambitRingPivot.rotation.z = t * Math.PI * 6;
        }
        baseRot.x = Math.sin(t * Math.PI) * 0.4;
        baseRot.y = Math.cos(t * Math.PI) * 0.5;
      } else {
        // Rifle / Pistol inspection rotate & admire skin
        baseRot.y = Math.sin(t * Math.PI) * 0.9;
        baseRot.z = Math.sin(t * Math.PI) * 0.4;
        basePos.x = 0.28 - Math.sin(t * Math.PI) * 0.1;
      }

      if (this.inspectTime >= Math.PI * 2) {
        this.isInspecting = false;
        this.inspectTime = 0;
      }
    }

    // Apply recoil & final transform
    this.weaponGroup.position.copy(basePos).add(this.recoilOffset);
    this.weaponGroup.rotation.set(
      baseRot.x + this.recoilRot.x,
      baseRot.y,
      baseRot.z + this.recoilRot.z
    );
  }

  // --- PROCEDURAL 3D MESH BUILDERS ---

  private buildDefaultKnife(bladeMat: THREE.Material): THREE.Group {
    const group = new THREE.Group();
    const handleMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.8 });
    const guardMat = new THREE.MeshStandardMaterial({ color: 0x333333, metalness: 0.9, roughness: 0.2 });

    // Handle
    const handleGeo = new THREE.CylinderGeometry(0.018, 0.022, 0.13, 8);
    const handle = new THREE.Mesh(handleGeo, handleMat);
    handle.position.y = -0.065;
    group.add(handle);

    // Guard
    const guardGeo = new THREE.BoxGeometry(0.015, 0.01, 0.06);
    const guard = new THREE.Mesh(guardGeo, guardMat);
    group.add(guard);

    // Blade
    const bladeGeo = new THREE.BoxGeometry(0.008, 0.18, 0.035);
    const blade = new THREE.Mesh(bladeGeo, bladeMat);
    blade.position.y = 0.09;
    blade.position.z = 0.008;
    group.add(blade);

    group.scale.set(1.4, 1.4, 1.4);
    return group;
  }

  private buildButterflyKnife(skinMat: THREE.Material): THREE.Group {
    const rootGroup = new THREE.Group();
    const handleMat = new THREE.MeshStandardMaterial({ color: 0x222222, metalness: 0.9, roughness: 0.3 });

    // Curved balisong blade
    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(0, 0);
    bladeShape.lineTo(0.015, 0.18);
    bladeShape.lineTo(0.005, 0.22);
    bladeShape.lineTo(-0.01, 0.16);
    bladeShape.lineTo(-0.008, 0);
    bladeShape.closePath();

    const extrudeSettings = { depth: 0.004, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: 0.001, bevelThickness: 0.001 };
    const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, extrudeSettings);
    const blade = new THREE.Mesh(bladeGeo, skinMat);
    blade.position.set(0, 0, -0.002);
    rootGroup.add(blade);

    // Left Pivot & Handle
    const pivotLeft = new THREE.Group();
    pivotLeft.position.set(-0.01, 0, 0);
    const handleLeftGeo = new THREE.BoxGeometry(0.012, 0.16, 0.01);
    const handleLeft = new THREE.Mesh(handleLeftGeo, handleMat);
    handleLeft.position.set(0, -0.08, 0);
    pivotLeft.add(handleLeft);
    rootGroup.add(pivotLeft);
    this.balisongHandleLeft = pivotLeft;

    // Right Pivot & Handle
    const pivotRight = new THREE.Group();
    pivotRight.position.set(0.01, 0, 0);
    const handleRightGeo = new THREE.BoxGeometry(0.012, 0.16, 0.01);
    const handleRight = new THREE.Mesh(handleRightGeo, handleMat);
    handleRight.position.set(0, -0.08, 0);
    pivotRight.add(handleRight);
    rootGroup.add(pivotRight);
    this.balisongHandleRight = pivotRight;

    rootGroup.scale.set(1.5, 1.5, 1.5);
    return rootGroup;
  }

  private buildKarambitKnife(skinMat: THREE.Material): THREE.Group {
    const rootGroup = new THREE.Group();

    // Finger Ring Pivot
    const ringPivot = new THREE.Group();
    const ringGeo = new THREE.TorusGeometry(0.022, 0.006, 8, 24);
    const ringMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.6 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ringPivot.add(ring);

    // Curved Grip
    const gripGeo = new THREE.CylinderGeometry(0.018, 0.022, 0.12, 8);
    const grip = new THREE.Mesh(gripGeo, ringMat);
    grip.position.set(0.04, 0.05, 0);
    grip.rotation.z = -Math.PI * 0.25;
    ringPivot.add(grip);

    // Tiger Talon Blade
    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(0, 0);
    bladeShape.quadraticCurveTo(0.08, 0.08, 0.12, -0.05);
    bladeShape.quadraticCurveTo(0.05, 0.02, 0, -0.02);
    bladeShape.closePath();

    const extrudeSettings = { depth: 0.005, bevelEnabled: true, bevelSize: 0.001, bevelThickness: 0.001 };
    const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, extrudeSettings);
    const blade = new THREE.Mesh(bladeGeo, skinMat);
    blade.position.set(0.08, 0.08, -0.0025);
    ringPivot.add(blade);

    rootGroup.add(ringPivot);
    this.karambitRingPivot = ringPivot;

    rootGroup.scale.set(1.5, 1.5, 1.5);
    return rootGroup;
  }

  private buildAK47(skinMat: THREE.Material): THREE.Group {
    const group = new THREE.Group();
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.7 });
    const metalDark = new THREE.MeshStandardMaterial({ color: 0x222222, metalness: 0.8, roughness: 0.3 });

    // Main Receiver
    const receiverGeo = new THREE.BoxGeometry(0.05, 0.07, 0.3);
    const receiver = new THREE.Mesh(receiverGeo, skinMat);
    group.add(receiver);

    // Barrel
    const barrelGeo = new THREE.CylinderGeometry(0.01, 0.01, 0.35, 12);
    const barrel = new THREE.Mesh(barrelGeo, metalDark);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.01, -0.3);
    group.add(barrel);

    // Curved Banana Magazine
    const magGeo = new THREE.BoxGeometry(0.03, 0.18, 0.06);
    const mag = new THREE.Mesh(magGeo, metalDark);
    mag.position.set(0, -0.1, -0.05);
    mag.rotation.x = 0.3;
    group.add(mag);

    // Wooden Stock
    const stockGeo = new THREE.BoxGeometry(0.04, 0.09, 0.22);
    const stock = new THREE.Mesh(stockGeo, woodMat);
    stock.position.set(0, -0.02, 0.25);
    group.add(stock);

    // Wooden Handguard
    const handguardGeo = new THREE.BoxGeometry(0.045, 0.05, 0.16);
    const handguard = new THREE.Mesh(handguardGeo, woodMat);
    handguard.position.set(0, 0, -0.22);
    group.add(handguard);

    group.scale.set(1.2, 1.2, 1.2);
    return group;
  }

  private buildM4A1S(skinMat: THREE.Material): THREE.Group {
    const group = new THREE.Group();
    const metalMat = new THREE.MeshStandardMaterial({ color: 0x1f2421, metalness: 0.8, roughness: 0.3 });

    // Receiver
    const recGeo = new THREE.BoxGeometry(0.045, 0.065, 0.32);
    const receiver = new THREE.Mesh(recGeo, skinMat);
    group.add(receiver);

    // Barrel
    const barrelGeo = new THREE.CylinderGeometry(0.009, 0.009, 0.3, 12);
    const barrel = new THREE.Mesh(barrelGeo, metalMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.01, -0.28);
    group.add(barrel);

    // Detachable Suppressor / Silencer
    const suppGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.24, 16);
    const supp = new THREE.Mesh(suppGeo, skinMat);
    supp.rotation.x = Math.PI / 2;
    supp.position.set(0, 0.01, -0.52);
    group.add(supp);
    this.suppressorMesh = supp;

    // Straight STANAG Magazine
    const magGeo = new THREE.BoxGeometry(0.025, 0.15, 0.05);
    const mag = new THREE.Mesh(magGeo, metalMat);
    mag.position.set(0, -0.09, -0.05);
    group.add(mag);

    group.scale.set(1.2, 1.2, 1.2);
    return group;
  }

  private buildAWP(skinMat: THREE.Material): THREE.Group {
    const group = new THREE.Group();
    const darkMetal = new THREE.MeshStandardMaterial({ color: 0x151515, metalness: 0.9, roughness: 0.2 });

    // Heavy Stock & Frame
    const bodyGeo = new THREE.BoxGeometry(0.05, 0.09, 0.55);
    const body = new THREE.Mesh(bodyGeo, skinMat);
    group.add(body);

    // Long Heavy Bull Barrel
    const barrelGeo = new THREE.CylinderGeometry(0.014, 0.012, 0.5, 12);
    const barrel = new THREE.Mesh(barrelGeo, darkMetal);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.02, -0.5);
    group.add(barrel);

    // Telescopic Scope
    const scopeTubeGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.22, 16);
    const scope = new THREE.Mesh(scopeTubeGeo, darkMetal);
    scope.rotation.x = Math.PI / 2;
    scope.position.set(0, 0.075, -0.05);
    group.add(scope);

    // Scope Mount Rings
    const mountGeo = new THREE.BoxGeometry(0.03, 0.03, 0.02);
    const m1 = new THREE.Mesh(mountGeo, darkMetal);
    m1.position.set(0, 0.055, -0.12);
    const m2 = new THREE.Mesh(mountGeo, darkMetal);
    m2.position.set(0, 0.055, 0.02);
    group.add(m1);
    group.add(m2);

    group.scale.set(1.2, 1.2, 1.2);
    return group;
  }

  private buildDeagle(skinMat: THREE.Material): THREE.Group {
    const group = new THREE.Group();

    // Heavy Slide
    const slideGeo = new THREE.BoxGeometry(0.04, 0.05, 0.22);
    const slide = new THREE.Mesh(slideGeo, skinMat);
    slide.position.set(0, 0.02, -0.05);
    group.add(slide);

    // Ergonomic Grip
    const gripGeo = new THREE.BoxGeometry(0.036, 0.12, 0.05);
    const gripMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.8 });
    const grip = new THREE.Mesh(gripGeo, gripMat);
    grip.position.set(0, -0.05, 0.03);
    grip.rotation.x = 0.2;
    group.add(grip);

    group.scale.set(1.3, 1.3, 1.3);
    return group;
  }

  private buildUSPS(skinMat: THREE.Material): THREE.Group {
    const group = new THREE.Group();

    // Slide
    const slideGeo = new THREE.BoxGeometry(0.032, 0.04, 0.18);
    const slide = new THREE.Mesh(slideGeo, skinMat);
    group.add(slide);

    // Suppressor
    const suppGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.18, 16);
    const supp = new THREE.Mesh(suppGeo, skinMat);
    supp.rotation.x = Math.PI / 2;
    supp.position.set(0, 0.005, -0.18);
    group.add(supp);
    this.suppressorMesh = supp;

    // Grip
    const gripGeo = new THREE.BoxGeometry(0.03, 0.1, 0.045);
    const gripMat = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.7 });
    const grip = new THREE.Mesh(gripGeo, gripMat);
    grip.position.set(0, -0.05, 0.02);
    grip.rotation.x = 0.15;
    group.add(grip);

    group.scale.set(1.3, 1.3, 1.3);
    return group;
  }

  private buildFirstPersonArms(weaponId: WeaponId): THREE.Group {
    const armsGroup = new THREE.Group();
    armsGroup.name = 'FirstPersonArms';

    // CS2 Sport / Driver Glove Materials
    const gloveLeather = new THREE.MeshStandardMaterial({
      color: 0x1a1e24,
      roughness: 0.5,
      metalness: 0.2,
    });
    const gloveAccent = new THREE.MeshStandardMaterial({
      color: 0xff9d00,
      roughness: 0.3,
      metalness: 0.8,
    });
    const sleeveMat = new THREE.MeshStandardMaterial({
      color: 0x12171d,
      roughness: 0.8,
    });

    // Right Arm (Pistol Grip / Trigger Hand)
    const rightArmGroup = new THREE.Group();
    const rForearmGeo = new THREE.CylinderGeometry(0.045, 0.055, 0.3, 12);
    const rForearm = new THREE.Mesh(rForearmGeo, sleeveMat);
    rForearm.position.set(0.02, -0.15, 0.12);
    rForearm.rotation.x = Math.PI * 0.25;
    rightArmGroup.add(rForearm);

    // Right Glove Palm & Fingers
    const rPalmGeo = new THREE.BoxGeometry(0.06, 0.04, 0.08);
    const rPalm = new THREE.Mesh(rPalmGeo, gloveLeather);
    rPalm.position.set(0.01, -0.05, 0.04);
    rightArmGroup.add(rPalm);

    const rKnucklesGeo = new THREE.BoxGeometry(0.062, 0.015, 0.03);
    const rKnuckles = new THREE.Mesh(rKnucklesGeo, gloveAccent);
    rKnuckles.position.set(0.01, -0.035, 0.05);
    rightArmGroup.add(rKnuckles);

    armsGroup.add(rightArmGroup);

    // Left Arm (Forward Handguard Support for rifles & snipers)
    if (!weaponId.startsWith('knife_')) {
      const leftArmGroup = new THREE.Group();
      const lForearmGeo = new THREE.CylinderGeometry(0.045, 0.055, 0.32, 12);
      const lForearm = new THREE.Mesh(lForearmGeo, sleeveMat);

      if (weaponId === 'ak47' || weaponId === 'm4a1s') {
        lForearm.position.set(-0.12, -0.12, -0.18);
        lForearm.rotation.set(0.4, 0.3, -0.5);
      } else if (weaponId === 'awp') {
        lForearm.position.set(-0.10, -0.14, -0.25);
        lForearm.rotation.set(0.3, 0.2, -0.4);
      } else {
        // Pistol left hand support
        lForearm.position.set(-0.06, -0.12, 0.02);
        lForearm.rotation.set(0.3, 0.1, -0.2);
      }
      leftArmGroup.add(lForearm);

      const lPalmGeo = new THREE.BoxGeometry(0.058, 0.038, 0.075);
      const lPalm = new THREE.Mesh(lPalmGeo, gloveLeather);
      lPalm.position.copy(lForearm.position).add(new THREE.Vector3(0, 0.05, -0.05));
      leftArmGroup.add(lPalm);

      armsGroup.add(leftArmGroup);
    }

    return armsGroup;
  }
}
