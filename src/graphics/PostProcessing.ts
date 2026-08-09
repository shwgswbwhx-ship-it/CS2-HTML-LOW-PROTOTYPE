import * as THREE from 'three';

export class PostProcessingManager {
  private renderer: THREE.WebGLRenderer;

  constructor(renderer: THREE.WebGLRenderer) {
    this.renderer = renderer;
    this.configureRenderer();
  }

  private configureRenderer() {
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  }

  public setQuality(quality: 'LOW' | 'MEDIUM' | 'HIGH' | 'ULTRA', isMobile: boolean) {
    if (isMobile || quality === 'LOW') {
      this.renderer.shadowMap.enabled = quality !== 'LOW';
      this.renderer.shadowMap.type = THREE.BasicShadowMap;
    } else {
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }
  }

  public render(scene: THREE.Scene, camera: THREE.Camera) {
    this.renderer.render(scene, camera);
  }
}
