/* ==========================================================================
   kolemcrae.com — Lightweight Procedural Web Audio Synth & SFX (Muted-Safe)
   Zero external audio assets; unlocks lazily on first user gesture
   ========================================================================== */

(() => {
  'use strict';

  const NOTE_FREQS = {
    C4: 261.63,
    D4: 293.66,
    E4: 329.63,
    F4: 349.23,
    G4: 392.0,
    A4: 440.0,
    B4: 493.88,
    C5: 523.25,
  };

  let ctx = null;
  let enabled = false;

  // Room 2 Reel-to-Reel Lo-Fi Synth Loop
  let podMusicTimer = null;
  let podMusicStep = 0;
  let podMusicActive = false;

  function ensureContext() {
    if (!enabled) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function setEnabled(nextEnabled) {
    enabled = Boolean(nextEnabled);
    if (enabled) {
      ensureContext();
      if (podMusicActive && !podMusicTimer) {
        startPodMusicTimer();
      }
    } else {
      stopPodMusicTimer();
    }
  }

  function isEnabled() {
    return enabled;
  }

  function playTone({ freq = 440, type = 'triangle', duration = 0.14, gain = 0.12, delay = 0, slideTo = null }) {
    const audio = ensureContext();
    if (!audio) return;

    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const amp = audio.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    }

    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.linearRampToValueAtTime(gain, now + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(amp);
    amp.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playNoiseBurst({ duration = 0.14, gain = 0.06, centerFreq = 1400, q = 1.4, delay = 0 }) {
    const audio = ensureContext();
    if (!audio) return;

    const sampleCount = Math.max(1, Math.floor(audio.sampleRate * duration));
    const buffer = audio.createBuffer(1, sampleCount, audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const src = audio.createBufferSource();
    src.buffer = buffer;

    const filter = audio.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = centerFreq;
    filter.Q.value = q;

    const amp = audio.createGain();
    const now = audio.currentTime + delay;
    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.linearRampToValueAtTime(gain, now + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(amp);
    amp.connect(audio.destination);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  function playSynthNote(noteKey, duration = 0.36) {
    const audio = ensureContext();
    const freq = NOTE_FREQS[noteKey];
    if (!audio || !freq) return;

    const now = audio.currentTime;
    const osc1 = audio.createOscillator();
    const osc2 = audio.createOscillator();
    const filter = audio.createBiquadFilter();
    const amp = audio.createGain();

    osc1.type = 'sawtooth';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 1.003, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1600, now);
    filter.frequency.exponentialRampToValueAtTime(520, now + duration);

    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.linearRampToValueAtTime(0.11, now + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(amp);
    amp.connect(audio.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.03);
    osc2.stop(now + duration + 0.03);
  }

  function playRecordMelody() {
    const notes = ['C4', 'E4', 'G4'];
    notes.forEach((n, idx) => {
      const freq = NOTE_FREQS[n];
      playTone({ freq, type: 'triangle', duration: 0.38, gain: 0.14, delay: idx * 0.34 });
      playTone({ freq: freq * 2, type: 'sine', duration: 0.25, gain: 0.04, delay: idx * 0.34 });
    });
  }

  function playClick() {
    playTone({ freq: 720, type: 'square', duration: 0.035, gain: 0.06, slideTo: 260 });
  }

  function playLampSwitch(isOn) {
    playTone({
      freq: isOn ? 540 : 340,
      type: 'square',
      duration: 0.045,
      gain: 0.07,
      slideTo: isOn ? 880 : 180,
    });
  }

  function playPickup() {
    playTone({ freq: 440, type: 'triangle', duration: 0.09, gain: 0.11, delay: 0 });
    playTone({ freq: 660, type: 'triangle', duration: 0.14, gain: 0.12, delay: 0.08 });
  }

  function playObjectiveCheck() {
    playTone({ freq: 523.25, type: 'triangle', duration: 0.11, gain: 0.11, delay: 0 });
    playTone({ freq: 659.25, type: 'triangle', duration: 0.11, gain: 0.11, delay: 0.09 });
    playTone({ freq: 783.99, type: 'triangle', duration: 0.22, gain: 0.12, delay: 0.18 });
  }

  function playClang() {
    playTone({ freq: 140, type: 'sawtooth', duration: 0.28, gain: 0.16, slideTo: 42 });
    playTone({ freq: 510, type: 'square', duration: 0.18, gain: 0.09, delay: 0.02, slideTo: 210 });
    playTone({ freq: 890, type: 'triangle', duration: 0.24, gain: 0.07, delay: 0.03, slideTo: 620 });
  }

  function playBookshelfClunk() {
    playTone({ freq: 120, type: 'sawtooth', duration: 0.22, gain: 0.16, slideTo: 55 });
    playTone({ freq: 261.63, type: 'triangle', duration: 0.42, gain: 0.1, delay: 0.18 });
    playTone({ freq: 329.63, type: 'triangle', duration: 0.42, gain: 0.1, delay: 0.22 });
    playTone({ freq: 392.0, type: 'triangle', duration: 0.48, gain: 0.11, delay: 0.26 });
  }

  function playDialBeep(digit) {
    const base = 360 + (Number(digit) || 0) * 38;
    playTone({ freq: base, type: 'sine', duration: 0.08, gain: 0.09 });
    playTone({ freq: base * 1.45, type: 'sine', duration: 0.08, gain: 0.06 });
  }

  function playBusySignal() {
    for (let i = 0; i < 3; i++) {
      playTone({ freq: 480, type: 'sine', duration: 0.14, gain: 0.08, delay: i * 0.24 });
      playTone({ freq: 620, type: 'sine', duration: 0.14, gain: 0.08, delay: i * 0.24 });
    }
  }

  function playErrorBuzz() {
    playTone({ freq: 155, type: 'sawtooth', duration: 0.16, gain: 0.08, slideTo: 115 });
  }

  /* --- Phase 3: Room 2 Toys, Red Button & Space Radio --- */

  function playDoorTransition() {
    playTone({ freq: 180, type: 'triangle', duration: 0.24, gain: 0.11, slideTo: 110 });
    playNoiseBurst({ duration: 0.16, gain: 0.04, centerFreq: 520, q: 0.9, delay: 0.04 });
  }

  function playRedAlert() {
    playTone({ freq: 620, type: 'sawtooth', duration: 0.2, gain: 0.1, slideTo: 340, delay: 0 });
    playTone({ freq: 620, type: 'sawtooth', duration: 0.2, gain: 0.1, slideTo: 340, delay: 0.22 });
  }

  function playHyperdrive() {
    playTone({ freq: 140, type: 'sawtooth', duration: 0.45, gain: 0.1, slideTo: 1120 });
    playNoiseBurst({ duration: 0.35, gain: 0.05, centerFreq: 1900, q: 1.1, delay: 0.05 });
  }

  function playAnomalyShift() {
    playTone({ freq: 310, type: 'sine', duration: 0.32, gain: 0.12, slideTo: 740, delay: 0 });
    playTone({ freq: 465, type: 'triangle', duration: 0.36, gain: 0.1, slideTo: 220, delay: 0.12 });
    playTone({ freq: 880, type: 'sine', duration: 0.28, gain: 0.08, slideTo: 1320, delay: 0.24 });
  }

  function playShadesDing() {
    playTone({ freq: 783.99, type: 'triangle', duration: 0.12, gain: 0.12, delay: 0 });
    playTone({ freq: 1046.5, type: 'sine', duration: 0.26, gain: 0.13, delay: 0.09 });
  }

  function playRadioStatic() {
    playNoiseBurst({ duration: 0.11, gain: 0.05, centerFreq: 1650, q: 1.6 });
  }

  function playRadioLock(stationIdx = 0) {
    const freqs = [392.0, 293.66, 523.25, 440.0];
    const base = freqs[stationIdx % freqs.length];
    playTone({ freq: base, type: 'sine', duration: 0.12, gain: 0.08, delay: 0 });
    playTone({ freq: base * 1.25, type: 'triangle', duration: 0.18, gain: 0.08, delay: 0.09 });
  }

  function playSqueak() {
    playTone({ freq: 520, type: 'triangle', duration: 0.07, gain: 0.08, slideTo: 920 });
    playTone({ freq: 860, type: 'triangle', duration: 0.08, gain: 0.07, delay: 0.07, slideTo: 480 });
  }

  function playSip() {
    playNoiseBurst({ duration: 0.12, gain: 0.04, centerFreq: 950, q: 2.2 });
    playTone({ freq: 340, type: 'sine', duration: 0.08, gain: 0.05, delay: 0.06, slideTo: 490 });
  }

  function playSpin() {
    playTone({ freq: 220, type: 'triangle', duration: 0.22, gain: 0.07, slideTo: 460 });
    playNoiseBurst({ duration: 0.18, gain: 0.03, centerFreq: 1100, q: 1.2 });
  }

  function startPodMusicTimer() {
    stopPodMusicTimer();
    const pattern = [196.0, 246.94, 293.66, 392.0, 293.66, 246.94, 220.0, 293.66];
    const playStep = () => {
      if (!enabled || !podMusicActive) return;
      const freq = pattern[podMusicStep % pattern.length];
      podMusicStep += 1;
      playTone({ freq, type: 'triangle', duration: 0.55, gain: 0.045 });
      if (podMusicStep % 4 === 1) {
        playTone({ freq: freq / 2, type: 'sine', duration: 0.9, gain: 0.04 });
      }
    };
    playStep();
    podMusicTimer = window.setInterval(playStep, 560);
  }

  function stopPodMusicTimer() {
    if (podMusicTimer !== null) {
      window.clearInterval(podMusicTimer);
      podMusicTimer = null;
    }
  }

  function togglePodMusic() {
    podMusicActive = !podMusicActive;
    if (podMusicActive) {
      if (enabled) startPodMusicTimer();
    } else {
      stopPodMusicTimer();
    }
    return podMusicActive;
  }

  function stopPodMusic() {
    podMusicActive = false;
    stopPodMusicTimer();
  }

  function isPodMusicPlaying() {
    return podMusicActive;
  }

  window.RoomAudio = {
    setEnabled,
    isEnabled,
    playSynthNote,
    playRecordMelody,
    playClick,
    playLampSwitch,
    playPickup,
    playObjectiveCheck,
    playClang,
    playBookshelfClunk,
    playDialBeep,
    playBusySignal,
    playErrorBuzz,
    playDoorTransition,
    playRedAlert,
    playHyperdrive,
    playAnomalyShift,
    playShadesDing,
    playRadioStatic,
    playRadioLock,
    playSqueak,
    playSip,
    playSpin,
    togglePodMusic,
    stopPodMusic,
    isPodMusicPlaying,
  };
})();
