/* ==========================================================================
   Lost Astronaut Radio: 89.7 MHz — Maximilkious Director's Cut (v3.0.0-maximal)
   Data-driven Maximalist Extension Loader (rooms, combos, ticker, bunk,
   recorder, rumors, hotline, lockpick) — zero external dependencies.
   ========================================================================== */

(() => {
  'use strict';

  const W_16X9 = 1600;
  const H_16X9 = 900;

  const ROOM_ALIASES = {
    study: 'room1',
    living_room: 'living-room',
    pirate_pod: 'room2',
  };

  const MAXIMAL_ROOM_IDS = [
    'study_console',
    'porthole_bunk',
    'rumor_wall',
    'garage',
    'steamy_bathroom',
    'poolroom_annex',
    'garden_shed',
    'dm_war_room',
    'storm_engine_attic',
  ];

  // Crisp custom SVG icons for all new Maximilkious inventory items (Steps 1-6)
  const MAXIMAL_ITEMS = {
    fairy_lights: {
      id: 'fairy_lights',
      name: 'Warm Fairy Lights',
      short: 'Lights',
      look: 'A tangled strand of warm amber string lights tagged "NON-PUZZLE COZY GEAR — HANG IN PORTHOLE BUNK."',
      svg: `<svg class="inv-icon" viewBox="0 0 48 48" aria-hidden="true">
        <path d="M7 18 Q18 30 28 19 T42 22" fill="none" stroke="#364152" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="14" cy="23" r="4" fill="#f9e2af" stroke="#141821" stroke-width="1.8"/>
        <circle cx="24" cy="22" r="4" fill="#fab387" stroke="#141821" stroke-width="1.8"/>
        <circle cx="35" cy="20" r="4" fill="#f9e2af" stroke="#141821" stroke-width="1.8"/>
      </svg>`,
    },
    patchwork_quilt: {
      id: 'patchwork_quilt',
      name: 'Patchwork Quilt',
      short: 'Quilt',
      look: 'A ridiculously cozy handmade quilt from the Living Room. Guaranteed to raise Bunk nap probability by 400%.',
      svg: `<svg class="inv-icon" viewBox="0 0 48 48" aria-hidden="true">
        <rect x="9" y="10" width="30" height="28" rx="3" fill="#e67e73" stroke="#141821" stroke-width="2.4"/>
        <rect x="9" y="10" width="15" height="14" fill="#f9e2af" stroke="#141821" stroke-width="1.8"/>
        <rect x="24" y="24" width="15" height="14" fill="#89b4fa" stroke="#141821" stroke-width="1.8"/>
        <rect x="9" y="24" width="15" height="14" fill="#94e2d5" stroke="#141821" stroke-width="1.8"/>
      </svg>`,
    },
    cozy_clip_lamp: {
      id: 'cozy_clip_lamp',
      name: 'Clip-On Reading Lamp',
      short: 'Clip Lamp',
      look: 'A warm tungsten clip-on lamp liberated from the Garage toolbox. Perfect for reading weather blueprints at 2 AM.',
      svg: `<svg class="inv-icon" viewBox="0 0 48 48" aria-hidden="true">
        <path d="M12 36 L22 22 L32 22" fill="none" stroke="#9aa5b8" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M26 14 L38 22 L30 30 L20 22 Z" fill="#5877b8" stroke="#141821" stroke-width="2.2" stroke-linejoin="round"/>
        <circle cx="34" cy="26" r="4" fill="#f9e2af"/>
        <rect x="9" y="34" width="10" height="6" rx="1.5" fill="#45475a" stroke="#141821" stroke-width="2"/>
      </svg>`,
    },
    field_recorder: {
      id: 'field_recorder',
      name: 'Pocket Field Recorder',
      short: 'Recorder',
      look: 'A 1970s brushed-aluminum cassette recorder with a sticky note: "REC = KEEP IT / 0.5x = DECODE IT."',
      svg: `<svg class="inv-icon" viewBox="0 0 48 48" aria-hidden="true">
        <rect x="12" y="8" width="24" height="32" rx="3" fill="#4e5968" stroke="#141821" stroke-width="2.4"/>
        <rect x="16" y="13" width="16" height="10" rx="1" fill="#1e222d" stroke="#141821" stroke-width="1.8"/>
        <circle cx="20.5" cy="18" r="2.2" fill="#f9e2af"/>
        <circle cx="27.5" cy="18" r="2.2" fill="#f9e2af"/>
        <circle cx="19" cy="31" r="3" fill="#f38ba8" stroke="#141821" stroke-width="1.5"/>
        <rect x="25" y="28.5" width="7" height="5" rx="1" fill="#94e2d5" stroke="#141821" stroke-width="1.5"/>
      </svg>`,
    },
    pipe_wrench: {
      id: 'pipe_wrench',
      name: 'Heavy Pipe Wrench',
      short: 'Pipe Wrench',
      look: 'Fourteen inches of red cast-iron persuasion from the Garage pegboard. Ideal for seized upstairs plumbing.',
      svg: `<svg class="inv-icon" viewBox="0 0 48 48" aria-hidden="true">
        <path d="M10 36 L30 16" stroke="#c94a3a" stroke-width="6.5" stroke-linecap="round"/>
        <path d="M26 12 L38 12 L38 22 L30 22 L30 17 L26 17 Z" fill="#b8c4d4" stroke="#141821" stroke-width="2.2" stroke-linejoin="round"/>
        <circle cx="11" cy="35" r="3.2" fill="#141821"/>
      </svg>`,
    },
    flathead_screwdriver: {
      id: 'flathead_screwdriver',
      name: 'Flathead Screwdriver',
      short: 'Screwdriver',
      look: 'A sturdy flathead screwdriver. Doubles nicely as a makeshift lockpick tension wrench.',
      svg: `<svg class="inv-icon" viewBox="0 0 48 48" aria-hidden="true">
        <path d="M11 37 L24 24" stroke="#d9534f" stroke-width="7" stroke-linecap="round"/>
        <path d="M24 24 L37 11" stroke="#cfd8e3" stroke-width="3.2" stroke-linecap="round"/>
        <polygon points="35,9 40,8 39,13" fill="#cfd8e3" stroke="#141821" stroke-width="1.5"/>
      </svg>`,
    },
    blown_fuse: {
      id: 'blown_fuse',
      name: 'Blown Glass Fuse',
      short: 'Dead Fuse',
      look: 'Filament is scorched clean through. Useless unless bridged with something wildly not-up-to-code.',
      svg: `<svg class="inv-icon" viewBox="0 0 48 48" aria-hidden="true">
        <rect x="14" y="18" width="20" height="12" rx="2" fill="#708090" opacity="0.55" stroke="#141821" stroke-width="2.2"/>
        <rect x="8" y="17" width="8" height="14" rx="1.5" fill="#c7d3e3" stroke="#141821" stroke-width="2"/>
        <rect x="32" y="17" width="8" height="14" rx="1.5" fill="#c7d3e3" stroke="#141821" stroke-width="2"/>
        <path d="M17 24 L22 21 M26 27 L31 24" stroke="#141821" stroke-width="2" stroke-linecap="round"/>
      </svg>`,
    },
    giant_paperclip: {
      id: 'giant_paperclip',
      name: 'Giant Steel Paperclip',
      short: 'Paperclip',
      look: 'Heavy-gauge steel paperclip hauled out of the shrunken Garden Shed. Illegal electrical splice AND lockpick!',
      svg: `<svg class="inv-icon" viewBox="0 0 48 48" aria-hidden="true">
        <path d="M18 35 L18 15 C18 9 30 9 30 15 L30 33 C30 38 22 38 22 33 L22 18 C22 15 26 15 26 18 L26 30" fill="none" stroke="#dce5f2" stroke-width="3.4" stroke-linecap="round"/>
      </svg>`,
    },
    bypass_fuse: {
      id: 'bypass_fuse',
      name: 'Not-Up-To-Code Bypass Fuse',
      short: 'Bypass Fuse',
      look: 'A dead glass fuse wrapped in heavy-gauge steel wire. Every fire marshal in Ontario feels a chill.',
      svg: `<svg class="inv-icon" viewBox="0 0 48 48" aria-hidden="true">
        <rect x="8" y="17" width="8" height="14" rx="1.5" fill="#eab854" stroke="#141821" stroke-width="2"/>
        <rect x="32" y="17" width="8" height="14" rx="1.5" fill="#eab854" stroke="#141821" stroke-width="2"/>
        <rect x="16" y="18" width="16" height="12" fill="#94a3b8" stroke="#141821" stroke-width="2"/>
        <path d="M12 16 Q24 10 36 16 M12 32 Q24 38 36 32" fill="none" stroke="#f9e2af" stroke-width="2.6"/>
      </svg>`,
    },
    shed_twine: {
      id: 'shed_twine',
      name: 'Garden Twine Spool',
      short: 'Twine',
      look: 'Ten feet of coarse brown garden twine. Strong enough to rappel or build a grappling rig.',
      svg: `<svg class="inv-icon" viewBox="0 0 48 48" aria-hidden="true">
        <rect x="12" y="12" width="24" height="24" rx="5" fill="#b78c56" stroke="#141821" stroke-width="2.4"/>
        <line x1="13" y1="18" x2="35" y2="18" stroke="#7c5b32" stroke-width="2"/>
        <line x1="13" y1="24" x2="35" y2="24" stroke="#7c5b32" stroke-width="2"/>
        <line x1="13" y1="30" x2="35" y2="30" stroke="#7c5b32" stroke-width="2"/>
        <path d="M34 32 Q42 34 40 40" fill="none" stroke="#d4aa72" stroke-width="2.6" stroke-linecap="round"/>
      </svg>`,
    },
    red_apothecary_bottle: {
      id: 'red_apothecary_bottle',
      name: 'Rose Apothecary Bottle',
      short: 'Rose Dye',
      look: 'Thick crimson tinted dye from the Steamy Bathroom sink. Smells like cinnamon and darkroom chemistry.',
      svg: `<svg class="inv-icon" viewBox="0 0 48 48" aria-hidden="true">
        <rect x="20" y="7" width="8" height="7" rx="1.5" fill="#d9a066" stroke="#141821" stroke-width="2"/>
        <path d="M18 14 L30 14 L35 35 C35 39 31 41 24 41 C17 41 13 39 13 35 Z" fill="#d63851" stroke="#141821" stroke-width="2.4" stroke-linejoin="round"/>
        <ellipse cx="20" cy="27" rx="2.5" ry="6" fill="#ff8fa3" opacity="0.55"/>
      </svg>`,
    },
    wall_plunger: {
      id: 'wall_plunger',
      name: 'Red Wall Plunger',
      short: 'Plunger',
      look: 'Industrial-grade red rubber suction cup on a sturdy wooden handle.',
      svg: `<svg class="inv-icon" viewBox="0 0 48 48" aria-hidden="true">
        <line x1="24" y1="8" x2="24" y2="27" stroke="#c8965d" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M12 36 C12 24 36 24 36 36 Z" fill="#d64541" stroke="#141821" stroke-width="2.4" stroke-linejoin="round"/>
        <rect x="10" y="34" width="28" height="5" rx="2" fill="#b83430" stroke="#141821" stroke-width="2"/>
      </svg>`,
    },
    tethered_plunger: {
      id: 'tethered_plunger',
      name: 'Tethered Plunger Rig',
      short: 'Grapple',
      look: 'One bathroom plunger, ten feet of garden twine, zero dignity. Ready to fish brass hardware out of the Poolroom.',
      svg: `<svg class="inv-icon" viewBox="0 0 48 48" aria-hidden="true">
        <path d="M10 14 Q18 8 24 16 T38 14" fill="none" stroke="#d4aa72" stroke-width="3" stroke-linecap="round"/>
        <line x1="24" y1="15" x2="24" y2="29" stroke="#c8965d" stroke-width="4" stroke-linecap="round"/>
        <path d="M14 38 C14 27 34 27 34 38 Z" fill="#d64541" stroke="#141821" stroke-width="2.2" stroke-linejoin="round"/>
      </svg>`,
    },
    bath_sponge: {
      id: 'bath_sponge',
      name: 'Yellow Bath Sponge',
      short: 'Sponge',
      look: 'Clean, dry, absorbent yellow bath sponge warmed on the Bathroom radiator.',
      svg: `<svg class="inv-icon" viewBox="0 0 48 48" aria-hidden="true">
        <rect x="10" y="14" width="28" height="20" rx="6" fill="#f5d76e" stroke="#141821" stroke-width="2.4"/>
        <circle cx="18" cy="21" r="2.2" fill="#c9a538"/>
        <circle cx="28" cy="20" r="1.8" fill="#c9a538"/>
        <circle cx="23" cy="28" r="2.4" fill="#c9a538"/>
        <circle cx="32" cy="27" r="1.7" fill="#c9a538"/>
      </svg>`,
    },
    blank_slide: {
      id: 'blank_slide',
      name: 'Blank 35mm Slide',
      short: 'Blank Slide',
      look: 'Clear acetate mounted in a white 35mm projector frame. Needs crimson dye before it will reveal hidden ink.',
      svg: `<svg class="inv-icon" viewBox="0 0 48 48" aria-hidden="true">
        <rect x="9" y="11" width="30" height="26" rx="2" fill="#eef2f7" stroke="#141821" stroke-width="2.4"/>
        <rect x="15" y="16" width="18" height="16" fill="#94e2d5" opacity="0.45" stroke="#141821" stroke-width="1.8"/>
      </svg>`,
    },
    red_filter_slide: {
      id: 'red_filter_slide',
      name: 'Red-Filter 35mm Slide',
      short: 'Red Slide',
      look: 'Rich crimson-tinted 35mm slide. Load into the DM War Room slide projector to isolate hidden Attic ink.',
      svg: `<svg class="inv-icon" viewBox="0 0 48 48" aria-hidden="true">
        <rect x="9" y="11" width="30" height="26" rx="2" fill="#eef2f7" stroke="#141821" stroke-width="2.4"/>
        <rect x="15" y="16" width="18" height="16" fill="#e63946" stroke="#141821" stroke-width="1.8"/>
      </svg>`,
    },
    attic_blueprint_clue: {
      id: 'attic_blueprint_clue',
      name: 'Pneumatic Capsule Note',
      short: 'Capsule Note',
      look: 'Pulled from the Poolroom brass capsule: "SERVICE STAIR UNLOCKED -> DM WAR ROOM. BRING RED SLIDE."',
      svg: `<svg class="inv-icon" viewBox="0 0 48 48" aria-hidden="true">
        <rect x="14" y="10" width="20" height="28" rx="7" fill="#d9a441" stroke="#141821" stroke-width="2.4"/>
        <line x1="14" y1="18" x2="34" y2="18" stroke="#141821" stroke-width="2"/>
        <line x1="14" y1="30" x2="34" y2="30" stroke="#141821" stroke-width="2"/>
      </svg>`,
    },
    loch_static_18: {
      id: 'loch_static_18',
      name: 'Loch Static 18 Single Malt',
      short: 'Scotch 18',
      look: '18-Year Peated Single Malt from behind the DM screen. High proof—about to commit an audio-engineering felony.',
      svg: `<svg class="inv-icon" viewBox="0 0 48 48" aria-hidden="true">
        <rect x="21" y="7" width="6" height="9" rx="1" fill="#3a2a1e" stroke="#141821" stroke-width="2"/>
        <path d="M18 16 L30 16 L33 23 L33 40 L15 40 L15 23 Z" fill="#b46522" stroke="#141821" stroke-width="2.4" stroke-linejoin="round"/>
        <rect x="17" y="25" width="14" height="10" fill="#f5e6c4" stroke="#141821" stroke-width="1.5"/>
        <text x="24" y="33" text-anchor="middle" fill="#141821" font-family="monospace" font-size="8" font-weight="900">18</text>
      </svg>`,
    },
    peat_soaked_swab: {
      id: 'peat_soaked_swab',
      name: 'Peat-Soaked Contact Swab',
      short: 'Scotch Swab',
      look: 'A bath sponge soaked in 18-year single malt. Scotland disapproves, but 1978 tape heads will shine.',
      svg: `<svg class="inv-icon" viewBox="0 0 48 48" aria-hidden="true">
        <rect x="10" y="14" width="28" height="20" rx="6" fill="#d48836" stroke="#141821" stroke-width="2.4"/>
        <circle cx="19" cy="22" r="2.2" fill="#8d4b12"/>
        <circle cx="29" cy="21" r="2" fill="#8d4b12"/>
        <circle cx="25" cy="29" r="2.4" fill="#8d4b12"/>
        <circle cx="34" cy="36" r="3" fill="#d48836" stroke="#141821" stroke-width="1.5"/>
      </svg>`,
    },
  };

  const pack = {
    W_16X9,
    H_16X9,
    MAXIMAL_ROOM_IDS,
    MAXIMAL_ITEMS,
    loaded: false,
    data: {
      rooms: null,
      combinations: null,
      ticker: null,
      bunk: null,
      rumors: null,
      hotline: null,
      recorder: null,
      lockpick: null,
    },
  };

  function resolveRoomId(roomId) {
    return ROOM_ALIASES[roomId] || roomId;
  }

  function isMaximalRoom(roomId) {
    return MAXIMAL_ROOM_IDS.includes(roomId);
  }

  function rectPercentToPoints(rect) {
    const x1 = Math.round((rect.x / 100) * W_16X9);
    const y1 = Math.round((rect.y / 100) * H_16X9);
    const x2 = Math.round(((rect.x + rect.w) / 100) * W_16X9);
    const y2 = Math.round(((rect.y + rect.h) / 100) * H_16X9);
    return `${x1},${y1} ${x2},${y1} ${x2},${y2} ${x1},${y2}`;
  }

  async function loadAllData() {
    const files = [
      'rooms',
      'combinations',
      'ticker',
      'bunk',
      'rumors',
      'hotline',
      'recorder',
      'lockpick',
    ];
    await Promise.all(
      files.map(async (key) => {
        try {
          const res = await fetch(`data/maximal/${key}.json`, { cache: 'no-cache' });
          if (res.ok) {
            pack.data[key] = await res.json();
          }
        } catch (err) {
          console.warn(`[MaximalPack] Could not load ${key}.json:`, err);
        }
      })
    );
    pack.loaded = true;
    return pack.data;
  }

  pack.ready = loadAllData();
  pack.resolveRoomId = resolveRoomId;
  pack.isMaximalRoom = isMaximalRoom;
  pack.rectPercentToPoints = rectPercentToPoints;

  pack.getInitialFlags = function getInitialFlags() {
    return (pack.data.rooms && pack.data.rooms.initialFlags) || {};
  };

  /* ------------------------------------------------------------------------
     Step 2: Data-Driven Combinations Engine (data/maximal/combinations.json)
     ------------------------------------------------------------------------ */
  pack.tryCombine = function tryCombine(itemA, itemB) {
    const cfg = pack.data.combinations;
    if (!cfg) return null;

    const pair = [itemA, itemB].sort();
    for (const r of cfg.recipes || []) {
      const inputs = (r.inputs || []).slice().sort();
      if (inputs.length === 2 && inputs[0] === pair[0] && inputs[1] === pair[1]) {
        return {
          matched: true,
          recipe: r,
        };
      }
    }

    for (const c of cfg.cursedRejections || []) {
      const cp = (c.pair || []).slice().sort();
      if (cp.length === 2 && cp[0] === pair[0] && cp[1] === pair[1]) {
        return {
          matched: false,
          cursedLine: c.line,
        };
      }
    }

    return null;
  };

  pack.getCursedHotspotRejection = function getCursedHotspotRejection(itemId, hotspotId) {
    const cfg = pack.data.combinations;
    if (!cfg) return null;
    const pair = [itemId, hotspotId].sort();
    for (const c of cfg.cursedRejections || []) {
      const cp = (c.pair || []).slice().sort();
      if (cp.length === 2 && cp[0] === pair[0] && cp[1] === pair[1]) {
        return c.line;
      }
    }
    return null;
  };

  /* ------------------------------------------------------------------------
     Step 3a: Top-Pinned 28px Station Telemetry LED Ticker (data/maximal/ticker.json)
     3-Tier Priority Queue: Breaking Interrupts > Live Ambient > 240s Idle Memo
     ------------------------------------------------------------------------ */
  const tickerState = {
    interruptUntil: 0,
    interruptText: '',
    interruptSeverity: 'info',
    lastProgressAt: Date.now(),
    lastAmbientSig: '',
    chillHidden: false,
    idleTimer: null,
    interruptTimer: null,
    getGameState: null,
    getActiveRoom: null,
    onBlip: null,
  };

  function evalTickerCondition(cond, g, activeRoom) {
    const currentAct = g.currentAct || 1;
    const broadcastLive = Boolean(g.broadcastLive || g.broadcastComplete);
    const blueSkySabotage = Boolean(g.blueSkySabotage);
    const anyPercentSpeedrun = Boolean(g.anyPercentSpeedrun);
    switch (cond) {
      case 'currentAct == 1 && !broadcastLive':
        return currentAct === 1 && !broadcastLive;
      case "currentAct == 2 && activeRoom != 'garden_shed'":
        return currentAct === 2 && activeRoom !== 'garden_shed' && activeRoom !== 'poolroom_annex';
      case "activeRoom == 'poolroom_annex'":
        return activeRoom === 'poolroom_annex';
      case "activeRoom == 'garden_shed'":
        return activeRoom === 'garden_shed';
      case 'blueSkySabotage == true':
        return blueSkySabotage;
      case 'broadcastLive == true && !anyPercentSpeedrun':
        return broadcastLive && !anyPercentSpeedrun;
      default:
        return false;
    }
  }

  function renderTickerDom(tagText, messageText, modeClass, isInterrupt = false) {
    const bar = document.getElementById('led-ticker');
    const tagEl = document.getElementById('led-ticker-tag');
    const txtEl = document.getElementById('led-ticker-text');
    if (!bar || !tagEl || !txtEl) return;

    bar.classList.remove('is-alert', 'is-cozy', 'is-info', 'is-memo', 'is-interrupt');
    if (modeClass) bar.classList.add(modeClass);
    if (isInterrupt) bar.classList.add('is-interrupt');
    bar.classList.toggle('is-hidden-chill', tickerState.chillHidden);

    tagEl.textContent = tagText;
    if (txtEl.textContent !== messageText) {
      txtEl.textContent = messageText;
      // Restart smooth CSS marquee cleanly when text changes
      txtEl.style.animation = 'none';
      void txtEl.offsetWidth;
      txtEl.style.animation = '';
    }
  }

  function refreshAmbientTicker(force = false) {
    if (Date.now() < tickerState.interruptUntil) return;
    const cfg = pack.data.ticker;
    const g = tickerState.getGameState ? tickerState.getGameState() : {};
    const activeRoom = tickerState.getActiveRoom ? tickerState.getActiveRoom() : 'room1';
    if (!cfg) return;

    // Tier 3: Check 240s stealth idle Maintenance Memo first if player has stalled
    const idleCfg = cfg.stealthIdleNudges;
    const idleSec = (Date.now() - tickerState.lastProgressAt) / 1000;
    if (idleCfg && idleSec >= (idleCfg.idleThresholdSeconds || 240)) {
      const rule = (idleCfg.rules || []).find(
        (r) => (!r.ifFlagTrue || Boolean(g[r.ifFlagTrue])) && (!r.ifFlagFalse || !g[r.ifFlagFalse])
      );
      if (rule) {
        const sig = `memo:${rule.text}`;
        if (force || tickerState.lastAmbientSig !== sig) {
          tickerState.lastAmbientSig = sig;
          renderTickerDom('MEMO', rule.text, 'is-memo', false);
        }
        return;
      }
    }

    // Tier 2: Dynamic Ambient Loop evaluated from live flags + room
    const matchedLines = [];
    for (const block of cfg.ambientByCondition || []) {
      if (evalTickerCondition(block.condition, g, activeRoom)) {
        matchedLines.push(...(block.lines || []));
      }
    }
    if (!matchedLines.length) {
      matchedLines.push('89.7 MHz // LOST ASTRONAUT RADIO // SIGNAL BUS STANDBY');
    }

    const joined = matchedLines.join('   ★   ');
    const isAlert = Boolean(g.blueSkySabotage);
    const tag = isAlert ? 'ALERT' : g.broadcastLive || g.broadcastComplete ? '● ON AIR' : '89.7 MHz';
    const cls = isAlert ? 'is-alert' : g.broadcastLive || g.broadcastComplete ? 'is-cozy' : '';
    const sig = `${tag}|${joined}`;
    if (force || tickerState.lastAmbientSig !== sig) {
      tickerState.lastAmbientSig = sig;
      renderTickerDom(tag, joined, cls, false);
    }
  }

  pack.Ticker = {
    init({ getGameState, getActiveRoom, onBlip }) {
      tickerState.getGameState = getGameState;
      tickerState.getActiveRoom = getActiveRoom;
      tickerState.onBlip = onBlip;
      tickerState.lastProgressAt = Date.now();
      pack.ready.then(() => {
        refreshAmbientTicker(true);
      });
      if (!tickerState.idleTimer) {
        tickerState.idleTimer = window.setInterval(() => refreshAmbientTicker(false), 15000);
      }
    },
    markProgress() {
      tickerState.lastProgressAt = Date.now();
      refreshAmbientTicker(true);
    },
    refresh() {
      refreshAmbientTicker(true);
    },
    setChillHidden(hidden) {
      tickerState.chillHidden = Boolean(hidden);
      const bar = document.getElementById('led-ticker');
      if (bar) bar.classList.toggle('is-hidden-chill', tickerState.chillHidden);
    },
    triggerInterrupt(interruptKey, customText = null, customSeverity = null) {
      const cfg = pack.data.ticker;
      const entry = cfg && cfg.interrupts ? cfg.interrupts[interruptKey] : null;
      const text = customText || (entry && entry.text);
      if (!text) return;
      const sev = customSeverity || (entry && entry.severity) || 'info';
      const durMs = ((entry && entry.durationSec) || 9) * 1000;

      tickerState.interruptUntil = Date.now() + durMs;
      tickerState.interruptText = text;
      tickerState.interruptSeverity = sev;
      tickerState.lastAmbientSig = '';

      const cls = sev === 'alert' ? 'is-alert' : sev === 'cozy' ? 'is-cozy' : 'is-info';
      const tag = sev === 'alert' ? 'BREAKING' : sev === 'cozy' ? 'BUNK LOG' : 'TELEMETRY';
      renderTickerDom(tag, text, cls, true);
      if (typeof tickerState.onBlip === 'function') {
        tickerState.onBlip(sev === 'alert');
      }

      window.clearTimeout(tickerState.interruptTimer);
      tickerState.interruptTimer = window.setTimeout(() => {
        tickerState.interruptUntil = 0;
        refreshAmbientTicker(true);
      }, durMs + 60);
    },
  };

  /* ------------------------------------------------------------------------
     Step 3b: Caretaker's Polaroid 3.2-Second Non-Blocking Retirement Telegraph
     ------------------------------------------------------------------------ */
  const TROPHY_SVGS = {
    scruffy: `<svg viewBox="0 0 64 64"><circle cx="20" cy="20" r="8" fill="#a86d42" stroke="#181825" stroke-width="2.5"/><circle cx="44" cy="20" r="8" fill="#a86d42" stroke="#181825" stroke-width="2.5"/><circle cx="32" cy="34" r="18" fill="#c18554" stroke="#181825" stroke-width="2.8"/><ellipse cx="32" cy="39" rx="7" ry="5" fill="#e6c49f"/><circle cx="26" cy="31" r="2.6" fill="#181825"/><circle cx="38" cy="31" r="2.6" fill="#181825"/><circle cx="32" cy="37" r="2.4" fill="#181825"/></svg>`,
    captain_duck: `<svg viewBox="0 0 64 64"><ellipse cx="33" cy="42" rx="19" ry="12" fill="#f9d252" stroke="#181825" stroke-width="2.6"/><circle cx="38" cy="24" r="12" fill="#f9d252" stroke="#181825" stroke-width="2.6"/><path d="M48 24 L59 27 L49 31 Z" fill="#e67e22" stroke="#181825" stroke-width="2.2"/><rect x="30" y="19" width="18" height="6" rx="1.5" fill="#11111b"/><rect x="33" y="21" width="4" height="2" fill="#e2e8f0"/><rect x="42" y="21" width="4" height="2" fill="#e2e8f0"/></svg>`,
    model_wagon: `<svg viewBox="0 0 64 64"><path d="M8 38 L12 24 L46 24 L55 33 L56 42 L8 42 Z" fill="#c6a36b" stroke="#181825" stroke-width="2.6" stroke-linejoin="round"/><rect x="14" y="32" width="38" height="7" fill="#8b5a2b" stroke="#181825" stroke-width="1.8"/><rect x="15" y="26" width="12" height="5" fill="#94e2d5"/><rect x="30" y="26" width="13" height="5" fill="#94e2d5"/><circle cx="19" cy="43" r="6" fill="#2d313c" stroke="#181825" stroke-width="2.4"/><circle cx="46" cy="43" r="6" fill="#2d313c" stroke="#181825" stroke-width="2.4"/></svg>`,
    red_multitool: `<svg viewBox="0 0 64 64"><rect x="12" y="24" width="40" height="16" rx="7" fill="#d64541" stroke="#181825" stroke-width="2.6"/><rect x="29" y="28" width="6" height="8" fill="#ffffff"/><rect x="27" y="30" width="10" height="4" fill="#ffffff"/><path d="M18 24 L10 10 L17 12 L24 24" fill="#cfd8e3" stroke="#181825" stroke-width="2"/></svg>`,
  };

  let polaroidTimers = [];

  pack.showPolaroid = function showPolaroid(entryId, itemsMap, onSnapAudio, onPulseBunk) {
    const bunkCfg = pack.data.bunk || {};
    const allEntries = [
      ...(bunkCfg.cozyUpgrades || []),
      ...(bunkCfg.retiredTrophies || []),
    ];
    const meta = allEntries.find((e) => e.id === entryId) || {
      id: entryId,
      polaroidCaption: `${entryId}: Retired to Porthole Bunk!`,
    };

    const overlay = document.getElementById('polaroid-overlay');
    const photoEl = document.getElementById('polaroid-photo');
    const capEl = document.getElementById('polaroid-caption');
    if (!overlay || !photoEl || !capEl) return meta;

    polaroidTimers.forEach((id) => window.clearTimeout(id));
    polaroidTimers = [];

    const itemSvg = (itemsMap && itemsMap[entryId] && itemsMap[entryId].svg) || TROPHY_SVGS[entryId] || TROPHY_SVGS.captain_duck;
    photoEl.innerHTML = itemSvg;
    capEl.textContent = `★ BUNK TROPHY: ${meta.polaroidCaption || meta.name || entryId}`;

    overlay.classList.remove('hidden', 'is-entering', 'is-shrinking');
    void overlay.offsetWidth;
    overlay.classList.add('is-entering');

    if (typeof onSnapAudio === 'function') onSnapAudio();

    const displayMs = (bunkCfg.polaroidTelegraph && bunkCfg.polaroidTelegraph.displayDurationMs) || 3200;
    const shrinkAt = Math.max(1200, displayMs - 500);

    polaroidTimers.push(
      window.setTimeout(() => {
        overlay.classList.remove('is-entering');
        overlay.classList.add('is-shrinking');
        if (typeof onPulseBunk === 'function') onPulseBunk();
      }, shrinkAt)
    );

    polaroidTimers.push(
      window.setTimeout(() => {
        overlay.classList.add('hidden');
        overlay.classList.remove('is-entering', 'is-shrinking');
      }, displayMs + 40)
    );

    return meta;
  };

  // Builds a unified room object compatible with engine.js's SVG hotspot + SCUMM verb pipeline
  pack.buildRoomData = function buildRoomData(roomId, gameState) {
    const rawRooms = pack.data.rooms && pack.data.rooms.rooms;
    if (!rawRooms || !rawRooms[roomId]) return null;
    const raw = rawRooms[roomId];

    // Resolve state-driven background & hotspots (e.g., porthole_bunk derelict vs upgraded)
    const isBunkUpgraded = Boolean(
      gameState && (gameState.bunkCozyLevel >= 2 || gameState.fairyLightsPlaced)
    );
    const bg = raw.backgroundByState
      ? raw.backgroundByState[isBunkUpgraded ? 'upgraded' : 'derelict']
      : raw.background;

    const rawHotspots = raw.hotspotsByState
      ? raw.hotspotsByState[isBunkUpgraded ? 'upgraded' : 'derelict'] || []
      : raw.hotspots || [];

    const pickedUp = new Set((gameState && gameState.pickedUpItems) || []);
    const trophies = new Set((gameState && gameState.retiredTrophies) || []);

    const hotspots = [];

    // Add Pocket Field Recorder pickup right on the Study Broadcast Console desk surface (if not owned yet)
    if (roomId === 'study_console' && !pickedUp.has('field_recorder') && !(gameState && gameState.fieldRecorderOwned)) {
      hotspots.push({
        id: 'field_recorder_desk',
        name: '1970s Pocket Field Recorder',
        points: rectPercentToPoints({ x: 76, y: 74, w: 22, h: 24 }),
        isMaximal: true,
        maxMeta: {
          id: 'field_recorder_desk',
          label: '1970s Pocket Field Recorder',
          pickupItem: 'field_recorder',
          examine: 'A brushed-aluminum 1970s cassette field recorder with a sticky note: "REC = KEEP IT / 0.5x = DECODE IT."',
        },
        verbs: {
          look: 'A brushed-aluminum 1970s cassette field recorder with a sticky note: "REC = KEEP IT / 0.5x = DECODE IT."',
          use: { default: 'Grabbed the 1970s Pocket Field Recorder!', action: 'max:pickup_item' },
          pickup: { default: 'Grabbed the 1970s Pocket Field Recorder!', action: 'max:pickup_item' },
          talk: 'Testing, testing... one, two.',
        },
      });
    }

    // Add progressive empty-slot hotspots inside Upgraded Porthole Bunk so cozy upgrades & trophies appear 1-by-1!
    if (roomId === 'porthole_bunk' && isBunkUpgraded) {
      if (!gameState.quiltPlaced) {
        hotspots.push({
          id: 'bunk_mattress_upgrade',
          name: 'Plain Camp Blanket (Upgrade Bed)',
          points: rectPercentToPoints({ x: 31, y: 63, w: 38, h: 24 }),
          isMaximal: true,
          maxMeta: {
            id: 'stained_mattress',
            label: 'Plain Camp Blanket',
            acceptsItem: 'patchwork_quilt',
            examine: 'Much drier now that the fairy lights are up—still begging for that Handmade Patchwork Quilt off the Living Room sofa!',
          },
          verbs: {
            look: 'Much drier now that the fairy lights are up—still begging for that Handmade Patchwork Quilt off the Living Room sofa!',
            use: { default: 'Checking the bedding...', action: 'max:try_place_quilt' },
            'useWith:patchwork_quilt': { default: 'Tucked the Handmade Patchwork Quilt onto the bunk!', action: 'max:try_place_quilt' },
            pickup: 'Leave the mattress where it is.',
            talk: 'Needs more plaid.',
          },
        });
      }
      if (!gameState.cozyLampPlaced) {
        hotspots.push({
          id: 'bunk_lamp_slot',
          name: 'Empty Upper-Right Shelf Rail',
          points: rectPercentToPoints({ x: 68, y: 21, w: 11, h: 14 }),
          isMaximal: true,
          maxMeta: {
            id: 'bunk_lamp_slot',
            label: 'Empty Upper-Right Shelf Rail',
            acceptsItem: 'cozy_clip_lamp',
            examine: 'Prime mounting rail for a Clip-On Reading Lamp (rumor says there’s one locked in the Garage red toolbox).',
          },
          verbs: {
            look: 'Prime mounting rail for a Clip-On Reading Lamp (rumor says there’s one locked in the Garage red toolbox).',
            use: { default: 'Checking the shelf rail...', action: 'max:try_place_lamp' },
            'useWith:cozy_clip_lamp': { default: 'Clipped the warm Reading Lamp right onto the shelf!', action: 'max:try_place_lamp' },
            pickup: 'Bolted timber shelf.',
            talk: 'Could use a reading light.',
          },
        });
      }
      if (!trophies.has('model_wagon') && !gameState.wagonBatteryCharged) {
        hotspots.push({
          id: 'empty_wagon_shelf',
          name: 'Empty Upper-Left Trophy Shelf',
          points: rectPercentToPoints({ x: 7, y: 26, w: 13, h: 12 }),
          isMaximal: true,
          maxMeta: { id: 'empty_wagon_shelf', label: 'Empty Upper-Left Trophy Shelf' },
          verbs: {
            look: 'An empty timber display shelf. Just the right size for a beloved toy station wagon once you finish in the Garage.',
            use: 'Nothing earned for this shelf yet!',
            pickup: 'Bolted into the wall.',
            talk: 'Echo.',
          },
        });
      }
      if (!trophies.has('loch_static_18') && !gameState.tapeHeadsCleaned) {
        hotspots.push({
          id: 'empty_scotch_niche_cozy',
          name: 'Empty Lower-Left Cubby',
          points: rectPercentToPoints({ x: 21, y: 67, w: 9, h: 20 }),
          isMaximal: true,
          maxMeta: { id: 'empty_scotch_niche_cozy', label: 'Empty Lower-Left Cubby' },
          verbs: {
            look: 'Built to hold one very specific bottle of emergency celebratory scotch. Still waiting to earn its pour.',
            use: 'Nothing earned for this cubby yet.',
            pickup: 'Built into the bunk.',
            talk: 'Someday, single malt. Someday.',
          },
        });
      }
    }

    const hideOnceTakenIds = new Set([
      'heavy_pipe_wrench',
      'flathead_screwdriver',
      'blown_fuse',
      'red_apothecary_bottle',
      'wall_plunger',
      'bath_sponge',
      'blank_slide',
      'giant_paperclip',
      'loch_static_scotch',
      'field_recorder_desk',
    ]);

    for (const h of rawHotspots) {
      if (h.requiresTrophy && !trophies.has(h.requiresTrophy)) continue;
      if (h.requiresFlag && !gameState[h.requiresFlag] && h.id === 'rumor_wall_trigger') {
        // Still allow inspecting the corkboard in cozy Bunk with a cheeky teaser before Act II
      }

      const alreadyTaken = Boolean(h.pickupItem && pickedUp.has(h.pickupItem));
      // Remove standalone item hotspots cleanly once the physical item is gone from the room!
      if (alreadyTaken && hideOnceTakenIds.has(h.id)) continue;
      if (h.id === 'captain_duck' && (gameState.tubValveOpened || trophies.has('captain_duck'))) continue;
      if (h.id === 'floating_capsule' && gameState.capsuleRetrieved) continue;
      const lookText =
        h.examineAfterRedSlide && gameState.redSlideProjected
          ? h.examineAfterRedSlide
          : h.examine || `It's the ${h.label}.`;

      const verbs = {
        look: alreadyTaken
          ? `${h.label} — already tucked away in my pockets (or retired to the Bunk).`
          : lookText,
        use: h.action
          ? { default: lookText, action: `max:${h.action}` }
          : h.id === 'bare_rafter_hooks'
            ? { default: lookText, action: 'max:try_hang_fairy_lights' }
            : h.id === 'stained_mattress'
              ? { default: lookText, action: 'max:try_place_quilt' }
              : h.id === 'attic_broadcast_mic'
                ? { default: lookText, action: 'max:use_attic_mic' }
                : h.id === 'attic_master_console'
                  ? { default: lookText, action: 'max:restart_storm_engine' }
                  : h.pickupItem
                    ? alreadyTaken
                      ? `Already grabbed the ${h.label}.`
                      : { default: `Grabbed ${h.label}!`, action: 'max:pickup_item' }
                    : lookText,
        pickup: h.pickupItem
          ? alreadyTaken
            ? `Already picked up the ${h.label}.`
            : { default: `Picked up ${h.label}!`, action: 'max:pickup_item' }
          : `I'd rather not shove the ${h.label} into my pockets.`,
        talk: `The ${h.label} declines to comment.`,
      };

      if (h.acceptsItem) {
        verbs[`useWith:${h.acceptsItem}`] = {
          default: h.onSuccessLine || `Used it on the ${h.label}!`,
          action: 'max:apply_item_to_hotspot',
        };
      }

      hotspots.push({
        id: h.id,
        name: h.label,
        points: rectPercentToPoints(h.rect),
        isMaximal: true,
        maxMeta: h,
        verbs,
      });
    }

    // Build visible exits (filtered cleanly by requiresFlag if locked, still exposed to pill overlay)
    const exits = (raw.exits || []).map((ex) => {
      const unlocked = !ex.requiresFlag || Boolean(gameState && gameState[ex.requiresFlag]);
      return {
        ...ex,
        resolvedTarget: resolveRoomId(ex.targetRoom),
        unlocked,
      };
    });

    for (const ex of exits) {
      if (!ex.rect) continue;
      hotspots.push({
        id: ex.id,
        name: ex.label,
        points: rectPercentToPoints(ex.rect),
        isMaximal: true,
        isMaximalExit: true,
        maxMeta: ex,
        verbs: {
          look: ex.unlocked
            ? `Leads to: ${ex.label}.`
            : `Currently blocked — need to solve something nearby first (${ex.label}).`,
          use: ex.unlocked
            ? { default: `Heading to ${ex.label}...`, action: 'max:follow_exit' }
            : `Can't get through to ${ex.label} just yet.`,
          pickup: 'Pretty sure doorways stay attached to the wall.',
          talk: 'Just distant house echoes.',
        },
      });
    }

    return {
      id: raw.id,
      title: raw.name,
      act: raw.act || 2,
      background: bg,
      viewBox: `0 0 ${W_16X9} ${H_16X9}`,
      isWidescreen16x9: true,
      isMaximalRoom: true,
      isOverlayView: Boolean(raw.isOverlayView),
      description: raw.description || '',
      onEnterFlag: raw.onEnterFlag || null,
      ambientStem: raw.ambientStem || null,
      recordableStem: raw.recordableStem || null,
      raw,
      hotspots,
      exits,
    };
  };

  window.MaximalPack = pack;
})();
