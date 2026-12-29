/* ==========================================================================
   kolemcrae.com — Point-and-Click Adventure Engine (Full 2-Room Build)
   Zero-dependency vanilla JS, local-first & GitHub Pages ready
   ========================================================================== */

(() => {
  'use strict';

  const STAGE_W = 1344;
  const STAGE_H = 628;
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const STORAGE_KEY = 'kole_room_state_v1';

  const VERBS = {
    look: 'Look at',
    use: 'Use',
    pickup: 'Pick up',
    talk: 'Talk to',
  };

  const SYNTH_KEYMAP = {
    a: 'C4',
    s: 'D4',
    d: 'E4',
    f: 'F4',
    g: 'G4',
    h: 'A4',
    j: 'B4',
    k: 'C5',
  };

  const RADIO_STATIONS = [
    {
      id: 'CH-01',
      freq: 89.7,
      name: '89.7 MHz — LOST ASTRONAUT RADIO',
      text: '"You\'re tuned to 89.7, Lost Astronaut Radio. Coming up next: forty-five minutes of warm analog tape hiss, slow synth pads, and zero traffic delays across the Kuiper Belt."',
    },
    {
      id: 'CH-02',
      freq: 93.0,
      name: '93.0 MHz — DEEP-ORBIT PIRATE RELAY',
      text: '"Kshhh—attention local galaxy: whoever left a ceramic umbrella stand unattended in a basement study, please retrieve it. Its puns are interfering with our subspace telemetry."',
    },
    {
      id: 'CH-03',
      freq: 101.0,
      name: '101.0 MHz — TEMPORAL CLOCK DRIFT',
      text: '"One-zero... one-zero... Advisory for Sector 1993: local study wall clocks remain permanently synchronized to 10:10. Do not attempt to observe daylight savings."',
    },
    {
      id: 'CH-04',
      freq: 107.4,
      name: '107.4 MHz — TORONTO GROUND CONTROL',
      text: '"Ground Control to Secret Broadcast Pod: your municipal permit for a starship fuselage behind a crooked wooden bookshelf was denied three times. Please stop pressing the big red button."',
    },
  ];

  const ITEMS = {
    umbrella: {
      id: 'umbrella',
      name: 'Umbrella',
      short: 'Umbrella',
      look: 'A purple-handled umbrella with a sturdy curved hook. Great for rain or questionable reaching.',
      svg: `<svg class="inv-icon" viewBox="0 0 48 48" aria-hidden="true">
        <path d="M10 22 C12 10, 36 10, 38 22 Z" fill="#6b728e" stroke="#141821" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M17 22 C18 13, 30 13, 31 22" fill="none" stroke="#9ea6c4" stroke-width="2"/>
        <path d="M24 9 L24 35 C24 40, 31 40, 31 35" fill="none" stroke="#cba6f7" stroke-width="3.5" stroke-linecap="round"/>
      </svg>`,
    },
    key: {
      id: 'key',
      name: 'Brass Key',
      short: 'Brass Key',
      look: 'A small brass key snagged off the ceiling mobile. Looks just the right size for a desk drawer.',
      svg: `<svg class="inv-icon" viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="15" cy="24" r="8" fill="#f9d276" stroke="#141821" stroke-width="2.5"/>
        <circle cx="15" cy="24" r="3" fill="#2d313c"/>
        <path d="M23 24 L41 24 M34 24 L34 31 M39 24 L39 29" stroke="#f9d276" stroke-width="4" stroke-linecap="round"/>
      </svg>`,
    },
    floppy: {
      id: 'floppy',
      name: 'Floppy Disk',
      short: 'NEON_OS',
      look: "A 3.5-inch floppy labeled 'NEON_OS.DSK'. Peak 1.44 MB of antigravity firmware.",
      svg: `<svg class="inv-icon" viewBox="0 0 48 48" aria-hidden="true">
        <path d="M10 8 L34 8 L39 13 L39 40 L10 40 Z" fill="#5877b8" stroke="#141821" stroke-width="2.5" stroke-linejoin="round"/>
        <rect x="16" y="8" width="14" height="12" fill="#d5dce8" stroke="#141821" stroke-width="2"/>
        <rect x="24" y="10" width="3.5" height="8" fill="#2d313c"/>
        <rect x="15" y="25" width="19" height="13" rx="1" fill="#f6f0de" stroke="#141821" stroke-width="2"/>
        <line x1="18" y1="30" x2="31" y2="30" stroke="#7c879e" stroke-width="2"/>
        <line x1="18" y1="34" x2="28" y2="34" stroke="#7c879e" stroke-width="2"/>
      </svg>`,
    },
    wrench: {
      id: 'wrench',
      name: 'Wrench',
      short: 'Wrench',
      look: 'A solid steel open-end wrench. No longer defying Newton.',
      svg: `<svg class="inv-icon" viewBox="0 0 48 48" aria-hidden="true">
        <path d="M13 35 L29 19 M29 19 C28 14, 31 9, 36 9 L33 14 L36 17 L41 14 C41 19, 36 22, 31 21" fill="none" stroke="#c7d3e3" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="13" cy="35" r="4.5" fill="#9fb0c7" stroke="#141821" stroke-width="2"/>
      </svg>`,
    },
    gear: {
      id: 'gear',
      name: 'Brass Gear',
      short: 'Brass Gear',
      look: 'A shiny spare brass gear pulled from the parts box. Looks turntable-sized.',
      svg: `<svg class="inv-icon" viewBox="0 0 48 48" aria-hidden="true">
        <g stroke="#141821" stroke-width="2" fill="#eab854">
          <rect x="21" y="6" width="6" height="36" rx="1.5"/>
          <rect x="6" y="21" width="36" height="6" rx="1.5"/>
          <rect x="21" y="6" width="6" height="36" rx="1.5" transform="rotate(45 24 24)"/>
          <rect x="21" y="6" width="6" height="36" rx="1.5" transform="rotate(-45 24 24)"/>
          <circle cx="24" cy="24" r="11"/>
        </g>
        <circle cx="24" cy="24" r="4.5" fill="#2d313c" stroke="#141821" stroke-width="2"/>
      </svg>`,
    },
    trophy: {
      id: 'trophy',
      name: 'Golden Tentacle',
      short: 'Tentacle',
      look: 'A limited-edition Golden Tentacle Figurine pulled from behind Room 1’s alien mesa painting. Somebody outside the porthole would love this.',
      svg: `<svg class="inv-icon" viewBox="0 0 48 48" aria-hidden="true">
        <rect x="11" y="36" width="26" height="7" rx="2" fill="#eab854" stroke="#141821" stroke-width="2.5"/>
        <path d="M16 36 C13 22, 16 10, 24 5 C32 10, 35 22, 32 36 Z" fill="#ffd86b" stroke="#141821" stroke-width="2.5" stroke-linejoin="round"/>
        <circle cx="24" cy="17" r="3.2" fill="#a855f7" stroke="#141821" stroke-width="1.6"/>
        <circle cx="24" cy="27" r="3.6" fill="#a855f7" stroke="#141821" stroke-width="1.6"/>
        <line x1="19" y1="11" x2="29" y2="11" stroke="#141821" stroke-width="2.2"/>
      </svg>`,
    },
    faded_stars: {
      id: 'faded_stars',
      name: 'Faded Stars',
      short: 'Stars',
      look: 'A dusty sheet of 1990s glow-in-the-dark plastic stars. Their glow died decades ago—needs a recharge from something luminous.',
      svg: `<svg class="inv-icon" viewBox="0 0 48 48" aria-hidden="true">
        <polygon points="20,7 23,16 32,16 25,22 27,31 20,25 13,31 15,22 8,16 17,16" fill="#9fb0a8" stroke="#141821" stroke-width="2.3" stroke-linejoin="round"/>
        <polygon points="34,24 36,30 42,30 37,34 39,40 34,36 29,40 31,34 26,30 32,30" fill="#84948d" stroke="#141821" stroke-width="2" stroke-linejoin="round"/>
      </svg>`,
    },
    glow_vial: {
      id: 'glow_vial',
      name: 'Glow Vial',
      short: 'Glow Vial',
      look: 'A tiny dropper sample of glowing cyan phosphor from the bookshelf flask. Definitely voids several warranties.',
      svg: `<svg class="inv-icon" viewBox="0 0 48 48" aria-hidden="true">
        <rect x="19" y="7" width="10" height="7" rx="2" fill="#c08457" stroke="#141821" stroke-width="2.2"/>
        <path d="M18 14 L30 14 L34 36 C34 40, 31 41, 24 41 C17 41, 14 40, 14 36 Z" fill="#1e2a38" stroke="#141821" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M16 24 L32 24 L33 36 C33 39, 30 40, 24 40 C18 40, 15 39, 15 36 Z" fill="#5ffbf1"/>
        <circle cx="21" cy="31" r="2.2" fill="#ffffff" opacity="0.8"/>
        <circle cx="27" cy="35" r="1.6" fill="#ffffff" opacity="0.8"/>
      </svg>`,
    },
    glow_stars: {
      id: 'glow_stars',
      name: 'Glow Stars',
      short: 'Glow Stars',
      look: 'Supercharged 1990s glow-in-the-dark plastic stars! Stick them up high near the ceiling and turn off both lamps.',
      svg: `<svg class="inv-icon" viewBox="0 0 48 48" aria-hidden="true">
        <polygon points="20,6 23,15 33,15 25,21 28,31 20,25 12,31 15,21 7,15 17,15" fill="#7ef9d4" stroke="#141821" stroke-width="2.2" stroke-linejoin="round"/>
        <polygon points="35,23 37,29 43,29 38,33 40,39 35,35 30,39 32,33 27,29 33,29" fill="#a8fff0" stroke="#141821" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="20" cy="18" r="3" fill="#ffffff" opacity="0.85"/>
      </svg>`,
    },
  };

  const DEBUG_COLORS = [
    { stroke: '#89b4fa', fill: 'rgba(137, 180, 250, 0.16)', hover: 'rgba(137, 180, 250, 0.28)' },
    { stroke: '#a6e3a1', fill: 'rgba(166, 227, 161, 0.16)', hover: 'rgba(166, 227, 161, 0.28)' },
    { stroke: '#f38ba8', fill: 'rgba(243, 139, 168, 0.16)', hover: 'rgba(243, 139, 168, 0.28)' },
    { stroke: '#fab387', fill: 'rgba(250, 179, 135, 0.16)', hover: 'rgba(250, 179, 135, 0.28)' },
    { stroke: '#cba6f7', fill: 'rgba(203, 166, 247, 0.16)', hover: 'rgba(203, 166, 247, 0.28)' },
    { stroke: '#94e2d5', fill: 'rgba(148, 226, 213, 0.16)', hover: 'rgba(148, 226, 213, 0.28)' },
    { stroke: '#74c7ec', fill: 'rgba(116, 199, 236, 0.16)', hover: 'rgba(116, 199, 236, 0.28)' },
    { stroke: '#f5c2e7', fill: 'rgba(245, 194, 231, 0.16)', hover: 'rgba(245, 194, 231, 0.28)' },
  ];

  const params = new URLSearchParams(window.location.search);
  const DEBUG_ENABLED = params.get('debug') === '1' || params.get('debug') === 'true';

  const AudioFX = window.RoomAudio || {
    setEnabled() {},
    isEnabled: () => false,
    playSynthNote() {},
    playRecordMelody() {},
    playClick() {},
    playLampSwitch() {},
    playPickup() {},
    playObjectiveCheck() {},
    playClang() {},
    playBookshelfClunk() {},
    playDialBeep() {},
    playBusySignal() {},
    playErrorBuzz() {},
    playDoorTransition() {},
    playRedAlert() {},
    playHyperdrive() {},
    playAnomalyShift() {},
    playShadesDing() {},
    playRadioStatic() {},
    playRadioLock() {},
    playSqueak() {},
    playSip() {},
    playSpin() {},
    togglePodMusic: () => false,
    stopPodMusic() {},
    isPodMusicPlaying: () => false,
  };

  // Pure-fun, non-puzzle odd item-on-prop reactions ("<itemId>+<hotspotId>")
  const ITEM_PROP_GAGS = {
    'umbrella+monster_slippers': {
      sfx: 'squeak',
      line: 'Poked the monster slippers with the umbrella tip. They didn’t bite back, which honestly feels like a missed opportunity.',
    },
    'wrench+monster_slippers': {
      sfx: 'click',
      line: 'Tightening fuzzy monster slippers is not covered under standard pod-maintenance protocol.',
    },
    'glow_vial+monster_slippers': {
      line: 'Tempting—glow-in-the-dark monster slippers would slap at 2 AM—but I probably shouldn’t spill lab phosphor on the rug.',
    },
    'faded_stars+monster_slippers': {
      sfx: 'click',
      line: 'Balanced a tiny plastic star on the left slipper’s forehead. Very distinguished.',
    },
    'glow_stars+monster_slippers': {
      sfx: 'click',
      line: 'Wait—save the supercharged stars for up near the ceiling! Though the slipper did look briefly magical.',
    },
    'umbrella+vinyl_crate': {
      sfx: 'click',
      line: 'Used the curved umbrella handle to flip through the vinyl sleeves hands-free. Peak laziness unlocked.',
    },
    'wrench+vinyl_crate': {
      line: 'Never bring a steel wrench near mint-condition 12-inch vinyl. That’s a felony in at least three record stores.',
    },
    'glow_vial+coffee_mug': {
      line: 'Absolutely NOT making radioactive espresso. ...Wait, how much caffeine is in cyan phosphor? No, bad brain. Stop.',
    },
    'wrench+coffee_mug': {
      sfx: 'sip',
      line: 'Stirred the coffee with an open-end steel wrench. Tastes faintly of machine oil and questionable life choices.',
    },
    'umbrella+coffee_mug': {
      line: 'Dipped the umbrella tip into hot coffee? What am I, inventing the world’s worst cocktail?',
    },
    'wrench+wall_clock': {
      sfx: 'clang',
      line: 'Gave the clock gears a gentle whack with the wrench. The minute hand ticked to 10:11... then immediately snapped stubbornly back to 10:10.',
    },
    'umbrella+wall_clock': {
      sfx: 'click',
      line: 'Poked the minute hand with the umbrella. The clock refused to budge out of pure spite.',
    },
    'umbrella+teddy_bear': {
      sfx: 'squeak',
      line: 'Held the umbrella politely over the teddy bear. Sure, we’re indoors, but chivalry isn’t dead.',
    },
    'glow_vial+teddy_bear': {
      line: 'I am NOT creating a glowing radioactive teddy bear. That is literally how 1990s sci-fi disasters start.',
    },
    'faded_stars+teddy_bear': {
      sfx: 'squeak',
      line: 'Stuck a tiny gold star on his fuzzy forehead. Official Chief Morale Officer.',
    },
    'wrench+armchair': {
      sfx: 'click',
      line: 'Checked the armchair frame. Structurally rated for up to 14 hours of uninterrupted rainy-day napping.',
    },
    'key+left_door': {
      sfx: 'click',
      line: 'Tried the tiny brass key in the hallway door. Way too small—that’s definitely a desk-drawer key.',
    },
    'wrench+crt_computer': {
      sfx: 'click',
      line: 'Percussive maintenance is a classic 1993 technique, sure, but this beige 486 is already humming fine.',
    },
    'umbrella+tentacle_poster': {
      sfx: 'squeak',
      line: 'Gave the grumpy poster tentacle a polite boop with the umbrella tip. It did not look amused.',
    },
    'umbrella+space_teddy': {
      sfx: 'click',
      line: 'Tapped the umbrella lightly against Major Bear’s glass helmet. *Tink-tink.* Zero flinch.',
    },
    'wrench+lava_lamp': {
      sfx: 'click',
      line: 'Checked the mounting bolts on the lava lamp. Torqued to orbital spec—zero wax missiles today.',
    },
    'wrench+captains_chair': {
      sfx: 'spin',
      line: 'Loosened the swivel nut by a quarter-turn. This captain’s chair now achieves dangerous RPMs.',
    },
    'umbrella+lava_lamp': {
      line: 'Even in deep space, I know better than to joust with a hot glass lava lamp.',
    },
  };

  // Cycling playful non-puzzle gags ("<hotspotId>:<verb>")
  const PROP_CYCLE_GAGS = {
    'monster_slippers:use': {
      sfx: 'squeak',
      lines: [
        'Slipped them on for two seconds. Instant +5 to Home-Office Comfort, -10 to Productivity. Better kick them back off before I abandon this whole secret room.',
        'Clacked the fuzzy monster slippers together like tiny plush castanets. Nobody asked for this, yet here we are.',
        'Gave them a quick dramatic stomp across the rug. Their googly eyes look mildly impressed.',
      ],
    },
    'monster_slippers:talk': {
      sfx: 'squeak',
      lines: [
        'Asked the slippers if they’ve seen my wrench. One googly eye drifted lazily to the left.',
        'Still nothing. Truly the strong, fuzzy, silent type.',
      ],
    },
    'vinyl_crate:pickup': {
      sfx: 'click',
      lines: [
        "Dug out a mint pressing of 'Lo-Fi Beats to Ignore Jira Tickets To (1993 Remaster)'. Tucking it safely back in the crate.",
        "Ooh—'Heavy Rain & Mild Existential Dread, Vol. 4' on 180-gram translucent vinyl. Classic.",
        "Found a weird bootleg: 'Synthesizer Sounds Your Cat Hates (Side A: Sawtooth Only)'. Better leave that sleeved.",
        "A gatefold double LP: 'Toronto Blue Jays Ninth-Inning Heartbreak: The Complete Anthology'. Too real. Putting it back.",
        "And tucked in the back: the plain white-label sleeve marked 'B-SIDE OVERRIDE'.",
      ],
    },
    'coffee_mug:use': {
      sfx: 'sip',
      lines: [
        'Sip. Ah—lukewarm ambition.',
        'Another sip. Definitely room-temperature now, yet I refuse to stop drinking it.',
        'Bottom of the mug. Just enough dark-roast sludge left to power a small vintage synthesizer.',
      ],
    },
    'captains_chair:use': {
      sfx: 'spin',
      lines: [
        'Gave the captain’s chair a full 360-degree executive spin. Wheee.',
        'Double spin! Getting mildly dizzy in low orbit, zero regrets.',
        'Third spin—okay, the starship hull is officially orbiting ME now. Stopping.',
      ],
    },
    'lava_lamp:use': {
      sfx: 'click',
      lines: [
        'Warm orange blobs drift hypnotically upward.',
        'Watched one giant blob split cleanly into two smaller blobs. Easily the highlight of my orbital shift.',
        'Still mesmerizing. Bolting this to the console was an A+ engineering call.',
      ],
    },
    'rocket_shelf:use': {
      sfx: 'spin',
      lines: [
        'Gave the model rocket a gentle spin and made quiet "psshhh-kwoosh" thruster noises under my breath.',
        'Checked the fins on the display rocket. Aerodynamically adorable.',
      ],
    },
    'broadcast_mic:use': {
      sfx: 'click',
      lines: [
        "'Testing 1-2. If anything outside the porthole is listening, please stop fogging up the brass glass.'",
        "'Coming up next on Lost Astronaut Radio: twenty solid minutes of warm vintage synth hum.'",
        "'This is your captain speaking—we are currently parked illegally behind a crooked wooden bookshelf.'",
        "'Shout-out to anyone who ignored the giant hazard sign on the big red button. You know who you are.'",
      ],
    },
    'broadcast_mic:talk': {
      sfx: 'click',
      lines: [
        "'You’re listening to Lost Astronaut Radio—all deep-space lo-fi, zero traffic reports.'",
        "'Live from undisclosed orbital coordinates: tonight’s forecast calls for 100% chance of purple nebula.'",
        "'Caller on line one? No? Okay, back to tape hiss.'",
      ],
    },
  };

  function playMicroSfx(name) {
    if (name === 'squeak') AudioFX.playSqueak();
    else if (name === 'sip') AudioFX.playSip();
    else if (name === 'spin') AudioFX.playSpin();
    else if (name === 'clang') AudioFX.playClang();
    else if (name === 'click') AudioFX.playClick();
  }

  function nextCycleLine(cycleKey, entry) {
    const idx = state.gagCounts[cycleKey] || 0;
    state.gagCounts[cycleKey] = idx + 1;
    if (entry.sfx) playMicroSfx(entry.sfx);
    return entry.lines[idx % entry.lines.length];
  }

  function createDefaultGameState() {
    return {
      room: 'room1',
      answeredPhone: false,
      hasChecklist: false,
      hasUmbrella: false,
      hasKey: false,
      drawerUnlocked: false,
      hasFloppy: false,
      floppyInserted: false,
      gravityFixed: false,
      hasWrench: false,
      hasGear: false,
      gearInstalled: false,
      turntableFixed: false,
      heardMelody: false,
      bookshelfUnlocked: false,
      visitedRoom2: false,
      deskLampOn: true,
      floorLampOn: true,
      redButtonPresses: 0,
      room1SpaceWindow: false,
      bearSunglasses: false,
      onAirArmed: false,
      safeUnlocked: false,
      hasTrophy: false,
      tentacleAppeased: false,
      seenPaintingClue: false,
      hasStars: false,
      hasGlowVial: false,
      starsPlaced: false,
      starlightActivated: false,
      inventory: [],
    };
  }

  function loadPersistedState() {
    const base = createDefaultGameState();
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return base;
      const merged = { ...base, ...parsed };
      if (!Array.isArray(merged.inventory)) {
        merged.inventory = [];
      } else {
        merged.inventory = merged.inventory.filter((id) => Boolean(ITEMS[id]));
      }
      return merged;
    } catch {
      return base;
    }
  }

  function savePersistedState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.game));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }

  // DOM References
  const dom = {
    gameFrame: document.getElementById('game-frame'),
    roomBadge: document.getElementById('room-badge'),
    btnNotes: document.getElementById('btn-notes'),
    btnRocket: document.getElementById('btn-rocket'),
    btnSfx: document.getElementById('btn-sfx'),
    btnReset: document.getElementById('btn-reset'),

    stageViewport: document.getElementById('stage-viewport'),
    stageTransition: document.getElementById('stage-transition'),
    roomBg: document.getElementById('room-bg'),
    hotspotSvg: document.getElementById('hotspot-svg'),
    hotspotLayer: document.getElementById('hotspot-polygons'),
    debugOverlay: document.getElementById('debug-overlay'),

    // Stage FX (Room 1 + Room 2)
    fxNoUmbrella: document.getElementById('fx-no-umbrella'),
    fxNoKey: document.getElementById('fx-no-key'),
    fxNoWrench: document.getElementById('fx-no-wrench'),
    fxGroundedWrench: document.getElementById('fx-grounded-wrench'),
    fxAjarBook: document.getElementById('fx-ajar-book'),
    fxPaintingSafe: document.getElementById('fx-painting-safe'),
    fxSafeTrophy: document.getElementById('fx-safe-trophy'),
    fxSpaceWindow: document.getElementById('fx-space-window'),
    fxR1Shades: document.getElementById('fx-r1-shades'),
    fxR2Shades: document.getElementById('fx-r2-shades'),
    fxR2OnAirPulse: document.getElementById('fx-r2-on-air-pulse'),
    fxR2LedOverdrive: document.getElementById('fx-r2-led-overdrive'),
    fxDimLeft: document.getElementById('fx-dim-left'),
    fxDimRight: document.getElementById('fx-dim-right'),
    fxLightsOut: document.getElementById('fx-lights-out'),
    fxCeilingStars: document.getElementById('fx-ceiling-stars'),
    fxShootingStar: document.getElementById('fx-shooting-star'),
    fxWrenchState: document.getElementById('fx-wrench-state'),
    fxWrenchBadge: document.getElementById('fx-wrench-badge'),
    fxBookshelfGlint: document.getElementById('fx-bookshelf-glint'),
    fxRedAlert: document.getElementById('fx-red-alert'),
    fxPodMusic: document.getElementById('fx-pod-music'),
    fxPhoneRing: document.getElementById('fx-phone-ring'),

    dialogueBox: document.getElementById('dialogue-box'),
    dialogueText: document.getElementById('dialogue-text'),
    convoBox: document.getElementById('convo-box'),
    convoHeader: document.getElementById('convo-header'),
    convoChoices: document.getElementById('convo-choices'),
    touchPopover: document.getElementById('touch-popover'),
    touchPopoverTitle: document.getElementById('touch-popover-title'),
    stageToast: document.getElementById('stage-toast'),

    sentenceText: document.getElementById('sentence-text'),
    verbButtons: Array.from(document.querySelectorAll('.verb-btn')),
    invSlots: Array.from(document.querySelectorAll('.inv-slot')),

    // Modals
    modalBackdrop: document.getElementById('modal-backdrop'),
    modalNotes: document.getElementById('modal-notes'),
    notesIntro: document.getElementById('notes-intro'),
    notesList: document.getElementById('notes-list'),
    notesBonusItem: document.getElementById('notes-bonus-item'),

    modalPhone: document.getElementById('modal-phone'),
    phoneDisplay: document.getElementById('phone-display'),
    phoneReply: document.getElementById('phone-reply'),
    phoneClearBtn: document.getElementById('phone-clear-btn'),
    phoneDialBtn: document.getElementById('phone-dial-btn'),
    phoneHintQuick: document.getElementById('phone-hint-quick'),

    modalCrt: document.getElementById('modal-crt'),
    crtBackBtn: document.getElementById('crt-back-btn'),
    crtViewMenu: document.getElementById('crt-view-menu'),
    crtViewNeon: document.getElementById('crt-view-neon'),
    crtViewRocket: document.getElementById('crt-view-rocket'),
    crtDriveStatus: document.getElementById('crt-drive-status'),
    crtNeonSub: document.getElementById('crt-neon-sub'),
    crtLaunchNeon: document.getElementById('crt-launch-neon'),
    crtLaunchRocket: document.getElementById('crt-launch-rocket'),
    crtFloppyPrompt: document.getElementById('crt-floppy-prompt'),
    crtInsertFloppyBtn: document.getElementById('crt-insert-floppy-btn'),
    crtMenuMsg: document.getElementById('crt-menu-msg'),
    neonTelemetry: document.getElementById('neon-telemetry'),
    neonForm: document.getElementById('neon-form'),
    neonFgInput: document.getElementById('neon-fg-input'),
    neonRestoreBtn: document.getElementById('neon-restore-btn'),
    neonStatusMsg: document.getElementById('neon-status-msg'),
    rocketMount: document.getElementById('rocket-mount'),
    rocketIframe: document.getElementById('rocket-iframe'),
    rocketFallback: document.getElementById('rocket-fallback'),
    rocketForceLoad: document.getElementById('rocket-force-load'),

    modalSynth: document.getElementById('modal-synth'),
    synthSlots: [
      document.getElementById('synth-slot-0'),
      document.getElementById('synth-slot-1'),
      document.getElementById('synth-slot-2'),
    ],
    synthStatus: document.getElementById('synth-status'),
    synthClearBtn: document.getElementById('synth-clear-btn'),
    synthKeys: Array.from(document.querySelectorAll('.synth-key')),

    modalRadio: document.getElementById('modal-radio'),
    radioFreqVal: document.getElementById('radio-freq-val'),
    radioSignalTag: document.getElementById('radio-signal-tag'),
    radioStationId: document.getElementById('radio-station-id'),
    radioVuFill: document.getElementById('radio-vu-fill'),
    radioSlider: document.getElementById('radio-slider'),
    radioPresetBtns: Array.from(document.querySelectorAll('.radio-preset-btn')),
    radioStationName: document.getElementById('radio-station-name'),
    radioTranscriptText: document.getElementById('radio-transcript-text'),

    modalCctv: document.getElementById('modal-cctv'),
    cctvNoUmbrella: document.getElementById('cctv-no-umbrella'),
    cctvNoKey: document.getElementById('cctv-no-key'),
    cctvNoWrench: document.getElementById('cctv-no-wrench'),
    cctvPaintingSafe: document.getElementById('cctv-painting-safe'),
    cctvSpaceWindow: document.getElementById('cctv-space-window'),
    cctvR1Shades: document.getElementById('cctv-r1-shades'),
    cctvDimLeft: document.getElementById('cctv-dim-left'),
    cctvDimRight: document.getElementById('cctv-dim-right'),
    cctvLightsOut: document.getElementById('cctv-lights-out'),
    cctvCeilingStars: document.getElementById('cctv-ceiling-stars'),
    cctvStatusBar: document.getElementById('cctv-status-bar'),

    // Debug toolbar
    debugBar: document.getElementById('debug-bar'),
    dbgModeBtn: document.getElementById('dbg-mode-btn'),
    dbgRoom1Btn: document.getElementById('dbg-room1-btn'),
    dbgRoom2Btn: document.getElementById('dbg-room2-btn'),
    dbgCoords: document.getElementById('dbg-coords'),
    dbgSelect: document.getElementById('dbg-hotspot-select'),
    dbgNewBtn: document.getElementById('dbg-new-btn'),
    dbgUndoBtn: document.getElementById('dbg-undo-btn'),
    dbgCopyPointsBtn: document.getElementById('dbg-copy-points-btn'),
    dbgCopyJsonBtn: document.getElementById('dbg-copy-json-btn'),
    dbgTargetFile: document.getElementById('dbg-target-file'),
    dbgPointsInput: document.getElementById('dbg-points-input'),
  };

  // Runtime State
  const state = {
    currentRoomId: 'room1',
    roomDataCache: {},
    roomData: null,

    game: loadPersistedState(),

    activeVerb: 'look',
    selectedItemId: null,
    hoveredItemId: null,
    hoveredHotspot: null,
    touchTargetHotspot: null,
    sfxEnabled: true,
    lookCounts: {},
    gagCounts: {},

    openModal: null, // 'notes' | 'phone' | 'crt' | 'synth' | 'radio' | 'cctv' | null
    phoneDigits: '',
    synthBuffer: [],
    rocketChecked: false,
    rocketAvailable: false,
    rocketHandle: null,
    rocketModule: null,
    lastRadioStationId: null,
    ledBurstActive: false,
    isTransitioning: false,

    dialogue: {
      fullText: '',
      visibleChars: 0,
      isTyping: false,
      isOpen: false,
      rafId: null,
      lastTick: 0,
      msPerChar: 20,
      scriptTimers: [],
      scriptLines: null,
      scriptDoneCb: null,
      autoHideTimer: null,
      fadeTimer: null,
    },

    convo: {
      active: null, // 'room1_bear' | 'room2_bear' | 'porthole_tentacle' | null
      asked: {},
    },

    debug: {
      enabled: DEBUG_ENABLED,
      editMode: true,
      selectedId: null,
      drag: null,
      undoStack: [],
    },
  };

  let toastTimer = null;
  let redAlertTimer = null;
  let ledBurstTimer = null;

  /* ------------------------------------------------------------------------
     Polygon & Coordinate Helpers
     ------------------------------------------------------------------------ */

  function parsePoints(pointsStr) {
    if (!pointsStr || typeof pointsStr !== 'string') return [];
    return pointsStr
      .trim()
      .split(/\s+/)
      .map((pair) => {
        const [xStr, yStr] = pair.split(',');
        const x = Math.round(Number(xStr));
        const y = Math.round(Number(yStr));
        return Number.isFinite(x) && Number.isFinite(y) ? { x, y } : null;
      })
      .filter(Boolean);
  }

  function formatPoints(pts) {
    return pts.map((p) => `${Math.round(p.x)},${Math.round(p.y)}`).join(' ');
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function polygonArea(pts) {
    if (pts.length < 3) return 0;
    let sum = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      sum += a.x * b.y - b.x * a.y;
    }
    return Math.abs(sum) * 0.5;
  }

  function polygonCentroid(pts) {
    if (!pts.length) return { x: 0, y: 0 };
    let sx = 0;
    let sy = 0;
    for (const p of pts) {
      sx += p.x;
      sy += p.y;
    }
    return { x: sx / pts.length, y: sy / pts.length };
  }

  function clientToStage(clientX, clientY) {
    const rect = dom.hotspotSvg.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * STAGE_W;
    const y = ((clientY - rect.top) / rect.height) * STAGE_H;
    return {
      x: Math.round(clamp(x, 0, STAGE_W)),
      y: Math.round(clamp(y, 0, STAGE_H)),
    };
  }

  function getHotspotById(id) {
    if (!state.roomData) return null;
    return state.roomData.hotspots.find((h) => h.id === id) || null;
  }

  /* ------------------------------------------------------------------------
     Toast, Screen Shake & Red Alert FX
     ------------------------------------------------------------------------ */

  function showToast(message, durationMs = 2500) {
    dom.stageToast.textContent = message;
    dom.stageToast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      dom.stageToast.classList.add('hidden');
    }, durationMs);
  }

  function triggerShake() {
    dom.gameFrame.classList.remove('is-shaking');
    void dom.gameFrame.offsetWidth;
    dom.gameFrame.classList.add('is-shaking');
  }

  function triggerRedAlertFlash() {
    dom.fxRedAlert.classList.add('hidden');
    void dom.fxRedAlert.offsetWidth;
    dom.fxRedAlert.classList.remove('hidden');
    clearTimeout(redAlertTimer);
    redAlertTimer = window.setTimeout(() => {
      dom.fxRedAlert.classList.add('hidden');
    }, 950);
  }

  function triggerLedBurst(durationMs = 2800) {
    state.ledBurstActive = true;
    updateStageVisuals();
    clearTimeout(ledBurstTimer);
    ledBurstTimer = window.setTimeout(() => {
      state.ledBurstActive = false;
      updateStageVisuals();
    }, durationMs);
  }

  function pulseNotesButton() {
    dom.btnNotes.classList.remove('is-pulsing');
    void dom.btnNotes.offsetWidth;
    dom.btnNotes.classList.add('is-pulsing');
  }

  /* ------------------------------------------------------------------------
     Typewriter Dialogue Box
     ------------------------------------------------------------------------ */

  function clearScriptTimers() {
    for (const id of state.dialogue.scriptTimers) {
      window.clearTimeout(id);
    }
    state.dialogue.scriptTimers = [];
  }

  function clearDialogueAutoHide() {
    if (state.dialogue.autoHideTimer !== null) {
      window.clearTimeout(state.dialogue.autoHideTimer);
      state.dialogue.autoHideTimer = null;
    }
    if (state.dialogue.fadeTimer !== null) {
      window.clearTimeout(state.dialogue.fadeTimer);
      state.dialogue.fadeTimer = null;
    }
    dom.dialogueBox.classList.remove('is-fading-out');
  }

  function scheduleDialogueAutoHide(holdMs) {
    clearDialogueAutoHide();
    state.dialogue.autoHideTimer = window.setTimeout(() => {
      state.dialogue.autoHideTimer = null;
      if (!state.dialogue.isOpen) return;
      dom.dialogueBox.classList.add('is-fading-out');
      state.dialogue.fadeTimer = window.setTimeout(() => {
        state.dialogue.fadeTimer = null;
        dismissDialogue();
      }, 360);
    }, holdMs);
  }

  function stopTypewriter() {
    if (state.dialogue.rafId !== null) {
      cancelAnimationFrame(state.dialogue.rafId);
      state.dialogue.rafId = null;
    }
    clearScriptTimers();
    clearDialogueAutoHide();
  }

  function showDialogue(text) {
    if (!text) return;
    stopTypewriter();
    hideTouchPopover();

    const dlg = state.dialogue;
    dlg.fullText = text;
    dlg.visibleChars = 0;
    dlg.isTyping = true;
    dlg.isOpen = true;
    dlg.lastTick = performance.now();
    dlg.scriptLines = null;
    dlg.scriptDoneCb = null;

    dom.dialogueText.classList.remove('is-script');
    dom.dialogueText.textContent = '';
    dom.dialogueBox.classList.remove('hidden', 'is-complete', 'is-fading-out');

    const holdMs = clamp(1500 + text.length * 22, 2200, 4600);

    function tick(now) {
      if (!dlg.isTyping) return;
      const elapsed = now - dlg.lastTick;
      if (elapsed >= dlg.msPerChar) {
        const step = Math.max(1, Math.floor(elapsed / dlg.msPerChar));
        dlg.visibleChars = Math.min(dlg.fullText.length, dlg.visibleChars + step);
        dom.dialogueText.textContent = dlg.fullText.slice(0, dlg.visibleChars);
        dlg.lastTick = now;
      }

      if (dlg.visibleChars >= dlg.fullText.length) {
        dlg.isTyping = false;
        dlg.rafId = null;
        dom.dialogueBox.classList.add('is-complete');
        scheduleDialogueAutoHide(holdMs);
      } else {
        dlg.rafId = requestAnimationFrame(tick);
      }
    }

    dlg.rafId = requestAnimationFrame(tick);
  }

  function appendScriptLine(lineText, idx, total) {
    const span = document.createElement('span');
    span.className = 'dlg-line';
    const isNpc = !lineText.startsWith('You:');
    if (isNpc) {
      span.classList.add('is-npc');
    } else if (idx > 0 && idx === total - 1) {
      span.classList.add('is-punchline');
    }
    span.textContent = lineText;
    dom.dialogueText.appendChild(span);
  }

  // Auto-paced multi-line exchange: displays all beats stacked together with natural comedic timing
  // (zero extra clicks needed; clicking mid-beat instantly reveals all remaining lines)
  function showDialogueSequence(lines, onComplete = null) {
    if (!Array.isArray(lines) || !lines.length) {
      if (onComplete) onComplete();
      return;
    }

    stopTypewriter();
    hideTouchPopover();

    const dlg = state.dialogue;
    dlg.isOpen = true;
    dlg.isTyping = true;
    dlg.scriptLines = lines.slice();
    dlg.scriptDoneCb = onComplete;

    dom.dialogueText.classList.add('is-script');
    dom.dialogueText.innerHTML = '';
    dom.dialogueBox.classList.remove('hidden', 'is-complete');

    let cumulativeDelay = 0;
    lines.forEach((line, idx) => {
      const tid = window.setTimeout(() => {
        appendScriptLine(line, idx, lines.length);
        if (idx === lines.length - 1) {
          dlg.isTyping = false;
          dlg.scriptLines = null;
          dom.dialogueBox.classList.add('is-complete');
          scheduleDialogueAutoHide(3200);
          const cb = dlg.scriptDoneCb;
          dlg.scriptDoneCb = null;
          if (typeof cb === 'function') cb();
        }
      }, cumulativeDelay);
      dlg.scriptTimers.push(tid);
      // Natural comedic pause between beats (silent "..." gets a crisp deadpan beat)
      cumulativeDelay += idx === 0 ? 520 : 780;
    });
  }

  function advanceOrDismissDialogue() {
    const dlg = state.dialogue;
    if (!dlg.isOpen) return;

    // If a stacked conversation script is still revealing beats, snap-show all lines immediately
    if (dlg.isTyping && dlg.scriptLines) {
      clearScriptTimers();
      dom.dialogueText.innerHTML = '';
      dlg.scriptLines.forEach((line, idx) => appendScriptLine(line, idx, dlg.scriptLines.length));
      dlg.isTyping = false;
      dlg.scriptLines = null;
      dom.dialogueBox.classList.add('is-complete');
      scheduleDialogueAutoHide(3000);
      const cb = dlg.scriptDoneCb;
      dlg.scriptDoneCb = null;
      if (typeof cb === 'function') cb();
      return;
    }

    if (dlg.isTyping) {
      stopTypewriter();
      dlg.isTyping = false;
      dlg.visibleChars = dlg.fullText.length;
      dom.dialogueText.textContent = dlg.fullText;
      dom.dialogueBox.classList.add('is-complete');
      scheduleDialogueAutoHide(2400);
    } else {
      dismissDialogue();
    }
  }

  function dismissDialogue() {
    stopTypewriter();
    state.dialogue.isTyping = false;
    state.dialogue.isOpen = false;
    state.dialogue.scriptLines = null;
    state.dialogue.scriptDoneCb = null;
    dom.dialogueText.classList.remove('is-script');
    dom.dialogueBox.classList.add('hidden');
    dom.dialogueBox.classList.remove('is-complete');
  }

  /* ------------------------------------------------------------------------
     1993 SCUMM Dialogue Trees (Dead-Cousin-Ted Teddy Bears & Porthole Tentacle)
     ------------------------------------------------------------------------ */

  function getConversationTopics(convoId) {
    const g = state.game;

    if (convoId === 'room1_bear') {
      const topics = [
        {
          id: 'r1_bookshelf',
          prompt: "Hey buddy, any chance you know how to open that crooked bookshelf?",
          lines: [
            'You: "Hey buddy, any chance you know how to open that crooked bookshelf?"',
            'Scruffy Teddy Bear: "..."  (Unflinching plush eye contact.)',
            'You: "Right. Strong, silent type. Respect."',
          ],
        },
        {
          id: 'r1_wrench',
          prompt: "Be honest—did you mess with the antigravity rig to hide my wrench?",
          lines: [
            'You: "Be honest—did you mess with the antigravity rig to hide my wrench?"',
            'Scruffy Teddy Bear: "..."  (He sits there with the innocent poise of a Victorian ghost.)',
            'You: "Okay, okay, don’t get defensive. Just asking."',
          ],
        },
        {
          id: 'r1_trade',
          prompt: "Wanna trade? I take the cozy armchair and you fix the turntable.",
          lines: [
            'You: "Wanna trade? I take the cozy armchair and you fix the turntable."',
            'Scruffy Teddy Bear: "..."  (Not a single thread moves.)',
            'You: "Yeah, I figured that was a hard no."',
          ],
        },
        {
          id: 'r1_tag',
          prompt: "Wait... are you blinking, or is that just the lightning?",
          lines: [
            'You: "Wait... are you blinking, or is that just the lightning?"',
            'Scruffy Teddy Bear: "..."  (A tiny sewn-in care tag pokes out behind his ear: "100% POLYESTER · PROPERTY OF LOST ASTRONAUT RADIO · DO NOT PRESS BIG RED BUTTON.")',
            'You: "Huh. Suspiciously specific washing instructions."',
          ],
        },
      ];

      if (g.bearSunglasses) {
        topics.splice(1, 0, {
          id: 'r1_shades',
          prompt: "Where did you even get those pixel sunglasses?",
          lines: [
            'You: "Where did you even get those pixel sunglasses?"',
            'Scruffy Teddy Bear: "..."  (Somehow radiates even more authority in total silence.)',
            'You: "Fair enough. Never explain the drip."',
          ],
        });
      }

      if (g.room1SpaceWindow) {
        topics.splice(1, 0, {
          id: 'r1_nebula',
          prompt: "Aren't you even slightly concerned that Toronto turned into a purple nebula?",
          lines: [
            'You: "Aren’t you even slightly concerned that Toronto turned into a purple nebula?"',
            'Scruffy Teddy Bear: "..."  (Completely unbothered. Zero rent increase in deep space.)',
            'You: "Honestly? Good mindset."',
          ],
        });
      }

      topics.push({
        id: 'exit',
        isExit: true,
        prompt: "Alright, keep holding down the armchair. Catch you later.",
        lines: [
          'You: "Alright, keep holding down the armchair. Catch you later."',
          'Scruffy Teddy Bear: "..."  (Silent morale boost +1.)',
        ],
      });

      return { title: 'Talking to Scruffy Teddy Bear', topics };
    }

    if (convoId === 'room2_bear') {
      const topics = [
        {
          id: 'r2_teleport',
          prompt: "Hold on—HOW did you get into the secret starship pod before me?!",
          lines: [
            'You: "Hold on—HOW did you get into the secret starship pod before me?!"',
            'Astronaut Teddy Bear: "..."  (Stares calmly through his miniature glass helmet.)',
            'You: "Fine. Keep your trade secrets, Major Bear."',
          ],
        },
        {
          id: 'r2_button',
          prompt: "Be my co-pilot here: should I press that giant red 'DO NOT PRESS' button?",
          lines: [
            'You: "Be my co-pilot here: should I press that giant red \'DO NOT PRESS\' button?"',
            'Astronaut Teddy Bear: "..."  (Stays dead silent. Doesn’t object once.)',
            'You: "Silence means yes. Putting that in the flight log."',
          ],
        },
        {
          id: 'r2_tentacle',
          prompt: "Should we be worried about the grumpy purple tentacle outside?",
          lines: [
            'You: "Should we be worried about the grumpy purple tentacle outside?"',
            'Astronaut Teddy Bear: "..."  (Doesn’t even glance toward the porthole. Ice in his stuffing.)',
            'You: "Love that energy for our command crew."',
          ],
        },
      ];

      if (g.tentacleAppeased) {
        topics.push({
          id: 'r2_victory',
          prompt: "We officially postponed world domination until Tuesday. High five?",
          lines: [
            'You: "We officially postponed world domination until Tuesday. High five?"',
            'Astronaut Teddy Bear: "..."  (Sits in dignified, unmoving plush triumph.)',
            'You: "I’ll count that as a solemn salute."',
          ],
        });
      }

      topics.push({
        id: 'exit',
        isExit: true,
        prompt: "Keep an eye on the telemetry, Major Bear.",
        lines: [
          'You: "Keep an eye on the telemetry, Major Bear."',
          'Astronaut Teddy Bear: "..."  (Mission readiness remains at 100%.)',
        ],
      });

      return { title: 'Hailing Astronaut Teddy Bear', topics };
    }

    // Goofy Ceramic Umbrella Stand — aggressively unhelpful dad-joke machine!
    const topics = [
      {
        id: 'umb_bookshelf',
        prompt: "Hey, any idea how to unlock the secret room behind the bookshelf?",
        lines: [
          'You: "Hey, any idea how to unlock the secret room behind the bookshelf?"',
          'Goofy Umbrella Stand: "No clue, pal! When it comes to puzzles, I’m totally washed up! ...Get it? Because of rain?"',
          'You: "I deeply regret starting this conversation."',
        ],
      },
      {
        id: 'umb_key',
        prompt: "Have you seen a spare brass key or a floppy disk anywhere?",
        lines: [
          'You: "Have you seen a spare brass key or a floppy disk anywhere?"',
          'Goofy Umbrella Stand: "Sorry, my area of expertise is strictly umbrellas. Anything else and I’m all wet!"',
          'You: "That wasn’t a clue, that was a cry for help."',
        ],
      },
      {
        id: 'umb_smile',
        prompt: "Why are you staring at me with that unhinged grin?",
        lines: [
          'You: "Why are you staring at me with that unhinged grin?"',
          'Goofy Umbrella Stand: "Kiln-fired at 1,800 degrees and still glazed and confused, baby!"',
          'You: "Please stop talking."',
        ],
      },
      g.hasUmbrella
        ? {
            id: 'umb_empty',
            prompt: "Are you mad I took your umbrella?",
            lines: [
              'You: "Are you mad I took your umbrella?"',
              'Goofy Umbrella Stand: "Nah, I’m fine! Just sitting here feeling a little... hollow inside. Ba-dum-tss!"',
              'You: "I am strongly considering moving you into the hallway."',
            ],
          }
        : {
            id: 'umb_borrow',
            prompt: "Do you mind if I borrow that purple umbrella?",
            lines: [
              'You: "Do you mind if I borrow that purple umbrella?"',
              'Goofy Umbrella Stand: "Go right ahead—I’d never want to rain on your parade! Ha! Parade! Because umbrellas!"',
              'You: "Yeah, I got it the first time."',
            ],
          },
      {
        id: 'exit',
        isExit: true,
        prompt: "Okay, I have literally anything else to do. Bye.",
        lines: [
          'You: "Okay, I have literally anything else to do. Bye."',
          'Goofy Umbrella Stand: "Stay dry out there! Otherwise I’ll be completely... un-handled! (Wait, let me workshop that one.)"',
        ],
      },
    ];

    return { title: 'Chatting with Goofy Umbrella Stand', topics };
  }

  function openConversation(convoId) {
    closeModal(true);
    dismissDialogue();
    hideTouchPopover();
    state.convo.active = convoId;
    renderConversationChoices();
    dom.convoBox.classList.remove('hidden');
  }

  function closeConversation() {
    state.convo.active = null;
    dom.convoBox.classList.add('hidden');
    dom.convoChoices.innerHTML = '';
  }

  function renderConversationChoices() {
    if (!state.convo.active) return;
    const { title, topics } = getConversationTopics(state.convo.active);
    dom.convoHeader.textContent = title;
    dom.convoChoices.innerHTML = '';

    topics.forEach((topic, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'convo-choice-btn';
      if (state.convo.asked[topic.id]) btn.classList.add('is-asked');
      if (topic.isExit) btn.classList.add('is-exit');
      btn.dataset.topicIndex = String(idx);
      btn.innerHTML = `<span class="convo-num">${idx + 1}.</span><span>${topic.prompt}</span>`;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        selectConversationTopic(topic);
      });
      dom.convoChoices.appendChild(btn);
    });
  }

  function selectConversationTopic(topic) {
    AudioFX.playClick();
    if (!topic.isExit) {
      state.convo.asked[topic.id] = true;
    }

    if (topic.isExit) {
      dom.convoBox.classList.add('hidden');
      state.convo.active = null;
      showDialogueSequence(topic.lines, null);
    } else {
      // Keep the topic list updated & visible right below the stacked exchange — zero clicks needed!
      renderConversationChoices();
      showDialogueSequence(topic.lines, null);
    }
  }

  /* ------------------------------------------------------------------------
     Inventory & SCUMM Verb Bar
     ------------------------------------------------------------------------ */

  function hasItem(itemId) {
    return state.game.inventory.includes(itemId);
  }

  function addItem(itemId) {
    if (!ITEMS[itemId] || hasItem(itemId)) return false;
    if (state.game.inventory.length >= 4) return false;
    state.game.inventory.push(itemId);
    AudioFX.playPickup();
    renderInventory();
    savePersistedState();
    return true;
  }

  function removeItem(itemId) {
    const idx = state.game.inventory.indexOf(itemId);
    if (idx === -1) return false;
    state.game.inventory.splice(idx, 1);
    if (state.selectedItemId === itemId) {
      state.selectedItemId = null;
    }
    renderInventory();
    savePersistedState();
    return true;
  }

  function renderInventory() {
    dom.invSlots.forEach((slotEl, index) => {
      const itemId = state.game.inventory[index] || null;
      if (!itemId || !ITEMS[itemId]) {
        slotEl.className = 'inv-slot is-empty';
        slotEl.disabled = true;
        slotEl.dataset.itemId = '';
        slotEl.setAttribute('aria-label', `Empty inventory slot ${index + 1}`);
        slotEl.title = '';
        slotEl.innerHTML = '';
        return;
      }

      const item = ITEMS[itemId];
      const isSelected = state.selectedItemId === itemId;
      slotEl.className = `inv-slot${isSelected ? ' is-selected' : ''}`;
      slotEl.disabled = false;
      slotEl.dataset.itemId = itemId;
      slotEl.setAttribute('aria-label', `${item.name} (click to use)`);
      slotEl.title = `${item.name} — Click to Use/Combine · Right-click to Look · Click × to put back`;
      slotEl.innerHTML = `${item.svg}<span class="inv-label">${item.short}</span><span class="inv-drop-btn" data-drop-item="${itemId}" role="button" tabindex="0" title="Put ${item.name} back down" aria-label="Put ${item.name} back down">×</span>`;
    });
  }

  function putDownItem(itemId) {
    const g = state.game;
    const item = ITEMS[itemId];
    if (!item || !hasItem(itemId)) return;

    removeItem(itemId);
    AudioFX.playClick();

    // Return the item cleanly to its home spot in Room 1 (never softlocks!)
    let msg = `Put the ${item.name} back down.`;
    if (itemId === 'umbrella') {
      g.hasUmbrella = false;
      msg = 'Put the Umbrella back in the goofy monster stand. It looks visibly relieved.';
    } else if (itemId === 'wrench') {
      if (g.turntableFixed) {
        msg = 'Set the Wrench neatly aside—the record player is already tightened down.';
      } else {
        g.hasWrench = false;
        msg = 'Set the Wrench back down on the NEON 0.1 box.';
      }
    } else if (itemId === 'key') {
      g.hasKey = false;
      msg = 'Hung the Brass Key right back on the ceiling mobile.';
    } else if (itemId === 'gear') {
      g.hasGear = false;
      msg = 'Tossed the Brass Gear back into the cardboard parts box.';
    } else if (itemId === 'faded_stars') {
      g.hasStars = false;
      msg = 'Pinned the Faded Star Stickers back onto the corkboard.';
    } else if (itemId === 'glow_vial') {
      g.hasGlowVial = false;
      msg = 'Poured the Glow Vial back into the glowing cyan flask.';
    } else if (itemId === 'glow_stars') {
      g.hasStars = false;
      g.hasGlowVial = false;
      msg = 'Set the Glow Stars aside (you can always grab fresh stars & phosphor again).';
    } else if (itemId === 'trophy') {
      g.hasTrophy = false;
      msg = 'Set the Golden Tentacle Figurine right back inside Room 1’s wall safe.';
    } else if (itemId === 'floppy') {
      g.drawerUnlocked = true;
      g.hasFloppy = false;
      msg = 'Tucked NEON_OS.DSK back on the desk—grab it from the drawer anytime.';
    }

    savePersistedState();
    resetVerbToLook();
    updateStageVisuals();
    showToast(`Put down: ${item.name}`);
    showDialogue(msg);
  }

  function setActiveVerb(verbKey, keepSelectedItem = false) {
    if (!VERBS[verbKey]) return;
    state.activeVerb = verbKey;
    if (!keepSelectedItem || verbKey !== 'use') {
      state.selectedItemId = null;
      renderInventory();
    }

    for (const btn of dom.verbButtons) {
      const isMatch = btn.dataset.verb === verbKey;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-pressed', String(isMatch));
    }

    updateSentenceLine();
  }

  function selectInventoryItem(itemId) {
    if (!itemId || !ITEMS[itemId]) return;

    // If another item is already armed ("Use [Item A] with ..."), COMBINE them!
    if (state.selectedItemId && state.selectedItemId !== itemId) {
      combineInventoryItems(state.selectedItemId, itemId);
      return;
    }

    AudioFX.playClick();
    if (state.selectedItemId === itemId) {
      setActiveVerb('look');
      return;
    }
    state.selectedItemId = itemId;
    setActiveVerb('use', true);
    renderInventory();
    updateSentenceLine();
  }

  function combineInventoryItems(itemAId, itemBId) {
    const pair = [itemAId, itemBId].sort().join('+');
    const a = ITEMS[itemAId];
    const b = ITEMS[itemBId];
    updateSentenceLine(`Use ${a.name} with ${b.name}`);

    if (pair === 'faded_stars+glow_vial') {
      removeItem('faded_stars');
      removeItem('glow_vial');
      addItem('glow_stars');
      AudioFX.playObjectiveCheck();
      AudioFX.playShadesDing();
      resetVerbToLook();
      showToast('Combined: Charged Glow Stars!');
      showDialogue(
        "Dabbed glowing cyan phosphor onto the dusty 90s star stickers—they're practically radioactive now! Stick 'em up high near the ceiling and turn off both lamps."
      );
      return;
    }

    AudioFX.playErrorBuzz();
    resetVerbToLook();
    showDialogue(`I don't think combining the ${a.name} with the ${b.name} is going to pass a building inspection.`);
  }

  function buildSentence(verbKey, hotspot, itemIdOverride) {
    const label = VERBS[verbKey] || VERBS.look;
    const itemId = itemIdOverride !== undefined ? itemIdOverride : state.selectedItemId;
    const item = itemId ? ITEMS[itemId] : null;
    if (verbKey === 'use' && item) {
      if (state.hoveredItemId && state.hoveredItemId !== itemId && ITEMS[state.hoveredItemId]) {
        return `Use ${item.name} with ${ITEMS[state.hoveredItemId].name}`;
      }
      return hotspot ? `Use ${item.name} with ${hotspot.name}` : `Use ${item.name} with`;
    }
    return hotspot ? `${label} ${hotspot.name}` : label;
  }

  function updateSentenceLine(overrideText) {
    if (typeof overrideText === 'string') {
      dom.sentenceText.textContent = overrideText;
      return;
    }
    dom.sentenceText.textContent = buildSentence(state.activeVerb, state.hoveredHotspot);
  }

  function resetVerbToLook() {
    if (state.activeVerb !== 'look' || state.selectedItemId !== null) {
      state.activeVerb = 'look';
      state.selectedItemId = null;
      for (const btn of dom.verbButtons) {
        const isLook = btn.dataset.verb === 'look';
        btn.classList.toggle('is-active', isLook);
        btn.setAttribute('aria-pressed', String(isLook));
      }
      renderInventory();
    }
  }

  /* ------------------------------------------------------------------------
     Visual FX Synchronization (Room 1 + Room 2 + Loop-Backs)
     ------------------------------------------------------------------------ */

  function isRoomDark() {
    return !state.game.deskLampOn && !state.game.floorLampOn;
  }

  function updateRoomBadge() {
    if (!state.roomData) return;
    const star = state.game.visitedRoom2 ? ' ★' : '';
    const prefix = state.currentRoomId === 'room1' ? 'Room 1' : 'Room 2';
    dom.roomBadge.textContent = `${prefix} · ${state.roomData.title}${star}`;
  }

  function updateStageVisuals() {
    const g = state.game;
    const isRoom1 = state.currentRoomId === 'room1';
    const isRoom2 = state.currentRoomId === 'room2';
    const isDebugEdit = state.debug.enabled && state.debug.editMode;

    // Room 1 Clean-Plate Item Removal Patches + Grounded Wrench + Ajar Book + Cross-Room Safe
    dom.fxNoUmbrella.classList.toggle('hidden', !isRoom1 || !g.hasUmbrella);
    dom.fxNoKey.classList.toggle('hidden', !isRoom1 || !g.hasKey);
    dom.fxNoWrench.classList.toggle('hidden', !isRoom1 || !g.gravityFixed);
    dom.fxGroundedWrench.classList.toggle('hidden', !isRoom1 || !g.gravityFixed || g.hasWrench);

    dom.fxAjarBook.classList.toggle('hidden', !isRoom1);
    dom.fxAjarBook.classList.toggle('is-unlocked', isRoom1 && g.bookshelfUnlocked);

    dom.fxPaintingSafe.classList.toggle('hidden', !isRoom1 || !g.safeUnlocked);
    dom.fxSafeTrophy.classList.toggle('hidden', !isRoom1 || !g.safeUnlocked || g.hasTrophy);

    // Room 1 Cold-Open Phone Ring Bubble
    const showPhoneRing = isRoom1 && !g.answeredPhone && !isDebugEdit;
    dom.fxPhoneRing.classList.toggle('hidden', !showPhoneRing);

    // Room 1 Loop-Back Gag #1: Deep-Space Nebula Window
    dom.fxSpaceWindow.classList.toggle('hidden', !isRoom1 || !g.room1SpaceWindow);

    // Loop-Back Gag #2: Pixel Sunglasses on Teddy Bears in BOTH rooms
    dom.fxR1Shades.classList.toggle('hidden', !isRoom1 || !g.bearSunglasses);
    dom.fxR2Shades.classList.toggle('hidden', !isRoom2 || !g.bearSunglasses);

    // Room 2 ON AIR Carrier Glow
    dom.fxR2OnAirPulse.classList.toggle('hidden', !isRoom2 || !(g.onAirArmed || g.safeUnlocked));

    // Room 2 LED Rocket Matrix Overdrive (active on Press 2+, direct LED click, or tentacle appeased)
    const showLedOverdrive = isRoom2 && (g.redButtonPresses >= 2 || state.ledBurstActive || g.tentacleAppeased);
    dom.fxR2LedOverdrive.classList.toggle('hidden', !showLedOverdrive);

    // Room 2 Reel-to-Reel Tape Deck Loop Badge
    dom.fxPodMusic.classList.toggle('hidden', !isRoom2 || !AudioFX.isPodMusicPlaying());

    // Room 1 Lamp Lighting States + Glow-in-the-Dark 90s Ceiling Stars
    const bothOff = isRoom1 && isRoomDark();
    dom.fxLightsOut.classList.toggle('hidden', !bothOff);
    dom.fxDimLeft.classList.toggle('hidden', !isRoom1 || bothOff || g.deskLampOn);
    dom.fxDimRight.classList.toggle('hidden', !isRoom1 || bothOff || g.floorLampOn);

    dom.fxCeilingStars.classList.toggle('hidden', !isRoom1 || !g.starsPlaced);
    dom.fxCeilingStars.classList.toggle('is-glowing', isRoom1 && g.starsPlaced && bothOff);
    dom.fxShootingStar.classList.toggle('hidden', !isRoom1 || !g.starsPlaced || !bothOff || !g.starlightActivated);

    // Room 1 Gravity Fixed / Wrench Taken Overlay (badge only while grounded, clean once picked up)
    const showWrenchFx = isRoom1 && g.gravityFixed && !g.hasWrench;
    dom.fxWrenchState.classList.toggle('hidden', !showWrenchFx);
    dom.fxWrenchState.classList.toggle('is-taken', g.hasWrench);
    dom.fxWrenchBadge.textContent = 'Fg = 9.8 · GROUNDED';

    // Room 1 Bookshelf Unlatched Shimmer
    dom.fxBookshelfGlint.classList.toggle('hidden', !isRoom1 || !g.bookshelfUnlocked);

    // Top-strip Notes progress badge & Room star badge
    const doneCount = [g.hasWrench, g.turntableFixed, g.bookshelfUnlocked].filter(Boolean).length;
    dom.btnNotes.textContent = g.hasChecklist ? `Notes (${doneCount}/3)` : 'Notes';
    updateRoomBadge();
  }

  /* ------------------------------------------------------------------------
     Modals Framework (Notes, Phone, CRT, Synth, Space Radio, CCTV)
     ------------------------------------------------------------------------ */

  function openModal(name) {
    closeModal(true);
    closeConversation();
    dismissDialogue();
    hideTouchPopover();

    state.openModal = name;
    dom.modalBackdrop.classList.remove('hidden');

    dom.modalNotes.classList.toggle('hidden', name !== 'notes');
    dom.modalPhone.classList.toggle('hidden', name !== 'phone');
    dom.modalCrt.classList.toggle('hidden', name !== 'crt');
    dom.modalSynth.classList.toggle('hidden', name !== 'synth');
    dom.modalRadio.classList.toggle('hidden', name !== 'radio');
    dom.modalCctv.classList.toggle('hidden', name !== 'cctv');
  }

  function unmountRocketGame() {
    if (state.rocketHandle && typeof state.rocketHandle.unmount === 'function') {
      try {
        state.rocketHandle.unmount();
      } catch {
        // ignore unmount errors
      }
    }
    state.rocketHandle = null;
    if (dom.rocketMount) {
      dom.rocketMount.innerHTML = '';
      dom.rocketMount.classList.add('hidden');
    }
  }

  function closeModal(silent = false) {
    if (!state.openModal) return;
    if (!silent) AudioFX.playClick();
    unmountRocketGame();
    state.openModal = null;
    dom.modalBackdrop.classList.add('hidden');
    dom.modalNotes.classList.add('hidden');
    dom.modalPhone.classList.add('hidden');
    dom.modalCrt.classList.add('hidden');
    dom.modalSynth.classList.add('hidden');
    dom.modalRadio.classList.add('hidden');
    dom.modalCctv.classList.add('hidden');
  }

  /* --- 1. Notes Checklist Modal --- */
  function openNotesModal() {
    const g = state.game;
    const items = dom.notesList.querySelectorAll('li[data-obj]');
    const statusMap = {
      wrench: g.hasWrench,
      turntable: g.turntableFixed,
      bookshelf: g.bookshelfUnlocked,
      crossroom: g.tentacleAppeased,
    };

    const showBonus = g.visitedRoom2 || g.seenPaintingClue || g.safeUnlocked || g.tentacleAppeased;
    dom.notesBonusItem.classList.toggle('hidden', !showBonus);

    if (g.tentacleAppeased) {
      dom.notesIntro.textContent = '★ 100% Complete! Honorary 1993 Master Adventurer — world domination postponed until Tuesday.';
    } else if (g.visitedRoom2) {
      dom.notesIntro.textContent = 'Secret Broadcast Pod unlocked! One cross-room mystery remains between the Pod and the Study:';
    } else if (!g.hasChecklist) {
      dom.notesIntro.textContent = 'Jotted down so far (answer the ringing phone or read the corkboard for full context):';
    } else if (g.bookshelfUnlocked) {
      dom.notesIntro.textContent = 'All three objectives complete! Use the crooked bookshelf to swing open the secret pod.';
    } else {
      dom.notesIntro.textContent = 'Unlock the secret broadcast pod behind the crooked bookshelf:';
    }

    items.forEach((li) => {
      const done = Boolean(statusMap[li.dataset.obj]);
      li.classList.toggle('is-done', done);
      const checkEl = li.querySelector('.obj-check');
      if (checkEl) checkEl.textContent = done ? '[✓]' : '[ ]';
    });

    openModal('notes');
  }

  /* --- 2. Rotary Phone Intro + Hotline Dialer --- */
  function answerPhoneIntro() {
    const g = state.game;
    AudioFX.playClick();
    g.answeredPhone = true;
    const unlockedNow = !g.hasChecklist;
    g.hasChecklist = true;
    savePersistedState();
    updateStageVisuals();
    if (unlockedNow) {
      pulseNotesButton();
      showToast('Checklist added to Notes!');
    }
    showDialogue(
      "\"Hey—good timing. I locked myself out of the secret broadcast pod behind the bookshelf. The antigravity rig ate my wrench, the turntable's jammed, and I can't remember the override tune. Check the sticky note on the corkboard if you want to crack it open.\""
    );
  }

  function renderPhoneDisplay() {
    const padded = state.phoneDigits.padEnd(4, '_').split('').join(' ');
    dom.phoneDisplay.textContent = padded;
  }

  function openPhoneModal() {
    state.phoneDigits = '';
    renderPhoneDisplay();
    dom.phoneReply.textContent = 'Dial a 4-digit extension, or hit Quick Dial 5555 for a deadpan nudge in the right direction.';
    openModal('phone');
  }

  function getContextualHint() {
    const g = state.game;
    if (!g.hasWrench) {
      if (!g.hasUmbrella && !g.hasKey && !g.drawerUnlocked) {
        return "Hint Desk: First up, grab that floating wrench. Notice the brass key dangling way up on the ceiling mobile? You'll want something long with a hooked handle from near the hallway door.";
      }
      if (g.hasUmbrella && !g.hasKey && !g.drawerUnlocked) {
        return 'Hint Desk: Try using that Umbrella on the hanging ceiling mobile above the armchair.';
      }
      if (g.hasKey && !g.drawerUnlocked) {
        return 'Hint Desk: That Brass Key looks suspiciously tailored for the locked bottom drawer on the computer desk.';
      }
      if (g.hasFloppy && !g.floppyInserted) {
        return 'Hint Desk: Slide NEON_OS.DSK into the retro CRT computer—either Use the Floppy Disk with the CRT, or click the CRT directly.';
      }
      if (g.floppyInserted && !g.gravityFixed) {
        return 'Hint Desk: Launch NEON_OS.EXE on the CRT and set Gravity Constant (Fg) back to Earth normal: 9.8.';
      }
      return 'Hint Desk: Gravity is back! Pick up the grounded wrench off the NEON 0.1 rig.';
    }

    if (!g.turntableFixed) {
      if (!g.hasGear && !g.gearInstalled) {
        return 'Hint Desk: Next up, fix the jammed vintage record player. Try rummaging through the open cardboard box of parts on the floor.';
      }
      if (g.hasGear && !g.gearInstalled) {
        return 'Hint Desk: Use your Brass Gear on the vintage record player cabinet on the right.';
      }
      return 'Hint Desk: The replacement gear is slotted in—now Use your Wrench on the record player to tighten it down.';
    }

    if (!g.heardMelody) {
      return 'Hint Desk: The turntable is humming! Use the record player (or the vinyl crate right below it) to spin the hidden B-side override record.';
    }

    if (!g.bookshelfUnlocked) {
      return 'Hint Desk: You heard the B-side chime (C – E – G). Use the compact synthesizer beside the bookshelf and play C – E – G.';
    }

    if (!g.visitedRoom2) {
      return 'Hint Desk: All three locks are clear! Use the crooked bookshelf to swing open the secret broadcast pod.';
    }

    if (!g.safeUnlocked) {
      if (!g.room1SpaceWindow) {
        return "Hint Desk (Bonus Cross-Room Mystery): Check the far-right alien mesa painting in Room 1. To open its magnetic safe, press Room 2's big red button until Room 1's window swaps to the Deep-Space Nebula, then pulse the glowing ON AIR sign!";
      }
      return "Hint Desk (Bonus Cross-Room Mystery): Nebula line-of-sight is live on Room 1's window! Now click Use on the glowing ON AIR sign in Room 2 to trip the magnetic wall safe back in Room 1.";
    }

    if (!g.hasTrophy) {
      return "Hint Desk: The hidden wall safe behind Room 1's far-right alien mesa painting just popped open! Walk back to Room 1 and grab the treasure inside.";
    }

    if (!g.tentacleAppeased) {
      return 'Hint Desk: Take that Golden Tentacle Figurine back into Room 2 and Use it with the brass space porthole!';
    }

    return "Hint Desk: 100% solved! You've cracked both rooms, appeased a purple tentacle, and earned honorary LucasArts tenure.";
  }

  function dialPhoneNumber(code) {
    const clean = String(code || '').trim();
    if (clean.length < 4) {
      AudioFX.playErrorBuzz();
      dom.phoneReply.textContent = 'Enter a 4-digit extension first (e.g., 5555).';
      return;
    }

    if (clean === '5555') {
      AudioFX.playObjectiveCheck();
      dom.phoneReply.textContent = getContextualHint();
    } else if (clean === '1993') {
      AudioFX.playBusySignal();
      dom.phoneReply.textContent =
        "BEEP-BEEP-BEEP! \"Sorry, the 1993 mad-scientist mansion hotline is currently busy—something about a defective time-traveling porta-potty. Please call back next century.\"";
    } else if (clean === '1010') {
      AudioFX.playPickup();
      dom.phoneReply.textContent =
        "\"At the tone, the time will be 10:10. And it will continue to be 10:10 indefinitely. Thank you for calling the Wonky Wall Clock Bureau.\"";
    } else if (clean === '4242') {
      state.game.starlightActivated = true;
      savePersistedState();
      updateStageVisuals();
      AudioFX.playObjectiveCheck();
      AudioFX.playShadesDing();
      showToast('★ Starlight Planetarium Mode Activated!');
      dom.phoneReply.textContent =
        "\"Congratulations, stargazer! You recharged 30-year-old plastic ceiling stars with questionable lab chemistry and turned off the lights in a thunderstorm. Shooting stars deployed—peak 1993 bedroom planetarium achieved.\"";
    } else {
      AudioFX.playErrorBuzz();
      dom.phoneReply.textContent = `Dialed ${clean}... Just rain static and an automated message saying that extension doesn't exist.`;
    }
  }

  /* --- 3. Retro CRT Dual-Boot Computer Modal --- */
  function openCrtModal(initialView = 'menu') {
    openModal('crt');
    setCrtView(initialView);
  }

  function setCrtView(view) {
    const g = state.game;
    if (view !== 'rocket') {
      unmountRocketGame();
    }
    dom.crtViewMenu.classList.toggle('hidden', view !== 'menu');
    dom.crtViewNeon.classList.toggle('hidden', view !== 'neon');
    dom.crtViewRocket.classList.toggle('hidden', view !== 'rocket');
    dom.crtBackBtn.classList.toggle('hidden', view === 'menu');

    if (view === 'menu') {
      dom.crtDriveStatus.textContent = g.floppyInserted ? 'NEON_OS.DSK MOUNTED' : 'EMPTY';
      dom.crtNeonSub.textContent = g.floppyInserted
        ? g.gravityFixed
          ? 'Antigravity Utility (Fg = 9.8 OK)'
          : 'Antigravity Utility (READY)'
        : 'Requires NEON_OS.DSK in Drive A:';
      dom.crtFloppyPrompt.classList.toggle('hidden', g.floppyInserted || !hasItem('floppy'));
      dom.crtMenuMsg.textContent = '';
    } else if (view === 'neon') {
      renderNeonOsScreen();
      dom.neonStatusMsg.textContent = '';
      if (!g.gravityFixed) {
        dom.neonFgInput.value = '';
        window.setTimeout(() => dom.neonFgInput.focus(), 40);
      }
    } else if (view === 'rocket') {
      loadRocketView();
    }
  }

  function insertFloppyIntoCrt() {
    if (!hasItem('floppy') && !state.game.floppyInserted) return false;
    removeItem('floppy');
    state.game.floppyInserted = true;
    savePersistedState();
    AudioFX.playClick();
    return true;
  }

  function renderNeonOsScreen() {
    const g = state.game;
    const fg = g.gravityFixed ? '9.8 m/s^2 (EARTH NORMAL)' : '0.0 m/s^2 (ZERO-G ANOMALY)';
    const status = g.gravityFixed ? 'FIELD STANDBY (SAFE)' : 'ANTIGRAVITY ACTIVE';
    const target = g.hasWrench
      ? 'WRENCH COLLECTED'
      : g.gravityFixed
        ? 'WRENCH GROUNDED ON CASING'
        : 'WRENCH HOVERING 18cm ABOVE RIG';

    dom.neonTelemetry.textContent =
`NEON 0.1 ANTIGRAVITY CONTROLLER v0.1
========================================
STATUS:   ${status}
GRAVITY:  Fg = ${fg}
OBJECT:   ${target}`;

    dom.neonForm.classList.toggle('hidden', g.gravityFixed);
    dom.neonRestoreBtn.classList.toggle('hidden', g.gravityFixed);
  }

  function applyGravityValue(rawValue) {
    const val = Number(String(rawValue).trim());
    if (!Number.isFinite(val)) {
      AudioFX.playErrorBuzz();
      dom.neonStatusMsg.textContent = 'SYNTAX ERROR: Enter a numeric gravity constant (Earth = 9.8).';
      return;
    }

    if (Math.abs(val - 9.8) <= 0.05) {
      state.game.gravityFixed = true;
      savePersistedState();
      AudioFX.playClang();
      triggerShake();
      renderNeonOsScreen();
      updateStageVisuals();
      dom.neonStatusMsg.textContent = 'CLANG! Fg = 9.8 applied. The floating wrench drops cleanly onto the NEON 0.1 box!';
      showToast('Gravity restored! Grab the wrench.');
    } else if (val === 0) {
      AudioFX.playErrorBuzz();
      dom.neonStatusMsg.textContent = 'Fg is already 0.0—that is literally the problem.';
    } else {
      AudioFX.playErrorBuzz();
      dom.neonStatusMsg.textContent = `WARNING: Fg = ${val} rejected by safety interlock. Try standard Earth gravity (9.8).`;
    }
  }

  async function loadRocketView(forceIframe = false) {
    const demoUrl = '/game/demo.html';
    if (forceIframe) {
      unmountRocketGame();
      dom.rocketFallback.classList.add('hidden');
      dom.rocketIframe.classList.remove('hidden');
      if (dom.rocketIframe.getAttribute('src') !== demoUrl) {
        dom.rocketIframe.src = demoUrl;
      }
      return;
    }

    // Prefer direct full-bleed Signal Runner mount via /game/index.js when deployed on kolemcrae.com
    try {
      if (!state.rocketModule) {
        state.rocketModule = await import('/game/index.js');
      }
      if (state.rocketModule && typeof state.rocketModule.mountGame === 'function') {
        dom.rocketFallback.classList.add('hidden');
        dom.rocketIframe.classList.add('hidden');
        dom.rocketMount.classList.remove('hidden');
        if (!state.rocketHandle) {
          dom.rocketMount.innerHTML = '';
          state.rocketHandle = state.rocketModule.mountGame(dom.rocketMount);
        }
        return;
      }
    } catch {
      // /game/index.js not present in standalone local folder — fall back cleanly
    }

    if (!state.rocketChecked) {
      state.rocketChecked = true;
      try {
        const res = await fetch('/rocket/index.html', { method: 'HEAD', cache: 'no-store' });
        state.rocketAvailable = res.ok;
      } catch {
        state.rocketAvailable = false;
      }
    }

    if (state.rocketAvailable) {
      dom.rocketFallback.classList.add('hidden');
      dom.rocketIframe.classList.remove('hidden');
      if (dom.rocketIframe.getAttribute('src') !== '/rocket/index.html') {
        dom.rocketIframe.src = '/rocket/index.html';
      }
    } else {
      dom.rocketIframe.classList.add('hidden');
      dom.rocketFallback.classList.remove('hidden');
    }
  }

  /* --- 4. Playable 8-Key Compact Synthesizer Modal --- */
  function openSynthModal() {
    state.synthBuffer = [];
    renderSynthDisplay();
    openModal('synth');
  }

  function renderSynthDisplay() {
    const unlocked = state.game.bookshelfUnlocked;
    const labels = unlocked ? ['C', 'E', 'G'] : state.synthBuffer;

    dom.synthSlots.forEach((slotEl, idx) => {
      const ch = labels[idx] || '—';
      slotEl.textContent = ch;
      slotEl.classList.toggle('is-lit', !unlocked && Boolean(labels[idx]));
      slotEl.classList.toggle('is-success', unlocked);
    });

    dom.synthStatus.classList.toggle('is-success', unlocked);
    dom.synthStatus.textContent = unlocked
      ? 'OVERRIDE ACCEPTED · BOOKSHELF UNLATCHED'
      : 'PLAY 3-NOTE OVERRIDE';
  }

  function pressSynthKey(noteCode, label, keyEl) {
    AudioFX.playSynthNote(noteCode);

    if (keyEl) {
      keyEl.classList.add('is-pressed');
      window.setTimeout(() => keyEl.classList.remove('is-pressed'), 140);
    }

    if (state.game.bookshelfUnlocked) return;

    state.synthBuffer.push(label);
    if (state.synthBuffer.length > 3) {
      state.synthBuffer.shift();
    }
    renderSynthDisplay();

    if (state.synthBuffer.join('-') === 'C-E-G') {
      state.game.bookshelfUnlocked = true;
      savePersistedState();
      renderSynthDisplay();
      updateStageVisuals();
      AudioFX.playBookshelfClunk();
      triggerShake();
      pulseNotesButton();
      showToast('Objective Complete: Bookshelf Unlatched!');

      window.setTimeout(() => {
        if (state.openModal === 'synth') {
          closeModal(true);
          showDialogue(
            'CLUNK! A heavy mechanical latch snaps open behind the crooked bookshelf. Use the crooked bookshelf to swing the secret door wide open!'
          );
        }
      }, 650);
    }
  }

  /* --- 5. Room 2: Deep-Space Radio Frequency Tuner Modal --- */
  function openRadioModal() {
    openModal('radio');
    updateRadioFrequency(Number(dom.radioSlider.value) || 89.7, false);
  }

  function updateRadioFrequency(freqVal, playAudio = true) {
    const freq = Math.round(freqVal * 10) / 10;
    dom.radioFreqVal.textContent = freq.toFixed(1);
    dom.radioSlider.value = freq.toFixed(1);

    let closest = null;
    let closestDist = Infinity;
    let closestIdx = -1;

    RADIO_STATIONS.forEach((st, idx) => {
      const dist = Math.abs(st.freq - freq);
      if (dist < closestDist) {
        closestDist = dist;
        closest = st;
        closestIdx = idx;
      }
    });

    const locked = closestDist <= 0.35;
    const signalPct = locked
      ? Math.round(98 - closestDist * 45)
      : Math.max(8, Math.round(52 - Math.min(closestDist, 3) * 14));

    dom.radioVuFill.style.width = `${signalPct}%`;

    dom.radioPresetBtns.forEach((btn) => {
      const f = Number(btn.dataset.freq);
      btn.classList.toggle('is-active', locked && closest && Math.abs(f - closest.freq) < 0.05);
    });

    if (locked && closest) {
      dom.radioSignalTag.textContent = 'SIGNAL LOCK';
      dom.radioStationId.textContent = closest.id;
      dom.radioStationName.textContent = closest.name;
      dom.radioTranscriptText.textContent = closest.text;

      if (playAudio && state.lastRadioStationId !== closest.id) {
        AudioFX.playRadioLock(closestIdx);
      }
      state.lastRadioStationId = closest.id;
    } else {
      dom.radioSignalTag.textContent = 'COSMIC STATIC';
      dom.radioStationId.textContent = 'NO CARRIER';
      dom.radioStationName.textContent = `${freq.toFixed(1)} MHz — OPEN SPACE NOISE`;
      dom.radioTranscriptText.textContent =
        'Kshhhhhhh... faint solar wind and cosmic background static. Sweep the dial or hit a preset button to lock onto a broadcast.';

      if (playAudio) {
        AudioFX.playRadioStatic();
      }
      state.lastRadioStationId = null;
    }
  }

  /* --- 6. Room 2: Live Room 1 CCTV Monitor Modal --- */
  function openCctvModal() {
    const g = state.game;
    const bothOff = isRoomDark();

    dom.cctvNoUmbrella.classList.toggle('hidden', !g.hasUmbrella);
    dom.cctvNoKey.classList.toggle('hidden', !g.hasKey);
    dom.cctvNoWrench.classList.toggle('hidden', !g.gravityFixed);
    dom.cctvPaintingSafe.classList.toggle('hidden', !g.safeUnlocked);
    dom.cctvSpaceWindow.classList.toggle('hidden', !g.room1SpaceWindow);
    dom.cctvR1Shades.classList.toggle('hidden', !g.bearSunglasses);
    dom.cctvLightsOut.classList.toggle('hidden', !bothOff);
    dom.cctvDimLeft.classList.toggle('hidden', bothOff || g.deskLampOn);
    dom.cctvDimRight.classList.toggle('hidden', bothOff || g.floorLampOn);
    dom.cctvCeilingStars.classList.toggle('hidden', !g.starsPlaced);
    dom.cctvCeilingStars.classList.toggle('is-glowing', g.starsPlaced && bothOff);

    const lightsText = bothOff
      ? 'LIGHTS OUT (CHALK VISIBLE)'
      : !g.deskLampOn || !g.floorLampOn
        ? 'PARTIAL DIM'
        : 'WARM STUDY';
    const windowText = g.room1SpaceWindow ? 'DEEP-SPACE NEBULA' : 'TORONTO STORM';
    const plushText = g.bearSunglasses ? 'SHADES' : 'NORMAL';
    const safeText = g.safeUnlocked ? (g.hasTrophy ? 'SAFE LOOTED' : 'SAFE OPEN!') : 'SAFE LOCKED';

    dom.cctvStatusBar.textContent = `LIGHTS: ${lightsText} · WINDOW: ${windowText} · PLUSH: ${plushText} · ${safeText}`;

    openModal('cctv');
  }

  /* ------------------------------------------------------------------------
     Smooth Room Transition (Room 1 <-> Room 2)
     ------------------------------------------------------------------------ */

  function transitionToRoom(targetRoomId, arrivalDialogue) {
    if (state.isTransitioning) return;
    state.isTransitioning = true;
    closeModal(true);
    closeConversation();
    dismissDialogue();

    dom.stageTransition.classList.add('is-fading');

    window.setTimeout(async () => {
      state.game.room = targetRoomId;
      if (targetRoomId === 'room2') {
        state.game.visitedRoom2 = true;
      }
      savePersistedState();

      await loadRoom(targetRoomId);

      window.setTimeout(() => {
        dom.stageTransition.classList.remove('is-fading');
        state.isTransitioning = false;
        if (arrivalDialogue) {
          showDialogue(arrivalDialogue);
        }
      }, 60);
    }, 240);
  }

  /* ------------------------------------------------------------------------
     Big Red DO NOT PRESS Button — 5 Escalating Reactions + Loop-Back Toggles
     ------------------------------------------------------------------------ */

  function handleRedButtonPress(hotspot) {
    const g = state.game;
    g.redButtonPresses = (g.redButtonPresses || 0) + 1;
    const count = g.redButtonPresses;
    const lines = hotspot?.verbs?.use?.escalatingLines || [];

    if (count === 1) {
      triggerShake();
      triggerRedAlertFlash();
      AudioFX.playRedAlert();
      savePersistedState();
      updateStageVisuals();
      return lines[0] || "BZZZT! Warning lights flash! 'I literally bolted a sign to the pedestal.'";
    }

    if (count === 2) {
      triggerShake();
      AudioFX.playHyperdrive();
      savePersistedState();
      updateStageVisuals();
      showToast('LED Rocket Matrix: HYPERDRIVE ENGAGED');
      return lines[1] || 'WHOOSH! The LED rocket bar goes into hyperdrive. Nothing exploded... yet.';
    }

    if (count === 3) {
      g.room1SpaceWindow = true;
      triggerShake();
      AudioFX.playAnomalyShift();
      const trippedSafeNow = g.onAirArmed && !g.safeUnlocked;
      if (trippedSafeNow) {
        g.safeUnlocked = true;
        AudioFX.playObjectiveCheck();
      }
      savePersistedState();
      updateStageVisuals();
      showToast(
        trippedSafeNow
          ? '★ Nebula + ON AIR synced! Room 1 wall safe popped open!'
          : 'Room 1 Anomaly: Deep-Space Nebula Window!'
      );
      if (trippedSafeNow) {
        return 'CLUNK! Deep-Space Nebula engaged—and your armed ON AIR carrier just beamed straight into Room 1 and popped open the hidden wall safe! Check the CCTV or walk back to the study!';
      }
      return (
        lines[2] ||
        'CLUNK! Wait—check the CCTV or walk back to Room 1. You just swapped the Toronto storm for a deep-space nebula!'
      );
    }

    if (count === 4) {
      g.bearSunglasses = true;
      AudioFX.playShadesDing();
      savePersistedState();
      updateStageVisuals();
      showToast('Plush Personnel: Emergency Pixel Shades Deployed!');
      return lines[3] || 'DING! Deployed emergency pixel sunglasses to all plush personnel across both rooms.';
    }

    // Press 5+: Cycle clean Room 1 loop-back presets with cheeky LucasArts remarks
    const presets = [
      { space: false, shades: false, label: 'Room 1 restored to standard Toronto storm & bare bears.' },
      { space: true, shades: false, label: 'Room 1 set to Deep-Space Nebula window (shades retracted).' },
      { space: false, shades: true, label: 'Room 1 storm restored; plush emergency sunglasses active.' },
      { space: true, shades: true, label: 'Maximum chaos: Deep-Space Nebula + plush sunglasses active!' },
    ];
    const preset = presets[(count - 5) % presets.length];
    g.room1SpaceWindow = preset.space;
    g.bearSunglasses = preset.shades;
    if (g.room1SpaceWindow && g.onAirArmed && !g.safeUnlocked) {
      g.safeUnlocked = true;
      AudioFX.playObjectiveCheck();
      showToast('★ Nebula + ON AIR synced! Room 1 wall safe popped open!');
    }

    triggerShake();
    if (preset.space || preset.shades) {
      AudioFX.playAnomalyShift();
    } else {
      AudioFX.playClick();
    }
    savePersistedState();
    updateStageVisuals();
    showToast(preset.label);

    const quips = [
      "Okay, you're just pushing my buttons now.",
      "Somewhere in 1993, a LucasArts designer just nodded approvingly.",
      "I spent forty-five minutes bolting that hazard sign on for nothing.",
      "Honestly, at this point I respect the commitment.",
    ];
    const quip = quips[(count - 5) % quips.length];
    return `${quip} (${preset.label})`;
  }

  /* ------------------------------------------------------------------------
     Hotspot Action & Dialogue Resolution (Room 1 + Room 2 Full State Machine)
     ------------------------------------------------------------------------ */

  function runAction(actionName, hotspot) {
    const g = state.game;

    switch (actionName) {
      /* --- Room 1 Actions --- */
      case 'pickup_umbrella': {
        if (g.hasUmbrella) return;
        if (!addItem('umbrella')) {
          AudioFX.playErrorBuzz();
          return { overrideLine: 'Pockets are full (4/4)! Try using or combining two items in your inventory first.' };
        }
        g.hasUmbrella = true;
        savePersistedState();
        updateStageVisuals();
        showToast('Picked up: Umbrella');
        return;
      }

      case 'pickup_key': {
        if (g.hasKey) return;
        if (!addItem('key')) {
          AudioFX.playErrorBuzz();
          return { overrideLine: 'Pockets are full (4/4)! Try using or combining two items in your inventory first.' };
        }
        g.hasKey = true;
        savePersistedState();
        updateStageVisuals();
        showToast('Picked up: Brass Key');
        return;
      }

      case 'unlock_drawer_get_floppy': {
        if (g.drawerUnlocked) return;
        removeItem('key');
        g.drawerUnlocked = true;
        g.hasFloppy = true;
        addItem('floppy');
        showToast('Unlocked drawer! Got NEON_OS.DSK');
        return;
      }

      case 'open_crt_modal': {
        AudioFX.playClick();
        openCrtModal('menu');
        return { suppressDialogue: true };
      }

      case 'open_crt_neon_os': {
        insertFloppyIntoCrt();
        openCrtModal('neon');
        showToast('Mounted NEON_OS.DSK in Drive A:');
        return { suppressDialogue: true };
      }

      case 'pickup_wrench': {
        if (g.hasWrench || !g.gravityFixed) return;
        if (!addItem('wrench')) {
          AudioFX.playErrorBuzz();
          return { overrideLine: 'Pockets are full (4/4)! Try using or combining two items in your inventory first.' };
        }
        g.hasWrench = true;
        savePersistedState();
        AudioFX.playObjectiveCheck();
        updateStageVisuals();
        pulseNotesButton();
        showToast('Objective Complete: Wrench Collected!');
        return;
      }

      case 'pickup_gear': {
        if (g.hasGear) return;
        if (!addItem('gear')) {
          AudioFX.playErrorBuzz();
          return { overrideLine: 'Pockets are full (4/4)! Try using or combining two items in your inventory first.' };
        }
        g.hasGear = true;
        savePersistedState();
        showToast('Picked up: Brass Gear');
        return;
      }

      case 'pickup_faded_stars': {
        if (g.hasStars) return;
        if (!addItem('faded_stars')) {
          AudioFX.playErrorBuzz();
          return { overrideLine: 'Pockets are full (4/4)! Try using or combining two items in your inventory first.' };
        }
        g.hasStars = true;
        savePersistedState();
        showToast('Picked up: Faded 90s Star Stickers');
        return;
      }

      case 'pickup_glow_vial': {
        if (g.hasGlowVial) return;
        if (!addItem('glow_vial')) {
          AudioFX.playErrorBuzz();
          return { overrideLine: 'Pockets are full (4/4)! Try using or combining two items in your inventory first.' };
        }
        g.hasGlowVial = true;
        savePersistedState();
        showToast('Picked up: Glowing Cyan Vial');
        return;
      }

      case 'install_gear': {
        if (g.gearInstalled) return;
        removeItem('gear');
        g.gearInstalled = true;
        AudioFX.playClick();
        savePersistedState();
        showToast('Installed Brass Gear — needs tightening');
        return;
      }

      case 'fix_turntable': {
        if (g.turntableFixed || !g.gearInstalled) return;
        g.turntableFixed = true;
        removeItem('wrench');
        savePersistedState();
        AudioFX.playObjectiveCheck();
        updateStageVisuals();
        pulseNotesButton();
        showToast('Objective Complete: Record Player Fixed!');
        return {
          overrideLine: 'Tightened it down with the wrench and set the wrench aside! The turntable is back in business.',
        };
      }

      case 'play_melody': {
        g.heardMelody = true;
        savePersistedState();
        AudioFX.playRecordMelody();
        return;
      }

      case 'open_synth_modal': {
        AudioFX.playClick();
        openSynthModal();
        return { suppressDialogue: true };
      }

      case 'unlock_checklist': {
        if (!g.hasChecklist) {
          g.hasChecklist = true;
          savePersistedState();
          updateStageVisuals();
          pulseNotesButton();
          showToast('Objectives added to Notes!');
        }
        return;
      }

      case 'open_notes_modal': {
        if (!g.hasChecklist) {
          g.hasChecklist = true;
          savePersistedState();
          updateStageVisuals();
        }
        AudioFX.playClick();
        openNotesModal();
        return { suppressDialogue: true };
      }

      case 'open_phone_or_intro': {
        if (!g.answeredPhone) {
          answerPhoneIntro();
          return { suppressDialogue: true };
        }
        AudioFX.playClick();
        openPhoneModal();
        return { suppressDialogue: true };
      }

      case 'toggle_desk_lamp': {
        g.deskLampOn = !g.deskLampOn;
        savePersistedState();
        AudioFX.playLampSwitch(g.deskLampOn);
        updateStageVisuals();
        if (isRoomDark()) {
          showToast(
            g.starsPlaced
              ? '★ Glow stars blazing across the rafters! (Look up: 4242)'
              : 'Lights out! Something faint glows near the ceiling beam...'
          );
        }
        return {
          overrideLine: g.deskLampOn
            ? '*Click.* Warm desk light back on.'
            : isRoomDark()
              ? g.starsPlaced
                ? '*Click.* Lights out—and those recharged 90s ceiling stars are blazing! Their constellation spells out 4242!'
                : '*Click.* Both lamps are off now—and the glowing cyan flask is illuminating something on the ceiling beam!'
              : '*Click.* Turned off the red desk lamp.',
        };
      }

      case 'toggle_floor_lamp': {
        g.floorLampOn = !g.floorLampOn;
        savePersistedState();
        AudioFX.playLampSwitch(g.floorLampOn);
        updateStageVisuals();
        if (isRoomDark()) {
          showToast(
            g.starsPlaced
              ? '★ Glow stars blazing across the rafters! (Look up: 4242)'
              : 'Lights out! Something faint glows near the ceiling beam...'
          );
        }
        return {
          overrideLine: g.floorLampOn
            ? '*Click.* Warm amber floor lamp back on.'
            : isRoomDark()
              ? g.starsPlaced
                ? '*Click.* Pitch dark storm mode—and those recharged ceiling stars just lit up like a 1993 planetarium! Wait... they spell 4242!'
                : '*Click.* Pitch dark storm mode—wait, look up by the glowing cyan flask!'
              : '*Click.* Turned off the tall floor lamp.',
        };
      }

      /* --- Room Transition Actions --- */
      case 'enter_room2': {
        const firstVisit = !g.visitedRoom2;
        AudioFX.playBookshelfClunk();
        triggerShake();
        const welcome = firstVisit
          ? 'Welcome to the Lost Broadcast Starship Pod! You cracked the secret bookshelf—feel free to poke the radio tuner, check the CCTV, or definitely NOT press that big red button.'
          : 'Back inside the Lost Broadcast Starship Pod.';
        transitionToRoom('room2', welcome);
        if (firstVisit) {
          window.setTimeout(() => showToast('★ Secret Room Discovered!'), 360);
        }
        return { suppressDialogue: true };
      }

      case 'enter_room1': {
        AudioFX.playDoorTransition();
        const note = g.room1SpaceWindow && g.bearSunglasses
          ? 'Back in the study—complete with deep-space nebula view and one very cool teddy bear.'
          : g.room1SpaceWindow
            ? 'Back in the study—and yep, that window is definitely looking out into deep space now.'
            : g.bearSunglasses
              ? 'Back in the study. The teddy bear is rocking those emergency shades.'
              : null;
        transitionToRoom('room1', note);
        return { suppressDialogue: true };
      }

      /* --- Room 2 Toy Actions --- */
      case 'press_red_button': {
        const line = handleRedButtonPress(hotspot);
        return { overrideLine: line };
      }

      case 'open_radio_tuner': {
        AudioFX.playClick();
        openRadioModal();
        return { suppressDialogue: true };
      }

      case 'open_cctv_modal': {
        AudioFX.playClick();
        openCctvModal();
        return { suppressDialogue: true };
      }

      case 'toggle_pod_music': {
        const playing = AudioFX.togglePodMusic();
        updateStageVisuals();
        showToast(playing ? 'Tape Deck: Playing lo-fi loop' : 'Tape Deck: Paused');
        return {
          overrideLine: playing
            ? state.sfxEnabled
              ? 'Aluminum reels spin up—warm deep-space lo-fi synth pads fill the pod.'
              : 'Aluminum reels spin up silently! (Toggle SFX: On in the top bar to hear the tape loop.)'
            : 'Clicked pause on the reel-to-reel tape deck. Quiet hum of orbital static returns.',
        };
      }

      /* --- Cross-Room Orbital Safe & Tentacle Finale Actions --- */
      case 'pulse_on_air': {
        g.onAirArmed = true;
        if (g.safeUnlocked) {
          AudioFX.playClick();
          savePersistedState();
          updateStageVisuals();
          return {
            overrideLine: g.hasTrophy
              ? 'ON-AIR carrier is humming cleanly. Already looted the magnetic safe back in Room 1!'
              : "ON-AIR carrier pulsed again—Room 1's far-right alien painting safe is already swung wide open! Check CCTV or walk back to grab what's inside.",
          };
        }

        if (g.room1SpaceWindow) {
          g.safeUnlocked = true;
          AudioFX.playObjectiveCheck();
          triggerShake();
          savePersistedState();
          updateStageVisuals();
          showToast('★ Cross-Room Relay Tripped! Check CCTV or Room 1!');
          return {
            overrideLine:
              "BZZ-PING! Clear Nebula line-of-sight confirmed! The ON-AIR carrier beamed straight through Room 1's window and popped open the hidden magnetic wall safe behind the far-right painting—check the CCTV!",
          };
        }

        AudioFX.playErrorBuzz();
        savePersistedState();
        updateStageVisuals();
        showToast('ON-AIR Carrier Armed — Needs Nebula Line-of-Sight in Room 1');
        return {
          overrideLine:
            "Pulsed the ON-AIR magnetic carrier! Telemetry flashes: 'SIGNAL BLOCKED BY TORONTO STORM CLOUDS IN ROOM 1 — NEED DEEP-SPACE NEBULA LINE-OF-SIGHT.' (Hmm... maybe press that big red button a few times?)",
        };
      }

      case 'pickup_trophy': {
        if (g.hasTrophy || !g.safeUnlocked) return;
        if (!addItem('trophy')) {
          AudioFX.playErrorBuzz();
          return { overrideLine: 'Pockets are full (4/4)! Try using or combining items in your inventory first.' };
        }
        g.hasTrophy = true;
        savePersistedState();
        AudioFX.playObjectiveCheck();
        updateStageVisuals();
        showToast('Picked up: Golden Tentacle Figurine!');
        return;
      }

      case 'appease_tentacle': {
        if (g.tentacleAppeased) return;
        removeItem('trophy');
        g.tentacleAppeased = true;
        savePersistedState();
        AudioFX.playBookshelfClunk();
        AudioFX.playObjectiveCheck();
        triggerLedBurst(5000);
        updateStageVisuals();
        pulseNotesButton();
        showToast('★ 100% Complete: Honorary 1993 Master Adventurer!');
        return;
      }

      /* --- Talk To Dialogue Trees (Dead-Cousin-Ted Teddy Bears & Porthole Tentacle) --- */
      case 'talk_room1_bear': {
        AudioFX.playClick();
        openConversation('room1_bear');
        return { suppressDialogue: true };
      }

      case 'talk_room2_bear': {
        AudioFX.playClick();
        openConversation('room2_bear');
        return { suppressDialogue: true };
      }

      case 'talk_umbrella_stand': {
        AudioFX.playClick();
        openConversation('umbrella_stand');
        return { suppressDialogue: true };
      }

      default:
        return;
    }
  }

  function resolveInteraction(hotspot, verbKey, itemId) {
    const verbs = hotspot.verbs || {};
    const g = state.game;

    // 1. Item-with-Hotspot combination ("useWith:<itemId>")
    if (verbKey === 'use' && itemId) {
      // Allow sticking Charged Glow Stars onto ANY high-up Room 1 prop (no pixel-hunting!)
      const upperWallSpots = new Set([
        'chalkboard',
        'corkboard',
        'ceiling_mobile',
        'stormy_window',
        'wall_clock',
        'tentacle_poster',
        'bookshelf',
        'cyan_flask',
      ]);

      if (itemId === 'glow_stars' && state.currentRoomId === 'room1' && upperWallSpots.has(hotspot.id)) {
        removeItem('glow_stars');
        g.starsPlaced = true;
        savePersistedState();
        AudioFX.playShadesDing();
        updateStageVisuals();
        showToast(isRoomDark() ? '★ Glow stars lit up: 4242!' : 'Stuck 90s glow stars on the rafters! Turn off both lamps!');
        return {
          line: isRoomDark()
            ? 'Stuck the supercharged 90s stars across the dark rafters—WHOA! They’re blazing neon green and spelling out a phone code: 4242!'
            : 'Stuck the supercharged 90s plastic stars all across the wooden rafters! Flip both lamps off to see them really shine.',
        };
      }

      if (itemId === 'umbrella' && hotspot.id === 'umbrella_stand') {
        putDownItem('umbrella');
        return { suppressDialogue: true };
      }

      if (itemId === 'wrench' && (hotspot.id === 'cardboard_box' || hotspot.id === 'neon_rig' || (hotspot.id === 'record_player' && g.turntableFixed))) {
        putDownItem('wrench');
        return { suppressDialogue: true };
      }

      if (itemId === 'faded_stars' && hotspot.id === 'cyan_flask') {
        removeItem('faded_stars');
        g.hasGlowVial = true;
        addItem('glow_stars');
        savePersistedState();
        AudioFX.playObjectiveCheck();
        AudioFX.playShadesDing();
        showToast('Charged: Glow Stars!');
        return {
          line: 'Dipped the dusty 90s star stickers straight into the cyan phosphor mist—they’re practically radioactive now! Stick them up near the ceiling and kill both lamps.',
        };
      }

      if (itemId === 'faded_stars' && state.currentRoomId === 'room1' && upperWallSpots.has(hotspot.id)) {
        return {
          line: "No point sticking these up while they're completely dead—combine them with something glowing in your inventory first!",
        };
      }

      if (itemId === 'umbrella' && hotspot.id === 'do_not_press_button') {
        const resultLine = handleRedButtonPress(hotspot);
        return {
          line: `Poked the big red button from a "safe" three-foot distance with the umbrella! ${resultLine}`,
        };
      }

      if (itemId === 'wrench' && hotspot.id === 'do_not_press_button') {
        const resultLine = handleRedButtonPress(hotspot);
        return {
          line: `Gave the big red button a firm tap with the wrench! ${resultLine}`,
        };
      }

      const gagKey = `${itemId}+${hotspot.id}`;
      if (ITEM_PROP_GAGS[gagKey]) {
        const gag = ITEM_PROP_GAGS[gagKey];
        if (gag.sfx) playMicroSfx(gag.sfx);
        return { line: gag.line };
      }

      const comboKey = `useWith:${itemId}`;
      const combo = verbs[comboKey];

      if (!combo) {
        AudioFX.playErrorBuzz();
        const item = ITEMS[itemId];
        return {
          line: `I don't think using the ${item.name} with the ${hotspot.name} is going to pass a safety inspection.`,
        };
      }

      if (typeof combo === 'string') {
        return { line: combo };
      }

      if (hotspot.id === 'ceiling_mobile' && itemId === 'umbrella' && g.hasKey) {
        return { line: 'Already hooked the Brass Key off the mobile.' };
      }
      if (hotspot.id === 'record_player' && itemId === 'wrench' && g.turntableFixed) {
        return { line: 'Already tightened down—the turntable is spinning smooth as butter.' };
      }

      if (combo['ifFlag:gearInstalled'] && g.gearInstalled) {
        const res = combo.actionIfGearInstalled ? runAction(combo.actionIfGearInstalled, hotspot) : null;
        return {
          line: res?.overrideLine || combo['ifFlag:gearInstalled'],
          suppressDialogue: Boolean(res?.suppressDialogue),
        };
      }

      const res = combo.action ? runAction(combo.action, hotspot) : null;
      return {
        line: res?.overrideLine || combo.default,
        suppressDialogue: Boolean(res?.suppressDialogue),
      };
    }

    // Re-grab floppy if user previously put it back in the unlocked desk drawer
    if (
      hotspot.id === 'desk_drawer' &&
      (verbKey === 'pickup' || verbKey === 'use') &&
      g.drawerUnlocked &&
      !g.hasFloppy &&
      !g.floppyInserted
    ) {
      if (!addItem('floppy')) {
        AudioFX.playErrorBuzz();
        return { line: 'Pockets are full (4/4)! Put an item down with × first.' };
      }
      g.hasFloppy = true;
      savePersistedState();
      showToast('Picked up: NEON_OS.DSK');
      return { line: "Grabbed NEON_OS.DSK back out of the unlocked drawer." };
    }

    // 2. Subtle second-look lines (teddy_bear, cardboard_box, space_teddy, captains_chair)
    if (verbKey === 'look') {
      const key = `${state.currentRoomId}:${hotspot.id}`;
      const count = (state.lookCounts[key] || 0) + 1;
      state.lookCounts[key] = count;

      // Extra cheeky sunglasses acknowledgment if shades are on!
      if ((hotspot.id === 'teddy_bear' || hotspot.id === 'space_teddy') && g.bearSunglasses && count >= 2) {
        return { line: 'Wearing emergency pixel sunglasses indoors. Maximum cool, zero regrets.' };
      }

      if (count >= 2 && typeof verbs.look2 === 'string') {
        return { line: verbs.look2 };
      }
    }

    // Pure-fun cycling non-puzzle prop interactions (slippers, vinyl crate digging, coffee sips, swivel chair, etc.)
    const cycleKey = `${hotspot.id}:${verbKey}`;
    if (PROP_CYCLE_GAGS[cycleKey]) {
      return { line: nextCycleLine(cycleKey, PROP_CYCLE_GAGS[cycleKey]) };
    }

    // Special Room 2 fun toy reaction on LED matrix bar click
    if (hotspot.id === 'led_matrix_bar' && verbKey === 'use') {
      AudioFX.playHyperdrive();
      triggerLedBurst(2600);
    }

    const entry = verbs[verbKey];
    if (typeof entry === 'string') {
      return { line: entry };
    }

    if (entry && typeof entry === 'object') {
      if (entry.ifDark && state.currentRoomId === 'room1' && isRoomDark()) {
        return { line: entry.ifDark };
      }

      // Track seeing the alien painting clue so Notes shows the bonus cross-room item
      if (hotspot.id === 'alien_painting' && !g.seenPaintingClue) {
        g.seenPaintingClue = true;
        savePersistedState();
      }

      const priorityFlags = [
        'tentacleAppeased',
        'hasTrophy',
        'safeUnlocked',
        'hasWrench',
        'bookshelfUnlocked',
        'turntableFixed',
        'gravityFixed',
        'drawerUnlocked',
        'hasKey',
        'hasUmbrella',
        'hasGear',
        'hasStars',
        'hasGlowVial',
        'room1SpaceWindow',
      ];

      for (const flag of priorityFlags) {
        const flagKey = `ifFlag:${flag}`;
        if (entry[flagKey] && g[flag]) {
          let actionName = null;
          if (flag === 'bookshelfUnlocked' && entry.actionIfUnlocked) {
            actionName = entry.actionIfUnlocked;
          } else if (flag === 'gravityFixed' && entry.actionIfGravityFixed && !g.hasWrench) {
            actionName = entry.actionIfGravityFixed;
          } else if (flag === 'turntableFixed' && entry.actionIfFixed) {
            actionName = entry.actionIfFixed;
          } else if (flag === 'safeUnlocked' && entry.actionIfSafeUnlocked && !g.hasTrophy) {
            actionName = entry.actionIfSafeUnlocked;
          }

          const res = actionName ? runAction(actionName, hotspot) : null;
          return {
            line: res?.overrideLine || entry[flagKey],
            suppressDialogue: Boolean(res?.suppressDialogue),
          };
        }
      }

      const res = entry.action ? runAction(entry.action, hotspot) : null;
      return {
        line: res?.overrideLine || entry.default,
        suppressDialogue: Boolean(res?.suppressDialogue),
      };
    }

    const fallbacks = {
      look: `It's a perfectly ordinary ${hotspot.name}.`,
      use: `I'm not sure how to use the ${hotspot.name} right now.`,
      pickup: `I'd rather not shove the ${hotspot.name} into my pockets.`,
      talk: `The ${hotspot.name} declines to comment.`,
    };
    return { line: fallbacks[verbKey] || 'Nothing interesting happens.' };
  }

  function getSmartDefaultVerb(hotspot) {
    const verbs = hotspot.verbs || {};
    if (
      verbs.use &&
      typeof verbs.use === 'object' &&
      (verbs.use.action || verbs.use.actionIfUnlocked || verbs.use.actionIfFixed || verbs.use.actionIfSafeUnlocked)
    ) {
      return 'use';
    }
    if (
      verbs.pickup &&
      typeof verbs.pickup === 'object' &&
      (verbs.pickup.action || verbs.pickup.actionIfGravityFixed || verbs.pickup.actionIfSafeUnlocked)
    ) {
      return 'pickup';
    }
    return 'look';
  }

  function executeVerbOnHotspot(hotspot, verbKey, itemIdOverride) {
    closeConversation();
    const activeItemId = itemIdOverride !== undefined ? itemIdOverride : state.selectedItemId;
    updateSentenceLine(buildSentence(verbKey, hotspot, activeItemId));

    const result = resolveInteraction(hotspot, verbKey, activeItemId);
    if (!result.suppressDialogue && result.line) {
      showDialogue(result.line);
    }

    resetVerbToLook();
  }

  /* ------------------------------------------------------------------------
     Touch Popover (No-Hover Mobile Support)
     ------------------------------------------------------------------------ */

  function showTouchPopover(hotspot, clientX, clientY) {
    const rect = dom.stageViewport.getBoundingClientRect();
    const relX = clamp(clientX - rect.left, 108, rect.width - 108);
    const relY = clamp(clientY - rect.top, 104, rect.height - 16);

    state.touchTargetHotspot = hotspot;
    dom.touchPopoverTitle.textContent = hotspot.name;
    dom.touchPopover.style.left = `${relX}px`;
    dom.touchPopover.style.top = `${relY}px`;
    dom.touchPopover.classList.remove('hidden');
  }

  function hideTouchPopover() {
    state.touchTargetHotspot = null;
    dom.touchPopover.classList.add('hidden');
  }

  /* ------------------------------------------------------------------------
     Room Loading & SVG Hotspot Rendering
     ------------------------------------------------------------------------ */

  async function loadRoom(roomId) {
    const dataPath = `data/${roomId}.json`;
    try {
      let data = state.roomDataCache[roomId];
      if (!data) {
        const res = await fetch(dataPath, { cache: 'no-store' });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status} loading ${dataPath}`);
        }
        data = await res.json();
        state.roomDataCache[roomId] = data;
      }

      state.currentRoomId = roomId;
      state.roomData = data;
      state.hoveredHotspot = null;
      state.debug.selectedId = data.hotspots[0]?.id || null;
      state.debug.undoStack = [];
      dismissDialogue();
      closeConversation();
      hideTouchPopover();

      dom.roomBg.src = data.background;
      dom.roomBg.alt = data.title || roomId;

      if (data.viewBox) {
        dom.hotspotSvg.setAttribute('viewBox', data.viewBox);
      }

      renderHotspots();
      renderInventory();
      updateStageVisuals();
      updateSentenceLine();

      if (state.debug.enabled) {
        syncDebugToolbar();
      }
    } catch (err) {
      console.error(err);
      const isFileProtocol = window.location.protocol === 'file:';
      const hint = isFileProtocol
        ? 'Run a local server (python3 -m http.server 8000) and open http://localhost:8000/room/'
        : `Failed to load ${dataPath}: ${err.message}`;
      showDialogue(hint);
    }
  }

  function getSortedHotspotsForRender() {
    if (!state.roomData) return [];
    return state.roomData.hotspots
      .map((hotspot, originalIndex) => ({
        hotspot,
        originalIndex,
        area: polygonArea(parsePoints(hotspot.points)),
      }))
      .sort((a, b) => b.area - a.area);
  }

  function renderHotspots() {
    dom.hotspotLayer.innerHTML = '';
    dom.debugOverlay.innerHTML = '';

    if (!state.roomData) return;

    const sorted = getSortedHotspotsForRender();
    const isDebugEdit = state.debug.enabled && state.debug.editMode;

    for (const { hotspot, originalIndex } of sorted) {
      const color = DEBUG_COLORS[originalIndex % DEBUG_COLORS.length];
      const poly = document.createElementNS(SVG_NS, 'polygon');
      poly.setAttribute('points', hotspot.points);
      poly.dataset.hotspotId = hotspot.id;
      poly.classList.add('hotspot-poly');
      poly.style.setProperty('--dbg-stroke', color.stroke);
      poly.style.setProperty('--dbg-fill', color.fill);
      poly.style.setProperty('--dbg-fill-hover', color.hover);

      if (state.debug.enabled && state.debug.selectedId === hotspot.id) {
        poly.classList.add('is-selected');
      }

      poly.addEventListener('pointerenter', () => {
        if (isDebugEdit) return;
        state.hoveredHotspot = hotspot;
        updateSentenceLine();
      });

      poly.addEventListener('pointerleave', () => {
        if (state.hoveredHotspot && state.hoveredHotspot.id === hotspot.id) {
          state.hoveredHotspot = null;
          updateSentenceLine();
        }
      });

      poly.addEventListener('pointerdown', (e) => {
        if (isDebugEdit) {
          if (e.button !== 0) return;
          e.stopPropagation();
          selectDebugHotspot(hotspot.id);
          startPolyDrag(e, hotspot);
          return;
        }

        if (e.button !== 0) return;
        e.stopPropagation();

        if (e.pointerType === 'touch' && state.activeVerb === 'look' && !state.selectedItemId) {
          showTouchPopover(hotspot, e.clientX, e.clientY);
          return;
        }

        executeVerbOnHotspot(hotspot, state.activeVerb);
      });

      poly.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        if (isDebugEdit) return;
        e.stopPropagation();
        const smartVerb = getSmartDefaultVerb(hotspot);
        executeVerbOnHotspot(hotspot, smartVerb, null);
      });

      dom.hotspotLayer.appendChild(poly);
    }

    if (state.debug.enabled) {
      renderDebugOverlay(sorted);
    }
  }

  /* ------------------------------------------------------------------------
     ?debug=1 Hotspot Polygon Editor
     ------------------------------------------------------------------------ */

  function initDebugMode() {
    if (!state.debug.enabled) return;

    document.body.classList.add('is-debug');
    dom.debugBar.classList.remove('hidden');
    dom.stageViewport.classList.add('debug-active', 'debug-edit');

    dom.dbgModeBtn.addEventListener('click', () => {
      state.debug.editMode = !state.debug.editMode;
      dom.stageViewport.classList.toggle('debug-edit', state.debug.editMode);
      dom.dbgModeBtn.textContent = state.debug.editMode ? 'Mode: Edit Polygons' : 'Mode: Play Test';
      dom.dbgModeBtn.classList.toggle('is-accent', state.debug.editMode);
      renderHotspots();
      updateStageVisuals();
      showToast(state.debug.editMode ? 'Debug: Polygon Edit Mode' : 'Debug: Play Test Mode');
    });

    dom.dbgRoom1Btn.addEventListener('click', () => loadRoom('room1'));
    dom.dbgRoom2Btn.addEventListener('click', () => loadRoom('room2'));

    dom.dbgSelect.addEventListener('change', () => {
      selectDebugHotspot(dom.dbgSelect.value);
    });

    dom.dbgPointsInput.addEventListener('change', () => {
      const hotspot = getHotspotById(state.debug.selectedId);
      if (!hotspot) return;
      const parsed = parsePoints(dom.dbgPointsInput.value);
      if (parsed.length < 3) {
        showToast('Need at least 3 valid x,y points');
        dom.dbgPointsInput.value = hotspot.points;
        return;
      }
      pushUndo(hotspot);
      hotspot.points = formatPoints(parsed);
      renderHotspots();
      syncDebugToolbar();
    });

    dom.dbgNewBtn.addEventListener('click', () => {
      if (!state.roomData) return;
      const n = state.roomData.hotspots.length + 1;
      const rawId = window.prompt('New hotspot ID (snake_case):', `custom_spot_${n}`);
      if (!rawId) return;
      const id = rawId.trim().toLowerCase().replace(/[^a-z0-9_]+/g, '_');
      if (!id) return;
      if (getHotspotById(id)) {
        showToast(`Hotspot "${id}" already exists`);
        selectDebugHotspot(id);
        return;
      }

      const newHotspot = {
        id,
        name: id.replace(/_/g, ' '),
        points: '600,260 744,260 744,368 600,368',
        verbs: {
          look: `A freshly plotted ${id.replace(/_/g, ' ')}.`,
          use: 'Nothing wired up here yet.',
          pickup: 'Better leave it put.',
          talk: 'No reply.',
        },
      };
      state.roomData.hotspots.push(newHotspot);
      selectDebugHotspot(id);
      showToast(`Added hotspot "${id}"`);
    });

    dom.dbgUndoBtn.addEventListener('click', undoDebugEdit);

    dom.dbgCopyPointsBtn.addEventListener('click', async () => {
      const hotspot = getHotspotById(state.debug.selectedId);
      if (!hotspot) return;
      await copyText(hotspot.points, `Copied points for "${hotspot.id}"`);
    });

    dom.dbgCopyJsonBtn.addEventListener('click', async () => {
      if (!state.roomData) return;
      const json = JSON.stringify(state.roomData, null, 2);
      await copyText(json, `Copied full ${state.currentRoomId}.json to clipboard`);
    });

    dom.hotspotSvg.addEventListener('pointermove', (e) => {
      const pt = clientToStage(e.clientX, e.clientY);
      dom.dbgCoords.textContent = `x: ${pt.x}, y: ${pt.y}`;
      handleDebugDragMove(pt);
    });

    window.addEventListener('pointerup', finishDebugDrag);
  }

  function pushUndo(hotspot) {
    state.debug.undoStack.push({
      hotspotId: hotspot.id,
      points: hotspot.points,
    });
    if (state.debug.undoStack.length > 50) {
      state.debug.undoStack.shift();
    }
    dom.dbgUndoBtn.disabled = state.debug.undoStack.length === 0;
  }

  function undoDebugEdit() {
    const snap = state.debug.undoStack.pop();
    dom.dbgUndoBtn.disabled = state.debug.undoStack.length === 0;
    if (!snap) return;
    const hotspot = getHotspotById(snap.hotspotId);
    if (!hotspot) return;
    hotspot.points = snap.points;
    state.debug.selectedId = hotspot.id;
    renderHotspots();
    syncDebugToolbar();
    showToast(`Undid edit on "${hotspot.id}"`);
  }

  function selectDebugHotspot(id) {
    state.debug.selectedId = id;
    renderHotspots();
    syncDebugToolbar();
  }

  function syncDebugToolbar() {
    if (!state.debug.enabled || !state.roomData) return;

    dom.dbgRoom1Btn.classList.toggle('is-active', state.currentRoomId === 'room1');
    dom.dbgRoom2Btn.classList.toggle('is-active', state.currentRoomId === 'room2');
    dom.dbgTargetFile.textContent = `room/data/${state.currentRoomId}.json`;
    dom.dbgUndoBtn.disabled = state.debug.undoStack.length === 0;

    const prevValue = state.debug.selectedId;
    dom.dbgSelect.innerHTML = '';
    for (const h of state.roomData.hotspots) {
      const opt = document.createElement('option');
      opt.value = h.id;
      opt.textContent = `${h.id} (${h.name})`;
      dom.dbgSelect.appendChild(opt);
    }

    if (prevValue && getHotspotById(prevValue)) {
      dom.dbgSelect.value = prevValue;
    }

    const selected = getHotspotById(state.debug.selectedId);
    dom.dbgPointsInput.value = selected ? selected.points : '';
  }

  function renderDebugOverlay(sorted) {
    const selectedId = state.debug.selectedId;
    const isEditMode = state.debug.editMode;

    const labelOrder = sorted.slice().sort((a, b) => {
      if (a.hotspot.id === selectedId) return 1;
      if (b.hotspot.id === selectedId) return -1;
      return 0;
    });

    for (const { hotspot } of labelOrder) {
      const pts = parsePoints(hotspot.points);
      if (!pts.length) continue;
      const center = polygonCentroid(pts);
      const isSelected = hotspot.id === selectedId;

      const labelText = hotspot.id;
      const estWidth = Math.max(48, labelText.length * 8.2 + 12);
      const boxH = 20;

      const rect = document.createElementNS(SVG_NS, 'rect');
      rect.setAttribute('x', String(Math.round(center.x - estWidth / 2)));
      rect.setAttribute('y', String(Math.round(center.y - boxH / 2)));
      rect.setAttribute('width', String(Math.round(estWidth)));
      rect.setAttribute('height', String(boxH));
      rect.setAttribute('rx', '3');
      rect.classList.add('dbg-label-bg');
      if (isSelected) rect.classList.add('is-selected');

      const text = document.createElementNS(SVG_NS, 'text');
      text.setAttribute('x', String(Math.round(center.x)));
      text.setAttribute('y', String(Math.round(center.y)));
      text.classList.add('dbg-label-text');
      if (isSelected) text.classList.add('is-selected');
      text.textContent = labelText;

      dom.debugOverlay.appendChild(rect);
      dom.debugOverlay.appendChild(text);
    }

    if (!isEditMode || !selectedId) return;
    const selected = getHotspotById(selectedId);
    if (!selected) return;

    const pts = parsePoints(selected.points);

    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      const edge = document.createElementNS(SVG_NS, 'line');
      edge.setAttribute('x1', String(a.x));
      edge.setAttribute('y1', String(a.y));
      edge.setAttribute('x2', String(b.x));
      edge.setAttribute('y2', String(b.y));
      edge.classList.add('dbg-edge-hit');

      edge.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        e.stopPropagation();
        const pt = clientToStage(e.clientX, e.clientY);
        pushUndo(selected);
        pts.splice(i + 1, 0, pt);
        selected.points = formatPoints(pts);
        renderHotspots();
        syncDebugToolbar();
        startVertexDrag(e, selected, i + 1, true);
      });

      dom.debugOverlay.appendChild(edge);
    }

    pts.forEach((p, idx) => {
      const handle = document.createElementNS(SVG_NS, 'circle');
      handle.setAttribute('cx', String(p.x));
      handle.setAttribute('cy', String(p.y));
      handle.setAttribute('r', '7');
      handle.classList.add('dbg-vertex');
      handle.dataset.vertexIndex = String(idx);

      handle.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        e.stopPropagation();
        startVertexDrag(e, selected, idx, false);
      });

      const deleteVertex = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (pts.length <= 3) {
          showToast('Polygons need at least 3 vertices');
          return;
        }
        pushUndo(selected);
        pts.splice(idx, 1);
        selected.points = formatPoints(pts);
        renderHotspots();
        syncDebugToolbar();
      };

      handle.addEventListener('contextmenu', deleteVertex);
      handle.addEventListener('dblclick', deleteVertex);

      dom.debugOverlay.appendChild(handle);
    });
  }

  function startVertexDrag(e, hotspot, vertexIndex, skipUndoPush) {
    const pts = parsePoints(hotspot.points);
    if (!skipUndoPush) {
      pushUndo(hotspot);
    }
    state.debug.drag = {
      type: 'vertex',
      hotspotId: hotspot.id,
      vertexIndex,
      startPt: clientToStage(e.clientX, e.clientY),
      origPts: pts.map((p) => ({ ...p })),
      moved: false,
    };
  }

  function startPolyDrag(e, hotspot) {
    const pts = parsePoints(hotspot.points);
    state.debug.drag = {
      type: 'poly',
      hotspotId: hotspot.id,
      startPt: clientToStage(e.clientX, e.clientY),
      origPts: pts.map((p) => ({ ...p })),
      moved: false,
      undoPushed: false,
    };
  }

  function handleDebugDragMove(pt) {
    const drag = state.debug.drag;
    if (!drag) return;
    const hotspot = getHotspotById(drag.hotspotId);
    if (!hotspot) return;

    if (drag.type === 'vertex') {
      const nextPts = drag.origPts.map((p) => ({ ...p }));
      nextPts[drag.vertexIndex] = { x: pt.x, y: pt.y };
      hotspot.points = formatPoints(nextPts);
      drag.moved = true;
      renderHotspots();
      dom.dbgPointsInput.value = hotspot.points;
    } else if (drag.type === 'poly') {
      const dx = pt.x - drag.startPt.x;
      const dy = pt.y - drag.startPt.y;
      if (Math.abs(dx) < 2 && Math.abs(dy) < 2 && !drag.moved) return;

      if (!drag.undoPushed) {
        pushUndo(hotspot);
        drag.undoPushed = true;
      }

      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      for (const p of drag.origPts) {
        if (p.x < minX) minX = p.x;
        if (p.x > maxX) maxX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.y > maxY) maxY = p.y;
      }
      const clampedDx = clamp(dx, -minX, STAGE_W - maxX);
      const clampedDy = clamp(dy, -minY, STAGE_H - maxY);

      const nextPts = drag.origPts.map((p) => ({
        x: Math.round(p.x + clampedDx),
        y: Math.round(p.y + clampedDy),
      }));
      hotspot.points = formatPoints(nextPts);
      drag.moved = true;
      renderHotspots();
      dom.dbgPointsInput.value = hotspot.points;
    }
  }

  function finishDebugDrag() {
    if (!state.debug.drag) return;
    state.debug.drag = null;
    syncDebugToolbar();
  }

  async function copyText(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast(successMsg);
    }
  }

  /* ------------------------------------------------------------------------
     Global Event Wiring
     ------------------------------------------------------------------------ */

  function bindEvents() {
    // SCUMM verb buttons
    for (const btn of dom.verbButtons) {
      btn.addEventListener('click', () => {
        AudioFX.playClick();
        closeConversation();
        hideTouchPopover();
        setActiveVerb(btn.dataset.verb);
      });
    }

    // Inventory slot hover & clicks (Hover shows combine preview; Left-click selects/combines; Right-click looks)
    for (const slotEl of dom.invSlots) {
      slotEl.addEventListener('pointerenter', () => {
        const itemId = slotEl.dataset.itemId;
        if (!itemId) return;
        state.hoveredItemId = itemId;
        updateSentenceLine();
      });

      slotEl.addEventListener('pointerleave', () => {
        if (state.hoveredItemId && state.hoveredItemId === slotEl.dataset.itemId) {
          state.hoveredItemId = null;
          updateSentenceLine();
        }
      });

      slotEl.addEventListener('click', (e) => {
        const dropBtn = e.target.closest('[data-drop-item]');
        if (dropBtn) {
          e.stopPropagation();
          closeConversation();
          putDownItem(dropBtn.dataset.dropItem);
          return;
        }
        const itemId = slotEl.dataset.itemId;
        if (!itemId) return;
        closeConversation();
        selectInventoryItem(itemId);
      });

      slotEl.addEventListener('contextmenu', (e) => {
        const itemId = slotEl.dataset.itemId;
        if (!itemId || !ITEMS[itemId]) return;
        e.preventDefault();
        const item = ITEMS[itemId];
        updateSentenceLine(`Look at ${item.name}`);
        showDialogue(item.look);
      });
    }

    // Cold-open ringing phone comic bubble direct click
    dom.fxPhoneRing.addEventListener('click', (e) => {
      e.stopPropagation();
      answerPhoneIntro();
    });

    // Touch popover verb choices
    dom.touchPopover.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-touch-verb]');
      if (!btn || !state.touchTargetHotspot) return;
      const target = state.touchTargetHotspot;
      hideTouchPopover();
      executeVerbOnHotspot(target, btn.dataset.touchVerb, null);
    });

    // Clicking dialogue box skips typewriter or dismisses
    dom.dialogueBox.addEventListener('click', (e) => {
      e.stopPropagation();
      advanceOrDismissDialogue();
    });

    // Clicking anywhere outside the conversation box dismisses it immediately
    document.addEventListener('pointerdown', (e) => {
      if (!state.convo.active) return;
      if (e.target.closest('.convo-box') || e.target.closest('.dialogue-box')) return;
      closeConversation();
    });

    // Clicking empty stage floor skips/dismisses dialogue & touch popover
    dom.stageViewport.addEventListener('pointerdown', (e) => {
      if (
        e.target.closest('.touch-popover') ||
        e.target.closest('.dialogue-box') ||
        e.target.closest('.convo-box') ||
        e.target.closest('.modal-backdrop') ||
        e.target.closest('.fx-phone-ring')
      ) {
        return;
      }
      hideTouchPopover();
      if (state.dialogue.isOpen && !(state.debug.enabled && state.debug.editMode)) {
        advanceOrDismissDialogue();
      } else if (state.convo.active && !dom.convoBox.classList.contains('hidden')) {
        closeConversation();
      }
    });

    // Modal backdrop & close buttons
    dom.modalBackdrop.addEventListener('click', (e) => {
      if (e.target === dom.modalBackdrop) {
        closeModal();
      }
    });

    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal());
    });

    // Rotary Phone Modal events
    dom.modalPhone.querySelectorAll('button[data-digit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const digit = btn.dataset.digit;
        AudioFX.playDialBeep(digit);
        if (state.phoneDigits.length >= 4) {
          state.phoneDigits = '';
        }
        state.phoneDigits += digit;
        renderPhoneDisplay();
        if (state.phoneDigits.length === 4) {
          dialPhoneNumber(state.phoneDigits);
        }
      });
    });

    dom.phoneClearBtn.addEventListener('click', () => {
      AudioFX.playClick();
      state.phoneDigits = '';
      renderPhoneDisplay();
    });

    dom.phoneDialBtn.addEventListener('click', () => {
      dialPhoneNumber(state.phoneDigits);
    });

    dom.phoneHintQuick.addEventListener('click', () => {
      state.phoneDigits = '5555';
      renderPhoneDisplay();
      dialPhoneNumber('5555');
    });

    // CRT Modal events
    dom.crtBackBtn.addEventListener('click', () => {
      AudioFX.playClick();
      setCrtView('menu');
    });

    dom.crtLaunchNeon.addEventListener('click', () => {
      if (!state.game.floppyInserted) {
        if (hasItem('floppy')) {
          insertFloppyIntoCrt();
          setCrtView('neon');
          showToast('Mounted NEON_OS.DSK in Drive A:');
        } else {
          AudioFX.playErrorBuzz();
          dom.crtMenuMsg.textContent = 'DRIVE A: EMPTY — Insert NEON_OS.DSK boot floppy to load NEON_OS.EXE.';
        }
        return;
      }
      AudioFX.playClick();
      setCrtView('neon');
    });

    dom.crtInsertFloppyBtn.addEventListener('click', () => {
      if (insertFloppyIntoCrt()) {
        setCrtView('neon');
        showToast('Mounted NEON_OS.DSK in Drive A:');
      }
    });

    dom.crtLaunchRocket.addEventListener('click', () => {
      AudioFX.playClick();
      setCrtView('rocket');
    });

    dom.neonForm.addEventListener('submit', (e) => {
      e.preventDefault();
      applyGravityValue(dom.neonFgInput.value);
    });

    dom.neonRestoreBtn.addEventListener('click', () => {
      dom.neonFgInput.value = '9.8';
      applyGravityValue('9.8');
    });

    dom.rocketForceLoad.addEventListener('click', () => {
      loadRocketView(true);
    });

    // 8-Key Synth Modal events
    dom.synthKeys.forEach((keyEl) => {
      keyEl.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        pressSynthKey(keyEl.dataset.note, keyEl.dataset.label, keyEl);
      });
    });

    dom.synthClearBtn.addEventListener('click', () => {
      AudioFX.playClick();
      state.synthBuffer = [];
      renderSynthDisplay();
    });

    // Room 2 Space Radio Tuner events
    dom.radioSlider.addEventListener('input', () => {
      updateRadioFrequency(Number(dom.radioSlider.value), true);
    });

    dom.radioPresetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const freq = Number(btn.dataset.freq);
        updateRadioFrequency(freq, true);
      });
    });

    // Top Utility Strip
    dom.btnNotes.addEventListener('click', () => {
      AudioFX.playClick();
      openNotesModal();
    });

    dom.btnRocket.addEventListener('click', () => {
      AudioFX.playClick();
      openCrtModal('rocket');
    });

    dom.btnSfx.addEventListener('click', () => {
      state.sfxEnabled = !state.sfxEnabled;
      AudioFX.setEnabled(state.sfxEnabled);
      dom.btnSfx.setAttribute('aria-pressed', String(state.sfxEnabled));
      dom.btnSfx.textContent = state.sfxEnabled ? 'SFX: On' : 'SFX: Off';
      if (state.sfxEnabled) {
        AudioFX.playClick();
      }
      showToast(state.sfxEnabled ? 'SFX enabled' : 'SFX muted');
    });

    dom.btnReset.addEventListener('click', () => {
      closeModal(true);
      closeConversation();
      AudioFX.stopPodMusic();
      state.game = createDefaultGameState();
      state.lookCounts = {};
      state.gagCounts = {};
      state.convo.asked = {};
      state.ledBurstActive = false;
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        // ignore
      }
      setActiveVerb('look');
      dismissDialogue();
      loadRoom('room1');
      showToast('Room progress reset');
    });

    // Keyboard Shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && state.openModal) {
        e.preventDefault();
        closeModal();
        return;
      }

      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }

      if (state.openModal === 'synth' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const mappedNote = SYNTH_KEYMAP[e.key.toLowerCase()];
        if (mappedNote) {
          e.preventDefault();
          const keyEl = dom.synthKeys.find((el) => el.dataset.note === mappedNote);
          if (keyEl) {
            pressSynthKey(mappedNote, keyEl.dataset.label, keyEl);
          }
          return;
        }
      }

      if (state.openModal === 'phone' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (/^[0-9]$/.test(e.key)) {
          e.preventDefault();
          AudioFX.playDialBeep(e.key);
          if (state.phoneDigits.length >= 4) state.phoneDigits = '';
          state.phoneDigits += e.key;
          renderPhoneDisplay();
          if (state.phoneDigits.length === 4) dialPhoneNumber(state.phoneDigits);
          return;
        }
        if (e.key === 'Backspace') {
          e.preventDefault();
          state.phoneDigits = state.phoneDigits.slice(0, -1);
          renderPhoneDisplay();
          return;
        }
        if (e.key === 'Enter') {
          e.preventDefault();
          dialPhoneNumber(state.phoneDigits);
          return;
        }
      }

      if (state.openModal === 'crt' && !dom.crtViewMenu.classList.contains('hidden')) {
        if (e.key === '1') {
          e.preventDefault();
          dom.crtLaunchNeon.click();
          return;
        }
        if (e.key === '2') {
          e.preventDefault();
          dom.crtLaunchRocket.click();
          return;
        }
      }

      if (state.openModal) return;

      // Active conversation topic shortcuts (1..6 to pick, Esc to close)
      if (state.convo.active && !dom.convoBox.classList.contains('hidden')) {
        if (e.key === 'Escape') {
          e.preventDefault();
          closeConversation();
          return;
        }
        if (/^[1-9]$/.test(e.key)) {
          const idx = Number(e.key) - 1;
          const btn = dom.convoChoices.querySelector(`button[data-topic-index="${idx}"]`);
          if (btn) {
            e.preventDefault();
            btn.click();
            return;
          }
        }
        return;
      }

      if (state.debug.enabled && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        undoDebugEdit();
        return;
      }

      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const key = e.key.toLowerCase();
      if (key === '1' || key === 'l') setActiveVerb('look');
      else if (key === '2' || key === 'u') setActiveVerb('use');
      else if (key === '3' || key === 'p') setActiveVerb('pickup');
      else if (key === '4' || key === 't') setActiveVerb('talk');
      else if (key === 'escape' || key === ' ' || key === 'enter') {
        if (state.dialogue.isOpen) {
          e.preventDefault();
          advanceOrDismissDialogue();
        } else {
          hideTouchPopover();
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */

  function init() {
    AudioFX.setEnabled(state.sfxEnabled);
    bindEvents();
    initDebugMode();

    const startRoom =
      !state.debug.enabled && state.game.room === 'room2' && state.game.bookshelfUnlocked
        ? 'room2'
        : 'room1';
    loadRoom(startRoom);
  }

  init();
})();
