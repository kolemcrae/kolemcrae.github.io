/**
 * SIGNAL RUNNER — Procedural 16-Bit Multi-Biome Pixel-Art Renderer
 * Zero external image assets: all sprites & biome backdrops are procedural.
 * Biomes: DEEP ORBIT (Space) -> ABYSSAL TRENCH (Underwater) -> MAGMA CRUST (Lava)
 */

import {
  WORLD_W,
  WORLD_H,
  HUD_H,
  STATES,
  STAGES,
  BOOST_COOLDOWN,
  MULT_DECAY_TIME,
  getPilotRank,
} from './engine.js';

export const MUTE_BTN_RECT = Object.freeze({
  x: WORLD_W - 56,
  y: 5,
  w: 48,
  h: 14,
});

export const PHASE_BTN_RECT = Object.freeze({
  x: WORLD_W - 70,
  y: WORLD_H - 28,
  w: 62,
  h: 20,
});

const PALETTE = {
  '.': null,
  w: '#f1f5f9',
  s: '#94a3b8',
  d: '#475569',
  o: '#f97316',
  a: '#fb923c',
  y: '#fbbf24',
  c: '#38bdf8',
  b: '#bae6fd',
  k: '#0f172a',
  r: '#f43f5e',
  m: '#fb7185',
  p: '#a855f7',
  v: '#6d28d9',
  g: '#4ade80',
  e: '#1e293b',
  f: '#334155',
  h: '#64748b',
  t: '#14b8a6',
  q: '#22d3ee',
  u: '#0f766e',
  z: '#dc2626',
};

function bakeSprite(rows, colorMap = PALETTE, scale = 1) {
  const h = rows.length;
  const w = rows[0].length;
  const c = document.createElement('canvas');
  c.width = w * scale;
  c.height = h * scale;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;

  for (let y = 0; y < h; y++) {
    const row = rows[y];
    for (let x = 0; x < w; x++) {
      const ch = row[x];
      const fill = colorMap[ch];
      if (!fill) continue;
      g.fillStyle = fill;
      g.fillRect(x * scale, y * scale, scale, scale);
    }
  }
  return c;
}

const ROCKET_ROWS = [
  '....oo............',
  '...ooo............',
  '....oowwwwww......',
  '.....wwwwwwwoo....',
  '....swwkcbwwwoo...',
  '...sswwkkcwwwwoo..',
  '...sswwkkcwwwwoo..',
  '....swwkcbwwwoo...',
  '.....wwwwwwwoo....',
  '....oowwwwww......',
  '...ooo............',
  '....oo............',
];

const ROCKET_PHASE_MAP = {
  ...PALETTE,
  w: '#bae6fd',
  s: '#38bdf8',
  o: '#fbbf24',
  c: '#ffffff',
  b: '#ffffff',
};

const ASTEROID_SM = [
  '...hhhh....',
  '..hffffh...',
  '.hfefeffh..',
  'hfeffffefh.',
  'hffffffefh.',
  'hfefeffefh.',
  'hffeffeffh.',
  '.hfeffffh..',
  '..hffffh...',
  '...eeee....',
];

const ASTEROID_MD = [
  '.....hhhhh......',
  '...hhfffffh.....',
  '..hfffeffffh....',
  '.hffeeefffffh...',
  '.hfffeffffffhh..',
  'hffffffffeffefh.',
  'hfffeffffeefefh.',
  'hffeeeffffffefh.',
  'hfffefffffffffh.',
  'hfffffffefffffh.',
  '.hfffffeeefffh..',
  '.hfeffffeffffh..',
  '..hfffffffffh...',
  '...hhfffeffh....',
  '.....eeeeee.....',
];

const ASTEROID_LG = [
  '.......hhhhhhh........',
  '.....hhfffffffhh......',
  '...hhfffefffffffh.....',
  '..hfffeeeefffffffh....',
  '.hfffffeeeffffffffh...',
  '.hffffffffffffefffhh..',
  'hfffffffefffffeeefffh.',
  'hfffefffeefffffeefffh.',
  'hffeeeffffffffffffffh.',
  'hffeeefffffffefeffefh.',
  'hfffefffffffeeeffeefh.',
  'hffffffffffffeffffffh.',
  'hfffffffefffffffffffh.',
  'hfffefffeefffffeffffh.',
  '.hffeeefffffffeeefffh.',
  '.hfffefffffffffeeffh..',
  '..hfffffeffffffffffh..',
  '...hfffeeeffffffffh...',
  '....hhffefffffffhh....',
  '......hhffffffhh......',
  '........eeeeee........',
];

const WATER_ROCK_MAP = {
  ...PALETTE,
  h: '#2dd4bf',
  f: '#115e59',
  e: '#042f2e',
};

const LAVA_ROCK_MAP = {
  ...PALETTE,
  h: '#fb923c',
  f: '#451a03',
  e: '#f97316',
};

const DRONE_ROWS = [
  '....pppppp....',
  '..ppvvvvvvpp..',
  '.pvccccccccvp.',
  'pvcrrrmmrrrcvp',
  'pvcrrwwwrrrcvp',
  'pvcrrrmmrrrcvp',
  '.pvccccccccvp.',
  '..ppvvvvvvpp..',
  '....p....p....',
];

const JELLY_ROWS = [
  '....qqqqqq....',
  '..qqttttttqq..',
  '.qtbwwwwwwbtq.',
  'qtbbqqqqqqbbtq',
  'qttttttttttttq',
  '..q..t..t..q..',
  '.q..t....t..q.',
  '..q..t..t..q..',
];

const MINE_ROWS = [
  '......r......',
  '......d......',
  '..r..ddd..r..',
  '...ddvvvdd...',
  '..dvvrrrdd...',
  '..dvrmymrvd..',
  'rddvrywyvrdrr',
  '..dvrmymrvd..',
  '..dvvrrrdd...',
  '...ddvvvdd...',
  '..r..ddd..r..',
  '......d......',
  '......r......',
];

const DART_ROWS = [
  '..........rrro....',
  '......rrrrrrroo...',
  '..rrrmmwwwwrrrooy.',
  'rrmmmwwcccwwwrryyy',
  '..rrrmmwwwwrrrooy.',
  '......rrrrrrroo...',
  '..........rrro....',
];

const TORPEDO_MAP = {
  ...PALETTE,
  r: '#0284c7',
  m: '#38bdf8',
  o: '#f43f5e',
  y: '#bae6fd',
  c: '#fbbf24',
};

const LAVABALL_ROWS = [
  '....yyyy....',
  '..yyoooyyy..',
  '.yooowwoooz.',
  'yoowwwwwwooz',
  'yooowwwwoooz',
  'yooooooooyzz',
  '.yooooyyozz.',
  '..zooooooz..',
  '...zzzzzz...',
];

const NODE_A = [
  '.....y.....',
  '....ywy....',
  '...yywyy...',
  '..yygwgry..',
  '.yyggwggyy.',
  'ywwggwggwwy',
  '.yyggwggyy.',
  '..yygwgyy..',
  '...yywyy...',
  '....ywy....',
  '.....y.....',
];

const NODE_B = [
  '.....g.....',
  '....gyg....',
  '...gwwwg...',
  '..gywwwyg..',
  '.gyywwwyyg.',
  'gwywwwwwywg',
  '.gyywwwyyg.',
  '..gywwwyg..',
  '...gwwwg...',
  '....gyg....',
  '.....g.....',
];

// Rare 1-Hit Energy Shield Pickup Pod
const SHIELD_POD_ROWS = [
  '....ggggg....',
  '..ggqqqqqgg..',
  '.gqbbwwwbbqg.',
  '.gqbgggggbqg.',
  'gqbgqwwwqgbgq',
  'gqbgqwgwqgbgq',
  'gqbgqwwwqgbgq',
  'gqbgqggwqgbgq',
  '.gqbgggggbqg.',
  '.gqbbwwwbbqg.',
  '..ggqqqqqgg..',
  '....ggggg....',
];

export function createRenderer() {
  const sprites = {
    rocket: bakeSprite(ROCKET_ROWS),
    rocketPhase: bakeSprite(ROCKET_ROWS, ROCKET_PHASE_MAP),
    asteroids: {
      space: [bakeSprite(ASTEROID_SM), bakeSprite(ASTEROID_MD), bakeSprite(ASTEROID_LG)],
      water: [
        bakeSprite(ASTEROID_SM, WATER_ROCK_MAP),
        bakeSprite(ASTEROID_MD, WATER_ROCK_MAP),
        bakeSprite(ASTEROID_LG, WATER_ROCK_MAP),
      ],
      lava: [
        bakeSprite(ASTEROID_SM, LAVA_ROCK_MAP),
        bakeSprite(ASTEROID_MD, LAVA_ROCK_MAP),
        bakeSprite(ASTEROID_LG, LAVA_ROCK_MAP),
      ],
    },
    drone: bakeSprite(DRONE_ROWS),
    jelly: bakeSprite(JELLY_ROWS),
    mine: bakeSprite(MINE_ROWS),
    dart: bakeSprite(DART_ROWS),
    torpedo: bakeSprite(DART_ROWS, TORPEDO_MAP),
    lavaball: bakeSprite(LAVABALL_ROWS),
    nodeA: bakeSprite(NODE_A),
    nodeB: bakeSprite(NODE_B),
    shieldPod: bakeSprite(SHIELD_POD_ROWS),
  };

  const backdropSpecs = [];
  const starColors = ['#e2e8f0', '#38bdf8', '#fbbf24', '#94a3b8', '#fb923c'];
  for (let i = 0; i < 64; i++) {
    const layer = i < 34 ? 0 : i < 54 ? 1 : 2;
    backdropSpecs.push({
      x: Math.random() * WORLD_W,
      y: HUD_H + Math.random() * (WORLD_H - HUD_H),
      layer,
      speed: layer === 0 ? 14 : layer === 1 ? 34 : 68,
      riseSpeed: 12 + layer * 16 + Math.random() * 14,
      size: layer === 2 ? 2 : 1,
      color: starColors[i % starColors.length],
      phase: Math.random() * Math.PI * 2,
    });
  }

  function drawSpaceBackdrop(ctx, state) {
    ctx.fillStyle = '#070b18';
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.055)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    const scrollGridX = -((state.time * 22) % 48);
    for (let x = scrollGridX; x < WORLD_W; x += 48) {
      const gx = Math.round(x) + 0.5;
      ctx.moveTo(gx, HUD_H);
      ctx.lineTo(gx, WORLD_H);
    }
    for (let y = 54; y < WORLD_H; y += 54) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(WORLD_W, y + 0.5);
    }
    ctx.stroke();

    ctx.strokeStyle =
      state.multiplier >= 4 ? 'rgba(74, 222, 128, 0.13)' : 'rgba(249, 115, 22, 0.11)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    const waveFreq = 0.022 + Math.min(state.multiplier - 1, 7) * 0.002;
    const waveAmp = 18 + Math.min(state.multiplier - 1, 7) * 3;
    for (let x = 0; x <= WORLD_W; x += 8) {
      const y = WORLD_H * 0.52 + Math.sin(x * waveFreq + state.time * 2.4) * waveAmp;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    const speedFactor = state.mode === STATES.PLAYING ? state.scrollSpeed / 108 : 0.45;
    for (const s of backdropSpecs) {
      const sx = (((s.x - state.time * s.speed * speedFactor) % WORLD_W) + WORLD_W) % WORLD_W;
      const alpha = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(state.time * 3 + s.phase));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.color;
      ctx.fillRect(Math.round(sx), Math.round(s.y), s.size, s.size);
    }
    ctx.globalAlpha = 1;
  }

  function drawWaterBackdrop(ctx, state) {
    const grad = ctx.createLinearGradient(0, HUD_H, 0, WORLD_H);
    grad.addColorStop(0, '#062c43');
    grad.addColorStop(0.5, '#051f33');
    grad.addColorStop(1, '#03111d');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);

    ctx.fillStyle = 'rgba(103, 232, 249, 0.05)';
    for (let i = 0; i < 6; i++) {
      const rx =
        ((((i * 110 - state.time * 18) % (WORLD_W + 90)) + (WORLD_W + 90)) % (WORLD_W + 90)) - 45;
      ctx.beginPath();
      ctx.moveTo(rx, HUD_H);
      ctx.lineTo(rx + 28, HUD_H);
      ctx.lineTo(rx - 26, WORLD_H);
      ctx.lineTo(rx - 52, WORLD_H);
      ctx.closePath();
      ctx.fill();
    }

    ctx.fillStyle = 'rgba(13, 61, 86, 0.42)';
    const ridgeOffset = (state.time * 24) % 80;
    ctx.beginPath();
    ctx.moveTo(0, WORLD_H);
    for (let x = -80; x <= WORLD_W + 80; x += 40) {
      const wx = x - ridgeOffset;
      const h = 44 + Math.sin((x + ridgeOffset) * 0.04) * 18 + Math.cos(x * 0.09) * 10;
      ctx.lineTo(wx, WORLD_H - h);
    }
    ctx.lineTo(WORLD_W, WORLD_H);
    ctx.closePath();
    ctx.fill();

    const speedFactor = state.scrollSpeed / 112;
    for (const s of backdropSpecs) {
      const bx =
        (((s.x - state.time * s.speed * 0.45 * speedFactor) % WORLD_W) + WORLD_W) % WORLD_W +
        Math.sin(state.time * 2.5 + s.phase) * 3;
      const span = WORLD_H - HUD_H;
      const by =
        HUD_H + ((((s.y - HUD_H) - state.time * s.riseSpeed) % span) + span) % span;
      ctx.globalAlpha = s.layer === 2 ? 0.55 : 0.3;
      ctx.strokeStyle = '#67e8f9';
      ctx.fillStyle = '#bae6fd';
      if (s.layer === 2) {
        ctx.strokeRect(Math.round(bx), Math.round(by), 3, 3);
      } else {
        ctx.fillRect(Math.round(bx), Math.round(by), s.size, s.size);
      }
    }
    ctx.globalAlpha = 1;
  }

  function drawLavaBackdrop(ctx, state) {
    const grad = ctx.createLinearGradient(0, HUD_H, 0, WORLD_H);
    grad.addColorStop(0, '#14050a');
    grad.addColorStop(0.55, '#26090d');
    grad.addColorStop(1, '#451208');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);

    const overdrive = Math.max(0, (state.scrollSpeed - 145) / 110);
    if (overdrive > 0.05) {
      ctx.fillStyle = `rgba(251, 146, 60, ${(0.08 + overdrive * 0.14).toFixed(2)})`;
      for (let i = 0; i < 14; i++) {
        const lx =
          ((((i * 97 - state.time * state.scrollSpeed * 2.2) % (WORLD_W + 60)) + (WORLD_W + 60)) %
            (WORLD_W + 60)) -
          30;
        const ly = HUD_H + 14 + ((i * 37) % (WORLD_H - HUD_H - 46));
        ctx.fillRect(Math.round(lx), Math.round(ly), 14 + Math.round(overdrive * 24), 1);
      }
    }

    ctx.fillStyle = '#1f080b';
    const ridgeOffset = (state.time * 42) % 96;
    ctx.beginPath();
    ctx.moveTo(0, WORLD_H);
    for (let x = -96; x <= WORLD_W + 96; x += 32) {
      const wx = x - ridgeOffset;
      const peak = 52 + Math.abs(Math.sin(x * 0.06)) * 34;
      ctx.lineTo(wx, WORLD_H - peak);
    }
    ctx.lineTo(WORLD_W, WORLD_H);
    ctx.closePath();
    ctx.fill();

    for (const s of backdropSpecs) {
      const ex = (((s.x - state.time * s.speed * 0.8) % WORLD_W) + WORLD_W) % WORLD_W;
      const span = WORLD_H - HUD_H;
      const ey =
        HUD_H + ((((s.y - HUD_H) - state.time * s.riseSpeed * 1.15) % span) + span) % span;
      ctx.globalAlpha = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(state.time * 5 + s.phase));
      ctx.fillStyle = s.layer === 2 ? '#fbbf24' : s.layer === 1 ? '#f97316' : '#ef4444';
      ctx.fillRect(Math.round(ex), Math.round(ey), s.size, s.size);
    }
    ctx.globalAlpha = 1;
  }

  function drawBackground(ctx, state) {
    if (state.biome === 'water') {
      drawWaterBackdrop(ctx, state);
    } else if (state.biome === 'lava') {
      drawLavaBackdrop(ctx, state);
    } else {
      drawSpaceBackdrop(ctx, state);
    }
  }

  function drawBiomeTerrain(ctx, state) {
    if (state.topWall > HUD_H + 1 || state.bottomWall < WORLD_H - 1) {
      const stepW = 16;
      const scroll = (state.time * state.scrollSpeed) % stepW;
      const topY = Math.round(state.topWall);
      const botY = Math.round(state.bottomWall);

      if (topY > HUD_H + 1) {
        ctx.fillStyle = '#06202e';
        ctx.fillRect(0, HUD_H, WORLD_W, topY - HUD_H);

        for (let x = -stepW; x < WORLD_W + stepW; x += stepW) {
          const sx = Math.round(x - scroll);
          const jag = Math.round(
            Math.sin((x + Math.floor((state.time * state.scrollSpeed) / stepW) * stepW) * 0.17) * 4
          );
          ctx.fillStyle = '#0c3b4f';
          ctx.fillRect(sx, topY - 7 + jag, stepW, 6);
          ctx.fillStyle = '#22d3ee';
          ctx.fillRect(sx, topY - 2 + jag, stepW, 2);
        }
      }

      if (botY < WORLD_H - 1) {
        ctx.fillStyle = '#06202e';
        ctx.fillRect(0, botY, WORLD_W, WORLD_H - botY);

        for (let x = -stepW; x < WORLD_W + stepW; x += stepW) {
          const sx = Math.round(x - scroll);
          const jag = Math.round(
            Math.cos((x + Math.floor((state.time * state.scrollSpeed) / stepW) * stepW) * 0.19) * 4
          );
          ctx.fillStyle = '#0c3b4f';
          ctx.fillRect(sx, botY + 1 + jag, stepW, 6);
          ctx.fillStyle = '#22d3ee';
          ctx.fillRect(sx, botY + jag, stepW, 2);
        }
      }
    }

    if (state.lavaLevel > 1) {
      const lavaTop = Math.round(WORLD_H - state.lavaLevel);

      const glow = ctx.createLinearGradient(0, lavaTop - 16, 0, lavaTop);
      glow.addColorStop(0, 'rgba(249, 115, 22, 0)');
      glow.addColorStop(1, 'rgba(249, 115, 22, 0.34)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, lavaTop - 16, WORLD_W, 16);

      ctx.fillStyle = '#991b1b';
      ctx.fillRect(0, lavaTop + 4, WORLD_W, WORLD_H - lavaTop);
      ctx.fillStyle = '#ea580c';
      ctx.fillRect(0, lavaTop + 2, WORLD_W, 5);

      for (let x = 0; x < WORLD_W; x += 8) {
        const wave = Math.round(Math.sin(x * 0.08 + state.time * 7.5) * 2);
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(x, lavaTop + wave, 8, 2);
        ctx.fillStyle = '#f97316';
        ctx.fillRect(x, lavaTop + wave + 2, 8, 3);
      }

      for (const lw of state.lavaWarnings) {
        const blink = Math.floor(state.time * 20) % 2 === 0;
        const lx = Math.round(lw.x);
        ctx.fillStyle = blink ? '#fef08a' : '#f97316';
        ctx.fillRect(lx - 10, lavaTop - 3, 20, 5);

        ctx.fillStyle = blink ? '#f43f5e' : '#fbbf24';
        ctx.fillRect(lx - 6, lavaTop - 16, 12, 11);
        ctx.fillStyle = '#14050a';
        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('▲', lx, lavaTop - 10);
      }
    }
  }

  function drawHazards(ctx, state) {
    const rockSet = sprites.asteroids[state.biome] || sprites.asteroids.space;

    for (const h of state.hazards) {
      if (h.type === 'asteroid') {
        const spr = rockSet[h.variant] || rockSet[1];
        ctx.save();
        ctx.translate(Math.round(h.x), Math.round(h.y));
        ctx.rotate(h.rot);
        ctx.drawImage(spr, -Math.floor(spr.width * 0.5), -Math.floor(spr.height * 0.5));
        ctx.restore();
      } else if (h.type === 'drone') {
        const spr = state.biome === 'water' ? sprites.jelly : sprites.drone;
        ctx.drawImage(
          spr,
          Math.round(h.x - spr.width * 0.5),
          Math.round(h.y - spr.height * 0.5)
        );
        if (Math.floor(state.time * 16) % 2 === 0) {
          ctx.fillStyle = state.biome === 'water' ? '#67e8f9' : '#38bdf8';
          ctx.fillRect(Math.round(h.x + 7), Math.round(h.y - 1), 3, 2);
        }
      } else if (h.type === 'mine') {
        const spr = sprites.mine;
        const pulse = 0.5 + 0.5 * Math.sin(h.pulse);
        ctx.strokeStyle = `rgba(244, 63, 94, ${(0.22 + pulse * 0.35).toFixed(2)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(Math.round(h.x), Math.round(h.y), 9 + pulse * 2.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.drawImage(
          spr,
          Math.round(h.x - spr.width * 0.5),
          Math.round(h.y - spr.height * 0.5)
        );
      } else if (h.type === 'tether') {
        const dx = Math.cos(h.angle) * h.halfLen;
        const dy = Math.sin(h.angle) * h.halfLen;
        const x1 = Math.round(h.x - dx);
        const y1 = Math.round(h.y - dy);
        const x2 = Math.round(h.x + dx);
        const y2 = Math.round(h.y + dy);

        ctx.strokeStyle = 'rgba(244, 63, 94, 0.45)';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        ctx.strokeStyle = Math.floor(state.time * 24) % 2 === 0 ? '#fbbf24' : '#f43f5e';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        for (const [cx, cy] of [
          [x1, y1],
          [x2, y2],
        ]) {
          ctx.fillStyle = '#334155';
          ctx.fillRect(cx - 4, cy - 4, 8, 8);
          ctx.fillStyle = '#a855f7';
          ctx.fillRect(cx - 3, cy - 3, 6, 6);
          ctx.fillStyle = '#fbbf24';
          ctx.fillRect(cx - 1, cy - 1, 2, 2);
        }
      } else if (h.type === 'dart') {
        const spr = state.biome === 'water' ? sprites.torpedo : sprites.dart;
        ctx.drawImage(
          spr,
          Math.round(h.x - spr.width * 0.5),
          Math.round(h.y - spr.height * 0.5)
        );
      } else if (h.type === 'lavaball') {
        const spr = sprites.lavaball;
        ctx.save();
        ctx.translate(Math.round(h.x), Math.round(h.y));
        ctx.fillStyle = 'rgba(251, 146, 60, 0.35)';
        ctx.beginPath();
        ctx.arc(0, 0, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.drawImage(spr, -Math.floor(spr.width * 0.5), -Math.floor(spr.height * 0.5));
        ctx.restore();
      }
    }
  }

  function drawWarnings(ctx, state) {
    for (const w of state.warnings) {
      const blink = Math.floor(state.time * 18) % 2 === 0;
      const y = Math.round(w.y);

      ctx.strokeStyle = blink ? 'rgba(244, 63, 94, 0.35)' : 'rgba(244, 63, 94, 0.12)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.moveTo(WORLD_W - 22, y + 0.5);
      ctx.lineTo(20, y + 0.5);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = blink ? '#f43f5e' : '#fbbf24';
      ctx.fillRect(WORLD_W - 20, y - 6, 14, 12);
      ctx.fillStyle = '#070b18';
      ctx.font = 'bold 9px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('!', WORLD_W - 13, y + 0.5);
    }
  }

  function drawNodesAndShields(ctx, state) {
    const p = state.player;
    const frameB = Math.floor(state.time * 7) % 2 === 1;

    for (const n of state.nodes) {
      const nx = Math.round(n.x);
      const ny = Math.round(n.y);

      if (p.boostTimer > 0 && p.alive) {
        const dist = Math.hypot(p.x - n.x, p.y - n.y);
        if (dist < 100) {
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(Math.round(p.x), Math.round(p.y));
          ctx.lineTo(nx, ny);
          ctx.stroke();
        }
      }

      const pulse = 0.5 + 0.5 * Math.sin(n.phase);
      ctx.strokeStyle = `rgba(251, 191, 36, ${(0.18 + pulse * 0.25).toFixed(2)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(nx, ny, 7 + pulse * 2, 0, Math.PI * 2);
      ctx.stroke();

      const spr = frameB ? sprites.nodeB : sprites.nodeA;
      ctx.drawImage(spr, nx - Math.floor(spr.width * 0.5), ny - Math.floor(spr.height * 0.5));
    }

    // Rare 1-Hit Energy Shield Pods
    for (const sh of state.shields) {
      const sx = Math.round(sh.x);
      const sy = Math.round(sh.y);
      const pulse = 0.5 + 0.5 * Math.sin(sh.phase * 1.4);

      ctx.strokeStyle = `rgba(74, 222, 128, ${(0.35 + pulse * 0.4).toFixed(2)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(sx, sy, 9 + pulse * 3, 0, Math.PI * 2);
      ctx.stroke();

      const spr = sprites.shieldPod;
      ctx.drawImage(spr, sx - Math.floor(spr.width * 0.5), sy - Math.floor(spr.height * 0.5));
    }
  }

  function drawPlayer(ctx, state) {
    const p = state.player;

    if (state.boostRing > 0) {
      const rad = 8 + state.boostRing * 48;
      ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - state.boostRing).toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(Math.round(p.x), Math.round(p.y), rad, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (state.shieldRing > 0) {
      const rad = 10 + state.shieldRing * 62;
      ctx.strokeStyle = `rgba(74, 222, 128, ${(1 - state.shieldRing).toFixed(2)})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(Math.round(p.x), Math.round(p.y), rad, 0, Math.PI * 2);
      ctx.stroke();
    }

    for (const t of p.trail) {
      const alpha = (t.life / t.maxLife) * 0.5;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(Math.round(t.x), Math.round(t.y));
      ctx.rotate(t.tilt);
      ctx.drawImage(
        sprites.rocketPhase,
        -Math.floor(sprites.rocketPhase.width * 0.5),
        -Math.floor(sprites.rocketPhase.height * 0.5)
      );
      ctx.restore();
    }

    if (!p.alive && state.mode !== STATES.TITLE) return;

    // Brief flicker during post-shield mercy invulnerability
    if (p.invulnTimer > 0 && Math.floor(state.time * 24) % 2 === 0) {
      return;
    }

    ctx.save();
    ctx.translate(Math.round(p.x), Math.round(p.y));
    ctx.rotate(p.tilt);

    const boosting = p.boostTimer > 0;
    const flicker = Math.floor(state.time * 30) % 3;

    const flameLen = (boosting ? 10 : 5) + flicker * 2;
    const isWaterProp = state.biome === 'water' && !boosting;
    ctx.fillStyle = boosting ? '#38bdf8' : isWaterProp ? '#22d3ee' : '#f97316';
    ctx.fillRect(-9 - flameLen, -2, flameLen, 4);
    ctx.fillStyle = boosting ? '#ffffff' : isWaterProp ? '#e0f2fe' : '#fbbf24';
    ctx.fillRect(-9 - Math.max(2, flameLen - 3), -1, Math.max(2, flameLen - 3), 2);

    const spr = boosting ? sprites.rocketPhase : sprites.rocket;
    ctx.drawImage(spr, -Math.floor(spr.width * 0.5), -Math.floor(spr.height * 0.5));

    // Active 1-Hit Energy Shield Halo
    if (p.hasShield) {
      const pulse = 0.55 + 0.3 * Math.sin(state.time * 6);
      ctx.strokeStyle = `rgba(74, 222, 128, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.arc(1, 0, 13.5, state.time * 2.5, state.time * 2.5 + Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (boosting) {
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.85)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(1, 0, 12, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawParticlesAndPopups(ctx, state) {
    for (const pt of state.particles) {
      const alpha = Math.max(0, pt.life / pt.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = pt.color;
      ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
    }
    ctx.globalAlpha = 1;

    ctx.font = 'bold 8.5px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const pop of state.popups) {
      const alpha = Math.min(1, (pop.life / pop.maxLife) * 1.4);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#070b18';
      ctx.fillText(pop.text, Math.round(pop.x) + 1, Math.round(pop.y) + 1);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, Math.round(pop.x), Math.round(pop.y));
    }
    ctx.globalAlpha = 1;
  }

  function drawStageBanner(ctx, state) {
    if (state.mode !== STATES.PLAYING || !state.banner || state.transitionTimer <= 0) return;

    const b = state.banner;
    const alpha = Math.min(1, state.transitionTimer * 2.1);
    ctx.save();
    ctx.globalAlpha = alpha;

    const hasBonus = b.bonus > 0;
    const bw = 304;
    const bh = hasBonus ? 70 : 48;
    const bx = Math.round((WORLD_W - bw) * 0.5);
    const by = 40;

    ctx.fillStyle = 'rgba(5, 8, 20, 0.9)';
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = hasBonus ? '#4ade80' : b.accent;
    ctx.lineWidth = 1;
    ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = hasBonus ? '#4ade80' : b.accent;
    ctx.font = 'bold 11px monospace';
    ctx.fillText(b.headline, WORLD_W * 0.5, by + 16);

    ctx.fillStyle = hasBonus ? b.accent : '#e2e8f0';
    ctx.font = 'bold 9px monospace';
    ctx.fillText(b.sector, WORLD_W * 0.5, by + 33);

    if (hasBonus) {
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '8.5px monospace';
      ctx.fillText(`${b.subtitle}  (+${b.bonus} BONUS)`, WORLD_W * 0.5, by + 51);
    }

    ctx.restore();
  }

  function drawTouchPhaseButton(ctx, state, showTouchControls) {
    if (!showTouchControls || state.mode !== STATES.PLAYING) return;

    const b = PHASE_BTN_RECT;
    const readyRatio = 1 - Math.min(1, state.player.boostCooldown / BOOST_COOLDOWN);
    const ready = readyRatio >= 1;
    const active = state.player.boostTimer > 0;

    ctx.save();
    ctx.fillStyle = active
      ? 'rgba(251, 191, 36, 0.35)'
      : ready
        ? 'rgba(56, 189, 248, 0.25)'
        : 'rgba(15, 23, 42, 0.65)';
    ctx.fillRect(b.x, b.y, b.w, b.h);

    // Recharge fill bar along bottom of pill
    ctx.fillStyle = active ? '#fbbf24' : ready ? '#38bdf8' : '#475569';
    ctx.fillRect(b.x + 1, b.y + b.h - 3, Math.round((b.w - 2) * (active ? 1 : readyRatio)), 2);

    ctx.strokeStyle = active ? '#fbbf24' : ready ? '#38bdf8' : 'rgba(148, 163, 184, 0.4)';
    ctx.lineWidth = 1;
    ctx.strokeRect(b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1);

    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = active ? '#fef08a' : ready ? '#e0f2fe' : '#94a3b8';
    ctx.fillText(active ? 'PHASING' : 'PHASE', b.x + b.w * 0.5, b.y + b.h * 0.5 - 1);
    ctx.restore();
  }

  function drawHud(ctx, state, isMuted) {
    ctx.fillStyle = 'rgba(7, 11, 24, 0.84)';
    ctx.fillRect(0, 0, WORLD_W, HUD_H);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.24)';
    ctx.fillRect(0, HUD_H - 1, WORLD_W, 1);

    ctx.font = 'bold 10px monospace';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('SIG', 8, 12);
    ctx.fillStyle = '#f1f5f9';
    ctx.fillText(String(Math.floor(state.score)).padStart(6, '0'), 28, 12);

    const multActive = state.multiplier > 1;
    ctx.fillStyle = multActive ? '#fbbf24' : '#64748b';
    ctx.fillText(`x${state.multiplier}`, 75, 12);
    if (multActive) {
      const ratio = Math.max(0, Math.min(1, state.multTimer / MULT_DECAY_TIME));
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(92, 10, 24, 4);
      ctx.fillStyle = state.multiplier >= 5 ? '#4ade80' : '#fbbf24';
      ctx.fillRect(92, 10, Math.round(24 * ratio), 4);
    }

    const boostReady = 1 - Math.min(1, state.player.boostCooldown / BOOST_COOLDOWN);
    const boostActive = state.player.boostTimer > 0;
    ctx.fillStyle = boostActive ? '#fbbf24' : boostReady >= 1 ? '#38bdf8' : '#64748b';
    ctx.font = 'bold 8.5px monospace';
    ctx.fillText('PHASE', 124, 12);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(156, 9, 32, 6);
    ctx.fillStyle = boostActive ? '#fbbf24' : boostReady >= 1 ? '#38bdf8' : '#475569';
    ctx.fillRect(156, 9, Math.round(32 * (boostActive ? 1 : boostReady)), 6);

    // Shield status dot right next to PHASE bar
    if (state.player.hasShield) {
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(192, 9, 6, 6);
    }

    // Current Level + Progress bar
    const stageDef = STAGES[state.stageIndex] || STAGES[0];
    const stageRatio = Math.max(0, Math.min(1, state.stageTime / Math.max(1, state.stageDuration)));
    ctx.fillStyle = stageDef.accent;
    ctx.font = 'bold 8.5px monospace';
    ctx.fillText(`L${state.stageNumber} ${stageDef.shortName}`, 206, 12);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(256, 9, 44, 6);
    ctx.fillStyle = stageDef.accent;
    ctx.fillRect(256, 9, Math.round(44 * stageRatio), 6);

    // High Score
    ctx.textAlign = 'right';
    ctx.font = 'bold 10px monospace';
    ctx.fillStyle = '#64748b';
    ctx.fillText('HI', WORLD_W - 108, 12);
    ctx.fillStyle = state.newHighScore ? '#4ade80' : '#cbd5e1';
    ctx.fillText(String(state.highScore).padStart(6, '0'), WORLD_W - 64, 12);

    const b = MUTE_BTN_RECT;
    ctx.fillStyle = isMuted ? 'rgba(244, 63, 94, 0.16)' : 'rgba(56, 189, 248, 0.14)';
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.strokeStyle = isMuted ? 'rgba(244, 63, 94, 0.55)' : 'rgba(56, 189, 248, 0.45)';
    ctx.lineWidth = 1;
    ctx.strokeRect(b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1);

    ctx.textAlign = 'center';
    ctx.font = 'bold 8px monospace';
    ctx.fillStyle = isMuted ? '#fb7185' : '#38bdf8';
    ctx.fillText(isMuted ? 'SFX:OFF' : 'SFX:ON', b.x + b.w * 0.5, b.y + b.h * 0.5 + 0.5);
  }

  function drawCard(ctx, title, accent, subtitle, lines, cta, rankLine = null) {
    ctx.fillStyle = 'rgba(5, 8, 20, 0.72)';
    ctx.fillRect(0, HUD_H, WORLD_W, WORLD_H - HUD_H);

    const cardW = 342;
    const cardH = rankLine ? 168 : 144;
    const cx = Math.round((WORLD_W - cardW) * 0.5);
    const cy = Math.round((WORLD_H - cardH) * 0.5 + 8);

    ctx.fillStyle = 'rgba(10, 17, 38, 0.95)';
    ctx.fillRect(cx, cy, cardW, cardH);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1;
    ctx.strokeRect(cx + 0.5, cy + 0.5, cardW - 1, cardH - 1);

    ctx.fillStyle = accent;
    ctx.fillRect(cx, cy, 6, 2);
    ctx.fillRect(cx, cy, 2, 6);
    ctx.fillRect(cx + cardW - 6, cy, 6, 2);
    ctx.fillRect(cx + cardW - 2, cy, 2, 6);
    ctx.fillRect(cx, cy + cardH - 2, 6, 2);
    ctx.fillRect(cx, cy + cardH - 6, 2, 6);
    ctx.fillRect(cx + cardW - 6, cy + cardH - 2, 6, 2);
    ctx.fillRect(cx + cardW - 2, cy + cardH - 6, 2, 6);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = accent;
    ctx.font = 'bold 18px monospace';
    ctx.fillText(title, WORLD_W * 0.5, cy + 24);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '9px monospace';
    ctx.fillText(subtitle, WORLD_W * 0.5, cy + 41);

    let yCursor = cy + 62;
    if (rankLine) {
      ctx.fillStyle = '#4ade80';
      ctx.font = 'bold 10px monospace';
      ctx.fillText(`RANK: ${rankLine.rank}`, WORLD_W * 0.5, yCursor);
      ctx.fillStyle = '#7dd3fc';
      ctx.font = 'italic 8.5px monospace';
      ctx.fillText(`"${rankLine.quip}"`, WORLD_W * 0.5, yCursor + 14);
      yCursor += 34;
    }

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '9px monospace';
    lines.forEach((line, i) => {
      ctx.fillText(line, WORLD_W * 0.5, yCursor + i * 15);
    });

    if (Math.floor(performance.now() / 480) % 2 === 0) {
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 10px monospace';
      ctx.fillText(cta, WORLD_W * 0.5, cy + cardH - 16);
    }
  }

  function render(ctx, state, isMuted, showTouchControls = false) {
    drawBackground(ctx, state);

    ctx.save();
    if (state.shakeTime > 0 && state.shakeMag > 0) {
      const sx = Math.round((Math.random() * 2 - 1) * state.shakeMag);
      const sy = Math.round((Math.random() * 2 - 1) * state.shakeMag);
      ctx.translate(sx, sy);
    }

    drawBiomeTerrain(ctx, state);
    drawWarnings(ctx, state);
    drawNodesAndShields(ctx, state);
    drawHazards(ctx, state);
    drawParticlesAndPopups(ctx, state);
    drawPlayer(ctx, state);

    ctx.restore();

    ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
    for (let y = HUD_H; y < WORLD_H; y += 3) {
      ctx.fillRect(0, y, WORLD_W, 1);
    }

    if (state.flashAlpha > 0) {
      ctx.save();
      ctx.globalAlpha = state.flashAlpha * 0.42;
      ctx.fillStyle = state.flashColor || '#f43f5e';
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
      ctx.restore();
    }

    drawStageBanner(ctx, state);
    drawTouchPhaseButton(ctx, state, showTouchControls);
    drawHud(ctx, state, isMuted);

    if (state.mode === STATES.TITLE) {
      drawCard(
        ctx,
        'SIGNAL RUNNER',
        '#f97316',
        state.konamiBonus
          ? '★ KONAMI CODE UNLOCKED: STARTING SHIELD ACTIVE ★'
          : 'ORBIT -> ABYSSAL TRENCH -> MAGMA CRUST',
        [
          'WASD / ARROWS : PILOT   |   SPACE : PHASE BOOST',
          'GRAZE HAZARDS FOR BONUS |   GRAB GREEN SHIELDS',
        ],
        '[ PRESS SPACE OR CLICK TO LAUNCH ]'
      );
    } else if (state.mode === STATES.PAUSED) {
      drawCard(
        ctx,
        'SIGNAL PAUSED',
        '#38bdf8',
        `LEVEL ${state.stageNumber} // ${STAGES[state.stageIndex].title}`,
        ['PRESS [P] OR CLICK TO RESUME FLIGHT', 'PRESS [R] TO RESTART RUN'],
        '[ CLICK OR PRESS P TO RESUME ]'
      );
    } else if (state.mode === STATES.GAME_OVER) {
      const stageDef = STAGES[state.stageIndex] || STAGES[0];
      const rankInfo = getPilotRank(state.score, state.stageNumber);
      drawCard(
        ctx,
        'SIGNAL LOST',
        '#f43f5e',
        state.newHighScore
          ? `★ NEW HIGH SCORE ON LEVEL ${state.stageNumber} ★`
          : `REACHED LEVEL ${state.stageNumber} // ${stageDef.title}`,
        [
          `SCORE: ${Math.floor(state.score)}   |   BEST: ${state.highScore}`,
          `NODES: ${state.nodesCollected}  |  GRAZES: ${state.grazes}  |  DODGED: ${state.wavesCleared}`,
        ],
        '[ PRESS R / SPACE / CLICK TO RETRY ]',
        rankInfo
      );
    }
  }

  return { render };
}
