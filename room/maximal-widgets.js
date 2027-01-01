/* ==========================================================================
   Lost Astronaut Radio: 89.7 MHz — Maximilkious Interactive Widgets (Steps 4-6)
   - Pocket Field Recorder (0.5x half-speed + C-E-G transport + Cursor VU)
   - Porthole Bunk Chill Mode + 4-Track Web Audio Soundscape Mixer
   - Dynamic SVG Red-Yarn Rumor Wall
   - Tactile 3-Pin Brass Lockpick Widget (Pin-2 spool false set)
   - 4-1-1 3-Stage Escalation Hotline + 361/204/897
   - Day-1 Study Knowledge Gate (89.7 MHz + C-E-G + UP/DOWN/DOWN/UP) + Any% Roast
   ========================================================================== */

(() => {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';

  let ctx = null; // Wired from engine.js on boot

  function init(engineBridge) {
    ctx = engineBridge;
    bindChillAndVuEvents();
  }

  /* ------------------------------------------------------------------------
     Step 4a: Analog Cursor VU Meter & Pocket Field Recorder
     ------------------------------------------------------------------------ */
  function getRecordableStemForContext(hotspot, roomId, g) {
    if (roomId === 'porthole_bunk' && g.blueSkySabotage) {
      return 'unauthorized_robins';
    }
    if (hotspot && hotspot.id === 'compact_synth') {
      return 'study_ceg_chord';
    }
    if (hotspot && hotspot.maxMeta && hotspot.maxMeta.recordableStem) {
      return hotspot.maxMeta.recordableStem;
    }
    if (roomId === 'solarium') return 'solarium_rain';
    if (roomId === 'kitchen') return 'kitchen_kettle';
    if (roomId === 'poolroom_annex') return 'poolroom_echo_water';
    if (roomId === 'study_console' || roomId === 'room1') return 'study_tube_hum';
    if (roomId === 'storm_engine_attic') return 'attic_sheet_thunder';
    return null;
  }

  function bindChillAndVuEvents() {
    const stage = document.getElementById('stage-viewport');
    const vuEl = document.getElementById('vu-cursor');
    if (stage && vuEl) {
      stage.addEventListener('pointermove', (e) => {
        if (!ctx) return;
        const armed = ctx.getSelectedItemId() === 'field_recorder';
        if (!armed) {
          vuEl.classList.add('hidden');
          return;
        }
        const rect = stage.getBoundingClientRect();
        const stem = getRecordableStemForContext(ctx.getHoveredHotspot(), ctx.getCurrentRoomId(), ctx.getGame());
        vuEl.style.left = `${e.clientX - rect.left + 16}px`;
        vuEl.style.top = `${e.clientY - rect.top - 14}px`;
        vuEl.classList.toggle('is-hot', Boolean(stem));
        vuEl.classList.remove('hidden');
      });

      stage.addEventListener('pointerleave', () => {
        vuEl.classList.add('hidden');
      });
    }

    const exitChillBtn = document.getElementById('chill-exit-btn');
    if (exitChillBtn) {
      exitChillBtn.addEventListener('click', () => exitChillMode());
    }
  }

  function recordStem(stemId, customLabel = null) {
    if (!ctx || !stemId) return false;
    const g = ctx.getGame();
    if (!Array.isArray(g.recordedStems)) g.recordedStems = [];
    const already = g.recordedStems.includes(stemId);
    if (!already) {
      g.recordedStems.push(stemId);
      ctx.save();
    }
    ctx.audio.playCassetteClunk();
    if (window.MaximalPack && window.MaximalPack.Ticker) {
      window.MaximalPack.Ticker.markProgress();
    }
    const label = customLabel || getStemMeta(stemId)?.label || stemId;
    ctx.showToast(already ? `Already taped: ${label}` : `● Recorded: ${label}`);
    return !already;
  }

  function getStemMeta(stemId) {
    const rec = window.MaximalPack && window.MaximalPack.data.recorder;
    if (!rec) return null;
    return (
      (rec.cozyStems || []).find((s) => s.id === stemId) ||
      (rec.puzzleStems || []).find((s) => s.id === stemId) ||
      null
    );
  }

  let recorderHalfSpeed = false;

  function openRecorderModal() {
    if (!ctx) return;
    const g = ctx.getGame();
    if (!Array.isArray(g.recordedStems)) g.recordedStems = [];
    // Ensure Act I Shift Log tape is always on the cassette once recorder is owned!
    if (!g.recordedStems.includes('shift_log_chipmunk')) {
      g.recordedStems.push('shift_log_chipmunk');
      ctx.save();
    }
    renderRecorderModal();
    ctx.openModal('recorder');
  }

  function renderRecorderModal() {
    const g = ctx.getGame();
    const recCfg = (window.MaximalPack && window.MaximalPack.data.recorder) || {};
    const listEl = document.getElementById('recorder-list');
    const speedBtn = document.getElementById('recorder-speed-btn');
    const readoutEl = document.getElementById('recorder-readout');
    if (!listEl || !speedBtn || !readoutEl) return;

    speedBtn.classList.toggle('is-active', recorderHalfSpeed);
    speedBtn.textContent = recorderHalfSpeed ? 'SPEED: 0.5x (HALF-SPEED DECODE)' : 'SPEED: 1.0x (NORMAL)';
    speedBtn.onclick = () => {
      recorderHalfSpeed = !recorderHalfSpeed;
      ctx.audio.playCassetteClunk();
      renderRecorderModal();
    };

    const allStems = [...(recCfg.puzzleStems || []), ...(recCfg.cozyStems || [])];
    listEl.innerHTML = '';

    for (const stem of allStems) {
      const owned = g.recordedStems.includes(stem.id);
      const row = document.createElement('div');
      row.className = `rec-row${owned ? '' : ' is-locked'}`;

      const info = document.createElement('div');
      info.className = 'rec-info';
      info.innerHTML = `<strong>${owned ? stem.label : '??? (Unrecorded Tape Slot)'}</strong><span>${
        owned
          ? stem.requiresHalfSpeed
            ? 'Puzzle Tape · Try 0.5x Speed'
            : stem.category === 'cozy'
              ? 'Cozy Bunk Loop'
              : stem.category === 'gag'
                ? 'Cursed Recording'
                : 'Transportable Audio Clue'
          : `Find & record in: ${stem.room || 'the house'}`
      }</span>`;

      const playBtn = document.createElement('button');
      playBtn.type = 'button';
      playBtn.className = 'dbg-btn';
      playBtn.disabled = !owned;
      playBtn.textContent = '▶ Play';
      playBtn.addEventListener('click', () => {
        ctx.audio.playCassetteClunk();
        if (stem.id === 'study_ceg_chord') {
          ctx.audio.playTapeSample(false, true);
          if (ctx.getCurrentRoomId() === 'storm_engine_attic') {
            if (!g.tapeHeadsCleaned) {
              readoutEl.textContent =
                'Played the synth chord into the Attic mic, but the oxidized 1978 reel-to-reel heads are still smeared solid! Clean the tape heads with high-proof alcohol on something absorbent first.';
            } else {
              g.chordTransportedToAttic = true;
              ctx.save();
              ctx.audio.playObjectiveCheck();
              if (window.MaximalPack.Ticker) window.MaximalPack.Ticker.markProgress();
              readoutEl.textContent =
                '★ PHASE LOCKED! The Study’s synth resonance locks cleanly into the Attic chrome microphone! Throw the Storm Engine Master Restart Lever now!';
              ctx.showToast('★ Attic Synth Resonance Locked!');
              ctx.reloadRoom();
            }
          } else {
            readoutEl.textContent =
              '♪ Warm analog 3-note synth chord plays from cassette. Bring this upstairs to the Storm Engine Attic’s chrome broadcast mic!';
          }
          return;
        }

        if (stem.id === 'unauthorized_robins') {
          ctx.audio.playRobinChirp();
          const nearBear = ['room1', 'room2', 'porthole_bunk'].includes(ctx.getCurrentRoomId());
          readoutEl.textContent = nearBear
            ? stem.playNearScruffyLine || 'Scruffy stares at you in silent betrayal. Turn those cheerful birds off immediately.'
            : 'Aggressively cheerful Tuesday robins chirp from the cassette. Deeply cursed.';
          return;
        }

        if (stem.requiresHalfSpeed) {
          ctx.audio.playTapeSample(recorderHalfSpeed, false);
          if (!recorderHalfSpeed) {
            readoutEl.textContent =
              '[Garbled high-pitched chipmunk squeaking!] — Flip the tape deck to 0.5x HALF-SPEED to decode this recording!';
          } else if (stem.id === 'hotline_897_fast_tape') {
            const ext897 = window.MaximalPack.data.hotline?.extensions?.['897'];
            readoutEl.textContent =
              `[0.5x DECODED]: "${ext897?.decodedHalfSpeedTranscript || stem.decodedHint}"`;
          } else {
            readoutEl.textContent =
              '[0.5x DECODED — SHIFT LOG]: "Reminder to myself: the crooked bookshelf needs all 3 house relays cleared (Study Synth B-side melody, Living Room Power Bus, and Basement Breaker). Also, hang those fairy lights in the Porthole Bunk—spiders are unionizing."';
          }
          return;
        }

        // Cozy ambient stem quick preview
        ctx.audio.setMixerStemGain(stem.id, 0.7);
        readoutEl.textContent = `Previewing cozy loop: ${stem.label}. Blend up to 4 loops together inside Porthole Bunk Chill Mode!`;
        window.setTimeout(() => {
          if (!chillActive) ctx.audio.stopAllMixerStems();
        }, 2600);
      });

      row.appendChild(info);
      row.appendChild(playBtn);
      listEl.appendChild(row);
    }
  }

  /* ------------------------------------------------------------------------
     Step 4b: Porthole Bunk Live Rain Canvas + Chill Mode Zoom & 4-Track Mixer
     ------------------------------------------------------------------------ */
  let chillActive = false;
  let portholeRaf = null;
  let portholeFlash = 0;
  let nextPortholeFlash = performance.now() + 7000;

  const portholeStreaks = Array.from({ length: 68 }, () => ({
    x: Math.random() * 800,
    y: Math.random() * 450,
    len: 10 + Math.random() * 14,
    speed: 4.5 + Math.random() * 4.5,
    alpha: 0.24 + Math.random() * 0.42,
  }));

  const portholeDrops = Array.from({ length: 28 }, () => ({
    x: Math.random() * 800,
    y: Math.random() * 450,
    r: 1.4 + Math.random() * 2.2,
    vy: 0.28 + Math.random() * 0.72,
    wobble: Math.random() * Math.PI * 2,
  }));

  function syncPortholeRain(active, isCozy, isBlueSky) {
    const canvas = document.getElementById('porthole-rain-canvas');
    const stage = document.getElementById('stage-viewport');
    if (stage) {
      // Exact zoom focal point for Chill Mode (derelict left porthole vs cozy centered porthole)
      stage.style.setProperty('--chill-origin', isCozy ? '50.1% 38%' : '21% 41%');
    }
    if (!canvas) return;
    canvas.classList.toggle('hidden', !active);
    if (!active) {
      if (portholeRaf !== null) {
        cancelAnimationFrame(portholeRaf);
        portholeRaf = null;
      }
      return;
    }
    if (portholeRaf !== null) return;

    const c2d = canvas.getContext('2d');
    if (!c2d) return;

    const draw = (now) => {
      if (!ctx || ctx.getCurrentRoomId() !== 'porthole_bunk') {
        portholeRaf = null;
        return;
      }
      const g = ctx.getGame();
      const cozyNow = Boolean(g.fairyLightsPlaced || g.bunkCozyLevel >= 2);
      const sunnyNow = Boolean(g.blueSkySabotage);
      if (stage) {
        stage.style.setProperty('--chill-origin', cozyNow ? '50.1% 38%' : '21% 41%');
      }

      const w = canvas.width;
      const h = canvas.height;
      c2d.clearRect(0, 0, w, h);

      // Exact inner brass glass circle in 800x450 coordinates (half of 1600x900)
      const cx = cozyNow ? 401 : 168;
      const cy = cozyNow ? 193 : 204;
      const radius = cozyNow ? 102 : 98;

      c2d.save();
      c2d.beginPath();
      c2d.arc(cx, cy, radius, 0, Math.PI * 2);
      c2d.clip();

      if (sunnyNow) {
        // Cheerful sunlit sparkles during Act III Blue Sky Sabotage
        c2d.fillStyle = 'rgba(255, 244, 190, 0.16)';
        c2d.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
        for (const d of portholeDrops) {
          const glow = 0.25 + 0.35 * Math.sin(now * 0.004 + d.wobble);
          c2d.fillStyle = `rgba(255, 250, 210, ${glow})`;
          const gx = cx - radius + ((d.x * 0.4) % (radius * 2));
          const gy = cy - radius + ((d.y * 0.5) % (radius * 2));
          c2d.beginPath();
          c2d.arc(gx, gy, d.r * 1.1, 0, Math.PI * 2);
          c2d.fill();
        }
      } else {
        // Subtle distant storm lightning shimmer inside porthole glass
        if (now >= nextPortholeFlash) {
          portholeFlash = 0.42;
          nextPortholeFlash = now + 8500 + Math.random() * 6500;
        }
        if (portholeFlash > 0.01) {
          c2d.fillStyle = `rgba(215, 242, 255, ${portholeFlash})`;
          c2d.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
          portholeFlash *= 0.86;
        }

        // Layer 1: Diagonal ocean storm rain streaks outside the glass
        c2d.lineWidth = 1.15;
        for (const s of portholeStreaks) {
          s.x -= s.speed * 0.42;
          s.y += s.speed;
          if (s.y > cy + radius + 20 || s.x < cx - radius - 20) {
            s.x = cx - radius + Math.random() * (radius * 2.5);
            s.y = cy - radius - Math.random() * 24;
          }
          c2d.strokeStyle = `rgba(196, 232, 252, ${s.alpha})`;
          c2d.beginPath();
          c2d.moveTo(s.x, s.y);
          c2d.lineTo(s.x - s.len * 0.42, s.y + s.len);
          c2d.stroke();
        }

        // Layer 2: Glistening raindrops beading & sliding slowly down the curved glass
        for (const d of portholeDrops) {
          d.y += d.vy;
          d.x += Math.sin(now * 0.002 + d.wobble) * 0.14;
          if (d.y > cy + radius + 8) {
            d.y = cy - radius - Math.random() * 14;
            d.x = cx - radius + Math.random() * (radius * 2);
          }
          // Subtle wet trail behind sliding droplet
          c2d.strokeStyle = 'rgba(186, 230, 253, 0.22)';
          c2d.lineWidth = d.r * 0.85;
          c2d.beginPath();
          c2d.moveTo(d.x, d.y - d.r * 4.5);
          c2d.lineTo(d.x, d.y);
          c2d.stroke();
          // Droplet bead + crisp specular glint
          c2d.fillStyle = 'rgba(224, 244, 255, 0.62)';
          c2d.beginPath();
          c2d.ellipse(d.x, d.y, d.r * 0.85, d.r * 1.15, 0, 0, Math.PI * 2);
          c2d.fill();
          c2d.fillStyle = 'rgba(255, 255, 255, 0.85)';
          c2d.fillRect(d.x - 0.5, d.y - d.r * 0.5, 1.2, 1.2);
        }
      }

      c2d.restore();
      portholeRaf = requestAnimationFrame(draw);
    };

    portholeRaf = requestAnimationFrame(draw);
  }

  const mixerLevels = {
    solarium_rain: 0.65,
    kitchen_kettle: 0,
    poolroom_echo_water: 0,
    study_tube_hum: 0.35,
    attic_sheet_thunder: 0,
  };

  function enterChillMode() {
    if (!ctx) return;
    const g = ctx.getGame();
    chillActive = true;
    ctx.closeModal(true);
    ctx.dismissDialogue();

    const frame = document.getElementById('game-frame');
    const chillBar = document.getElementById('chill-bar');
    if (frame) frame.classList.add('is-chill-mode');
    if (chillBar) chillBar.classList.remove('hidden');
    if (window.MaximalPack && window.MaximalPack.Ticker) {
      window.MaximalPack.Ticker.setChillHidden(true);
    }

    renderChillMixer();

    if (g.blueSkySabotage) {
      ctx.audio.setBlueSkyBirds(true);
      ctx.showToast('☀ BLINDING TUESDAY SUNSHINE & ROBINS! Fix the Attic Storm Engine!', 4200);
    } else {
      // Swell active mixer stems smoothly
      for (const [id, lv] of Object.entries(mixerLevels)) {
        if (lv > 0) ctx.audio.setMixerStemGain(id, lv);
      }
    }
  }

  function exitChillMode() {
    if (!chillActive) return;
    chillActive = false;
    const frame = document.getElementById('game-frame');
    const chillBar = document.getElementById('chill-bar');
    if (frame) frame.classList.remove('is-chill-mode');
    if (chillBar) chillBar.classList.add('hidden');
    if (window.MaximalPack && window.MaximalPack.Ticker) {
      window.MaximalPack.Ticker.setChillHidden(false);
    }
    if (ctx) {
      ctx.audio.stopAllMixerStems();
      if (!ctx.getGame().blueSkySabotage) {
        ctx.audio.setRoomAmbience(ctx.getCurrentRoomId());
      }
    }
  }

  function renderChillMixer() {
    if (!ctx) return;
    const g = ctx.getGame();
    const stems = (window.MaximalPack && window.MaximalPack.data.recorder?.cozyStems) || [];
    const wrap = document.getElementById('chill-faders');
    const banner = document.getElementById('chill-title');
    if (!wrap || !banner) return;

    if (g.blueSkySabotage) {
      banner.textContent = '☀ BLUE SKY SABOTAGE — UNAUTHORIZED ROBINS DETECTED';
    } else {
      banner.textContent = 'PORTHOLE BUNK · 4-TRACK COZY SOUNDSCAPE MIXER';
    }

    wrap.innerHTML = '';
    const collected = new Set(g.recordedStems || []);
    // Always unlock solarium_rain & study_tube_hum as starter bunk faders so Chill Mode feels great immediately!
    collected.add('solarium_rain');
    collected.add('study_tube_hum');

    for (const s of stems) {
      const unlocked = collected.has(s.id);
      const col = document.createElement('label');
      col.className = `chill-fader${unlocked ? '' : ' is-locked'}`;
      const val = unlocked ? Math.round((mixerLevels[s.id] || 0) * 100) : 0;
      col.innerHTML = `
        <span class="chill-fader-name">${s.label.split(' ')[0]} ${s.label.split(' ')[1] || ''}</span>
        <input type="range" min="0" max="100" value="${val}" ${unlocked ? '' : 'disabled'} />
        <small>${unlocked ? `${val}%` : 'Record w/ Tape'}</small>
      `;
      const input = col.querySelector('input');
      const small = col.querySelector('small');
      if (input && unlocked) {
        input.addEventListener('input', () => {
          const pct = Number(input.value) || 0;
          mixerLevels[s.id] = pct / 100;
          if (small) small.textContent = `${pct}%`;
          ctx.audio.setMixerStemGain(s.id, mixerLevels[s.id]);
        });
      }
      wrap.appendChild(col);
    }

    if (g.blueSkySabotage && g.fieldRecorderOwned) {
      const recBirdBtn = document.createElement('button');
      recBirdBtn.type = 'button';
      recBirdBtn.className = 'dbg-btn is-accent';
      recBirdBtn.textContent = '● Record Cursed Robins';
      recBirdBtn.addEventListener('click', () => {
        recordStem('unauthorized_robins', 'TRACK 04: UNAUTHORIZED ROBINS');
      });
      wrap.appendChild(recBirdBtn);
    }
  }

  /* ------------------------------------------------------------------------
     Step 5a: Dynamic SVG Red-Yarn Bunk Rumor Wall (data/maximal/rumors.json)
     ------------------------------------------------------------------------ */
  function renderRumorWall(visible) {
    const layer = document.getElementById('rumor-wall-layer');
    if (!layer) return;
    if (!visible || !ctx) {
      layer.classList.add('hidden');
      layer.innerHTML = '';
      return;
    }

    const cfg = window.MaximalPack && window.MaximalPack.data.rumors;
    if (!cfg) return;
    const g = ctx.getGame();

    layer.classList.remove('hidden');
    layer.innerHTML = '';

    // 1. SVG Red-Yarn Layer behind Polaroid nodes
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', 'rumor-yarn-svg');
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.setAttribute('preserveAspectRatio', 'none');

    const nodeById = {};
    for (const n of cfg.nodes || []) nodeById[n.id] = n;

    for (const link of cfg.links || []) {
      if (link.unlockFlag && !g[link.unlockFlag]) continue;
      const a = nodeById[link.from];
      const b = nodeById[link.to];
      if (!a || !b) continue;

      const line = document.createElementNS(SVG_NS, 'line');
      line.setAttribute('x1', String(a.x));
      line.setAttribute('y1', String(a.y));
      line.setAttribute('x2', String(b.x));
      line.setAttribute('y2', String(b.y));
      line.setAttribute('stroke', '#d93829');
      line.setAttribute('stroke-width', '0.45');
      line.setAttribute('stroke-linecap', 'round');
      svg.appendChild(line);
    }
    layer.appendChild(svg);

    // 2. Dynamic Polaroid Nodes (Mystery / Active LEAD / OFF DUTY)
    const discovered = new Set(Array.isArray(g.discoveredRooms) ? g.discoveredRooms : []);
    const inAct2Plus = Boolean(g.act1LocksCleared || (g.currentAct || 1) >= 2 || g.visitedGarage || g.visitedBathroom);

    for (const node of cfg.nodes || []) {
      const act2Lead = inAct2Plus && (node.id === 'node_garage_wagon' || node.id === 'node_mirror_361');
      const unlocked =
        !node.unlockFlag ||
        Boolean(g[node.unlockFlag]) ||
        (node.room && discovered.has(node.room)) ||
        act2Lead ||
        node.id === 'node_study_override';
      const solved = Boolean(node.solvedFlag && g[node.solvedFlag]);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `rumor-node ${!unlocked ? 'is-mystery' : solved ? 'is-solved' : 'is-active'}`;
      card.style.left = `${node.x}%`;
      card.style.top = `${node.y}%`;
      card.style.setProperty('--tilt', `${node.tilt || 0}deg`);

      if (!unlocked) {
        card.innerHTML = `<span class="rumor-pin"></span><span class="rumor-q">?</span><span class="rumor-title">???</span>`;
        card.addEventListener('click', (e) => {
          e.stopPropagation();
          ctx.audio.playPushpinThunk();
          ctx.showDialogue('An unexplored wing of the house. Follow your active leads to pin a Polaroid here!');
        });
      } else {
        const snippet = node.short ? `<span class="rumor-snippet">${node.short}</span>` : '';
        card.innerHTML = `
          <span class="rumor-pin ${solved ? 'is-green' : 'is-red'}"></span>
          ${!solved ? '<span class="rumor-tab">LEAD</span>' : '<span class="rumor-stamp">DONE</span>'}
          <span class="rumor-title">${node.title}</span>
          ${snippet}
        `;
        card.addEventListener('click', (e) => {
          e.stopPropagation();
          ctx.audio.playPushpinThunk();
          ctx.showDialogue(`${node.title}${solved ? ' [DONE]' : ''}: ${node.summary}`);
        });
      }
      layer.appendChild(card);
    }
  }

  /* ------------------------------------------------------------------------
     Step 5b: Rotary Hotline 3-Digit Escalation (411, 361, 204, 897)
     ------------------------------------------------------------------------ */
  function handleMaximalDial(cleanCode, replyEl) {
    if (!ctx) return false;
    const cfg = window.MaximalPack && window.MaximalPack.data.hotline;
    if (!cfg || !cfg.extensions) return false;
    const g = ctx.getGame();

    if (cleanCode === '411') {
      const puzzles = cfg.extensions['411'].puzzles || {};
      const order = [
        'wagonBatteryCharged',
        'tubValveOpened',
        'capsuleRetrieved',
        'redSlideProjected',
        'tapeHeadsCleaned',
        'chordTransportedToAttic',
      ];
      const nextKey = order.find((k) => !g[k]);
      ctx.audio.playObjectiveCheck();
      if (!nextKey) {
        replyEl.textContent =
          'Maintenance Desk: All Act II & III house subsystems are green! Head to the Study Broadcast Console: 89.7 MHz + C–E–G + UP/DOWN/DOWN/UP + BROADCAST!';
        return true;
      }
      if (!g.hotlineCalls || typeof g.hotlineCalls !== 'object') g.hotlineCalls = {};
      const count = g.hotlineCalls[nextKey] || 0;
      const stages = puzzles[nextKey] || [];
      const line = stages[Math.min(count, stages.length - 1)] || 'Keep exploring!';
      g.hotlineCalls[nextKey] = count + 1;
      ctx.save();
      const tierLabel = count === 0 ? '[Soft Nudge]' : count === 1 ? '[Specific Pair]' : '[Mercy Rule]';
      replyEl.textContent = `${tierLabel} ${line}`;
      return true;
    }

    if (cleanCode === '361' || cleanCode === '204') {
      const ext = cfg.extensions[cleanCode];
      ctx.audio.playPickup();
      replyEl.textContent = `${ext.name}: "${ext.transcript}"`;
      return true;
    }

    if (cleanCode === '897') {
      const ext = cfg.extensions['897'];
      ctx.audio.playTapeSample(false, false);
      replyEl.innerHTML = '';
      const p = document.createElement('span');
      p.textContent = `${ext.name}: ${ext.transcript} `;
      replyEl.appendChild(p);
      if (g.fieldRecorderOwned || ctx.hasItem('field_recorder')) {
        const recBtn = document.createElement('button');
        recBtn.type = 'button';
        recBtn.className = 'dbg-btn is-accent';
        recBtn.style.marginTop = '8px';
        recBtn.textContent = '● Record 8-9-7 to Pocket Field Recorder';
        recBtn.addEventListener('click', () => {
          recordStem('hotline_897_fast_tape', 'EXT 8-9-7 PHANTOM CARRIER');
          p.textContent = 'Recorded EXT 8-9-7 to cassette! Open your Pocket Field Recorder and flip SPEED to 0.5x to decode it!';
        });
        replyEl.appendChild(document.createElement('br'));
        replyEl.appendChild(recBtn);
      }
      return true;
    }

    return false;
  }

  /* ------------------------------------------------------------------------
     Step 5c: Tactile 3-Pin Brass Lockpick Widget (data/maximal/lockpick.json)
     ------------------------------------------------------------------------ */
  const lpState = {
    pins: [0, 0, 0], // current lift 0..1
    set: [false, false, false],
    falseSetDeg: 0,
    fails: 0,
  };

  function openLockpickModal() {
    if (!ctx) return;
    lpState.pins = [0.15, 0.15, 0.15];
    lpState.set = [false, false, false];
    lpState.falseSetDeg = 0;
    renderLockpickModal('Apply tension with the flathead and probe pins in binding order! (Hint: feel for the tight spool pin first.)');
    ctx.openModal('lockpick');
  }

  function renderLockpickModal(statusText) {
    const cfg = (window.MaximalPack && window.MaximalPack.data.lockpick) || {
      pins: [
        { index: 1, bindingOrder: 2, shearLineY: 0.62, tolerance: 0.08, isSpool: false },
        { index: 2, bindingOrder: 1, shearLineY: 0.74, tolerance: 0.07, isSpool: true, falseSetAngleDeg: 8 },
        { index: 3, bindingOrder: 3, shearLineY: 0.55, tolerance: 0.08, isSpool: false },
      ],
    };

    const pinsWrap = document.getElementById('lockpick-pins');
    const coreEl = document.getElementById('lockpick-core');
    const msgEl = document.getElementById('lockpick-msg');
    const bypassBtn = document.getElementById('lockpick-bypass-btn');
    if (!pinsWrap || !coreEl || !msgEl) return;

    coreEl.style.transform = `rotate(${lpState.falseSetDeg}deg)`;
    msgEl.textContent = statusText || '';
    if (bypassBtn) {
      bypassBtn.classList.toggle('hidden', lpState.fails < 3);
      bypassBtn.onclick = () => completeLockpick(true);
    }

    const nextOrder = lpState.set.filter(Boolean).length + 1;
    pinsWrap.innerHTML = '';

    cfg.pins.forEach((pinCfg, idx) => {
      const col = document.createElement('div');
      col.className = `lp-pin-col${lpState.set[idx] ? ' is-set' : ''}`;
      const liftPct = Math.round(lpState.pins[idx] * 100);
      const shearPct = Math.round(pinCfg.shearLineY * 100);

      col.innerHTML = `
        <div class="lp-chamber">
          <div class="lp-shear-line" style="bottom:${shearPct}%"></div>
          <div class="lp-pin-brass" style="bottom:${liftPct}%"></div>
        </div>
        <span class="lp-pin-label">PIN ${pinCfg.index}${pinCfg.isSpool ? ' ★' : ''}</span>
        <button type="button" class="dbg-btn lp-nudge-btn" ${lpState.set[idx] ? 'disabled' : ''}>▲ Lift</button>
      `;

      const btn = col.querySelector('.lp-nudge-btn');
      if (btn && !lpState.set[idx]) {
        btn.addEventListener('click', () => {
          // If wrong binding order, spring bounces softly
          if (pinCfg.bindingOrder !== nextOrder) {
            ctx.audio.playClick();
            renderLockpickModal(`Pin ${pinCfg.index} feels springy and loose — another pin is binding first!`);
            return;
          }

          lpState.pins[idx] = Math.min(0.95, lpState.pins[idx] + 0.16);
          const diff = lpState.pins[idx] - pinCfg.shearLineY;

          if (Math.abs(diff) <= pinCfg.tolerance + 0.04) {
            lpState.pins[idx] = pinCfg.shearLineY;
            lpState.set[idx] = true;
            if (pinCfg.isSpool) {
              lpState.falseSetDeg = pinCfg.falseSetAngleDeg || 8;
              ctx.audio.playLockpickCue('falseSet');
              renderLockpickModal(`*THUNK!* Pin ${pinCfg.index} dropped into an 8° spool false set! Keep probing the remaining pins!`);
            } else if (lpState.set.every(Boolean)) {
              completeLockpick(false);
            } else {
              ctx.audio.playLockpickCue('bindingClick');
              renderLockpickModal(`*CLICK!* Pin ${pinCfg.index} set cleanly at the shear line!`);
            }
          } else if (diff > pinCfg.tolerance + 0.04) {
            lpState.fails += 1;
            lpState.pins = [0.15, 0.15, 0.15];
            lpState.set = [false, false, false];
            lpState.falseSetDeg = 0;
            ctx.audio.playLockpickCue('overshoot');
            renderLockpickModal(`*SNAP!* Overshot Pin ${pinCfg.index} — all pins reset! (${lpState.fails >= 3 ? 'Accessibility bypass unlocked below!' : 'Try lifting gently.'})`);
          } else {
            ctx.audio.playClick();
            renderLockpickModal(`Lifting Pin ${pinCfg.index}... feels stiff and binding—almost at the shear line!`);
          }
        });
      }
      pinsWrap.appendChild(col);
    });
  }

  function completeLockpick(usedBypass) {
    if (!ctx) return;
    const g = ctx.getGame();
    g.garageToolboxUnlocked = true;
    ctx.audio.playLockpickCue('unlocked');
    ctx.addItem('cozy_clip_lamp');
    ctx.save();
    if (window.MaximalPack.Ticker) window.MaximalPack.Ticker.markProgress();
    ctx.closeModal(true);
    ctx.showToast('🔓 Toolbox Unlocked! Got Clip-On Reading Lamp!');
    ctx.showDialogue(
      usedBypass
        ? '*CLACK-POP!* Violently jiggled the tension wrench until the 1978 brass shackle surrendered! Grabbed the Clip-On Reading Lamp for the Porthole Bunk!'
        : '*CLICK-POP!* Smooth core turn—the brass shackle springs open! Grabbed the warm tungsten Clip-On Reading Lamp for the Porthole Bunk!'
    );
    ctx.reloadRoom();
  }

  /* ------------------------------------------------------------------------
     Step 6: Day-1 Study Knowledge Gate (89.7 MHz + C-E-G + UP/DOWN/DOWN/UP)
     + Any% Speedrun Roast + Act III Blue Sky Twist
     ------------------------------------------------------------------------ */
  function openConsoleTunerModal() {
    if (!ctx) return;
    const g = ctx.getGame();
    const slider = document.getElementById('console-freq-slider');
    const valEl = document.getElementById('console-freq-val');
    const statusEl = document.getElementById('console-freq-status');
    if (!slider || !valEl || !statusEl) return;

    const current = g.consoleFreq || 88.4;
    slider.value = current.toFixed(1);
    const update = () => {
      const f = Number(slider.value);
      g.consoleFreq = f;
      valEl.textContent = `${f.toFixed(1)} MHz`;
      const locked = Math.abs(f - 89.7) < 0.05;
      statusEl.textContent = locked ? '★ CARRIER LOCKED: 89.7 MHz!' : 'SWEEPING FM BAND... (TARGET: 89.7 MHz)';
      statusEl.classList.toggle('is-success', locked);
      ctx.save();
      if (locked) ctx.audio.playRadioLock(0);
    };
    slider.oninput = update;
    update();
    ctx.openModal('console-tuner');
  }

  function openConsoleTogglesModal() {
    if (!ctx) return;
    const g = ctx.getGame();
    if (!Array.isArray(g.consoleToggles) || g.consoleToggles.length !== 4) {
      g.consoleToggles = ['DOWN', 'DOWN', 'DOWN', 'DOWN'];
    }
    renderConsoleToggles();
    ctx.openModal('console-toggles');
  }

  function renderConsoleToggles() {
    const g = ctx.getGame();
    const wrap = document.getElementById('console-toggles-grid');
    const msg = document.getElementById('console-toggles-msg');
    if (!wrap || !msg) return;
    wrap.innerHTML = '';

    g.consoleToggles.forEach((pos, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `toggle-switch-btn${pos === 'UP' ? ' is-up' : ''}`;
      btn.innerHTML = `<span class="ts-num">SW-${idx + 1}</span><span class="ts-pos">${pos}</span>`;
      btn.addEventListener('click', () => {
        g.consoleToggles[idx] = g.consoleToggles[idx] === 'UP' ? 'DOWN' : 'UP';
        ctx.audio.playLampSwitch(g.consoleToggles[idx] === 'UP');
        ctx.save();
        renderConsoleToggles();
      });
      wrap.appendChild(btn);
    });

    const match = g.consoleToggles.join('/') === 'UP/DOWN/DOWN/UP';
    msg.textContent = match
      ? 'Pattern set: UP / DOWN / DOWN / UP — auxiliary weather-sync bus armed!'
      : `Current pattern: ${g.consoleToggles.join(' / ')} (Check the Attic PROJECT: COZY STORM blueprint if unsure.)`;
  }

  function attemptBroadcastOverride() {
    if (!ctx) return;
    const g = ctx.getGame();
    const freqOk = Math.abs((g.consoleFreq || 0) - 89.7) < 0.05;
    const chordOk = Boolean(g.synthCodePlayed || g.consoleChordArmed);
    const togglesOk = Array.isArray(g.consoleToggles) && g.consoleToggles.join('/') === 'UP/DOWN/DOWN/UP';

    if (!freqOk || !chordOk || !togglesOk) {
      const missing = [];
      if (!freqOk) missing.push('FM Dial -> 89.7 MHz');
      if (!chordOk) missing.push('Mini-Synth -> 3-Note Override Chord');
      if (!togglesOk) missing.push('4 Toggles -> Attic Pattern');
      ctx.audio.playErrorBuzz();
      ctx.showDialogue(
        `Safety cage clicks, but the transmitter stays on standby! Still needed on this console: ${missing.join(' · ')}.`
      );
      return;
    }

    // Knowledge Gate Cleared! Check if player pulled off the Day-1 Any% Speedrun!
    const isAnyPercent = !g.visitedAttic || !g.visitedBathroom;
    g.broadcastLive = true;
    g.broadcastComplete = true;
    g.anyPercentSpeedrun = isAnyPercent;
    g.blueSkySabotage = false;
    ctx.audio.setBlueSkyBirds(false);
    ctx.save();
    ctx.updateVisuals();

    if (isAnyPercent) {
      const egg = window.MaximalPack.data.rooms?.rooms?.study_console?.speedrunEasterEgg || {};
      let roast =
        egg.stationLogRoast ||
        'SIGNAL LOCKED — 89.7 MHz CLEAR. Wait... you skipped the entire house?! Enjoy your Any% trophy, you absolute menace.';
      if ((g.bunkCozyLevel || 0) < 2 && egg.coldBunkAddendum) {
        roast += egg.coldBunkAddendum;
      }
      if (window.MaximalPack.Ticker) {
        window.MaximalPack.Ticker.triggerInterrupt('any_percent_clear');
      }
      ctx.openEndingWithCustomLead(roast);
    } else {
      if (window.MaximalPack.Ticker) {
        window.MaximalPack.Ticker.refresh();
      }
      ctx.openEndingWithCustomLead(null);
    }
  }

  function openDollhouseModal() {
    if (!ctx) return;
    renderDollhouseModal(
      'You lean over the illuminated scale replica. Tiny brass switches and miniature props sit inside each room—wired straight into the floorboards.'
    );
    ctx.openModal('dollhouse');
  }

  function renderDollhouseModal(statusText) {
    if (!ctx) return;
    const g = ctx.getGame();
    const listEl = document.getElementById('dollhouse-controls');
    const msgEl = document.getElementById('dollhouse-msg');
    if (!listEl || !msgEl) return;

    msgEl.textContent = statusText || '';
    listEl.innerHTML = '';

    const gnomeSteps = Math.min(4, g.gnomeShiftCount || 0);
    const gnomeLabel =
      gnomeSteps === 0 ? 'By the Yard Tree' : gnomeSteps <= 2 ? 'Peeking Closer' : 'Nose Pressed to Glass';
    const studyLampsOn = Boolean(g.deskLampOn || g.floorLampOn);

    const rows = [
      {
        title: '1F Solarium Yard · Tiny Ceramic Gnome',
        sub: `Current position: ${gnomeLabel} (visible if you walk back to the Solarium!)`,
        btnLabel: 'Nudge Gnome Closer',
        accent: false,
        disabled: false,
        onClick: () => {
          const next = gnomeSteps === 0 ? 2 : gnomeSteps <= 2 ? 4 : 0;
          g.gnomeShiftCount = next;
          ctx.audio.playPushpinThunk();
          ctx.save();
          ctx.updateVisuals();
          const line =
            next === 0
              ? 'Scuttled the tiny plastic gnome back out by the miniature yard tree. Somewhere downstairs, a real garden ornament scraped across wet grass.'
              : next === 2
                ? 'Shifted the tiny gnome halfway across the miniature lawn. A faint ceramic *clink* echoed from the Solarium downstairs...'
                : 'Pressed the tiny gnome’s nose right up against the miniature greenhouse glass! Go peek out the real Solarium window!';
          renderDollhouseModal(line);
        },
      },
      {
        title: '2F Living Room · Chandelier & HO Train Switch',
        sub: g.dollhouseLivingTurbo
          ? 'Active: Synthwave Violet Chandelier + Reverse Turbo HO Express!'
          : 'Current: Warm Amber Chandelier + Standard Forward Track',
        btnLabel: g.dollhouseLivingTurbo ? 'Restore Warm Amber' : 'Flip to Violet Reverse-Turbo',
        accent: Boolean(g.dollhouseLivingTurbo),
        disabled: false,
        onClick: () => {
          g.dollhouseLivingTurbo = !g.dollhouseLivingTurbo;
          ctx.audio.playLampSwitch(g.dollhouseLivingTurbo);
          ctx.save();
          ctx.updateVisuals();
          renderDollhouseModal(
            g.dollhouseLivingTurbo
              ? '*FZZT-CLICK!* The tiny 2F chandelier snaps to electric synthwave violet and the miniature train roars backwards! Walk back to the real Living Room to see it!'
              : 'Clicked the tiny 2F chandelier switch back to cozy warm amber and normal forward track polarity.'
          );
        },
      },
      {
        title: '3F Study · Miniature Desk & Floor Lamps',
        sub: studyLampsOn
          ? 'Current: Study Lamps ON (glowing warmly through the tiny attic window)'
          : 'Current: Study Lights OUT (dark room — perfect for glow-in-the-dark stars!)',
        btnLabel: studyLampsOn ? 'Click Lamps OFF' : 'Click Lamps ON',
        accent: false,
        disabled: false,
        onClick: () => {
          const next = !studyLampsOn;
          g.deskLampOn = next;
          g.floorLampOn = next;
          ctx.audio.playLampSwitch(next);
          ctx.save();
          ctx.updateVisuals();
          renderDollhouseModal(
            next
              ? 'Clicked the tiny dollhouse Study lamps ON — two warm pinpoints light up in the replica’s attic room.'
              : 'Clicked the tiny dollhouse Study lamps OFF — somewhere across the house, the real Study just went pitch dark!'
          );
        },
      },
    ];

    // Mini 2-Step Voodoo Puzzle: Roof Antenna Mast -> Secret Shingle Latch
    if (g.dollhouseSolved) {
      rows.push({
        title: '3F Roof Peak · Antenna Mast & Attic Hatch',
        sub: g.stormRestarted
          ? 'Mast locked NORTH · Real Attic Hatch open · Cozy storm restored!'
          : 'Mast locked NORTH · Real Attic Hatch popped wide open upstairs!',
        btnLabel: '✓ Attic Hatch Open',
        accent: true,
        disabled: true,
        onClick: null,
      });
    } else if (!g.redSlideProjected) {
      rows.push({
        title: '3F Roof Peak · Tiny Copper Antenna Mast & Shingles',
        sub: 'Dozens of tiny wooden shingles and a stiff little copper mast on the roof peak.',
        btnLabel: 'Inspect Roof Mechanism',
        accent: false,
        disabled: false,
        onClick: () => {
          ctx.audio.playClick();
          renderDollhouseModal(
            'The tiny copper roof mast is stiff and the cedar shingles look seamless. That washed-out blueprint on the pull-down projector screen might be hiding how this roof unlocks...'
          );
        },
      });
    } else if (!g.dollhouseVaneStorm) {
      rows.push({
        title: '3F Roof Peak · Tiny Copper Antenna Mast (Red Blueprint Clue)',
        sub: 'Currently pointing EAST. The crimson projection screen shows turning it to NORTH unjams a roof latch!',
        btnLabel: 'Rotate Mast → NORTH',
        accent: true,
        disabled: false,
        onClick: () => {
          g.dollhouseVaneStorm = true;
          ctx.audio.playClang();
          ctx.save();
          renderDollhouseModal(
            '*CLINK-SNICK!* Rotating the tiny copper antenna mast to NORTH slid a miniature brass pin free right under the gable shingle!'
          );
        },
      });
    } else {
      rows.push({
        title: '3F Roof Peak · Unjammed Brass Shingle Latch',
        sub: 'Mast aligned NORTH! The hidden gable shingle latch is loose and ready to pop open!',
        btnLabel: '★ Pop Attic Shingle Latch!',
        accent: true,
        disabled: false,
        onClick: () => {
          ctx.closeModal(true);
          triggerBlueSkyTwist();
        },
      });
    }

    rows.forEach((r) => {
      const row = document.createElement('div');
      row.className = 'rec-row';
      row.innerHTML = `
        <div class="rec-info">
          <strong>${r.title}</strong>
          <span>${r.sub}</span>
        </div>
        <div class="rec-btns">
          <button type="button" class="dbg-btn${r.accent ? ' is-accent' : ''}" ${r.disabled ? 'disabled' : ''}>${r.btnLabel}</button>
        </div>
      `;
      const btn = row.querySelector('button');
      if (btn && r.onClick) {
        btn.addEventListener('click', r.onClick);
      }
      listEl.appendChild(row);
    });
  }

  function triggerBlueSkyTwist() {
    if (!ctx) return;
    const g = ctx.getGame();
    if (!g.redSlideProjected) {
      ctx.audio.playClick();
      ctx.showDialogue(
        'Every miniature window glows in sync with this house—even your tiny Porthole Bunk! Check the projection screen once you filter out the drafting clutter.'
      );
      return;
    }
    if (g.dollhouseSolved) {
      ctx.showDialogue(
        g.stormRestarted
          ? 'The tiny dollhouse attic latch is open and the fake rain is hammering the tiny roof again.'
          : 'Already popped the real Attic Hatch upstairs! Climb up into the Storm Engine Attic and fix that awful Tuesday sunshine!'
      );
      return;
    }
    g.dollhouseSolved = true;
    g.dollhouseVaneStorm = true;
    if (!g.stormRestarted) {
      g.blueSkySabotage = true;
      ctx.audio.setBlueSkyBirds(true);
      if (window.MaximalPack.Ticker) {
        window.MaximalPack.Ticker.markProgress();
        window.MaximalPack.Ticker.triggerInterrupt('blue_sky_triggered');
      }
    }
    ctx.save();
    ctx.updateVisuals();
    ctx.reloadRoom();
    ctx.showToast('★ NEW ROOM UNLOCKED: Storm Engine Attic! (Bottom-right exit here or Map!) — ☀ Storm Rig Offline!', 5200);
    ctx.showDialogue(
      'CLICK! Popping the tiny gable shingle latch springs the real Attic Hatch wide open upstairs—AND accidentally knocks the house weather rig offline! Blinding Tuesday sunshine and loud robins flood the skylight! Climb into the Storm Engine Attic!'
    );
  }

  window.MaximalWidgets = {
    init,
    getRecordableStemForContext,
    recordStem,
    openRecorderModal,
    enterChillMode,
    exitChillMode,
    syncPortholeRain,
    isChillActive: () => chillActive,
    renderRumorWall,
    handleMaximalDial,
    openLockpickModal,
    openConsoleTunerModal,
    openConsoleTogglesModal,
    attemptBroadcastOverride,
    openDollhouseModal,
    triggerBlueSkyTwist,
  };
})();
