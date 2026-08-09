import * as THREE from 'three';
import { SceneryId } from '../types/game';

export class EnvironmentManager {
  private envGroup: THREE.Group;
  private currentScenery: SceneryId = 'dust2';
  private particlesMesh: THREE.Points | null = null;

  constructor() {
    this.envGroup = new THREE.Group();
    this.envGroup.name = 'Scenery3DMap';
  }

  public getGroup(): THREE.Group {
    return this.envGroup;
  }

  public loadScenery(sceneryId: SceneryId) {
    this.currentScenery = sceneryId;

    while (this.envGroup.children.length > 0) {
      this.envGroup.remove(this.envGroup.children[0]);
    }

    const mapGroup = new THREE.Group();

    // Ground Floor
    const floorGeo = new THREE.PlaneGeometry(100, 100);
    const floorMat = this.getFloorMaterial(sceneryId);
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    mapGroup.add(floor);

    // Architectural elements specific to map theme
    switch (sceneryId) {
      case 'ancient':
        this.buildAncientCourtyard(mapGroup);
        break;
      case 'anubis':
        this.buildAnubisCanal(mapGroup);
        break;
      case 'dust2':
        this.buildDust2ASite(mapGroup);
        break;
      case 'inferno':
        this.buildInfernoBanana(mapGroup);
        break;
      case 'italy':
        this.buildItalyStreet(mapGroup);
        break;
      case 'mirage':
        this.buildMirageConnector(mapGroup);
        break;
      case 'nuke':
        this.buildNukeYard(mapGroup);
        break;
      case 'overpass':
        this.buildOverpassBridge(mapGroup);
        break;
      default:
        this.buildDust2ASite(mapGroup);
        break;
    }

    // Add ambient dust motes / foliage particles
    this.particlesMesh = this.createDustParticles();
    mapGroup.add(this.particlesMesh);

    this.envGroup.add(mapGroup);
  }

  public update(deltaTime: number) {
    if (this.particlesMesh) {
      this.particlesMesh.rotation.y += deltaTime * 0.02;
    }
  }

  private getFloorMaterial(sceneryId: SceneryId): THREE.Material {
    let color = 0xd1a96e; // Dust2 / Mirage Sand
    let roughness = 0.8;

    if (sceneryId === 'ancient') { color = 0x3d5a40; roughness = 0.9; }
    else if (sceneryId === 'nuke') { color = 0x4a5568; roughness = 0.5; }
    else if (sceneryId === 'inferno' || sceneryId === 'italy') { color = 0x8c7860; roughness = 0.7; }
    else if (sceneryId === 'overpass') { color = 0x525252; roughness = 0.8; }

    return new THREE.MeshStandardMaterial({
      color,
      roughness,
      metalness: 0.1,
    });
  }

  private createDustParticles(): THREE.Points {
    const count = 300;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);

    for (let i = 0; i < count * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 30;
      positions[i + 1] = Math.random() * 8 + 0.5;
      positions[i + 2] = (Math.random() - 0.5) * 30;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.08,
      transparent: true,
      opacity: 0.4,
    });

    return new THREE.Points(geometry, material);
  }

  // --- MAP ARCHITECTURE GENERATORS ---

  private buildDust2ASite(group: THREE.Group) {
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xdfb15b, roughness: 0.8 });
    const crateWood = new THREE.MeshStandardMaterial({ color: 0x8c5e31, roughness: 0.7 });
    const barrelMetal = new THREE.MeshStandardMaterial({ color: 0x223344, roughness: 0.4, metalness: 0.8 });

    // Main Sandstone Backwall
    const backwallGeo = new THREE.BoxGeometry(20, 6, 1);
    const backwall = new THREE.Mesh(backwallGeo, wallMat);
    backwall.position.set(0, 3, -8);
    backwall.castShadow = true;
    backwall.receiveShadow = true;
    group.add(backwall);

    // Archway
    const archGeo = new THREE.BoxGeometry(4, 6, 1);
    const archLeft = new THREE.Mesh(archGeo, wallMat);
    archLeft.position.set(-6, 3, -4);
    archLeft.castShadow = true;
    group.add(archLeft);

    // A-Site Wooden Crates (Goose / Ninja spot)
    const crateGeo = new THREE.BoxGeometry(1.6, 1.6, 1.6);
    const crate1 = new THREE.Mesh(crateGeo, crateWood);
    crate1.position.set(2.5, 0.8, -4.5);
    crate1.rotation.y = 0.2;
    crate1.castShadow = true;
    crate1.receiveShadow = true;
    group.add(crate1);

    const crate2 = new THREE.Mesh(crateGeo, crateWood);
    crate2.position.set(2.2, 2.4, -4.3);
    crate2.rotation.y = -0.1;
    crate2.castShadow = true;
    group.add(crate2);

    // Explosive Barrels
    const barrelGeo = new THREE.CylinderGeometry(0.45, 0.45, 1.2, 16);
    const barrel = new THREE.Mesh(barrelGeo, barrelMetal);
    barrel.position.set(-2, 0.6, -3.5);
    barrel.castShadow = true;
    group.add(barrel);
  }

  private buildAncientCourtyard(group: THREE.Group) {
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x5a6b5c, roughness: 0.9 });
    const mossMat = new THREE.MeshStandardMaterial({ color: 0x2d4a27, roughness: 0.9 });

    // Ancient Stone Pillar Ruins
    const pillarGeo = new THREE.CylinderGeometry(0.8, 1.0, 7, 12);
    for (let i = -2; i <= 2; i++) {
      if (i === 0) continue;
      const pillar = new THREE.Mesh(pillarGeo, stoneMat);
      pillar.position.set(i * 4.5, 3.5, -7);
      pillar.castShadow = true;
      group.add(pillar);
    }

    // Mossy Temple Arch
    const lintelGeo = new THREE.BoxGeometry(18, 1.2, 1.8);
    const lintel = new THREE.Mesh(lintelGeo, mossMat);
    lintel.position.set(0, 7.2, -7);
    lintel.castShadow = true;
    group.add(lintel);
  }

  private buildAnubisCanal(group: THREE.Group) {
    const sandstone = new THREE.MeshStandardMaterial({ color: 0xd4a359, roughness: 0.7 });
    const waterMat = new THREE.MeshStandardMaterial({ color: 0x0077b6, roughness: 0.1, metalness: 0.8, transparent: true, opacity: 0.8 });

    // Water Canal
    const waterGeo = new THREE.PlaneGeometry(8, 20);
    const water = new THREE.Mesh(waterGeo, waterMat);
    water.rotation.x = -Math.PI / 2;
    water.position.set(-6, 0.05, 0);
    group.add(water);

    // Sandstone Wall & Column
    const wallGeo = new THREE.BoxGeometry(16, 8, 1);
    const wall = new THREE.Mesh(wallGeo, sandstone);
    wall.position.set(2, 4, -8);
    wall.castShadow = true;
    group.add(wall);
  }

  private buildInfernoBanana(group: THREE.Group) {
    const plasterMat = new THREE.MeshStandardMaterial({ color: 0xd9b382, roughness: 0.8 });
    const tileMat = new THREE.MeshStandardMaterial({ color: 0x8b0000, roughness: 0.6 });

    // Italian Terracotta Wall
    const wallGeo = new THREE.BoxGeometry(18, 6, 1);
    const wall = new THREE.Mesh(wallGeo, plasterMat);
    wall.position.set(0, 3, -7);
    wall.castShadow = true;
    group.add(wall);

    // Roof Tiles Overhang
    const roofGeo = new THREE.BoxGeometry(19, 0.4, 2);
    const roof = new THREE.Mesh(roofGeo, tileMat);
    roof.position.set(0, 6.2, -6.5);
    roof.castShadow = true;
    group.add(roof);
  }

  private buildItalyStreet(group: THREE.Group) {
    const cobbleMat = new THREE.MeshStandardMaterial({ color: 0x706155, roughness: 0.8 });
    const brickMat = new THREE.MeshStandardMaterial({ color: 0x9e5a3c, roughness: 0.7 });

    const archGeo = new THREE.BoxGeometry(16, 7, 1);
    const arch = new THREE.Mesh(archGeo, brickMat);
    arch.position.set(0, 3.5, -8);
    arch.castShadow = true;
    group.add(arch);
  }

  private buildMirageConnector(group: THREE.Group) {
    const plasterMat = new THREE.MeshStandardMaterial({ color: 0xc49a62, roughness: 0.8 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x4a3425, roughness: 0.8 });

    const wallGeo = new THREE.BoxGeometry(18, 6, 1);
    const wall = new THREE.Mesh(wallGeo, plasterMat);
    wall.position.set(0, 3, -8);
    wall.castShadow = true;
    group.add(wall);

    const scaffoldGeo = new THREE.BoxGeometry(6, 0.2, 3);
    const scaffold = new THREE.Mesh(scaffoldGeo, woodMat);
    scaffold.position.set(0, 2.8, -5);
    scaffold.castShadow = true;
    group.add(scaffold);
  }

  private buildNukeYard(group: THREE.Group) {
    const metalMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.8, roughness: 0.3 });
    const yellowMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.5 });

    // Corrugated Metal Facility Wall
    const wallGeo = new THREE.BoxGeometry(22, 8, 1);
    const wall = new THREE.Mesh(wallGeo, metalMat);
    wall.position.set(0, 4, -8);
    wall.castShadow = true;
    group.add(wall);

    // Nuclear Silo Tank
    const tankGeo = new THREE.CylinderGeometry(2.5, 2.5, 9, 24);
    const tank = new THREE.Mesh(tankGeo, metalMat);
    tank.position.set(-6, 4.5, -5);
    tank.castShadow = true;
    group.add(tank);

    // Hazard Caution Strip
    const stripeGeo = new THREE.BoxGeometry(22, 0.4, 1.05);
    const stripe = new THREE.Mesh(stripeGeo, yellowMat);
    stripe.position.set(0, 1.2, -7.95);
    group.add(stripe);
  }

  private buildOverpassBridge(group: THREE.Group) {
    const concreteMat = new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.9 });

    // Highway Overpass Bridge Support
    const bridgeGeo = new THREE.BoxGeometry(24, 2, 4);
    const bridge = new THREE.Mesh(bridgeGeo, concreteMat);
    bridge.position.set(0, 6, -6);
    bridge.castShadow = true;
    group.add(bridge);

    const pillarGeo = new THREE.CylinderGeometry(1.2, 1.2, 6, 16);
    const p1 = new THREE.Mesh(pillarGeo, concreteMat);
    p1.position.set(-6, 3, -6);
    p1.castShadow = true;
    const p2 = new THREE.Mesh(pillarGeo, concreteMat);
    p2.position.set(6, 3, -6);
    p2.castShadow = true;
    group.add(p1);
    group.add(p2);
  }
}
