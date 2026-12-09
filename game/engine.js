/**
 * SIGNAL RUNNER — Fixed-Timestep Multi-Stage Arcade Engine
 * Level 1: DEEP ORBIT (Space) — Classic arcade waves & warmup
 * Level 2: ABYSSAL TRENCH (Underwater) — Closing rocky corridor walls!
 * Level 3: MAGMA CRUST (Lava Planet) — Overdrive speed ramp + rising lava plumes!
 * Features: Close-Call GRAZE bonus, rare 1-hit Energy Shield, Konami bonus, & Pilot Ranks.
 */

export const WORLD_W = 480;
export const WORLD_H = 270;
export const HUD_H = 24;
export const FIXED_DT = 1 / 60;
export const MAX_FRAME_DT = 0.05; // 50ms clamp prevents tunneling on tab switch

export const STATES = Object.freeze({
  TITLE: 'TITLE',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  GAME_OVER: 'GAME_OVER',
});

export const STAGES = Object.freeze([
  {
    id: 'space',
    shortName: 'ORBIT',
    title: 'DEEP ORBIT',
    subtitle: 'DODGE THE NOISE // COLLECT THE SIGNAL',
    accent: '#38bdf8',
    duration: 22,
    baseSpeed: 112,
    endSpeed: 158,
  },
  {
    id: 'water',
    shortName: 'ABYSS',
    title: 'ABYSSAL TRENCH',
    subtitle: 'SUBMERGED // TRENCH WALLS CLOSING IN!',
    accent: '#22d3ee',
    duration: 24,
    baseSpeed: 118,
    endSpeed: 162,
  },
  {
    id: 'lava',
    shortName: 'MAGMA',
    title: 'MAGMA CRUST',
    subtitle: 'OVERDRIVE SPEED // DODGE LAVA PLUMES!',
    accent: '#f97316',
    duration: 24,
    baseSpeed: 142,
    endSpeed: 248,
  },
]);

export function getPilotRank(score, stageNumber) {
  if (score >= 13000 || stageNumber >= 5) {
    return { rank: 'LEGENDARY SIGNAL', quip: '20 years online and still undefeated.' };
  }
  if (score >= 8000 || stageNumber >= 4) {
    return { rank: 'NAT 20 PILOT', quip: 'Jays optimism just hit 100%.' };
  }
  if (score >= 4500 || stageNumber >= 3) {
    return { rank: 'BARDIC ACE', quip: 'Rolled initiative — with advantage.' };
  }
  if (score >= 2200 || stageNumber >= 2) {
    return { rank: 'SIGNAL NAVIGATOR', quip: 'Cutting clean through the static.' };
  }
  if (score >= 800) {
    return { rank: 'ORBITAL TINKERER', quip: 'Still calibrating the oscilloscope.' };
  }
  return { rank: 'NOISE INTERN', quip: 'Forgot the TPS cover sheet.' };
}

const HI_SCORE_KEY = 'kole_signal_runner_hi';

const PLAYER_ACCEL = 1560;
const PLAYER_DAMPING = 9.0;
const PLAYER_MAX_SPEED = 220;
const PLAYER_RADIUS = 5.0;
const PLAYER_MIN_X = 24;
const PLAYER_MAX_X = WORLD_W - 64;

export const BOOST_DURATION = 0.34;
export const BOOST_COOLDOWN = 2.45;
const BOOST_MAGNET_RADIUS = 96;
const GRAZE_MARGIN = 11.5;
const GRAZE_CD_REFUND = 0.45;
const MULT_MAX = 8;
export const MULT_DECAY_TIME = 5.5;

const TRANSITION_DURATION = 2.9;
const LAVA_FLOOR_HEIGHT = 22;

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function rand(min, max) {
  return min + Math.random() * (max - min);
}

function loadHighScore() {
  try {
    const raw = window.localStorage.getItem(HI_SCORE_KEY);
    const parsed = Number.parseInt(raw ?? '0', 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function saveHighScore(score) {
  try {
    window.localStorage.setItem(HI_SCORE_KEY, String(Math.floor(score)));
  } catch {
    // Ignore storage quota / privacy errors
  }
}

export function circleIntersectsRect(cx, cy, cr, rx, ry, rw, rh) {
  const closestX = clamp(cx, rx, rx + rw);
  const closestY = clamp(cy, ry, ry + rh);
  const dx = cx - closestX;
  const dy = cy - closestY;
  return dx * dx + dy * dy < cr * cr;
}

function distToSegmentSq(px, py, x1, y1, x2, y2) {
  const l2 = (x2 - x1) ** 2 + (y2 - y1) ** 2;
  if (l2 === 0) return (px - x1) ** 2 + (py - y1) ** 2;
  const t = clamp(((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / l2, 0, 1);
  const projX = x1 + t * (x2 - x1);
  const projY = y1 + t * (y2 - y1);
  return (px - projX) ** 2 + (py - projY) ** 2;
}

export function createEngine(onEvent = () => {}, config = {}) {
  const konamiBonus = Boolean(config.konamiBonus);

  const state = {
    mode: STATES.TITLE,
    konamiBonus,
    time: 0,
    runTime: 0,
    score: 0,
    highScore: loadHighScore(),
    newHighScore: false,
    multiplier: 1,
    multTimer: 0,
    wavesCleared: 0,
    nodesCollected: 0,
    grazes: 0,

    // Multi-stage biome state
    stageNumber: 1,
    stageIndex: 0,
    loop: 1,
    biome: 'space',
    stageTime: 0,
    stageDuration: STAGES[0].duration,
    transitionTimer: 0,
    banner: null, // { headline, sector, subtitle, accent, bonus }
    shieldSpawnedThisStage: false,

    // Dynamic corridor boundaries
    topWall: HUD_H,
    bottomWall: WORLD_H,
    targetTopWall: HUD_H,
    targetBottomWall: WORLD_H,
    lavaLevel: 0,

    // Juice state
    hitstop: 0,
    shakeTime: 0,
    shakeMag: 0,
    flashAlpha: 0,
    flashColor: '#f43f5e',
    boostRing: 0,
    shieldRing: 0, // green expanding shockwave on shield shatter

    // Player craft
    player: {
      x: 84,
      y: WORLD_H * 0.5,
      vx: 0,
      vy: 0,
      r: PLAYER_RADIUS,
      tilt: 0,
      boostTimer: 0,
      boostCooldown: 0,
      hasShield: konamiBonus,
      invulnTimer: 0,
      alive: true,
      trail: [],
      thrusterAcc: 0,
    },

    // Entities
    hazards: [],
    warnings: [],
    lavaWarnings: [],
    nodes: [],
    shields: [],
    particles: [],
    popups: [],

    // Wave director
    waveTimer: 0.7,
    nodeTimer: 1.1,
    lavaTimer: 1.4,
    waveCount: 0,
    lastPattern: -1,
    scrollSpeed: STAGES[0].baseSpeed,

    // Input snapshot
    input: {
      up: false,
      down: false,
      left: false,
      right: false,
      pointerActive: false,
      pointerX: 84,
      pointerY: WORLD_H * 0.5,
    },

    fps: 60,
  };

  function emit(type, payload) {
    onEvent(type, payload);
  }

  function currentStageDef() {
    return STAGES[state.stageIndex];
  }

  function spawnParticles(x, y, count, opts = {}) {
    const {
      colors = ['#fbbf24', '#f97316', '#38bdf8'],
      speedMin = 24,
      speedMax = 110,
      lifeMin = 0.2,
      lifeMax = 0.55,
      sizeMin = 1,
      sizeMax = 3,
      angleMin = 0,
      angleMax = Math.PI * 2,
      drag = 2.5,
      gravity = 0,
    } = opts;

    for (let i = 0; i < count; i++) {
      if (state.particles.length > 260) {
        state.particles.shift();
      }
      const angle = rand(angleMin, angleMax);
      const speed = rand(speedMin, speedMax);
      const life = rand(lifeMin, lifeMax);
      state.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life,
        maxLife: life,
        size: Math.round(rand(sizeMin, sizeMax)),
        color: colors[Math.floor(Math.random() * colors.length)],
        drag,
        gravity,
      });
    }
  }

  function spawnPopup(x, y, text, color = '#fbbf24') {
    state.popups.push({
      x,
      y,
      text,
      color,
      life: 0.85,
      maxLife: 0.85,
    });
  }

  function configureStage(stageNumber, withClearBonus = false) {
    const prevLevel = stageNumber - 1;
    state.stageNumber = stageNumber;
    state.stageIndex = (stageNumber - 1) % STAGES.length;
    state.loop = Math.floor((stageNumber - 1) / STAGES.length) + 1;
    const def = currentStageDef();

    state.biome = def.id;
    state.stageTime = 0;
    state.stageDuration = def.duration;
    state.transitionTimer = TRANSITION_DURATION;
    state.waveTimer = 0.65;
    state.lavaTimer = 1.1;
    state.lastPattern = -1;
    state.shieldSpawnedThisStage = false;

    let bonus = 0;
    if (withClearBonus) {
      bonus = 500 * state.loop;
      state.score += bonus;

      for (const h of state.hazards) {
        spawnParticles(h.x, h.y, 7, {
          colors: [def.accent, '#fbbf24', '#f8fafc'],
          speedMin: 25,
          speedMax: 95,
          lifeMin: 0.2,
          lifeMax: 0.45,
        });
      }
      state.hazards.length = 0;
      state.warnings.length = 0;
      state.lavaWarnings.length = 0;

      state.flashAlpha = 0.34;
      state.flashColor = def.accent;
      emit('stageClear', { prevLevel, stageNumber, biome: def.id, bonus });
    }

    const loopTag = state.loop > 1 ? ` (LOOP ${state.loop})` : '';
    state.banner = {
      headline: withClearBonus
        ? `★ YOU BEAT LEVEL ${prevLevel}! ★`
        : state.konamiBonus
          ? '★ KONAMI CODE! FREE SHIELD ACTIVE ★'
          : `LEVEL ${stageNumber} // ${def.title}`,
      sector: withClearBonus
        ? `ENTERING LEVEL ${stageNumber}: ${def.title}${loopTag}`
        : def.subtitle,
      subtitle: withClearBonus ? def.subtitle : '',
      accent: def.accent,
      bonus,
    };
  }

  function resetEntities() {
    state.runTime = 0;
    state.score = 0;
    state.newHighScore = false;
    state.multiplier = 1;
    state.multTimer = 0;
    state.wavesCleared = 0;
    state.nodesCollected = 0;
    state.grazes = 0;
    state.hitstop = 0;
    state.shakeTime = 0;
    state.shakeMag = 0;
    state.flashAlpha = 0;
    state.boostRing = 0;
    state.shieldRing = 0;

    state.topWall = HUD_H;
    state.bottomWall = WORLD_H;
    state.targetTopWall = HUD_H;
    state.targetBottomWall = WORLD_H;
    state.lavaLevel = 0;

    state.player.x = 84;
    state.player.y = WORLD_H * 0.5;
    state.player.vx = 0;
    state.player.vy = 0;
    state.player.tilt = 0;
    state.player.boostTimer = 0;
    state.player.boostCooldown = 0;
    state.player.hasShield = state.konamiBonus;
    state.player.invulnTimer = 0;
    state.player.alive = true;
    state.player.trail.length = 0;
    state.player.thrusterAcc = 0;

    state.hazards.length = 0;
    state.warnings.length = 0;
    state.lavaWarnings.length = 0;
    state.nodes.length = 0;
    state.shields.length = 0;
    state.particles.length = 0;
    state.popups.length = 0;

    state.waveCount = 0;
    state.nodeTimer = 0.9;

    configureStage(1, false);
    state.transitionTimer = state.konamiBonus ? 2.2 : 1.7;
  }

  function startRun() {
    resetEntities();
    state.mode = STATES.PLAYING;
    spawnNodeArc(WORLD_W + 24, WORLD_H * 0.5, 3, 28, 16);
    emit('start', {});
  }

  function pause() {
    if (state.mode === STATES.PLAYING) {
      state.mode = STATES.PAUSED;
      clearDirectionalInputs();
      emit('pause', {});
    }
  }

  function resume() {
    if (state.mode === STATES.PAUSED) {
      state.mode = STATES.PLAYING;
      emit('resume', {});
    }
  }

  function togglePause() {
    if (state.mode === STATES.PLAYING) {
      pause();
    } else if (state.mode === STATES.PAUSED) {
      resume();
    }
  }

  function clearDirectionalInputs() {
    state.input.up = false;
    state.input.down = false;
    state.input.left = false;
    state.input.right = false;
    state.input.pointerActive = false;
  }

  function triggerBoost() {
    if (state.mode === STATES.TITLE || state.mode === STATES.GAME_OVER) {
      startRun();
      return true;
    }
    if (state.mode !== STATES.PLAYING) {
      return false;
    }
    const p = state.player;
    if (p.boostCooldown > 0 || p.boostTimer > 0) {
      return false;
    }

    p.boostTimer = BOOST_DURATION;
    p.boostCooldown = BOOST_COOLDOWN;
    state.boostRing = 0.01;

    const ix = (state.input.right ? 1 : 0) - (state.input.left ? 1 : 0);
    const iy = (state.input.down ? 1 : 0) - (state.input.up ? 1 : 0);
    if (ix !== 0 || iy !== 0) {
      const len = Math.hypot(ix, iy) || 1;
      p.vx += (ix / len) * 115;
      p.vy += (iy / len) * 115;
    } else {
      p.vx += 65;
    }

    state.shakeTime = Math.max(state.shakeTime, 0.09);
    state.shakeMag = Math.max(state.shakeMag, 2.4);
    spawnParticles(p.x - 4, p.y, 16, {
      colors: ['#38bdf8', '#bae6fd', '#fbbf24'],
      speedMin: 45,
      speedMax: 150,
      lifeMin: 0.16,
      lifeMax: 0.36,
      sizeMin: 1,
      sizeMax: 3,
    });
    emit('boost', { x: p.x, y: p.y });
    return true;
  }

  function safeBounds(pad = 16) {
    const floorLimit = state.biome === 'lava' ? WORLD_H - LAVA_FLOOR_HEIGHT : state.bottomWall;
    const minY = Math.min(WORLD_H * 0.5 - 12, state.topWall + pad);
    const maxY = Math.max(WORLD_H * 0.5 + 12, floorLimit - pad);
    return { minY, maxY, midY: (minY + maxY) * 0.5, span: Math.max(24, maxY - minY) };
  }

  function spawnNodeArc(startX, centerY, count, spacingX, curveAmp) {
    const { minY, maxY } = safeBounds(14);
    const dir = Math.random() < 0.5 ? 1 : -1;
    for (let i = 0; i < count; i++) {
      const t = count > 1 ? i / (count - 1) : 0.5;
      const arcY = centerY + Math.sin(t * Math.PI) * curveAmp * dir;
      state.nodes.push({
        x: startX + i * spacingX,
        y: clamp(arcY, minY, maxY),
        r: 5.5,
        phase: i * 0.7,
        value: 50,
      });
    }
  }

  function spawnShieldPod() {
    const { minY, maxY } = safeBounds(22);
    state.shields.push({
      x: WORLD_W + 20,
      y: rand(minY, maxY),
      r: 7,
      phase: 0,
    });
  }

  function spawnAsteroidBelt(progress) {
    const { minY, maxY, midY } = safeBounds(18);
    const count = 3 + Math.floor(progress * 2.5) + (state.loop > 1 ? 1 : 0);
    const bandY = rand(minY + 10, maxY - 10);

    for (let i = 0; i < count; i++) {
      const variant = Math.random() < 0.25 ? 2 : Math.random() < 0.6 ? 1 : 0;
      const radius = variant === 2 ? 11.5 : variant === 1 ? 8.5 : 5.5;
      const spdMult = variant === 2 ? 0.82 : variant === 1 ? 1.05 : 1.3;
      const y = clamp(i === 0 ? bandY : rand(minY, maxY), minY + 4, maxY - 4);
      state.hazards.push({
        type: 'asteroid',
        variant,
        x: WORLD_W + 24 + i * rand(28, 48),
        y,
        vx: -state.scrollSpeed * spdMult * rand(0.92, 1.12),
        vy: rand(-16, 16),
        r: radius - 1.3,
        drawR: radius,
        rot: rand(0, Math.PI * 2),
        rotSpeed: rand(-2.8, 2.8),
        scored: false,
        grazed: false,
      });
    }

    if (Math.random() < 0.78) {
      const safeY = bandY > midY ? rand(minY + 6, midY) : rand(midY, maxY - 6);
      spawnNodeArc(WORLD_W + 52, safeY, 3, 24, 12);
    }
  }

  function spawnDroneSquadron(progress) {
    const { minY, maxY, span } = safeBounds(20);
    const count = 3 + (progress > 0.4 ? 1 : 0) + (state.loop > 1 ? 1 : 0);
    const amp = Math.min(rand(22, 38), span * 0.3);
    const baseY = rand(minY + amp, Math.max(minY + amp, maxY - amp));
    const freq = rand(2.4, 3.6);
    const speed = state.scrollSpeed * rand(1.14, 1.32);

    for (let i = 0; i < count; i++) {
      state.hazards.push({
        type: 'drone',
        x: WORLD_W + 20 + i * 32,
        y: baseY,
        baseY,
        vx: -speed,
        vy: 0,
        r: 6.2,
        amp,
        freq,
        phase: -i * 0.55,
        scored: false,
        grazed: false,
      });
    }

    state.nodes.push({
      x: WORLD_W + 20 + count * 32 + 14,
      y: clamp(baseY, minY, maxY),
      r: 6,
      phase: 0,
      value: 75,
    });
  }

  function spawnMinefield(progress) {
    const { minY, maxY, span } = safeBounds(18);
    const laneCount = span < 120 ? 3 : 4;
    const lanes = [];
    for (let i = 0; i < laneCount; i++) {
      lanes.push(minY + (span * (i + 0.5)) / laneCount);
    }
    for (let i = lanes.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [lanes[i], lanes[j]] = [lanes[j], lanes[i]];
    }

    const count = Math.min(laneCount - 1, 2 + Math.floor(progress * 1.5));
    for (let i = 0; i < count; i++) {
      state.hazards.push({
        type: 'mine',
        x: WORLD_W + 24 + i * rand(38, 56),
        y: clamp(lanes[i] + rand(-8, 8), minY, maxY),
        vx: -state.scrollSpeed * rand(0.78, 0.94),
        vy: rand(-8, 8),
        r: 7.2,
        pulse: rand(0, Math.PI * 2),
        scored: false,
        grazed: false,
      });
    }

    const openLaneY = lanes[count];
    spawnNodeArc(WORLD_W + 58, clamp(openLaneY, minY, maxY), 3, 22, 8);
  }

  function spawnDartLockOn(progress) {
    const { minY, maxY, midY } = safeBounds(16);
    const darts = (progress > 0.45 || state.biome === 'lava') && Math.random() < 0.55 ? 2 : 1;
    const pY = clamp(state.player.y, minY, maxY);

    for (let i = 0; i < darts; i++) {
      const targetY =
        i === 0
          ? clamp(pY + rand(-14, 14), minY, maxY)
          : clamp(pY + (pY > midY ? -46 : 46) + rand(-10, 10), minY, maxY);

      state.warnings.push({
        y: targetY,
        timer: 0.65 + i * 0.22,
        maxTimer: 0.65 + i * 0.22,
        speed: 320 + state.scrollSpeed * 0.65,
      });
    }

    emit('warning', { count: darts });

    state.hazards.push({
      type: 'asteroid',
      variant: 1,
      x: WORLD_W + 22,
      y: clamp(pY > midY ? rand(minY + 6, midY) : rand(midY, maxY - 6), minY, maxY),
      vx: -state.scrollSpeed * 1.05,
      vy: rand(-10, 10),
      r: 7.2,
      drawR: 8.5,
      rot: 0,
      rotSpeed: rand(-2.2, 2.2),
      scored: false,
      grazed: false,
    });
  }

  function spawnStaticTether(progress) {
    const { minY, maxY, midY, span } = safeBounds(24);
    const len = Math.min(rand(46, 62), span * 0.46);
    const angle = rand(-0.6, 0.6);
    const centerY = rand(minY + len * 0.35, Math.max(minY + len * 0.35, maxY - len * 0.35));
    const rotSpeed = progress > 0.25 ? (Math.random() < 0.5 ? 0.68 : -0.68) : 0;

    state.hazards.push({
      type: 'tether',
      x: WORLD_W + 38,
      y: centerY,
      vx: -state.scrollSpeed * 0.88,
      vy: rand(-10, 10),
      halfLen: len * 0.5,
      angle: Math.PI * 0.5 + angle,
      rotSpeed,
      r: 5.2,
      scored: false,
      grazed: false,
    });

    const bonusY = centerY > midY ? minY + 12 : maxY - 12;
    spawnNodeArc(WORLD_W + 28, clamp(bonusY, minY, maxY), 2, 26, 6);
  }

  function spawnLavaGeyser(progress) {
    const count = progress > 0.5 && Math.random() < 0.48 ? 2 : 1;
    for (let i = 0; i < count; i++) {
      const gx = rand(120, WORLD_W - 44);
      state.lavaWarnings.push({
        x: gx,
        timer: 0.68 + i * 0.25,
        maxTimer: 0.68 + i * 0.25,
        power: rand(265, 335),
      });
    }
    emit('warning', { count, lava: true });
  }

  function spawnNextWave() {
    state.waveCount += 1;
    const progress = clamp(state.stageTime / state.stageDuration, 0, 1);

    let pool;
    if (state.biome === 'space') {
      pool = state.waveCount <= 1 ? [0, 1] : [0, 1, 2, 3, 4];
    } else if (state.biome === 'water') {
      pool = [0, 1, 2, 3, 4];
    } else {
      pool = [0, 0, 1, 3, 4];
    }

    let pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick === state.lastPattern && pool.length > 1) {
      pick = pool[(pool.indexOf(pick) + 1) % pool.length];
    }
    state.lastPattern = pick;

    switch (pick) {
      case 0:
        spawnAsteroidBelt(progress);
        break;
      case 1:
        spawnDroneSquadron(progress);
        break;
      case 2:
        spawnMinefield(progress);
        break;
      case 3:
        spawnDartLockOn(progress);
        break;
      case 4:
      default:
        spawnStaticTether(progress);
        break;
    }
  }

  /**
   * Handles a player impact — either shatters active 1-hit Energy Shield
   * or triggers Game Over.
   */
  function handlePlayerHit(bounceVy = 0) {
    const p = state.player;
    if (p.hasShield) {
      p.hasShield = false;
      p.invulnTimer = 0.95;
      if (bounceVy !== 0) {
        p.vy = bounceVy;
      }

      state.hitstop = 0.065;
      state.shakeTime = 0.25;
      state.shakeMag = 5.5;
      state.flashAlpha = 0.42;
      state.flashColor = '#4ade80';
      state.shieldRing = 0.01;

      // Clear immediate hazards within 64px so shield save feels clean & heroic
      for (let i = state.hazards.length - 1; i >= 0; i--) {
        const h = state.hazards[i];
        if (Math.hypot(h.x - p.x, h.y - p.y) < 64) {
          spawnParticles(h.x, h.y, 10, {
            colors: ['#4ade80', '#67e8f9', '#fbbf24'],
            speedMin: 35,
            speedMax: 130,
            lifeMin: 0.18,
            lifeMax: 0.42,
          });
          state.hazards.splice(i, 1);
        }
      }

      spawnParticles(p.x, p.y, 28, {
        colors: ['#4ade80', '#22d3ee', '#bae6fd', '#f8fafc'],
        speedMin: 45,
        speedMax: 165,
        lifeMin: 0.22,
        lifeMax: 0.55,
        sizeMin: 1,
        sizeMax: 3,
      });
      spawnPopup(p.x, p.y - 12, 'SHIELD SAVED!', '#4ade80');
      emit('shieldBreak', { x: p.x, y: p.y });
      return false; // Survived!
    }

    triggerGameOver();
    return true; // Fatal
  }

  function triggerGameOver() {
    const p = state.player;
    p.alive = false;
    state.mode = STATES.GAME_OVER;
    state.hitstop = 0.085;
    state.shakeTime = 0.38;
    state.shakeMag = 7.5;
    state.flashAlpha = 0.7;
    state.flashColor = '#f43f5e';

    spawnParticles(p.x, p.y, 44, {
      colors: ['#f97316', '#fbbf24', '#f43f5e', '#f1f5f9', '#38bdf8'],
      speedMin: 35,
      speedMax: 195,
      lifeMin: 0.3,
      lifeMax: 0.85,
      sizeMin: 2,
      sizeMax: 4,
      drag: 1.8,
    });

    const finalScore = Math.floor(state.score);
    if (finalScore > state.highScore) {
      state.highScore = finalScore;
      state.newHighScore = true;
      saveHighScore(finalScore);
    }

    emit('crash', { x: p.x, y: p.y, score: finalScore, newHighScore: state.newHighScore });
  }

  function updateParticlesAndPopups(dt) {
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        state.particles.splice(i, 1);
        continue;
      }
      const drag = Math.exp(-pt.drag * dt);
      pt.vx *= drag;
      pt.vy = pt.vy * drag + (pt.gravity || 0) * dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
    }

    for (let i = state.popups.length - 1; i >= 0; i--) {
      const pop = state.popups[i];
      pop.life -= dt;
      pop.y -= 24 * dt;
      if (pop.life <= 0) {
        state.popups.splice(i, 1);
      }
    }
  }

  function updateBiomeEnvironment(dt) {
    const def = currentStageDef();
    const loopBoost = 1 + (state.loop - 1) * 0.18;
    const progress = clamp(state.stageTime / state.stageDuration, 0, 1);

    const speedCurve = state.biome === 'lava' ? Math.pow(progress, 1.15) : progress;
    const targetSpeed = (def.baseSpeed + (def.endSpeed - def.baseSpeed) * speedCurve) * loopBoost;
    state.scrollSpeed += (targetSpeed - state.scrollSpeed) * Math.min(1, dt * 3.5);

    if (state.biome === 'water') {
      const maxSqueeze = Math.min(58, 48 + (state.loop - 1) * 5);
      const squeeze = state.transitionTimer > 0 ? 8 : 8 + progress * maxSqueeze;
      state.targetTopWall = HUD_H + squeeze;
      state.targetBottomWall = WORLD_H - squeeze;
    } else {
      state.targetTopWall = HUD_H;
      state.targetBottomWall = WORLD_H;
    }

    state.topWall += (state.targetTopWall - state.topWall) * Math.min(1, dt * 2.6);
    state.bottomWall += (state.targetBottomWall - state.bottomWall) * Math.min(1, dt * 2.6);

    const targetLava = state.biome === 'lava' ? LAVA_FLOOR_HEIGHT : 0;
    state.lavaLevel += (targetLava - state.lavaLevel) * Math.min(1, dt * 3.2);
  }

  function updatePlayer(dt) {
    const p = state.player;

    if (p.boostTimer > 0) p.boostTimer = Math.max(0, p.boostTimer - dt);
    if (p.boostCooldown > 0) p.boostCooldown = Math.max(0, p.boostCooldown - dt);
    if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);

    if (state.boostRing > 0) {
      state.boostRing += dt * 3.8;
      if (state.boostRing >= 1) state.boostRing = 0;
    }
    if (state.shieldRing > 0) {
      state.shieldRing += dt * 3.2;
      if (state.shieldRing >= 1) state.shieldRing = 0;
    }

    const kbX = (state.input.right ? 1 : 0) - (state.input.left ? 1 : 0);
    const kbY = (state.input.down ? 1 : 0) - (state.input.up ? 1 : 0);

    if (kbX !== 0 || kbY !== 0) {
      const len = Math.hypot(kbX, kbY) || 1;
      p.vx += (kbX / len) * PLAYER_ACCEL * dt;
      p.vy += (kbY / len) * PLAYER_ACCEL * dt;
    } else if (state.input.pointerActive) {
      const dx = state.input.pointerX - p.x;
      const dy = state.input.pointerY - p.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 3) {
        const gain = Math.min(1, dist / 26);
        p.vx += (dx / dist) * PLAYER_ACCEL * gain * dt;
        p.vy += (dy / dist) * PLAYER_ACCEL * gain * dt;
      }
    }

    const damp = Math.exp(-PLAYER_DAMPING * dt);
    p.vx *= damp;
    p.vy *= damp;

    const maxSpd = p.boostTimer > 0 ? PLAYER_MAX_SPEED * 1.48 : PLAYER_MAX_SPEED;
    const speed = Math.hypot(p.vx, p.vy);
    if (speed > maxSpd) {
      p.vx = (p.vx / speed) * maxSpd;
      p.vy = (p.vy / speed) * maxSpd;
    }

    p.x += p.vx * dt;
    p.y += p.vy * dt;

    if (p.x < PLAYER_MIN_X) {
      p.x = PLAYER_MIN_X;
      if (p.vx < 0) p.vx = 0;
    } else if (p.x > PLAYER_MAX_X) {
      p.x = PLAYER_MAX_X;
      if (p.vx > 0) p.vx = 0;
    }

    const outerMinY = HUD_H + 8;
    const outerMaxY = WORLD_H - 10;
    if (p.y < outerMinY) {
      p.y = outerMinY;
      if (p.vy < 0) p.vy = 0;
    } else if (p.y > outerMaxY) {
      p.y = outerMaxY;
      if (p.vy > 0) p.vy = 0;
    }

    // Underwater Trench Walls & Magma Floor collision
    const immune = p.boostTimer > 0 || p.invulnTimer > 0 || state.transitionTimer > 0;
    if (!immune) {
      if (state.biome === 'water') {
        if (p.y - p.r < state.topWall - 1) {
          p.y = state.topWall + p.r + 3;
          if (handlePlayerHit(110)) return false;
        } else if (p.y + p.r > state.bottomWall + 1) {
          p.y = state.bottomWall - p.r - 3;
          if (handlePlayerHit(-110)) return false;
        }
      } else if (state.biome === 'lava' && state.lavaLevel > 10) {
        const lavaTopY = WORLD_H - state.lavaLevel + 3;
        if (p.y + p.r > lavaTopY) {
          p.y = lavaTopY - p.r - 4;
          if (handlePlayerHit(-145)) return false;
        }
      }
    }

    const targetTilt = clamp(p.vy / 200, -1, 1) * 0.28;
    p.tilt += (targetTilt - p.tilt) * Math.min(1, dt * 14);

    p.thrusterAcc += dt;
    const emitRate = p.boostTimer > 0 ? 0.015 : 0.036;
    while (p.thrusterAcc >= emitRate) {
      p.thrusterAcc -= emitRate;
      const boosting = p.boostTimer > 0;
      if (state.biome === 'water' && !boosting) {
        spawnParticles(p.x - 10, p.y + rand(-2, 2), 1, {
          colors: ['#bae6fd', '#67e8f9', '#e0f2fe'],
          speedMin: 35,
          speedMax: 72,
          lifeMin: 0.22,
          lifeMax: 0.48,
          sizeMin: 1,
          sizeMax: 2,
          angleMin: Math.PI - 0.35,
          angleMax: Math.PI + 0.35,
          drag: 2.2,
          gravity: -42,
        });
      } else {
        spawnParticles(p.x - 10, p.y + rand(-2, 2), 1, {
          colors: boosting ? ['#38bdf8', '#bae6fd', '#fbbf24'] : ['#f97316', '#fbbf24', '#fb923c'],
          speedMin: 45,
          speedMax: boosting ? 120 : 85,
          lifeMin: 0.12,
          lifeMax: 0.26,
          sizeMin: 1,
          sizeMax: boosting ? 3 : 2,
          angleMin: Math.PI - 0.35,
          angleMax: Math.PI + 0.35,
          drag: 1.5,
        });
      }
    }

    if (p.boostTimer > 0) {
      p.trail.push({ x: p.x, y: p.y, tilt: p.tilt, life: 0.2, maxLife: 0.2 });
      if (p.trail.length > 10) p.trail.shift();
    }
    for (let i = p.trail.length - 1; i >= 0; i--) {
      p.trail[i].life -= dt;
      p.trail[i].x -= state.scrollSpeed * 0.5 * dt;
      if (p.trail[i].life <= 0) {
        state.player.trail.splice(i, 1);
      }
    }

    return true;
  }

  function awardGraze(h) {
    const p = state.player;
    h.grazed = true;
    state.grazes += 1;
    const pts = 75 * state.multiplier;
    state.score += pts;
    p.boostCooldown = Math.max(0, p.boostCooldown - GRAZE_CD_REFUND);

    const mx = (p.x + h.x) * 0.5;
    const my = (p.y + h.y) * 0.5;
    spawnParticles(mx, my, 6, {
      colors: ['#67e8f9', '#bae6fd', '#ffffff'],
      speedMin: 30,
      speedMax: 95,
      lifeMin: 0.12,
      lifeMax: 0.28,
      sizeMin: 1,
      sizeMax: 2,
    });
    spawnPopup(p.x, p.y - 12, `GRAZE +${pts}`, '#67e8f9');
    emit('graze', { x: mx, y: my, pts });
  }

  function updateWorld(dt) {
    state.runTime += dt;
    updateBiomeEnvironment(dt);

    if (state.transitionTimer > 0) {
      state.transitionTimer = Math.max(0, state.transitionTimer - dt);
      if (state.transitionTimer === 0) {
        state.banner = null;
      }
    } else {
      state.stageTime += dt;
      if (state.stageTime >= state.stageDuration) {
        configureStage(state.stageNumber + 1, true);
      }
    }

    state.score += 8 * state.multiplier * dt;

    if (state.multiplier > 1) {
      state.multTimer -= dt;
      if (state.multTimer <= 0) {
        state.multiplier = Math.max(1, state.multiplier - 1);
        state.multTimer = state.multiplier > 1 ? MULT_DECAY_TIME * 0.65 : 0;
      }
    }

    const progress = clamp(state.stageTime / state.stageDuration, 0, 1);

    // Spawn 1 rare Energy Shield pod mid-sector if player doesn't already have one!
    if (
      !state.shieldSpawnedThisStage &&
      state.transitionTimer <= 0 &&
      progress >= 0.45 &&
      !state.player.hasShield
    ) {
      state.shieldSpawnedThisStage = true;
      spawnShieldPod();
    }

    if (state.transitionTimer <= 0.35) {
      state.waveTimer -= dt;
      if (state.waveTimer <= 0) {
        spawnNextWave();
        const speedFactor = clamp((state.scrollSpeed - 110) / 140, 0, 1);
        state.waveTimer = rand(1.38, 1.85) - speedFactor * 0.48;
      }

      if (state.biome === 'lava') {
        state.lavaTimer -= dt;
        if (state.lavaTimer <= 0) {
          spawnLavaGeyser(progress);
          state.lavaTimer = rand(1.9, 2.75) - progress * 0.55;
        }
      }
    }

    state.nodeTimer -= dt;
    if (state.nodeTimer <= 0) {
      state.nodeTimer = rand(2.1, 3.1);
      const { minY, maxY } = safeBounds(16);
      state.nodes.push({
        x: WORLD_W + 18,
        y: rand(minY, maxY),
        r: 5.5,
        phase: rand(0, Math.PI * 2),
        value: 50,
      });
    }

    for (let i = state.warnings.length - 1; i >= 0; i--) {
      const w = state.warnings[i];
      w.timer -= dt;
      if (w.timer <= 0) {
        state.hazards.push({
          type: 'dart',
          x: WORLD_W + 18,
          y: w.y,
          vx: -w.speed,
          vy: 0,
          r: 4.5,
          scored: false,
          grazed: false,
        });
        state.warnings.splice(i, 1);
      }
    }

    for (let i = state.lavaWarnings.length - 1; i >= 0; i--) {
      const lw = state.lavaWarnings[i];
      lw.timer -= dt;
      lw.x -= state.scrollSpeed * 0.25 * dt;
      if (Math.random() < 0.35) {
        spawnParticles(lw.x + rand(-8, 8), WORLD_H - LAVA_FLOOR_HEIGHT + 2, 1, {
          colors: ['#fbbf24', '#f97316', '#ef4444'],
          speedMin: 20,
          speedMax: 55,
          lifeMin: 0.14,
          lifeMax: 0.3,
          sizeMin: 1,
          sizeMax: 2,
          angleMin: -Math.PI * 0.85,
          angleMax: -Math.PI * 0.15,
          gravity: 120,
        });
      }
      if (lw.timer <= 0) {
        state.hazards.push({
          type: 'lavaball',
          x: lw.x,
          y: WORLD_H - LAVA_FLOOR_HEIGHT + 4,
          vx: -state.scrollSpeed * 0.32,
          vy: -lw.power,
          gravity: 270,
          r: 6.5,
          scored: false,
          grazed: false,
        });
        spawnParticles(lw.x, WORLD_H - LAVA_FLOOR_HEIGHT + 2, 10, {
          colors: ['#fbbf24', '#f97316', '#f43f5e'],
          speedMin: 40,
          speedMax: 120,
          lifeMin: 0.2,
          lifeMax: 0.45,
          sizeMin: 2,
          sizeMax: 3,
          angleMin: -Math.PI * 0.9,
          angleMax: -Math.PI * 0.1,
          gravity: 160,
        });
        state.lavaWarnings.splice(i, 1);
      }
    }

    const p = state.player;
    const immune = p.boostTimer > 0 || p.invulnTimer > 0;
    const { minY, maxY } = safeBounds(12);

    for (let i = state.hazards.length - 1; i >= 0; i--) {
      const h = state.hazards[i];
      h.x += h.vx * dt;

      if (h.type === 'asteroid') {
        h.y += h.vy * dt;
        h.rot += h.rotSpeed * dt;
        if (h.y < minY || h.y > maxY) {
          h.y = clamp(h.y, minY, maxY);
          h.vy *= -1;
        }
      } else if (h.type === 'drone') {
        h.phase += h.freq * dt;
        h.y = clamp(h.baseY + Math.sin(h.phase) * h.amp, minY, maxY);
      } else if (h.type === 'mine') {
        h.y += h.vy * dt;
        h.pulse += dt * 6;
        if (h.y < minY || h.y > maxY) {
          h.y = clamp(h.y, minY, maxY);
          h.vy *= -1;
        }
      } else if (h.type === 'tether') {
        h.y += h.vy * dt;
        h.angle += h.rotSpeed * dt;
        if (h.y < minY + 18 || h.y > maxY - 18) {
          h.y = clamp(h.y, minY + 18, maxY - 18);
          h.vy *= -1;
        }
      } else if (h.type === 'dart') {
        if (Math.random() < 0.45) {
          spawnParticles(h.x + 10, h.y, 1, {
            colors: state.biome === 'water' ? ['#67e8f9', '#bae6fd'] : ['#f43f5e', '#fbbf24'],
            speedMin: 15,
            speedMax: 45,
            lifeMin: 0.08,
            lifeMax: 0.16,
            sizeMin: 1,
            sizeMax: 2,
            angleMin: -0.2,
            angleMax: 0.2,
            drag: 1,
          });
        }
      } else if (h.type === 'lavaball') {
        h.vy += h.gravity * dt;
        h.y += h.vy * dt;
        if (Math.random() < 0.55) {
          spawnParticles(h.x + rand(-2, 2), h.y + rand(-2, 2), 1, {
            colors: ['#fbbf24', '#f97316', '#ef4444'],
            speedMin: 8,
            speedMax: 32,
            lifeMin: 0.12,
            lifeMax: 0.26,
            sizeMin: 1,
            sizeMax: 2,
            drag: 1.5,
          });
        }
        if (h.y > WORLD_H + 16) {
          state.hazards.splice(i, 1);
          continue;
        }
      }

      if (!h.scored && h.x < p.x - 16) {
        h.scored = true;
        state.wavesCleared += 1;
        state.score += 10 * state.multiplier;
      }

      // Collision + Close-Call GRAZE check
      if (!immune) {
        let hit = false;
        let grazed = false;

        if (h.type === 'tether') {
          const dx = Math.cos(h.angle) * h.halfLen;
          const dy = Math.sin(h.angle) * h.halfLen;
          const x1 = h.x - dx;
          const y1 = h.y - dy;
          const x2 = h.x + dx;
          const y2 = h.y + dy;
          const beamHitR = p.r + 2.5;
          const capHitR = p.r + h.r;
          const segSq = distToSegmentSq(p.x, p.y, x1, y1, x2, y2);
          hit =
            segSq < beamHitR * beamHitR ||
            (p.x - x1) ** 2 + (p.y - y1) ** 2 < capHitR * capHitR ||
            (p.x - x2) ** 2 + (p.y - y2) ** 2 < capHitR * capHitR;
          if (!hit && !h.grazed) {
            const gR = beamHitR + GRAZE_MARGIN;
            grazed = segSq < gR * gR;
          }
        } else if (h.type === 'dart') {
          hit = circleIntersectsRect(p.x, p.y, p.r, h.x - 10, h.y - 3, 20, 6);
          if (!hit && !h.grazed) {
            grazed = circleIntersectsRect(p.x, p.y, p.r + GRAZE_MARGIN, h.x - 10, h.y - 3, 20, 6);
          }
        } else {
          const distSq = (p.x - h.x) ** 2 + (p.y - h.y) ** 2;
          const hitR = p.r + h.r;
          hit = distSq < hitR * hitR;
          if (!hit && !h.grazed) {
            const gR = hitR + GRAZE_MARGIN;
            grazed = distSq < gR * gR;
          }
        }

        if (hit) {
          if (handlePlayerHit(0)) return;
          // If shield absorbed it, hazards array may have mutated; break safely for this tick
          break;
        } else if (grazed) {
          awardGraze(h);
        }
      }

      if (h.x < -64) {
        state.hazards.splice(i, 1);
      }
    }

    // Update Shield Pods
    for (let i = state.shields.length - 1; i >= 0; i--) {
      const sh = state.shields[i];
      sh.x -= state.scrollSpeed * 0.78 * dt;
      sh.phase += dt * 4.5;
      sh.y += Math.sin(sh.phase) * 18 * dt;
      if (state.biome === 'water') {
        sh.y = clamp(sh.y, state.topWall + 14, state.bottomWall - 14);
      }

      const dist = Math.hypot(p.x - sh.x, p.y - sh.y);
      if (dist < p.r + sh.r + 5) {
        p.hasShield = true;
        spawnParticles(sh.x, sh.y, 18, {
          colors: ['#4ade80', '#22d3ee', '#bae6fd', '#f8fafc'],
          speedMin: 35,
          speedMax: 125,
          lifeMin: 0.2,
          lifeMax: 0.45,
          sizeMin: 1,
          sizeMax: 3,
        });
        spawnPopup(sh.x, sh.y - 8, 'SHIELD UP!', '#4ade80');
        emit('shieldUp', { x: sh.x, y: sh.y });
        state.shields.splice(i, 1);
        continue;
      }

      if (sh.x < -24) {
        state.shields.splice(i, 1);
      }
    }

    // Update Signal Nodes
    for (let i = state.nodes.length - 1; i >= 0; i--) {
      const n = state.nodes[i];
      n.x -= state.scrollSpeed * dt;
      n.phase += dt * 5.6;
      if (state.biome === 'water') {
        n.y = clamp(n.y, state.topWall + 12, state.bottomWall - 12);
      }

      const dx = p.x - n.x;
      const dy = p.y - n.y;
      const dist = Math.hypot(dx, dy);
      const magnetRange = p.boostTimer > 0 ? BOOST_MAGNET_RADIUS : 28;
      if (dist > 0.1 && dist < magnetRange) {
        const pullSpeed = p.boostTimer > 0 ? 370 : 145;
        n.x += (dx / dist) * pullSpeed * dt;
        n.y += (dy / dist) * pullSpeed * dt;
      }

      if (dist < p.r + n.r + 3.5) {
        state.nodesCollected += 1;
        state.multiplier = Math.min(MULT_MAX, state.multiplier + 1);
        state.multTimer = MULT_DECAY_TIME;
        const pts = n.value * state.multiplier;
        state.score += pts;
        state.hitstop = Math.max(state.hitstop, 0.015);
        state.shakeTime = Math.max(state.shakeTime, 0.04);
        state.shakeMag = Math.max(state.shakeMag, 1.1);

        spawnParticles(n.x, n.y, 12, {
          colors: ['#fbbf24', '#4ade80', '#38bdf8', '#f8fafc'],
          speedMin: 35,
          speedMax: 120,
          lifeMin: 0.18,
          lifeMax: 0.42,
          sizeMin: 1,
          sizeMax: 2,
        });
        spawnPopup(n.x, n.y - 6, `+${pts}`, state.multiplier >= 4 ? '#4ade80' : '#fbbf24');
        emit('pickup', { x: n.x, y: n.y, pts, multiplier: state.multiplier });
        state.nodes.splice(i, 1);
        continue;
      }

      if (n.x < -20) {
        state.nodes.splice(i, 1);
      }
    }
  }

  function step(dt) {
    state.time += dt;

    if (state.flashAlpha > 0) {
      state.flashAlpha = Math.max(0, state.flashAlpha - dt * 2.6);
    }

    if (state.shakeTime > 0) {
      state.shakeTime = Math.max(0, state.shakeTime - dt);
      if (state.shakeTime === 0) state.shakeMag = 0;
    }

    if (state.mode === STATES.GAME_OVER) {
      if (state.hitstop > 0) {
        state.hitstop = Math.max(0, state.hitstop - dt);
        return;
      }
      updateParticlesAndPopups(dt);
      return;
    }

    if (state.hitstop > 0) {
      state.hitstop = Math.max(0, state.hitstop - dt);
      return;
    }

    if (state.mode === STATES.TITLE) {
      state.player.x = 92;
      state.player.y = WORLD_H * 0.5 + Math.sin(state.time * 2.6) * 10;
      state.player.tilt = Math.cos(state.time * 2.6) * 0.08;
      state.player.thrusterAcc += dt;
      if (state.player.thrusterAcc >= 0.05) {
        state.player.thrusterAcc = 0;
        spawnParticles(state.player.x - 10, state.player.y + rand(-1.5, 1.5), 1, {
          colors: ['#f97316', '#fbbf24'],
          speedMin: 40,
          speedMax: 75,
          lifeMin: 0.14,
          lifeMax: 0.25,
          sizeMin: 1,
          sizeMax: 2,
          angleMin: Math.PI - 0.25,
          angleMax: Math.PI + 0.25,
          drag: 1.5,
        });
      }
      updateParticlesAndPopups(dt);
      return;
    }

    if (state.mode !== STATES.PLAYING) {
      return;
    }

    const alive = updatePlayer(dt);
    if (!alive) return;
    updateWorld(dt);
    updateParticlesAndPopups(dt);
  }

  return {
    state,
    startRun,
    pause,
    resume,
    togglePause,
    triggerBoost,
    clearDirectionalInputs,
    step,
  };
}
