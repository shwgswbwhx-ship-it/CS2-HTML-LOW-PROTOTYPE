import * as THREE from 'three';
import { Skin, SkinId } from '../types/game';
import { SKINS } from './SkinData';

export class AssetLoader {
  private static instance: AssetLoader;
  private textureCache: Map<string, THREE.Texture> = new Map();
  private materialCache: Map<string, THREE.MeshStandardMaterial> = new Map();

  private constructor() {}

  public static getInstance(): AssetLoader {
    if (!AssetLoader.instance) {
      AssetLoader.instance = new AssetLoader();
    }
    return AssetLoader.instance;
  }

  public getSkinMaterial(skinId: SkinId): THREE.MeshStandardMaterial {
    if (this.materialCache.has(skinId)) {
      return this.materialCache.get(skinId)!;
    }

    const skinData = SKINS[skinId] || SKINS.vanilla;
    const mapTexture = this.generateSkinTexture(skinData);

    const mat = new THREE.MeshStandardMaterial({
      map: mapTexture,
      metalness: skinData.metalness,
      roughness: skinData.roughness,
      envMapIntensity: 1.2,
    });

    this.materialCache.set(skinId, mat);
    return mat;
  }

  public generateSkinTexture(skin: Skin): THREE.CanvasTexture {
    const cacheKey = `tex_${skin.id}`;
    if (this.textureCache.has(cacheKey)) {
      return this.textureCache.get(cacheKey) as THREE.CanvasTexture;
    }

    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d')!;

    const w = canvas.width;
    const h = canvas.height;

    if (skin.patternType === 'gradient') {
      // Fade gradient: Purple -> Pink -> Yellow
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0.0, '#10002b');
      grad.addColorStop(0.25, '#7b2cbf');
      grad.addColorStop(0.65, '#f72585');
      grad.addColorStop(0.9, '#ffb703');
      grad.addColorStop(1.0, '#fdf0d5');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Add iridescent sheen lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.lineWidth = 4;
      for (let i = 0; i < w; i += 40) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + 200, h);
        ctx.stroke();
      }
    } else if (skin.patternType === 'marble') {
      // Doppler Phase 2: Metallic Magenta / Deep Sapphire Marble
      ctx.fillStyle = '#0f051d';
      ctx.fillRect(0, 0, w, h);

      // Organic fluid swirls
      for (let i = 0; i < 40; i++) {
        const x = Math.random() * w;
        const y = Math.random() * h;
        const r = Math.random() * 250 + 100;
        const grad = ctx.createRadialGradient(x, y, 10, x, y, r);
        grad.addColorStop(0, Math.random() > 0.4 ? '#ff007f' : '#7b2cbf');
        grad.addColorStop(0.5, Math.random() > 0.5 ? '#3a0ca3' : '#4361ee');
        grad.addColorStop(1, 'transparent');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (skin.patternType === 'case') {
      // Case Hardened: Blue Gem with gold / purple heat treat spots
      ctx.fillStyle = '#d4af37'; // Brass base
      ctx.fillRect(0, 0, w, h);

      for (let i = 0; i < 35; i++) {
        const x = Math.random() * w;
        const y = Math.random() * h;
        const r = Math.random() * 300 + 80;
        const grad = ctx.createRadialGradient(x, y, 5, x, y, r);
        grad.addColorStop(0, '#00b4d8');
        grad.addColorStop(0.6, '#0077b6');
        grad.addColorStop(0.85, '#7209b7');
        grad.addColorStop(1, 'transparent');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (skin.patternType === 'geometric') {
      // Asiimov: Matte White, vibrant Orange, Black geometric stripes
      ctx.fillStyle = '#f8f9fa';
      ctx.fillRect(0, 0, w, h);

      // Black block sections
      ctx.fillStyle = '#111111';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.3);
      ctx.lineTo(w * 0.4, h * 0.3);
      ctx.lineTo(w * 0.6, h * 0.7);
      ctx.lineTo(0, h * 0.7);
      ctx.fill();

      // Orange tech accents
      ctx.fillStyle = '#ff6b00';
      ctx.beginPath();
      ctx.moveTo(w * 0.42, h * 0.3);
      ctx.lineTo(w * 0.7, h * 0.3);
      ctx.lineTo(w * 0.9, h * 0.7);
      ctx.lineTo(w * 0.62, h * 0.7);
      ctx.fill();

      // Tech grid lines
      ctx.strokeStyle = '#333333';
      ctx.lineWidth = 6;
      ctx.strokeRect(w * 0.1, h * 0.1, w * 0.8, h * 0.8);
    } else if (skin.patternType === 'web') {
      // Crimson Web: Ruby Red base with black spiderweb lines
      ctx.fillStyle = '#900c3f';
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = '#1a0005';
      ctx.lineWidth = 3;

      // Draw spiderweb nodes
      const centerPoints = [[w * 0.3, h * 0.4], [w * 0.7, h * 0.6], [w * 0.5, h * 0.2]];
      centerPoints.forEach(([cx, cy]) => {
        for (let rad = 20; rad < 350; rad += 35) {
          ctx.beginPath();
          ctx.arc(cx, cy, rad, 0, Math.PI * 2);
          ctx.stroke();
        }
        for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 6) {
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(angle) * 400, cy + Math.sin(angle) * 400);
          ctx.stroke();
        }
      });
    } else if (skin.patternType === 'dragon') {
      // Dragon Lore: Warm olive gold canvas with fire-breathing dragon
      ctx.fillStyle = '#b5924e';
      ctx.fillRect(0, 0, w, h);

      // Celtic knot borders
      ctx.fillStyle = '#4a3b1a';
      ctx.fillRect(0, 0, w, 40);
      ctx.fillRect(0, h - 40, w, 40);

      // Dragon fire gradient
      const grad = ctx.createLinearGradient(0, h, w, 0);
      grad.addColorStop(0, '#ff4500');
      grad.addColorStop(0.5, '#ff8c00');
      grad.addColorStop(1, '#ffd700');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.5, 250, 0, Math.PI * 2);
      ctx.fill();

      // Dragon silhouette outline
      ctx.fillStyle = '#1a1100';
      ctx.font = 'bold 90px sans-serif';
      ctx.fillText('DRAGON LORE', w * 0.25, h * 0.55);
    } else {
      // Matte / Vanilla / Default
      ctx.fillStyle = skin.primaryColor || '#2b2d42';
      ctx.fillRect(0, 0, w, h);

      if (skin.secondaryColor) {
        ctx.fillStyle = skin.secondaryColor;
        ctx.fillRect(w * 0.2, h * 0.2, w * 0.6, h * 0.6);
      }
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.colorSpace = THREE.SRGBColorSpace;

    this.textureCache.set(cacheKey, texture);
    return texture;
  }
}
