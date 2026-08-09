export class AudioSystem {
  private static instance: AudioSystem;
  private ctx: AudioContext | null = null;
  private isUnlocked = false;
  private masterGain: GainNode | null = null;
  private volume = 0.8;

  private constructor() {
    this.initAudioContext();
  }

  public static getInstance(): AudioSystem {
    if (!AudioSystem.instance) {
      AudioSystem.instance = new AudioSystem();
    }
    return AudioSystem.instance;
  }

  private initAudioContext() {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      this.ctx = new AudioContextClass();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;
      this.masterGain.connect(this.ctx.destination);
    }

    const unlock = () => {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().then(() => {
          this.isUnlocked = true;
        });
      } else {
        this.isUnlocked = true;
      }
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('touchstart', unlock);
      window.removeEventListener('keydown', unlock);
    };

    window.addEventListener('pointerdown', unlock, { once: false });
    window.addEventListener('touchstart', unlock, { once: false });
    window.addEventListener('keydown', unlock, { once: false });
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05);
    }
  }

  private ensureAudioReady(): boolean {
    if (!this.ctx) return false;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return true;
  }

  // --- WEAPON SOUND GENERATORS ---

  public playWeaponFire(weaponId: string, isSilenced = false) {
    if (!this.ensureAudioReady() || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    if (weaponId === 'awp') {
      // Powerful AWP Boom with reverb tail
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(30, now + 0.35);

      gain.gain.setValueAtTime(1.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

      // Noise punch
      const noise = this.createNoiseBuffer(0.3);
      const noiseNode = this.ctx.createBufferSource();
      noiseNode.buffer = noise;
      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(1.0, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

      osc.connect(gain);
      gain.connect(this.masterGain);
      noiseNode.connect(noiseGain);
      noiseGain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 0.45);
      noiseNode.start(now);
      noiseNode.stop(now + 0.3);
    } else if (weaponId === 'ak47') {
      // Crisp AK47 punch
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(40, now + 0.15);

      gain.gain.setValueAtTime(0.9, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

      const noise = this.createNoiseBuffer(0.12);
      const noiseNode = this.ctx.createBufferSource();
      noiseNode.buffer = noise;
      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0.8, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

      osc.connect(gain);
      gain.connect(this.masterGain);
      noiseNode.connect(noiseGain);
      noiseGain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 0.18);
      noiseNode.start(now);
      noiseNode.stop(now + 0.12);
    } else if (weaponId === 'm4a1s') {
      // Suppressed M4A1-S whisper
      const duration = isSilenced ? 0.08 : 0.15;
      const noise = this.createNoiseBuffer(duration);
      const noiseNode = this.ctx.createBufferSource();
      noiseNode.buffer = noise;

      const filter = this.ctx.createBiquadFilter();
      filter.type = isSilenced ? 'lowpass' : 'bandpass';
      filter.frequency.setValueAtTime(isSilenced ? 1200 : 2200, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(isSilenced ? 0.4 : 0.7, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      noiseNode.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      noiseNode.start(now);
      noiseNode.stop(now + duration);
    } else if (weaponId === 'deagle') {
      // Metallic Heavy Deagle
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(50, now + 0.2);

      gain.gain.setValueAtTime(1.0, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.22);
    } else {
      // Standard pistol/weapon sound
      const noise = this.createNoiseBuffer(0.1);
      const noiseNode = this.ctx.createBufferSource();
      noiseNode.buffer = noise;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.6, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

      noiseNode.connect(gain);
      gain.connect(this.masterGain);
      noiseNode.start(now);
      noiseNode.stop(now + 0.1);
    }
  }

  public playKnifeSwing(heavy = false) {
    if (!this.ensureAudioReady() || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const duration = heavy ? 0.25 : 0.12;

    const noise = this.createNoiseBuffer(duration);
    const noiseNode = this.ctx.createBufferSource();
    noiseNode.buffer = noise;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(heavy ? 600 : 1200, now);
    filter.frequency.exponentialRampToValueAtTime(heavy ? 1800 : 3200, now + duration);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(heavy ? 0.5 : 0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noiseNode.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    noiseNode.start(now);
    noiseNode.stop(now + duration);
  }

  public playInspectClick(knifeType: string) {
    if (!this.ensureAudioReady() || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    if (knifeType === 'knife_butterfly') {
      // Balisong latch flip series
      [0, 0.08, 0.18, 0.28].forEach((offset) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1400 + offset * 800, now + offset);
        osc.frequency.exponentialRampToValueAtTime(300, now + offset + 0.04);

        gain.gain.setValueAtTime(0.3, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.04);

        osc.connect(gain);
        gain.connect(this.masterGain!);
        osc.start(now + offset);
        osc.stop(now + offset + 0.04);
      });
    } else if (knifeType === 'knife_karambit') {
      // Ring spin metallic whir
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(800, now);
      osc.frequency.linearRampToValueAtTime(1600, now + 0.15);
      osc.frequency.linearRampToValueAtTime(600, now + 0.3);

      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.32);
    } else {
      // Subtle click
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(900, now);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.05);
    }
  }

  public playSmokePop() {
    if (!this.ensureAudioReady() || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    // Pop + prolonged hiss
    const noise = this.createNoiseBuffer(1.8);
    const noiseNode = this.ctx.createBufferSource();
    noiseNode.buffer = noise;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3000, now);
    filter.frequency.exponentialRampToValueAtTime(400, now + 1.8);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.8, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.8);

    noiseNode.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    noiseNode.start(now);
    noiseNode.stop(now + 1.8);
  }

  public playHeadshotDink() {
    if (!this.ensureAudioReady() || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(2400, now);
    osc.frequency.exponentialRampToValueAtTime(1800, now + 0.15);

    gain.gain.setValueAtTime(0.8, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  public playUIClick() {
    if (!this.ensureAudioReady() || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1000, now);
    osc.frequency.exponentialRampToValueAtTime(400, now + 0.04);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.04);
  }

  public playReloadSound() {
    if (!this.ensureAudioReady() || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    // Mag out, mag in, slide pull
    [0, 0.4, 0.8].forEach((timeOffset, idx) => {
      const noise = this.createNoiseBuffer(0.08);
      const noiseNode = this.ctx!.createBufferSource();
      noiseNode.buffer = noise;

      const filter = this.ctx!.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1200 + idx * 400, now + timeOffset);

      const gain = this.ctx!.createGain();
      gain.gain.setValueAtTime(0.4, now + timeOffset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + timeOffset + 0.08);

      noiseNode.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain!);

      noiseNode.start(now + timeOffset);
      noiseNode.stop(now + timeOffset + 0.08);
    });
  }

  private createNoiseBuffer(duration: number): AudioBuffer {
    if (!this.ctx) return new AudioBuffer({ length: 1, sampleRate: 44100 });
    const bufferSize = this.ctx.sampleRate * duration;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }
}
