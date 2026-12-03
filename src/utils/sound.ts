// Web Audio API Synthesizer for Tactile ADHD Dopamine Micro-Rewards
// Zero external sound asset dependencies, completely offline and instant.

class SoundSynthesizer {
  private ctx: AudioContext | null = null;
  private idleTimer: number | null = null;
  public enabled: boolean = true;

  constructor() {
    // Lazy audio context initialization on first user interaction
  }

  /**
   * Returns a usable context, resuming it if the browser suspended it.
   *
   * The context is deliberately kept suspended while nothing is playing.
   * WebKitGTK (the Tauri webview on Linux) keeps a real-time audio render
   * thread spinning for as long as a context is `running`, even when the graph
   * is empty. Leaving it running for days burns CPU and makes scheduled sounds
   * drift/lag, so every sound re-arms a short idle suspend below.
   */
  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }

    if (this.ctx.state === 'suspended') {
      // Fire-and-forget: scheduling works while suspended and starts on resume.
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  /** Suspend the context once the last scheduled voice has finished. */
  private scheduleIdleSuspend(secondsFromNow: number) {
    if (typeof window === 'undefined') return;
    if (this.idleTimer !== null) window.clearTimeout(this.idleTimer);
    // Keep the context warm for a while during active use so each click does not
    // pay the cost of spinning the audio device back up. It still stops the
    // 24/7 silent rendering that used to burn CPU for days.
    const delay = Math.max(0, secondsFromNow * 1000) + 15000;
    this.idleTimer = window.setTimeout(() => {
      this.idleTimer = null;
      const ctx = this.ctx;
      if (ctx && ctx.state === 'running') {
        void ctx.suspend().catch(() => {});
      }
    }, delay);
  }

  /** Stop rendering immediately (window hidden/minimized). */
  suspend() {
    if (typeof window !== 'undefined' && this.idleTimer !== null) {
      window.clearTimeout(this.idleTimer);
      this.idleTimer = null;
    }
    const ctx = this.ctx;
    if (ctx && ctx.state === 'running') {
      void ctx.suspend().catch(() => {});
    }
  }

  /** Release the audio device entirely (app closing). */
  dispose() {
    this.suspend();
    const ctx = this.ctx;
    this.ctx = null;
    if (ctx && ctx.state !== 'closed') {
      void ctx.close().catch(() => {});
    }
  }

  private release(osc: OscillatorNode, gain: GainNode) {
    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
    };
  }

  // Play mechanical roulette/dice spinning ticks
  playRollTick(pitchFactor: number = 1.0) {
    if (!this.enabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(320 * pitchFactor, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.04);

      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.05);
      this.release(osc, gain);
      this.scheduleIdleSuspend(0.05);
    } catch {
      // Audio playback safety
    }
  }

  // Play satisfying latch/pick sound when roulette lands on a task
  playLandSound() {
    if (!this.enabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.15);
      this.release(osc, gain);
      this.scheduleIdleSuspend(0.15);
    } catch {
      // Audio playback safety
    }
  }

  // Play uplifting chord when completing a task (dopamine hit!)
  playCompletionCelebration() {
    if (!this.enabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6 (Major triad)
      let endTime = 0;
      notes.forEach((freq, index) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + index * 0.07);

        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.setValueAtTime(0.12, ctx.currentTime + index * 0.07);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + index * 0.07 + 0.35);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(ctx.currentTime + index * 0.07);
        osc.stop(ctx.currentTime + index * 0.07 + 0.4);
        this.release(osc, gain);
        endTime = index * 0.07 + 0.4;
      });
      this.scheduleIdleSuspend(endTime);
    } catch {
      // Audio playback safety
    }
  }

  // Play gentle, guilt-free whoosh when skipping a task
  playSkipSound() {
    if (!this.enabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(350, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(180, ctx.currentTime + 0.12);

      gain.gain.setValueAtTime(0.07, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.13);
      this.release(osc, gain);
      this.scheduleIdleSuspend(0.13);
    } catch {
      // Audio playback safety
    }
  }

  // Play crisp snap when activating Friction Buster (2-min micro-step)
  playFrictionBusterSound() {
    if (!this.enabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(600, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(900, ctx.currentTime + 0.06);

      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.08);
      this.release(osc, gain);
      this.scheduleIdleSuspend(0.08);
    } catch {
      // Audio playback safety
    }
  }

  // Play peaceful meditation bell chime when Pomodoro completes
  playTimerChime() {
    if (!this.enabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const frequencies = [587.33, 880.00]; // D5 and A5
      let endTime = 0;
      frequencies.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.15);

        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.setValueAtTime(0.15, ctx.currentTime + idx * 0.15);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.15 + 1.2);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(ctx.currentTime + idx * 0.15);
        osc.stop(ctx.currentTime + idx * 0.15 + 1.3);
        this.release(osc, gain);
        endTime = idx * 0.15 + 1.3;
      });
      this.scheduleIdleSuspend(endTime);
    } catch {
      // Audio playback safety
    }
  }

  // Soft click when timer starts or toggles
  playTimerTick() {
    if (!this.enabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(400, ctx.currentTime + 0.03);

      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.03);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.03);
      this.release(osc, gain);
      this.scheduleIdleSuspend(0.03);
    } catch {
      // Audio playback safety
    }
  }
}

export const soundManager = new SoundSynthesizer();

// Stop the WebKit audio render thread when the window is not visible and
// release the device when the webview goes away. Without this the context
// stays `running` forever, burning CPU and drifting out of sync.
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      soundManager.suspend();
    }
  });
}

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', () => soundManager.dispose());
  window.addEventListener('beforeunload', () => soundManager.dispose());
}
