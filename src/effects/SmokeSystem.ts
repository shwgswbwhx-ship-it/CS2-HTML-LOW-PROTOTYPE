import * as THREE from 'three';
import { AudioSystem } from '../systems/AudioSystem';

export interface SmokeCloud {
  id: string;
  position: THREE.Vector3;
  particles: THREE.Mesh[];
  startTime: number;
  duration: number;
  carveHoles: { pos: THREE.Vector3; radius: number; time: number }[];
}

export class SmokeSystem {
  private group: THREE.Group;
  private clouds: SmokeCloud[] = [];

  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'VolumetricSmokeSystem';
  }

  public getGroup(): THREE.Group {
    return this.group;
  }

  public spawnSmokeGrenade(pos: THREE.Vector3) {
    const cloudId = `smoke_${Date.now()}_${Math.random()}`;
    const particles: THREE.Mesh[] = [];

    // Dense volumetric cluster of soft smoke spheres
    const smokeMat = new THREE.MeshStandardMaterial({
      color: 0xc8d6e5,
      roughness: 1.0,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
    });

    const sphereGeo = new THREE.SphereGeometry(1.2, 12, 12);

    for (let i = 0; i < 35; i++) {
      const mesh = new THREE.Mesh(sphereGeo, smokeMat.clone());
      const offset = new THREE.Vector3(
        (Math.random() - 0.5) * 3.5,
        (Math.random() - 0.2) * 2.2 + 1.2,
        (Math.random() - 0.5) * 3.5
      );
      mesh.position.copy(pos).add(offset);
      mesh.scale.setScalar(0.2); // Start small, expands rapidly
      this.group.add(mesh);
      particles.push(mesh);
    }

    this.clouds.push({
      id: cloudId,
      position: pos.clone(),
      particles,
      startTime: Date.now(),
      duration: 18000, // 18 seconds duration like CS2
      carveHoles: [],
    });

    AudioSystem.getInstance().playSmokePop();
  }

  public carveSmokeWithBullet(rayOrigin: THREE.Vector3, rayDir: THREE.Vector3) {
    const now = Date.now();

    this.clouds.forEach((cloud) => {
      // Find intersection along bullet path
      const bulletStep = rayDir.clone().normalize().multiplyScalar(0.5);
      const tempPos = rayOrigin.clone();

      for (let i = 0; i < 60; i++) {
        tempPos.add(bulletStep);
        if (tempPos.distanceTo(cloud.position) < 4.0) {
          // Add carve hole at bullet location
          cloud.carveHoles.push({
            pos: tempPos.clone(),
            radius: 0.8,
            time: now,
          });
          break;
        }
      }
    });
  }

  public update(deltaTime: number) {
    const now = Date.now();

    for (let i = this.clouds.length - 1; i >= 0; i--) {
      const cloud = this.clouds[i];
      const age = now - cloud.startTime;

      if (age > cloud.duration) {
        // Remove expired smoke
        cloud.particles.forEach((p) => this.group.remove(p));
        this.clouds.splice(i, 1);
        continue;
      }

      // Expand cloud rapidly during first 1.5 seconds
      const expandProgress = Math.min(1.0, age / 1500);

      // Clean old carve holes
      cloud.carveHoles = cloud.carveHoles.filter((hole) => now - hole.time < 3000);

      cloud.particles.forEach((p) => {
        const distFromCenter = p.position.distanceTo(cloud.position);
        p.scale.setScalar(expandProgress * (1.8 + Math.sin(distFromCenter) * 0.4));

        // Check distance to active carve holes
        let inCarveZone = false;
        for (const hole of cloud.carveHoles) {
          if (p.position.distanceTo(hole.pos) < hole.radius) {
            inCarveZone = true;
            break;
          }
        }

        const mat = p.material as THREE.MeshStandardMaterial;
        if (inCarveZone) {
          mat.opacity = Math.max(0.05, mat.opacity - deltaTime * 4.0); // Carves hole!
        } else {
          // Fade in then hold, fade out at end
          const fadeOut = age > cloud.duration - 3000 ? (cloud.duration - age) / 3000 : 1.0;
          mat.opacity = expandProgress * 0.85 * fadeOut;
        }
      });
    }
  }
}
