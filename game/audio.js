/**
 * SIGNAL RUNNER — Minimal Procedural Web Audio Retro Synth
 * Zero external audio files, zero music loops. Lazy-unlocks on first gesture.
 */

const MUTE_KEY = 'kole_signal_runner_muted';

function loadMuted() {
  try {
    return window.localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

function saveMuted(muted) {
  try {
    window.localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
  } catch {
    // Ignore storage errors
  }
}

export function createAudio() {
  let ctx = null;
  let noiseBuffer = null;
  let muted = loadMuted();

  function ensureContext() {
    if (muted) return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    if (!ctx) {
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (!noiseBuffer && ctx) {
      const len = Math.floor(ctx.sampleRate * 0.4);
      noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    return ctx;
  }

  function unlock() {
    if (!muted) ensureContext();
  }

  function isMuted() {
    return muted;
  }

  function setMuted(next) {
    muted = Boolean(next);
    saveMuted(muted);
    if (!muted) ensureContext();
    return muted;
  }

  function toggleMute() {
    return setMuted(!muted);
  }

  /**
   * 1) Signal Node pickup — crisp 2-step retro arpeggio climbing with multiplier
   */
  function playPickup(multiplier = 1) {
    const ac = ensureContext();
    if (!ac) return;

    const now = ac.currentTime;
    const semitones = Math.min(multiplier - 1, 7) * 2;
    const baseFreq = 523.25 * Math.pow(2, semitones / 12);

    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.setValueAtTime(baseFreq * 1.5, now + 0.045);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  /**
   * 2) Close-Call Graze — snappy crystalline tick
   */
  function playGraze() {
    const ac = ensureContext();
    if (!ac) return;

    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1280, now);
    osc.frequency.exponentialRampToValueAtTime(1920, now + 0.045);

    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  /**
   * 3) Phase Boost — punchy retro sci-fi frequency sweep
   */
  function playBoost() {
    const ac = ensureContext();
    if (!ac) return;

    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.11);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.24);

    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  /**
   * 4) Energy Shield Pickup — warm 3-note retro powerup chime
   */
  function playShieldUp() {
    const ac = ensureContext();
    if (!ac) return;

    const now = ac.currentTime;
    const notes = [392.0, 523.25, 783.99]; // G4 C5 G5
    notes.forEach((freq, i) => {
      const t = now + i * 0.06;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.11, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(t);
      osc.stop(t + 0.15);
    });
  }

  /**
   * 5) Shield Shatter — punchy deflect sweep (distinct from fatal crash)
   */
  function playShieldBreak() {
    const ac = ensureContext();
    if (!ac) return;

    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(720, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.22);

    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  /**
   * 6) Warning Lock-On — crisp double radar blip
   */
  function playWarning() {
    const ac = ensureContext();
    if (!ac) return;

    const now = ac.currentTime;
    for (let i = 0; i < 2; i++) {
      const t = now + i * 0.08;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(980, t);
      gain.gain.setValueAtTime(0.045, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(t);
      osc.stop(t + 0.06);
    }
  }

  /**
   * 7) Level Beat Fanfare — brief upbeat 4-note retro warp chime
   */
  function playStageClear() {
    const ac = ensureContext();
    if (!ac) return;

    const now = ac.currentTime;
    const notes = [440, 554.37, 659.25, 880]; // A4 C#5 E5 A5
    notes.forEach((freq, i) => {
      const t = now + i * 0.075;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.075, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(t);
      osc.stop(t + 0.15);
    });
  }

  /**
   * 8) Fatal Crash Explosion — 8-bit filtered noise burst + falling sub-drop
   */
  function playCrash() {
    const ac = ensureContext();
    if (!ac) return;

    const now = ac.currentTime;

    if (noiseBuffer) {
      const src = ac.createBufferSource();
      src.buffer = noiseBuffer;
      const filter = ac.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1400, now);
      filter.frequency.exponentialRampToValueAtTime(140, now + 0.34);

      const nGain = ac.createGain();
      nGain.gain.setValueAtTime(0.18, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

      src.connect(filter);
      filter.connect(nGain);
      nGain.connect(ac.destination);
      src.start(now);
      src.stop(now + 0.37);
    }

    const osc = ac.createOscillator();
    const oGain = ac.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.32);

    oGain.gain.setValueAtTime(0.12, now);
    oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);

    osc.connect(oGain);
    oGain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.35);
  }

  function dispose() {
    if (ctx && ctx.state !== 'closed') {
      ctx.close().catch(() => {});
    }
    ctx = null;
    noiseBuffer = null;
  }

  return {
    unlock,
    isMuted,
    setMuted,
    toggleMute,
    playPickup,
    playGraze,
    playBoost,
    playShieldUp,
    playShieldBreak,
    playWarning,
    playStageClear,
    playCrash,
    dispose,
  };
}
