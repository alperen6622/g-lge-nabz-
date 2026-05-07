/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export class AudioSystem {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private loopInterval: number | null = null;
  private isEnabled: boolean = false;

  constructor() {
    // Lazy init via user interaction
  }

  init() {
    if (this.ctx) return;
    this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    this.masterGain = this.ctx.createGain();
    this.masterGain.connect(this.ctx.destination);
    this.masterGain.gain.value = 0.3;
    this.isEnabled = true;
  }

  setVolume(vol: number) {
    if (this.masterGain) {
      this.masterGain.gain.value = vol / 100 * 0.3; // max vol corresponds to 0.3 actual gain
    }
  }

  playKick() {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.5);
    
    gain.gain.setValueAtTime(1, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.5);
    
    osc.connect(gain);
    gain.connect(this.masterGain);
    
    osc.start();
    osc.stop(this.ctx.currentTime + 0.5);
  }

  playSnare() {
    if (!this.ctx || !this.masterGain) return;
    const noise = this.ctx.createBufferSource();
    const buffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.1, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    
    noise.buffer = buffer;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.5, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);
    
    noise.connect(gain);
    gain.connect(this.masterGain);
    noise.start();
  }

  playSynthBass(freq: number) {
     if (!this.ctx || !this.masterGain) return;
     const osc = this.ctx.createOscillator();
     const gain = this.ctx.createGain();
     
     osc.type = 'sawtooth';
     osc.frequency.setTargetAtTime(freq, this.ctx.currentTime, 0.1);
     
     gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
     gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 1);
     
     osc.connect(gain);
     gain.connect(this.masterGain);
     osc.start();
     osc.stop(this.ctx.currentTime + 1);
  }

  startEpicLoop() {
    if (!this.ctx || this.loopInterval !== null) return;
    let step = 0;
    this.loopInterval = window.setInterval(() => {
       if (step % 4 === 0) this.playKick();
       if (step % 8 === 4) this.playSnare();
       if (step % 16 === 0) this.playSynthBass(55); // A1
       if (step % 16 === 8) this.playSynthBass(41.2); // E1
       step = (step + 1) % 16;
    }, 150);
  }
}

export const audioSystem = new AudioSystem();
