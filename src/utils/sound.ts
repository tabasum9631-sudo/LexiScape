class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.14,
    delay = 0,
    slideToFreq?: number
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideToFreq) {
      osc.frequency.exponentialRampToValueAtTime(slideToFreq, now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playSelect(stepIndex: number) {
    // Ascending pentatonic scale for pleasant letter hover pops
    const scale = [392.0, 440.0, 493.88, 587.33, 659.25, 783.99, 880.0, 987.77];
    const freq = scale[Math.min(stepIndex, scale.length - 1)];
    this.playTone(freq, 0.09, 'triangle', 0.15, 0, freq * 1.06);
  }

  public playDeselect() {
    this.playTone(320, 0.06, 'sine', 0.08, 0, 250);
  }

  public playWordValid() {
    this.playTone(523.25, 0.14, 'triangle', 0.15, 0);
    this.playTone(659.25, 0.16, 'triangle', 0.15, 0.06);
    this.playTone(783.99, 0.24, 'sine', 0.16, 0.12);
  }

  public playBonusWord() {
    this.playTone(659.25, 0.11, 'sine', 0.14, 0);
    this.playTone(987.77, 0.18, 'sine', 0.15, 0.07);
    this.playTone(1318.5, 0.22, 'triangle', 0.1, 0.13);
  }

  public playAlreadyFound() {
    this.playTone(440, 0.08, 'sine', 0.09, 0);
    this.playTone(440, 0.09, 'sine', 0.09, 0.1);
  }

  public playInvalid() {
    this.playTone(190, 0.14, 'sawtooth', 0.07, 0, 145);
    this.playTone(155, 0.16, 'sawtooth', 0.06, 0.08, 125);
  }

  public playShuffle() {
    this.playTone(340, 0.07, 'sine', 0.08, 0, 480);
    this.playTone(460, 0.08, 'sine', 0.08, 0.05, 580);
  }

  public playHint() {
    this.playTone(587.33, 0.12, 'sine', 0.14, 0);
    this.playTone(880, 0.2, 'triangle', 0.14, 0.07);
  }

  public playRocket() {
    this.playTone(240, 0.32, 'triangle', 0.12, 0, 920);
    this.playTone(659.25, 0.14, 'sine', 0.12, 0.22);
    this.playTone(783.99, 0.14, 'sine', 0.12, 0.3);
    this.playTone(1046.5, 0.24, 'sine', 0.14, 0.38);
  }

  public playLevelWin() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((freq, idx) => {
      this.playTone(freq, idx === notes.length - 1 ? 0.42 : 0.16, 'triangle', 0.16, idx * 0.08);
    });
  }
}

export const soundEngine = new SoundEngine();
