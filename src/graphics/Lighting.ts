import * as THREE from 'three';
import { SceneryId } from '../types/game';

export interface LightingPreset {
  skyColor: number;
  groundColor: number;
  sunColor: number;
  sunIntensity: number;
  sunPosition: [number, number, number];
  fogColor: number;
  fogDensity: number;
  ambientIntensity: number;
}

export const SCENERY_LIGHTING: Record<SceneryId, LightingPreset> = {
  dust2: {
    skyColor: 0x87ceeb,
    groundColor: 0xdfb15b,
    sunColor: 0xfffaed,
    sunIntensity: 2.2,
    sunPosition: [30, 45, 20],
    fogColor: 0xeed9b8,
    fogDensity: 0.008,
    ambientIntensity: 0.6,
  },
  ancient: {
    skyColor: 0x6e95a2,
    groundColor: 0x2e4231,
    sunColor: 0xfff0d0,
    sunIntensity: 2.0,
    sunPosition: [-25, 40, 30],
    fogColor: 0x2a3d31,
    fogDensity: 0.012,
    ambientIntensity: 0.5,
  },
  anubis: {
    skyColor: 0x5a8fb3,
    groundColor: 0xc49e63,
    sunColor: 0xffeaaf,
    sunIntensity: 2.4,
    sunPosition: [40, 50, -20],
    fogColor: 0xd3b37e,
    fogDensity: 0.007,
    ambientIntensity: 0.65,
  },
  inferno: {
    skyColor: 0x82b2d6,
    groundColor: 0x9e7355,
    sunColor: 0xfff3d6,
    sunIntensity: 2.1,
    sunPosition: [-35, 45, -25],
    fogColor: 0xd6c2a5,
    fogDensity: 0.009,
    ambientIntensity: 0.58,
  },
  italy: {
    skyColor: 0x7bb5e6,
    groundColor: 0x8c7860,
    sunColor: 0xfff8e7,
    sunIntensity: 2.3,
    sunPosition: [20, 50, 35],
    fogColor: 0xcbe2f5,
    fogDensity: 0.006,
    ambientIntensity: 0.62,
  },
  mirage: {
    skyColor: 0x7faee3,
    groundColor: 0xd1a96e,
    sunColor: 0xfff2d4,
    sunIntensity: 2.3,
    sunPosition: [35, 48, 15],
    fogColor: 0xe3cca8,
    fogDensity: 0.008,
    ambientIntensity: 0.6,
  },
  nuke: {
    skyColor: 0x93bfe6,
    groundColor: 0x505a63,
    sunColor: 0xf5f8ff,
    sunIntensity: 2.0,
    sunPosition: [-40, 55, 10],
    fogColor: 0xb5cbe0,
    fogDensity: 0.007,
    ambientIntensity: 0.6,
  },
  overpass: {
    skyColor: 0x7caad9,
    groundColor: 0x47523d,
    sunColor: 0xfff6e3,
    sunIntensity: 2.1,
    sunPosition: [25, 42, -30],
    fogColor: 0xaec6db,
    fogDensity: 0.01,
    ambientIntensity: 0.55,
  },
};

export class LightingManager {
  public dirLight: THREE.DirectionalLight;
  public hemiLight: THREE.HemisphereLight;
  public ambientLight: THREE.AmbientLight;
  private scene: THREE.Scene;

  constructor(scene: THREE.Scene) {
    this.scene = scene;

    // Hemisphere light for natural sky/ground ambient gradients
    this.hemiLight = new THREE.HemisphereLight(0x87ceeb, 0xdfb15b, 0.6);
    this.scene.add(this.hemiLight);

    // Ambient light fill
    this.ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
    this.scene.add(this.ambientLight);

    // Main sun directional light with high quality soft shadow maps
    this.dirLight = new THREE.DirectionalLight(0xfffaed, 2.2);
    this.dirLight.position.set(30, 45, 20);
    this.dirLight.castShadow = true;

    // CS2 crisp shadow cascade map properties
    this.dirLight.shadow.mapSize.width = 2048;
    this.dirLight.shadow.mapSize.height = 2048;
    this.dirLight.shadow.camera.near = 1;
    this.dirLight.shadow.camera.far = 120;
    this.dirLight.shadow.camera.left = -25;
    this.dirLight.shadow.camera.right = 25;
    this.dirLight.shadow.camera.top = 25;
    this.dirLight.shadow.camera.bottom = -25;
    this.dirLight.shadow.bias = -0.0003;

    this.scene.add(this.dirLight);
  }

  public applySceneryPreset(sceneryId: SceneryId) {
    const preset = SCENERY_LIGHTING[sceneryId] || SCENERY_LIGHTING.dust2;

    this.hemiLight.color.setHex(preset.skyColor);
    this.hemiLight.groundColor.setHex(preset.groundColor);
    this.hemiLight.intensity = preset.ambientIntensity;

    this.dirLight.color.setHex(preset.sunColor);
    this.dirLight.intensity = preset.sunIntensity;
    this.dirLight.position.set(...preset.sunPosition);

    if (this.scene.fog) {
      if (this.scene.fog instanceof THREE.FogExp2) {
        this.scene.fog.color.setHex(preset.fogColor);
        this.scene.fog.density = preset.fogDensity;
      }
    } else {
      this.scene.fog = new THREE.FogExp2(preset.fogColor, preset.fogDensity);
    }

    this.scene.background = new THREE.Color(preset.skyColor);
  }
}
