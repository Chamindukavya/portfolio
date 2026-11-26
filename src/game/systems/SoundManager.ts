class SoundManager {
  private ctx: AudioContext | null = null;
  private muted = false;
  private lastStepAt = 0;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(muted: boolean) {
    this.muted = muted;
  }

  isMuted(): boolean {
    return this.muted;
  }

  private playTone(
    freq: number,
    durationSec: number,
    type: OscillatorType = 'square',
    gainLevel = 0.04,
    delaySec = 0
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const startTime = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(gainLevel, startTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + durationSec + 0.01);
  }

  playStep() {
    const now = performance.now();
    if (now - this.lastStepAt < 230) return;
    this.lastStepAt = now;
    this.playTone(135, 0.045, 'triangle', 0.02);
  }

  playInteract() {
    this.playTone(520, 0.07, 'square', 0.035, 0);
    this.playTone(760, 0.09, 'square', 0.03, 0.06);
  }

  playOpenModal() {
    this.playTone(392, 0.06, 'triangle', 0.04, 0);
    this.playTone(587, 0.09, 'triangle', 0.035, 0.05);
  }

  playCloseModal() {
    this.playTone(440, 0.05, 'triangle', 0.03, 0);
    this.playTone(294, 0.08, 'triangle', 0.025, 0.04);
  }

  playChest() {
    this.playTone(440, 0.08, 'square', 0.03, 0);
    this.playTone(554, 0.08, 'square', 0.03, 0.07);
    this.playTone(659, 0.08, 'square', 0.03, 0.14);
    this.playTone(880, 0.16, 'square', 0.035, 0.21);
  }

  playTeleport() {
    this.playTone(300, 0.06, 'sine', 0.03, 0);
    this.playTone(620, 0.1, 'sine', 0.03, 0.05);
  }
}

export const soundManager = new SoundManager();
