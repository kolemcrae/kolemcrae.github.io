/* ==========================================================================
   kolemcrae.com — Procedural Web Audio Synth, SFX & iMUSE Rain Bus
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

  // Room-specific iMUSE Rain Bus profiles (continuous pink noise -> lowpass filter)
  const ROOM_AUDIO_PROFILES = {
    room1: { rainCutoffHz: 1050, rainGain: 0.055, dripBpm: 0, randomDrips: false, crtHum: false },
    room2: { rainCutoffHz: 260, rainGain: 0.022, dripBpm: 0, randomDrips: false, crtHum: false },
    kitchen: { rainCutoffHz: 1400, rainGain: 0.075, dripBpm: 120, randomDrips: false, crtHum: false },
    'living-room': { rainCutoffHz: 550, rainGain: 0.05, dripBpm: 0, randomDrips: false, crtHum: true },
    solarium: { rainCutoffHz: 4200, rainGain: 0.11, dripBpm: 0, randomDrips: true, crtHum: false },
    basement: { rainCutoffHz: 320, rainGain: 0.038, dripBpm: 0, randomDrips: false, crtHum: true },
  };

  let ctx = null;
  let enabled = false;
  let currentRoomId = 'room1';

  // Persistent iMUSE Rain Bus nodes
  let rainSource = null;
  let rainFilter = null;
  let rainGainNode = null;
  let humOsc = null;
  let humGain = null;
  let dripTimer = null;
  let randomDripTimer = null;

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
    initRainBus();
    return ctx;
  }

  function createPinkNoiseBuffer(audio) {
    const length = audio.sampleRate * 3;
    const buffer = audio.createBuffer(1, length, audio.sampleRate);
    const out = buffer.getChannelData(0);
    // Paul Kellet pink-noise approximation
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
      b6 = white * 0.115926;
    }
    return buffer;
  }

  function initRainBus() {
    if (!ctx || rainSource) return;
    const profile = ROOM_AUDIO_PROFILES[currentRoomId] || ROOM_AUDIO_PROFILES.room1;

    rainSource = ctx.createBufferSource();
    rainSource.buffer = createPinkNoiseBuffer(ctx);
    rainSource.loop = true;

    rainFilter = ctx.createBiquadFilter();
    rainFilter.type = 'lowpass';
    rainFilter.frequency.setValueAtTime(profile.rainCutoffHz, ctx.currentTime);
    rainFilter.Q.value = 0.7;

    rainGainNode = ctx.createGain();
    rainGainNode.gain.setValueAtTime(enabled ? profile.rainGain : 0.0001, ctx.currentTime);

    rainSource.connect(rainFilter);
    rainFilter.connect(rainGainNode);
    rainGainNode.connect(ctx.destination);
    rainSource.start();

    // Subtle 60 Hz Living Room CRT hum node (ramped up only in living-room)
    humOsc = ctx.createOscillator();
    humOsc.type = 'sine';
    humOsc.frequency.setValueAtTime(60, ctx.currentTime);
    humGain = ctx.createGain();
    humGain.gain.setValueAtTime(profile.crtHum && enabled ? 0.012 : 0.0001, ctx.currentTime);
    humOsc.connect(humGain);
    humGain.connect(ctx.destination);
    humOsc.start();

    syncAmbientTimers();
  }

  function clearAmbientTimers() {
    if (dripTimer !== null) {
      window.clearInterval(dripTimer);
      dripTimer = null;
    }
    if (randomDripTimer !== null) {
      window.clearTimeout(randomDripTimer);
      randomDripTimer = null;
    }
  }

  function playWaterDrip(pitch = 920) {
    if (!enabled || !ctx || ctx.state !== 'running') return;
    playTone({ freq: pitch, type: 'sine', duration: 0.065, gain: 0.032, slideTo: pitch * 1.48 });
  }

  function scheduleSolariumDrip() {
    if (!enabled || currentRoomId !== 'solarium') return;
    const delay = 850 + Math.random() * 2100;
    randomDripTimer = window.setTimeout(() => {
      if (enabled && currentRoomId === 'solarium') {
        const pitch = 780 + Math.random() * 680;
        playWaterDrip(pitch);
        scheduleSolariumDrip();
      }
    }, delay);
  }

  function syncAmbientTimers() {
    clearAmbientTimers();
    if (!enabled) return;
    const profile = ROOM_AUDIO_PROFILES[currentRoomId] || ROOM_AUDIO_PROFILES.room1;

    if (profile.dripBpm > 0) {
      const intervalMs = Math.round(60000 / profile.dripBpm); // exact 500ms for 120 BPM
      dripTimer = window.setInterval(() => {
        if (enabled && currentRoomId === 'kitchen') {
          playWaterDrip(1060);
        }
      }, intervalMs);
    } else if (profile.randomDrips) {
      scheduleSolariumDrip();
    }
  }

  function setRoomAmbience(roomId) {
    currentRoomId = roomId;
    const profile = ROOM_AUDIO_PROFILES[roomId] || ROOM_AUDIO_PROFILES.room1;

    if (ctx && rainFilter && rainGainNode) {
      const now = ctx.currentTime;
      rainFilter.frequency.cancelScheduledValues(now);
      rainFilter.frequency.setValueAtTime(Math.max(40, rainFilter.frequency.value), now);
      rainFilter.frequency.exponentialRampToValueAtTime(profile.rainCutoffHz, now + 0.35);

      rainGainNode.gain.cancelScheduledValues(now);
      rainGainNode.gain.setValueAtTime(Math.max(0.0001, rainGainNode.gain.value), now);
      rainGainNode.gain.linearRampToValueAtTime(enabled ? profile.rainGain : 0.0001, now + 0.35);
    }

    if (ctx && humGain) {
      const now = ctx.currentTime;
      humGain.gain.cancelScheduledValues(now);
      humGain.gain.linearRampToValueAtTime(enabled && profile.crtHum ? 0.012 : 0.0001, now + 0.35);
    }

    syncAmbientTimers();
  }

  function setEnabled(nextEnabled) {
    enabled = Boolean(nextEnabled);
    if (enabled) {
      ensureContext();
      setRoomAmbience(currentRoomId);
      if (podMusicActive && !podMusicTimer) {
        startPodMusicTimer();
      }
    } else {
      stopPodMusicTimer();
      clearAmbientTimers();
      if (ctx && rainGainNode) {
        rainGainNode.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.06);
      }
      if (ctx && humGain) {
        humGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.06);
      }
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

  /* --- Expansion Room SFX (Dumbwaiter Pulley, Snip, Toaster Ding, Thunder, Transformer) --- */

  function playPulleyCreak() {
    playTone({ freq: 240, type: 'sawtooth', duration: 0.26, gain: 0.07, slideTo: 390, delay: 0 });
    playTone({ freq: 320, type: 'sawtooth', duration: 0.24, gain: 0.06, slideTo: 185, delay: 0.24 });
    playNoiseBurst({ duration: 0.35, gain: 0.04, centerFreq: 720, q: 2.4, delay: 0.05 });
  }

  function playSnip() {
    playNoiseBurst({ duration: 0.07, gain: 0.09, centerFreq: 2800, q: 1.8, delay: 0 });
    playNoiseBurst({ duration: 0.08, gain: 0.09, centerFreq: 3100, q: 1.8, delay: 0.13 });
  }

  function playToasterDing() {
    playTone({ freq: 1318.5, type: 'sine', duration: 0.48, gain: 0.13 });
    playTone({ freq: 2637.0, type: 'triangle', duration: 0.28, gain: 0.05 });
  }

  function playThunder() {
    playNoiseBurst({ duration: 0.75, gain: 0.08, centerFreq: 140, q: 0.7, delay: 0.08 });
    playTone({ freq: 72, type: 'triangle', duration: 0.6, gain: 0.08, slideTo: 34, delay: 0.1 });
  }

  function playTransformerHum(volts = 7.5) {
    const f = 90 + volts * 18;
    playTone({ freq: f, type: 'sawtooth', duration: 0.26, gain: 0.08, slideTo: f * 1.08 });
  }

  function playVictoryFanfare() {
    // Warm triumphant 1993 LucasArts broadcast-online arpeggio + lush chord
    const arp = [
      { freq: 261.63, delay: 0.0, dur: 0.24 },
      { freq: 329.63, delay: 0.12, dur: 0.24 },
      { freq: 392.0, delay: 0.24, dur: 0.24 },
      { freq: 523.25, delay: 0.36, dur: 0.42 },
      { freq: 659.25, delay: 0.52, dur: 0.72 },
      { freq: 523.25, delay: 0.52, dur: 0.72 },
      { freq: 392.0, delay: 0.52, dur: 0.72 },
    ];
    for (const n of arp) {
      playTone({ freq: n.freq, type: 'triangle', duration: n.dur, gain: 0.11, delay: n.delay });
    }
  }

  function playMicrowaveDefrost() {
    // Menacing B-flat microwave hum + crisp bell ding
    playTone({ freq: 116.54, type: 'sawtooth', duration: 0.52, gain: 0.09, delay: 0 });
    playTone({ freq: 233.08, type: 'triangle', duration: 0.5, gain: 0.05, delay: 0 });
    playTone({ freq: 1396.9, type: 'sine', duration: 0.55, gain: 0.13, delay: 0.54 });
  }

  function playSubBassBoom() {
    // Warm vacuum-tube analog sub-bass power-up thump
    playTone({ freq: 65.41, type: 'sine', duration: 0.72, gain: 0.18, slideTo: 55.0 });
    playTone({ freq: 130.81, type: 'triangle', duration: 0.55, gain: 0.09, delay: 0.04 });
    playTone({ freq: 196.0, type: 'triangle', duration: 0.45, gain: 0.07, delay: 0.12 });
  }

  function playPlantGrow() {
    // 1993 cartoon beanstalk upward slide + cheerful botanical pop
    playTone({ freq: 185, type: 'triangle', duration: 0.42, gain: 0.12, slideTo: 680, delay: 0 });
    playTone({ freq: 392.0, type: 'sine', duration: 0.14, gain: 0.09, delay: 0.32 });
    playTone({ freq: 523.25, type: 'sine', duration: 0.16, gain: 0.1, delay: 0.42 });
    playTone({ freq: 783.99, type: 'triangle', duration: 0.28, gain: 0.11, delay: 0.52 });
  }

  function playPhoneRing() {
    // Crisp vintage double rotary bell trill
    for (let burst = 0; burst < 2; burst++) {
      const baseDelay = burst * 0.28;
      for (let i = 0; i < 4; i++) {
        playTone({ freq: i % 2 === 0 ? 1180 : 1420, type: 'triangle', duration: 0.045, gain: 0.09, delay: baseDelay + i * 0.045 });
      }
    }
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
    setRoomAmbience,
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
    playPulleyCreak,
    playSnip,
    playToasterDing,
    playThunder,
    playTransformerHum,
    playVictoryFanfare,
    playMicrowaveDefrost,
    playSubBassBoom,
    playPlantGrow,
    playPhoneRing,
    togglePodMusic,
    stopPodMusic,
    isPodMusicPlaying,
  };
})();
