/* ==========================================================================
   kolemcrae.com — Point-and-Click Adventure Engine (Full 2-Room Build)
   Zero-dependency vanilla JS, local-first & GitHub Pages ready
   ========================================================================== */

(() => {
  'use strict';

  const STAGE_W = 1344;
  const STAGE_H = 628;
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const STORAGE_KEY = 'lost_astronaut_save_v3';
  const LEGACY_STORAGE_KEY = 'kole_room_state_v1';
  const MAX_INVENTORY = 8;
  const MaximalPack = window.MaximalPack || {
    ready: Promise.resolve(),
    MAXIMAL_ITEMS: {},
    MAXIMAL_ROOM_IDS: [],
    resolveRoomId: (id) => id,
    isMaximalRoom: () => false,
    buildRoomData: () => null,
  };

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
      id: 'CH-05',
      freq: 104.2,
      name: '104.2 MHz — SUB-BASEMENT TUBE BOOSTER',
      requiresBasement: true,
      text: '"*BWWOOOOM* — Basement vacuum-tube sub-bass harmonic locked! Also, the exiled microwave down here wants you to know it is still deeply offended by the kitchen signage."',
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
      look: 'A small brass key snagged off the ceiling mobile. Looks like it could fit both the Study hallway door and the locked desk drawer.',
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
    shears: {
      id: 'shears',
      name: 'Rusty Shears',
      short: 'Shears',
      look: 'Squeaky, oxidized pruning shears from the Solarium potting bench. Sharp enough to negotiate with a hostile fern.',
      svg: `<svg class="inv-icon" viewBox="0 0 48 48" aria-hidden="true">
        <path d="M12 10 L30 28 M36 10 L18 28" stroke="#9aa5b8" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M16 26 L12 39 M32 26 L36 39" stroke="#c86b42" stroke-width="4.5" stroke-linecap="round"/>
        <circle cx="24" cy="24" r="3.5" fill="#eab854" stroke="#141821" stroke-width="2"/>
      </svg>`,
    },
    soggy_note: {
      id: 'soggy_note',
      name: 'Soggy Note',
      short: 'Soggy Note',
      look: 'A waterlogged, smeared blueprint pulled from behind the Solarium fern. Completely unreadable until dried somewhere warm—and definitely NOT a microwave.',
      svg: `<svg class="inv-icon" viewBox="0 0 48 48" aria-hidden="true">
        <path d="M11 9 L33 9 L37 14 L37 39 L11 39 Z" fill="#8fa8bf" stroke="#141821" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M16 18 Q24 22 32 18 M16 25 Q22 29 31 25 M16 32 Q24 34 29 31" fill="none" stroke="#3b536b" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="33" cy="36" r="3" fill="#5ffbf1"/>
      </svg>`,
    },
    dry_note: {
      id: 'dry_note',
      name: 'Crisp Note',
      short: '7.5V Note',
      look: "Toasted golden-brown! Clearly reads: 'LIVING ROOM TRANSFORMER: DIAL TO 7.5V. NOTE: DUMBWAITER PULLEY NEEDS HEAVY COUNTERWEIGHT ON SOLARIUM FLOOR.'",
      svg: `<svg class="inv-icon" viewBox="0 0 48 48" aria-hidden="true">
        <path d="M11 9 L33 9 L37 14 L37 39 L11 39 Z" fill="#f7e4b4" stroke="#141821" stroke-width="2.4" stroke-linejoin="round"/>
        <text x="24" y="24" text-anchor="middle" fill="#a8431e" font-family="monospace" font-size="10" font-weight="900">7.5V</text>
        <line x1="15" y1="30" x2="32" y2="30" stroke="#7c5b32" stroke-width="2"/>
        <line x1="15" y1="34" x2="28" y2="34" stroke="#7c5b32" stroke-width="2"/>
      </svg>`,
    },
    badger: {
      id: 'badger',
      name: 'Taxidermy Badger',
      short: 'Badger',
      look: 'One missing glass eye, surprisingly heavy, and silently judging every decision I have made since 2014. World-class counterweight.',
      svg: `<svg class="inv-icon" viewBox="0 0 48 48" aria-hidden="true">
        <ellipse cx="26" cy="29" rx="14" ry="10" fill="#7c756c" stroke="#141821" stroke-width="2.4"/>
        <ellipse cx="15" cy="26" rx="8" ry="6" fill="#ece8df" stroke="#141821" stroke-width="2.2"/>
        <path d="M10 23 L19 22 M10 28 L18 28" stroke="#141821" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="8" cy="26" r="2" fill="#141821"/>
        <circle cx="14" cy="24" r="1.6" fill="#f38ba8"/>
      </svg>`,
    },
    seedling: {
      id: 'seedling',
      name: 'Potted Seedling',
      short: 'Seedling',
      look: 'A cheerful little sprout riding the house dumbwaiter in a tiny terracotta pot. Looks suspiciously thirsty.',
      svg: `<svg class="inv-icon" viewBox="0 0 48 48" aria-hidden="true">
        <polygon points="15,27 33,27 30,40 18,40" fill="#c96b43" stroke="#141821" stroke-width="2.2" stroke-linejoin="round"/>
        <rect x="13" y="23" width="22" height="5" rx="1.5" fill="#dd7d52" stroke="#141821" stroke-width="2"/>
        <path d="M24 23 L24 14 M24 17 C18 11, 13 13, 15 18 C17 21, 22 19, 24 17 M24 15 C30 9, 35 11, 33 16 C31 19, 26 17, 24 15" fill="#74c67a" stroke="#141821" stroke-width="1.8" stroke-linejoin="round"/>
      </svg>`,
    },
    knife: {
      id: 'knife',
      name: "Chef's Knife",
      short: 'Knife',
      look: 'A sturdy steel chef’s knife borrowed from the Kitchen’s grumpy turnip. Great for chipping loose something frozen.',
      svg: `<svg class="inv-icon" viewBox="0 0 48 48" aria-hidden="true">
        <path d="M10 38 L22 26" stroke="#7c4a2d" stroke-width="6" stroke-linecap="round"/>
        <path d="M21 27 L38 10 C40 17, 37 26, 27 31 Z" fill="#d8e1ec" stroke="#141821" stroke-width="2.2" stroke-linejoin="round"/>
        <line x1="25" y1="24" x2="35" y2="14" stroke="#ffffff" stroke-width="1.5" opacity="0.85"/>
      </svg>`,
    },
    frozen_fuse: {
      id: 'frozen_fuse',
      name: 'Frozen Fuse',
      short: 'Ice Fuse',
      look: 'A chunky white ceramic fuse encased in a solid block of basement ice. Needs defrosting before going anywhere near a live breaker panel.',
      svg: `<svg class="inv-icon" viewBox="0 0 48 48" aria-hidden="true">
        <polygon points="8,14 22,7 40,13 38,36 22,42 9,34" fill="#9be4ff" stroke="#141821" stroke-width="2.2" stroke-linejoin="round" opacity="0.9"/>
        <g transform="rotate(-38 24 24)">
          <rect x="13" y="20" width="22" height="8" rx="1.5" fill="#f5efe0" stroke="#141821" stroke-width="1.8"/>
          <rect x="11" y="19.5" width="5" height="9" rx="1" fill="#eab854" stroke="#141821" stroke-width="1.6"/>
          <rect x="32" y="19.5" width="5" height="9" rx="1" fill="#eab854" stroke="#141821" stroke-width="1.6"/>
        </g>
      </svg>`,
    },
    ceramic_fuse: {
      id: 'ceramic_fuse',
      name: 'Ceramic Fuse',
      short: 'Fuse',
      look: 'Warm, dry, and freshly defrosted! Ready to snap into the Basement breaker panel’s empty round socket.',
      svg: `<svg class="inv-icon" viewBox="0 0 48 48" aria-hidden="true">
        <g transform="rotate(-35 24 24)">
          <rect x="11" y="18" width="26" height="12" rx="2" fill="#f6f0de" stroke="#141821" stroke-width="2.4"/>
          <rect x="7" y="17" width="8" height="14" rx="1.5" fill="#eab854" stroke="#141821" stroke-width="2.2"/>
          <rect x="33" y="17" width="8" height="14" rx="1.5" fill="#eab854" stroke="#141821" stroke-width="2.2"/>
          <line x1="17" y1="22" x2="31" y2="22" stroke="#ffffff" stroke-width="2"/>
        </g>
      </svg>`,
    },
    model_glue: {
      id: 'model_glue',
      name: 'Model Glue',
      short: 'Glue',
      look: 'A jar of thick 1989 industrial ship-modeling epoxy from the Living Room shelf. Strong enough to seal stubborn house leaks.',
      svg: `<svg class="inv-icon" viewBox="0 0 48 48" aria-hidden="true">
        <rect x="18" y="8" width="12" height="7" rx="1.5" fill="#d9534f" stroke="#141821" stroke-width="2.2"/>
        <rect x="14" y="15" width="20" height="25" rx="3" fill="#e8dfc5" stroke="#141821" stroke-width="2.4"/>
        <rect x="16" y="21" width="16" height="12" fill="#f5cb5c" stroke="#141821" stroke-width="1.6"/>
        <text x="24" y="30" text-anchor="middle" fill="#141821" font-family="monospace" font-size="8" font-weight="900">GLUE</text>
      </svg>`,
    },
    ...(MaximalPack.MAXIMAL_ITEMS || {}),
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
    setRoomAmbience() {},
    playPulleyCreak() {},
    playSnip() {},
    playToasterDing() {},
    playThunder() {},
    playTransformerHum() {},
    playVictoryFanfare() {},
    playMicrowaveDefrost() {},
    playSubBassBoom() {},
    playPlantGrow() {},
    playPhoneRing() {},
    playPolaroidSnap() {},
    playTickerBlip() {},
    playLockpickCue() {},
    playPushpinThunk() {},
    playCassetteClunk() {},
    playTapeSample() {},
    setMixerStemGain() {},
    stopAllMixerStems() {},
    playRobinChirp() {},
    setBlueSkyBirds() {},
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
    'badger+toaster_oven': {
      line: 'I am definitely NOT putting a taxidermy badger in the toaster oven. That is a crime against both upholstery and culinary arts.',
    },
    'shears+exercise_bike': {
      sfx: 'snip',
      line: 'Tempting to cut through fourteen winter parkas, but it’s still Toronto out there.',
    },
    'shears+teddy_bear': {
      line: 'Absolutely not! Put those rusty shears away from the Chief Morale Officer.',
    },
    'badger+scumm_fridge': {
      line: 'He doesn’t need refrigeration. He’s already ice-cold.',
    },
    'soggy_note+dripping_sink': {
      line: 'Adding MORE water to the soggy note feels architecturally counterproductive.',
    },
    'wrench+iron_boiler': {
      sfx: 'clang',
      line: '*CLANK!* Tapped the cast-iron boiler. The pressure needle jittered toward "REGRET", then settled back on "OPTIMISTIC".',
    },
    'knife+banished_microwave': {
      line: 'Putting metal inside a haunted exiled microwave is a speedrun to meeting the fire department.',
    },
    'umbrella+sump_pump': {
      sfx: 'click',
      line: 'Prodded the sump pit float with the umbrella. *GLUG!* Yep, still wet down there.',
    },
    'badger+banished_microwave': {
      line: 'Still not microwaving the taxidermy badger. Have some respect for the counterweight.',
    },
    'seedling+toaster_oven': {
      line: 'Toasting a baby houseplant feels like an unnecessary villain origin story.',
    },
    'badger+sump_pump': {
      line: 'He’s a dignified taxidermy badger, not a soggy basement buoy.',
    },
    'knife+teddy_bear': {
      line: 'Whoa—put the chef’s knife away from the Chief Morale Officer immediately.',
    },
    'umbrella+boston_fern': {
      sfx: 'squeak',
      line: 'Poked the overgrown fern with the umbrella. A frond slapped it right back like a fencing duel.',
    },
    'shears+scumm_fridge': {
      line: 'Trying to prune a 1960s steel refrigerator with rusty shears is bold, yet deeply doomed.',
    },
    'model_glue+teddy_bear': {
      line: 'Absolutely not gluing the bear to the armchair. He already refuses to move for free.',
    },
    'frozen_fuse+coffee_mug': {
      line: 'Iced fuse-flavored lukewarm coffee? Even I have standards.',
    },
    'dry_note+dripping_sink': {
      line: 'I JUST toasted that clue dry! Why on earth would I re-sog it?!',
    },
  };

  // Rotating deadpan LucasArts rejections (plus escalating double-try snark!)
  const REJECTION_POOL = [
    (a, b) => `I don't think using the ${a} with the ${b} is going to pass a building inspection.`,
    (a, b) => `Checked the 1993 adventure-game handbook: ${a} + ${b} is officially not a thing.`,
    (a, b) => `Bold lateral thinking, honestly—but the ${a} and the ${b} have zero chemistry.`,
    (a, b) => `Tried introducing the ${a} to the ${b}. Awkward silence all around.`,
    (a, b) => `My inner engineer says no. My inner chaos gremlin says "funny, still no."`,
    (a, b) => `Even in a crooked house with an antigravity pot, ${a} on ${b} makes no sense.`,
    (a, b) => `Nothing happened, though somewhere a LucasArts playtester just smiled warmly.`,
    (a, b) => `Look, I appreciate the commitment, but the ${a} refuses to cooperate with the ${b}.`,
    (a, b) => `Pretty sure combining ${a} and ${b} voids at least three municipal warranties.`,
  ];

  const REJECTION_SPAM = [
    (a, b) => `Still nope. Trying ${a} on ${b} twice won't bully physics into agreeing.`,
    (a, b) => `At this point you're just seeing how many rejection lines I wrote for ${a} + ${b}. (Respect.)`,
  ];

  let rejectionIdx = 0;
  let lastFailedPair = '';
  let failedPairStreak = 0;

  function getDeadpanRejection(itemName, targetName) {
    const pairKey = `${itemName}|${targetName}`;
    if (pairKey === lastFailedPair) {
      failedPairStreak += 1;
      const fn = REJECTION_SPAM[(failedPairStreak - 1) % REJECTION_SPAM.length];
      return fn(itemName, targetName);
    }
    lastFailedPair = pairKey;
    failedPairStreak = 0;
    const fn = REJECTION_POOL[rejectionIdx % REJECTION_POOL.length];
    rejectionIdx += 1;
    return fn(itemName, targetName);
  }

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
  };

  function playMicroSfx(name) {
    if (name === 'squeak') AudioFX.playSqueak();
    else if (name === 'sip') AudioFX.playSip();
    else if (name === 'spin') AudioFX.playSpin();
    else if (name === 'clang') AudioFX.playClang();
    else if (name === 'snip') AudioFX.playSnip();
    else if (name === 'click') AudioFX.playClick();
  }

  function nextCycleLine(cycleKey, entry) {
    const idx = state.gagCounts[cycleKey] || 0;
    state.gagCounts[cycleKey] = idx + 1;
    if (entry.sfx) playMicroSfx(entry.sfx);
    return entry.lines[idx % entry.lines.length];
  }

  const SAVE_SCHEMA_VERSION = 3;

  function createDefaultGameState() {
    return {
      schemaVersion: SAVE_SCHEMA_VERSION,
      saveSchemaVersion: SAVE_SCHEMA_VERSION,
      room: 'room1',
      // Maximal v3.0.0 Director's Cut Flags
      currentAct: 1,
      stormActive: true,
      blueSkySabotage: false,
      bunkDiscovered: false,
      bunkCozyLevel: 0,
      fairyLightsPlaced: false,
      hasFairyLights: false,
      hasQuilt: false,
      quiltPlaced: false,
      cozyLampPlaced: false,
      rumorWallUnlocked: false,
      fieldRecorderOwned: false,
      act1LocksCleared: false,
      linenClosetBreached: false,
      garageToolboxUnlocked: false,
      wagonBatteryCharged: false,
      tubValveOpened: false,
      capsuleRetrieved: false,
      redSlideProjected: false,
      dollhouseLivingTurbo: false,
      dollhouseVaneStorm: false,
      dollhouseSolved: false,
      tapeHeadsCleaned: false,
      chordTransportedToAttic: false,
      stormRestarted: false,
      broadcastLive: false,
      visitedAttic: false,
      visitedBathroom: false,
      visitedGarage: false,
      visitedShed: false,
      anyPercentSpeedrun: false,
      consoleFreq: 88.4,
      consoleChordArmed: false,
      consoleToggles: ['DOWN', 'DOWN', 'DOWN', 'DOWN'],
      hotlineCalls: {},
      pickedUpItems: [],
      retiredTrophies: [],
      recordedStems: [],
      unlockedRumors: [],
      shownActCards: [],
      // Classic Act I Flags
      answeredPhone: false,
      phoneAnsweredStage: -1,
      hasChecklist: false,
      hasUmbrella: false,
      hasKey: false,
      hallwayUnlocked: false,
      drawerUnlocked: false,
      hasFloppy: false,
      floppyInserted: false,
      gravityFixed: false,
      hasWrench: false,
      hasGear: false,
      gearInstalled: false,
      turntableFixed: false,
      heardMelody: false,
      synthCodePlayed: false,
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
      discoveredRooms: ['room1'],
      dumbwaiter: {
        currentFloor: 'kitchen',
        contents: ['seedling'],
      },
      hasShears: false,
      fernTrimmed: false,
      noteDried: false,
      hasBadger: false,
      dumbwaiterCounterweight: false,
      transformerVoltage: 0,
      transformerPowered: false,
      livingTapeDecoded: false,
      gnomeShiftCount: 0,
      broadcastComplete: false,
      talkedToUmbrellaStand: false,
      hasKnife: false,
      hasFrozenFuse: false,
      fuseDefrosted: false,
      basementBoosterOnline: false,
      basementLightOn: true,
      hasModelGlue: false,
      kitchenLeakFixed: false,
      solariumLeakFixed: false,
      seedlingPlanted: false,
      faucetCranks: 0,
      inventory: [],
    };
  }

  function loadPersistedState() {
    const base = createDefaultGameState();
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY) || window.localStorage.getItem(LEGACY_STORAGE_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return base;
      const merged = { ...base, ...parsed };
      if (!Array.isArray(merged.inventory)) {
        merged.inventory = [];
      } else {
        merged.inventory = merged.inventory.filter((id) => Boolean(ITEMS[id]));
      }
      if (!Array.isArray(merged.discoveredRooms) || !merged.discoveredRooms.length) {
        merged.discoveredRooms = ['room1'];
      }
      if (!Array.isArray(merged.pickedUpItems)) merged.pickedUpItems = [];
      if (!Array.isArray(merged.retiredTrophies)) merged.retiredTrophies = [];
      if (!Array.isArray(merged.recordedStems)) merged.recordedStems = [];
      if (!Array.isArray(merged.unlockedRumors)) merged.unlockedRumors = [];
      if (parsed.hallwayUnlocked === undefined && (merged.visitedRoom2 || merged.discoveredRooms.length > 1)) {
        merged.hallwayUnlocked = true;
      }
      if (parsed.synthCodePlayed === undefined && merged.bookshelfUnlocked) {
        merged.synthCodePlayed = true;
      }
      if (parsed.phoneAnsweredStage === undefined) {
        merged.phoneAnsweredStage = merged.answeredPhone ? getTargetPhoneStage(merged) : -1;
      }
      if (!merged.dumbwaiter || typeof merged.dumbwaiter !== 'object') {
        merged.dumbwaiter = { currentFloor: 'kitchen', contents: ['seedling'] };
      } else {
        merged.dumbwaiter = {
          currentFloor: ['solarium', 'kitchen', 'living-room', 'basement'].includes(merged.dumbwaiter.currentFloor)
            ? merged.dumbwaiter.currentFloor
            : 'kitchen',
          contents: Array.isArray(merged.dumbwaiter.contents)
            ? merged.dumbwaiter.contents.filter((id) => Boolean(ITEMS[id]))
            : [],
        };
      }
      merged.schemaVersion = SAVE_SCHEMA_VERSION;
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
    actPill: document.getElementById('act-pill'),
    actCardOverlay: document.getElementById('act-card-overlay'),
    actCardNum: document.getElementById('act-card-num'),
    actCardTitle: document.getElementById('act-card-title'),
    actCardSub: document.getElementById('act-card-sub'),
    fxR1FieldRecorder: document.getElementById('fx-r1-field-recorder'),
    btnRecorder: document.getElementById('btn-recorder'),
    btnConsole: document.getElementById('btn-console'),
    btnBunk: document.getElementById('btn-bunk'),
    btnMap: document.getElementById('btn-map'),
    btnNotes: document.getElementById('btn-notes'),
    btnRocket: document.getElementById('btn-rocket'),
    btnSfx: document.getElementById('btn-sfx'),
    btnReset: document.getElementById('btn-reset'),

    stageViewport: document.getElementById('stage-viewport'),
    stageFxLayer: document.getElementById('stage-fx-layer'),
    bunkTrophySvg: document.getElementById('bunk-trophy-svg'),
    fxBunkQuilt: document.getElementById('fx-bunk-quilt'),
    fxBunkScruffy: document.getElementById('fx-bunk-scruffy'),
    fxBunkWagon: document.getElementById('fx-bunk-wagon'),
    fxBunkDuck: document.getElementById('fx-bunk-duck'),
    fxBunkLamp: document.getElementById('fx-bunk-lamp'),
    fxBunkScotch: document.getElementById('fx-bunk-scotch'),
    maximalFxSvg: document.getElementById('maximal-fx-svg'),
    fxConsoleRecorder: document.getElementById('fx-console-recorder'),
    fxDmRedBeam: document.getElementById('fx-dm-red-beam'),
    fxBathHatchClosed: document.getElementById('fx-bath-hatch-closed'),
    fxBathHatchOpen: document.getElementById('fx-bath-hatch-open'),
    fxPoolTowelsProps: document.getElementById('fx-pool-towels-props'),
    fxBlueSkyBadge: document.getElementById('fx-blue-sky-badge'),
    fxR1SunnyWindow: document.getElementById('fx-r1-sunny-window'),
    fxLivingSunnyWindow: document.getElementById('fx-living-sunny-window'),
    fxKitchenSunnyWindow: document.getElementById('fx-kitchen-sunny-window'),
    fxSolariumSunnyWindow: document.getElementById('fx-solarium-sunny-window'),
    fxDmSunnyWindow: document.getElementById('fx-dm-sunny-window'),
    fxAtticSunnyWindow: document.getElementById('fx-attic-sunny-window'),
    fxGarageSunnyWindow: document.getElementById('fx-garage-sunny-window'),
    fxBathSunnyWindow: document.getElementById('fx-bath-sunny-window'),
    fxShedSunnyWindow: document.getElementById('fx-shed-sunny-window'),
    fxLivingNoGlue: document.getElementById('fx-living-no-glue'),
    fxSolariumNoShears: document.getElementById('fx-solarium-no-shears'),
    fxGarageNoWrench: document.getElementById('fx-garage-no-wrench'),
    fxGarageNoScrewdriver: document.getElementById('fx-garage-no-screwdriver'),
    fxGarageNoFuse: document.getElementById('fx-garage-no-fuse'),
    fxBathNoBottle: document.getElementById('fx-bath-no-bottle'),
    fxBathNoPlunger: document.getElementById('fx-bath-no-plunger'),
    fxBathNoSponge: document.getElementById('fx-bath-no-sponge'),
    fxBathNoDuck: document.getElementById('fx-bath-no-duck'),
    fxPoolNoSlide: document.getElementById('fx-pool-no-slide'),
    fxPoolNoCapsule: document.getElementById('fx-pool-no-capsule'),
    fxShedNoPaperclip: document.getElementById('fx-shed-no-paperclip'),
    fxShedNoTwine: document.getElementById('fx-shed-no-twine'),
    fxDmNoScotch: document.getElementById('fx-dm-no-scotch'),
    maximalExits: document.getElementById('maximal-exits'),
    stageTransition: document.getElementById('stage-transition'),
    roomBg: document.getElementById('room-bg'),
    hotspotSvg: document.getElementById('hotspot-svg'),
    hotspotLayer: document.getElementById('hotspot-polygons'),
    debugOverlay: document.getElementById('debug-overlay'),

    // Stage FX (Room 1 + Room 2)
    fxNoUmbrella: document.getElementById('fx-no-umbrella'),
    fxNoKey: document.getElementById('fx-no-key'),
    fxNoWrench: document.getElementById('fx-no-wrench'),
    fxNoBadger: document.getElementById('fx-no-badger'),
    fxNoTurnipKnife: document.getElementById('fx-no-turnip-knife'),
    fxNoFloatingPot: document.getElementById('fx-no-floating-pot'),
    fxKitchenLeakSealed: document.getElementById('fx-kitchen-leak-sealed'),
    fxFallenPot: document.getElementById('fx-fallen-pot'),
    fxSolariumLeakSealed: document.getElementById('fx-solarium-leak-sealed'),
    fxTrimmedFern: document.getElementById('fx-trimmed-fern'),
    fxMegaPlant: document.getElementById('fx-mega-plant'),
    fxNoFrozenFuse: document.getElementById('fx-no-frozen-fuse'),
    fxBasementPowered: document.getElementById('fx-basement-powered'),
    fxBasementDark: document.getElementById('fx-basement-dark'),
    fxCreepingGnome: document.getElementById('fx-creeping-gnome'),
    fxAtmosCanvas: document.getElementById('fx-atmos-canvas'),
    fxLightning: document.getElementById('fx-lightning'),
    fxGroundedWrench: document.getElementById('fx-grounded-wrench'),
    fxAjarBook: document.getElementById('fx-ajar-book'),
    fxPaintingSafe: document.getElementById('fx-painting-safe'),
    fxSafeTrophy: document.getElementById('fx-safe-trophy'),
    fxBunkAlcove: document.getElementById('fx-bunk-alcove'),
    fxBunkCurtainGlow: document.getElementById('fx-bunk-curtain-glow'),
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
    fxBroadcastReady: document.getElementById('fx-broadcast-ready'),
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
    notesAct2Wrap: document.getElementById('notes-act2-wrap'),
    notesAct2List: document.getElementById('notes-act2-list'),
    notesAct3Wrap: document.getElementById('notes-act3-wrap'),
    notesAct3List: document.getElementById('notes-act3-list'),
    notesGoLiveRow: document.getElementById('notes-go-live-row'),
    notesGoLiveBtn: document.getElementById('notes-go-live-btn'),

    modalPhone: document.getElementById('modal-phone'),
    phoneDisplay: document.getElementById('phone-display'),
    phoneReply: document.getElementById('phone-reply'),
    phoneClearBtn: document.getElementById('phone-clear-btn'),
    phoneDialBtn: document.getElementById('phone-dial-btn'),
    phoneHintQuick: document.getElementById('phone-hint-quick'),
    phone411Quick: document.getElementById('phone-411-quick'),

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
    synthRecBtn: document.getElementById('synth-rec-btn'),
    synthToConsoleBtn: document.getElementById('synth-to-console-btn'),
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

    // Expansion Room Modals (Dumbwaiter, Transformer, Stairwell, House Map)
    modalDumbwaiter: document.getElementById('modal-dumbwaiter'),
    dwHereLabel: document.getElementById('dw-here-label'),
    dwFloorLabel: document.getElementById('dw-floor-label'),
    dwSummonWrap: document.getElementById('dw-summon-wrap'),
    dwSummonBtn: document.getElementById('dw-summon-btn'),
    dwCarriageWrap: document.getElementById('dw-carriage-wrap'),
    dwTray: document.getElementById('dw-tray'),
    dwPockets: document.getElementById('dw-pockets'),
    dwFloorBtns: Array.from(document.querySelectorAll('[data-dw-send]')),
    dwBasementBtn: document.getElementById('dw-basement-btn'),
    dwMsg: document.getElementById('dw-msg'),

    modalTransformer: document.getElementById('modal-transformer'),
    xfmVoltVal: document.getElementById('xfm-volt-val'),
    xfmRelayBadge: document.getElementById('xfm-relay-badge'),
    xfmSlider: document.getElementById('xfm-slider'),
    xfmApplyBtn: document.getElementById('xfm-apply-btn'),
    xfmMsg: document.getElementById('xfm-msg'),

    modalStairs: document.getElementById('modal-stairs'),
    stairsSubtitle: document.getElementById('stairs-subtitle'),
    stairsChoices: document.getElementById('stairs-choices'),

    modalMap: document.getElementById('modal-map'),
    mapGrid: document.getElementById('map-grid'),

    modalEnding: document.getElementById('modal-ending'),
    endingEpilogue: document.getElementById('ending-epilogue'),
    endingExploreBtn: document.getElementById('ending-explore-btn'),
    endingReplayBtn: document.getElementById('ending-replay-btn'),

    modalDev: document.getElementById('modal-dev'),
    devRooms: document.getElementById('dev-rooms'),
    devFlags: document.getElementById('dev-flags'),
    devItems: document.getElementById('dev-items'),

    modalRecorder: document.getElementById('modal-recorder'),
    modalLockpick: document.getElementById('modal-lockpick'),
    modalConsoleTuner: document.getElementById('modal-console-tuner'),
    modalConsoleToggles: document.getElementById('modal-console-toggles'),
    modalDollhouse: document.getElementById('modal-dollhouse'),
    fxLivingVoodoo: document.getElementById('fx-living-voodoo'),
    endingLead: document.querySelector('.ending-lead'),

    // Debug toolbar
    debugBar: document.getElementById('debug-bar'),
    dbgModeBtn: document.getElementById('dbg-mode-btn'),
    dbgRoomBtns: Array.from(document.querySelectorAll('[data-dbg-room]')),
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
    lastRungStage: -1,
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

  function getActiveStageDims() {
    if (state.roomData && state.roomData.isWidescreen16x9) {
      return { w: MaximalPack.W_16X9 || 1600, h: MaximalPack.H_16X9 || 900 };
    }
    return { w: STAGE_W, h: STAGE_H };
  }

  function clientToStage(clientX, clientY) {
    const rect = dom.hotspotSvg.getBoundingClientRect();
    const { w, h } = getActiveStageDims();
    const x = ((clientX - rect.left) / rect.width) * w;
    const y = ((clientY - rect.top) / rect.height) * h;
    return {
      x: Math.round(clamp(x, 0, w)),
      y: Math.round(clamp(y, 0, h)),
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

  function pulseBunkButton() {
    if (!dom.btnBunk) return;
    dom.btnBunk.classList.remove('is-pulsing');
    void dom.btnBunk.offsetWidth;
    dom.btnBunk.classList.add('is-pulsing');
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

    if (convoId === 'exiled_microwave') {
      const topics = [
        {
          id: 'mw_why',
          prompt: "So... why exactly were you banished from the Kitchen?",
          lines: [
            'You: "So... why exactly were you banished from the Kitchen?"',
            'Exiled Microwave: "*HMMMMM*... One reheated salmon fillet in 1991, and suddenly the toaster oven stages a coup! They taped a sign up and everything!"',
            'You: "Honestly, reheating fish indoors is pretty indefensible."',
          ],
        },
        {
          id: 'mw_power',
          prompt: "Why are you still plugged in down here?",
          lines: [
            'You: "Why are you still plugged in down here?"',
            'Exiled Microwave: "Somebody has to keep the basement humidity at a cozy 2.45 gigahertz! Plus, my Defrost cycle is still undefeated."',
            'You: "Good to know if I ever need to thaw something solid."',
          ],
        },
        {
          id: 'mw_tape',
          prompt: "Isn't that yellow hazard tape wrapped around your door?",
          lines: [
            'You: "Isn’t that yellow hazard tape wrapped around your door?"',
            'Exiled Microwave: "Purely theatrical! The latch still pops right open—they just wanted drama."',
            'You: "Respect the production value."',
          ],
        },
        {
          id: 'exit',
          isExit: true,
          prompt: "Alright, Your Majesty. Try not to irradiate the boiler.",
          lines: [
            'You: "Alright, Your Majesty. Try not to irradiate the boiler."',
            'Exiled Microwave: "*BEEP.* You’ll be back when you need 30-second defrost!"',
          ],
        },
      ];
      return { title: 'Addressing the Exiled Microwave', topics };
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
    if (state.game.inventory.length >= MAX_INVENTORY) return false;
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

  const BUNK_INV_ITEMS = new Set(['fairy_lights', 'patchwork_quilt', 'cozy_clip_lamp', 'loch_static_18']);

  function getBunkKeepsakeTag(hotspot, g = state.game) {
    if (!hotspot) return null;
    const retired = new Set(g.retiredTrophies || []);
    const id = hotspot.id;
    const meta = hotspot.maxMeta || {};
    if (meta.retiresTrophy && !retired.has(meta.retiresTrophy)) {
      return '★ Bunk Keepsake';
    }
    if (id === 'captain_duck' && !g.tubValveOpened && !retired.has('captain_duck')) return '★ Bunk Keepsake';
    if (id === 'station_wagon' && !g.wagonBatteryCharged && !retired.has('model_wagon')) return '★ Bunk Keepsake';
    if (id === 'loch_static_scotch' && !retired.has('loch_static_18')) return '★ Bunk Keepsake';
    if (id === 'cluttered_sofa' && !g.hasQuilt && !g.quiltPlaced) return '★ Bunk Upgrade';
    if (id === 'bare_rafter_hooks' && !g.fairyLightsPlaced) return '★ Bunk Upgrade';
    if (id === 'stained_mattress' && !g.quiltPlaced) return '★ Bunk Upgrade';
    return null;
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
      const isBunkItem = BUNK_INV_ITEMS.has(itemId);
      slotEl.className = `inv-slot${isSelected ? ' is-selected' : ''}${isBunkItem ? ' is-bunk-item' : ''}`;
      slotEl.disabled = false;
      slotEl.draggable = true;
      slotEl.dataset.itemId = itemId;
      slotEl.setAttribute('aria-label', `${item.name}${isBunkItem ? ' (Bunk Keepsake)' : ''} (click or drag to combine)`);
      slotEl.title = `${item.name}${isBunkItem ? ' [★ Bunk Keepsake/Upgrade]' : ''} — Click or drag onto another item to combine · Right-click to Look · Click × to put back`;
      const bunkBadge = isBunkItem ? '<span class="inv-bunk-star" title="Porthole Bunk Keepsake / Upgrade">★</span>' : '';
      slotEl.innerHTML = `${bunkBadge}${item.svg}<span class="inv-label">${item.short}</span><span class="inv-drop-btn" data-drop-item="${itemId}" role="button" tabindex="0" title="Put ${item.name} back down" aria-label="Put ${item.name} back down">×</span>`;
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
    } else if (itemId === 'shears') {
      g.hasShears = false;
      msg = 'Set the Rusty Shears back down on the Solarium potting bench.';
    } else if (itemId === 'soggy_note') {
      g.fernTrimmed = false;
      msg = 'Tucked the Soggy Note back into the Solarium wicker chair (snip the fern again if you need it).';
    } else if (itemId === 'dry_note') {
      msg = 'Memorized the 7.5V schematic and tucked the toasted note safely away.';
    } else if (itemId === 'badger') {
      g.hasBadger = false;
      msg = 'Placed the Taxidermy Badger back onto the Living Room bookshelf. He resumes judging you immediately.';
    } else if (itemId === 'seedling') {
      if (g.dumbwaiter.contents.length < 2 && !g.dumbwaiter.contents.includes('seedling')) {
        g.dumbwaiter.contents.push('seedling');
      }
      msg = 'Set the Potted Seedling gently back onto the dumbwaiter tray.';
    } else if (itemId === 'knife') {
      g.hasKnife = false;
      msg = 'Gently stuck the Chef’s Knife back into the Kitchen turnip’s forehead. It scowls even harder.';
    } else if (itemId === 'frozen_fuse') {
      g.hasFrozenFuse = false;
      msg = 'Set the Frozen Fuse back against the icy basement boiler pipe.';
    } else if (itemId === 'ceramic_fuse') {
      g.hasFrozenFuse = false;
      g.fuseDefrosted = false;
      msg = 'Set the Ceramic Fuse back down in the Basement (re-chipped from the pipe if you need it again).';
    } else if (itemId === 'model_glue') {
      g.hasModelGlue = false;
      msg = 'Set the jar of 1989 Model Glue back beside the unfinished ship in the Living Room.';
    } else if (itemId === 'fairy_lights') {
      g.hasFairyLights = false;
      msg = 'Tucked the Warm Fairy Lights right back into the Study cardboard box.';
    } else if (itemId === 'patchwork_quilt') {
      g.hasQuilt = false;
      msg = 'Folded the Handmade Patchwork Quilt back onto the Living Room sofa.';
    } else if (itemId === 'field_recorder') {
      g.fieldRecorderOwned = false;
      g.pickedUpItems = (g.pickedUpItems || []).filter((id) => id !== 'field_recorder');
      msg = 'Set the 1970s Pocket Field Recorder right back on the Study desk.';
      if (state.currentRoomId === 'room1') renderHotspots();
    } else if (itemId === 'cozy_clip_lamp') {
      g.garageToolboxUnlocked = false;
      msg = 'Set the Clip-On Reading Lamp back inside the Garage red toolbox.';
    } else if (MaximalPack.MAXIMAL_ITEMS && MaximalPack.MAXIMAL_ITEMS[itemId]) {
      // Zero-softlock safety for all Act II/III & crafted items!
      const recipeParents = {
        bypass_fuse: ['blown_fuse'],
        tethered_plunger: ['wall_plunger', 'shed_twine'],
        red_filter_slide: ['blank_slide', 'red_apothecary_bottle'],
        peat_soaked_swab: ['bath_sponge'],
      };
      const toRestore = recipeParents[itemId] || [itemId];
      g.pickedUpItems = (g.pickedUpItems || []).filter((id) => !toRestore.includes(id));
      msg = `Returned the ${item.name} back to where you found it (pick it back up anytime!).`;
    }

    savePersistedState();
    resetVerbToLook();
    if (state.roomData && state.roomData.isMaximalRoom) {
      loadRoom(state.currentRoomId);
    } else {
      updateStageVisuals();
    }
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

    // Step 2: Data-driven Maximilkious recipes & cursed rejections (data/maximal/combinations.json)
    if (typeof MaximalPack.tryCombine === 'function') {
      const result = MaximalPack.tryCombine(itemAId, itemBId);
      if (result && result.matched && result.recipe) {
        const rec = result.recipe;
        for (const toConsume of rec.consumesInputs || []) {
          removeItem(toConsume);
        }
        addItem(rec.output);
        if (MaximalPack.Ticker) MaximalPack.Ticker.markProgress();
        AudioFX.playObjectiveCheck();
        AudioFX.playShadesDing();
        resetVerbToLook();
        showToast(`Crafted: ${rec.outputName}!`);
        showDialogue(rec.narratorLine);
        return;
      }
      if (result && result.cursedLine) {
        AudioFX.playErrorBuzz();
        resetVerbToLook();
        showDialogue(result.cursedLine);
        return;
      }
    }

    AudioFX.playErrorBuzz();
    resetVerbToLook();
    showDialogue(getDeadpanRejection(a.name, b.name));
  }

  function buildSentence(verbKey, hotspot, itemIdOverride) {
    const label = VERBS[verbKey] || VERBS.look;
    const itemId = itemIdOverride !== undefined ? itemIdOverride : state.selectedItemId;
    const item = itemId ? ITEMS[itemId] : null;
    const bunkTag = hotspot ? getBunkKeepsakeTag(hotspot) : null;
    const suffix = bunkTag ? `  [${bunkTag}]` : '';
    if (verbKey === 'use' && item) {
      if (state.hoveredItemId && state.hoveredItemId !== itemId && ITEMS[state.hoveredItemId]) {
        return `Use ${item.name} with ${ITEMS[state.hoveredItemId].name}`;
      }
      return hotspot ? `Use ${item.name} with ${hotspot.name}${suffix}` : `Use ${item.name} with`;
    }
    return hotspot ? `${label} ${hotspot.name}${suffix}` : label;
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

  const ACT_CARDS = {
    1: {
      num: 'ACT I',
      title: 'SIGNAL LOST',
      sub: 'An alien signal just pinged your desk—they rejected the Voyager Golden Record and want REAL pirate radio on 89.7 MHz. Escape the locked Study and open the Secret Broadcast Booth behind the crooked bookshelf.',
    },
    2: {
      num: 'ACT II',
      title: 'BOOST THE GAIN',
      sub: 'Your Broadcast Booth is awake, but your signal still tops out at the neighbor’s baby monitor. Raid the newly unlatched 2F Garage and Steamy Bathroom to boost the power and hunt down the hidden schematics.',
    },
    3: {
      num: 'ACT III',
      title: 'ORBITAL OVERDRIVE',
      sub: 'You’ve got the juice—now find out what’s eating your rooftop carrier power up under the rafters. Climb the Service Stair to the DM War Room and clear the roof for deep-space broadcast.',
    },
  };

  function showActTitleCard(actNum, force = false) {
    const g = state.game;
    if (!Array.isArray(g.shownActCards)) g.shownActCards = [];
    if (!force && g.shownActCards.includes(actNum)) return;
    const cfg = ACT_CARDS[actNum];
    if (!cfg || !dom.actCardOverlay) return;

    if (!g.shownActCards.includes(actNum)) {
      g.shownActCards.push(actNum);
      savePersistedState();
    }

    state.activeActCard = actNum;
    closeModal(true);
    closeConversation();
    dismissDialogue();
    hideTouchPopover();

    dom.actCardNum.textContent = cfg.num;
    dom.actCardTitle.textContent = cfg.title;
    dom.actCardSub.textContent = cfg.sub;
    dom.actCardOverlay.classList.remove('hidden', 'is-act-1', 'is-act-2', 'is-act-3');
    dom.actCardOverlay.classList.add(`is-act-${actNum}`);
    AudioFX.playRadioLock(0);
    updateRoomBadge();
  }

  function dismissActTitleCard() {
    if (!dom.actCardOverlay || dom.actCardOverlay.classList.contains('hidden')) return;
    const closedAct = state.activeActCard;
    state.activeActCard = null;
    dom.actCardOverlay.classList.add('hidden');
    AudioFX.playClick();

    // Right after dismissing Act I title card, ring the Study rotary phone for the short cold-open hook!
    if (closedAct === 1 && !state.game.answeredPhone && state.currentRoomId === 'room1') {
      state.lastRungStage = 0;
      updateStageVisuals();
      window.setTimeout(() => {
        AudioFX.playPhoneRing();
        showToast('☎ RING! RING! Answer the Study rotary phone!', 4200);
      }, 220);
    }
  }

  function getHouseRoomsCatalog(g = state.game) {
    const act2Open = Boolean(g.act1LocksCleared || g.visitedGarage || g.visitedBathroom);
    const boothOpen = Boolean(g.bookshelfUnlocked || g.visitedRoom2);
    const bunkOpen = Boolean(g.hallwayUnlocked || g.bunkDiscovered || boothOpen);
    const disc = Array.isArray(g.discoveredRooms) ? g.discoveredRooms : ['room1'];
    const starters = new Set(['room1', 'study_console', 'porthole_bunk']);

    const list = [
      {
        id: 'room1',
        label: 'The Cozy Stormy Study',
        floor: 'Act I · 3F Hub',
        howToReach: 'Home hub (3F Study)',
        unlocked: true,
      },
      {
        id: 'living-room',
        label: "The Living Room (Hoarder's Den)",
        floor: 'Act I · 2F Hub',
        howToReach: 'Hallway door on left side of 3F Study',
        unlocked: Boolean(g.hallwayUnlocked),
        lockLabel: '??? (Unlock 3F Study Hallway Door)',
      },
      {
        id: 'porthole_bunk',
        label: 'The Porthole Bunk (Storm Loft)',
        floor: 'Act I · 3F Loft Berth',
        howToReach: 'Up the 2F Living Room stairwell (or right off Secret Broadcast Booth)',
        unlocked: bunkOpen,
        lockLabel: '??? (Off the 2F Hallway Stairwell)',
      },
      {
        id: 'kitchen',
        label: 'The Analog Galley (Kitchen)',
        floor: 'Act I · 1F Main',
        howToReach: 'Downstairs from 2F Living Room',
        unlocked: Boolean(g.hallwayUnlocked),
        lockLabel: '??? (Unlock 3F Study Hallway Door)',
      },
      {
        id: 'solarium',
        label: 'The Mildewed Solarium',
        floor: 'Act I · 1F East',
        howToReach: 'Right-hand glass door in 1F Kitchen',
        unlocked: Boolean(g.hallwayUnlocked),
        lockLabel: '??? (Unlock 3F Study Hallway Door)',
      },
      {
        id: 'basement',
        label: 'The Utility Catacombs (Basement)',
        floor: 'Act I · B1 Sub-Level',
        howToReach: 'Down the left stairwell in 1F Kitchen',
        unlocked: Boolean(g.hallwayUnlocked),
        lockLabel: '??? (Unlock 3F Study Hallway Door)',
      },
      {
        id: 'room2',
        label: 'The Secret Broadcast Booth',
        floor: 'Act I · Behind Bookshelf',
        howToReach: 'Pull the crooked bookshelf in 3F Study',
        unlocked: boothOpen,
        lockLabel: '??? (3 House Relays · Crooked Bookshelf)',
      },
      {
        id: 'study_console',
        label: '89.7 MHz Broadcast Override Console',
        floor: 'Act I–III · Booth Flight Deck',
        howToReach: 'Left toggle console inside the Secret Broadcast Booth',
        unlocked: boothOpen,
        lockLabel: '??? (Inside the Secret Broadcast Booth)',
      },
      {
        id: 'garage',
        label: 'The Rain-Lashed Garage',
        floor: 'Act II · 2F Breezeway',
        howToReach: 'Right exit pill in 2F Living Room',
        unlocked: act2Open,
        lockLabel: '??? (Unlocks in Act II)',
      },
      {
        id: 'steamy_bathroom',
        label: 'The Steamy Upstairs Bathroom',
        floor: 'Act II · 2F Hall',
        howToReach: 'Upper hall exit pill in 2F Living Room',
        unlocked: act2Open,
        lockLabel: '??? (Unlocks in Act II)',
      },
      {
        id: 'garden_shed',
        label: 'The Oversized Garden Shed',
        floor: 'Act II · Beyond Garage',
        howToReach: 'Side door (bottom-right) in the Garage',
        unlocked: Boolean(act2Open && (g.visitedGarage || g.visitedShed)),
        lockLabel: '??? (Off the Garage)',
      },
      {
        id: 'poolroom_annex',
        label: 'Subterranean Poolroom Annex',
        floor: 'Act II · Off-Floorplan',
        howToReach: 'Open floor trapdoor in Steamy Upstairs Bathroom',
        unlocked: Boolean(act2Open && (g.tubValveOpened || disc.includes('poolroom_annex'))),
        lockLabel: '??? (Hidden Hatch in Steamy Bathroom)',
      },
      {
        id: 'dm_war_room',
        label: 'The DM War Room',
        floor: 'Act III · Upper Rafters',
        howToReach: 'Service Stair (bottom-right) in Subterranean Poolroom',
        unlocked: Boolean(act2Open && (g.capsuleRetrieved || disc.includes('dm_war_room'))),
        lockLabel: '??? (Service Stair in Poolroom Annex)',
      },
      {
        id: 'storm_engine_attic',
        label: 'The Storm Engine Attic',
        floor: 'Act III · Above Rafters',
        howToReach: 'Attic Hatch (bottom-right) in DM War Room',
        unlocked: Boolean(act2Open && (g.dollhouseSolved || g.visitedAttic)),
        lockLabel: '??? (Attic Hatch in DM War Room)',
      },
    ];

    return list.map((r) => ({
      ...r,
      isUnvisitedNew: Boolean(r.unlocked && !starters.has(r.id) && !disc.includes(r.id)),
    }));
  }

  function updateRoomBadge() {
    if (!state.roomData) return;
    const g = state.game;
    const actNum = g.currentAct || 1;
    if (dom.actPill) {
      const roman = actNum === 3 ? 'ACT III' : actNum === 2 ? 'ACT II' : 'ACT I';
      dom.actPill.textContent = roman;
      dom.actPill.className = `act-pill act-${actNum}`;
      dom.actPill.title = ACT_CARDS[actNum] ? `${ACT_CARDS[actNum].num}: ${ACT_CARDS[actNum].title}` : roman;
    }

    const star = g.visitedRoom2 || g.broadcastLive ? ' ★' : '';
    const labels = {
      room1: '3F Study',
      room2: 'Secret Pod',
      'living-room': '2F Living Room',
      kitchen: '1F Kitchen',
      solarium: '1F Solarium',
      basement: 'B1 Basement',
      study_console: '89.7 Console',
      porthole_bunk: 'Porthole Bunk',
      rumor_wall: 'Rumor Wall',
      garage: 'Garage',
      steamy_bathroom: '2F Steamy Bath',
      poolroom_annex: 'Poolroom Annex',
      garden_shed: 'Shed (7.6cm)',
      dm_war_room: 'DM War Room',
      storm_engine_attic: 'Storm Attic',
    };
    const prefix = labels[state.currentRoomId] || state.currentRoomId;
    dom.roomBadge.textContent = `${prefix} · ${state.roomData.title}${star}`;

    // Pulse Top-Bar Map button whenever ANY newly unlocked room hasn't been visited yet!
    if (dom.btnMap) {
      const newCount = getHouseRoomsCatalog(g).filter((r) => r.isUnvisitedNew).length;
      dom.btnMap.classList.toggle('has-new-room', newCount > 0);
      dom.btnMap.textContent = newCount > 0 ? `Map ★ NEW (${newCount})` : 'Map';
    }
  }

  function isBroadcastReady() {
    const g = state.game;
    return Boolean(g.bookshelfUnlocked || g.visitedRoom2);
  }

  function getTargetPhoneStage(g = state.game) {
    if (g.visitedRoom2 || g.broadcastComplete || g.bookshelfUnlocked) return 3;
    const locksDone = [g.synthCodePlayed, g.transformerPowered, g.basementBoosterOnline].filter(Boolean).length;
    if (locksDone >= 2) return 2;
    if (g.hallwayUnlocked) return 1;
    return 0;
  }

  function hasPendingPhoneCall(g = state.game) {
    if (g.visitedRoom2 || g.broadcastComplete) return false;
    return (g.phoneAnsweredStage ?? -1) < getTargetPhoneStage(g);
  }

  function notifyPhoneRingIfNeeded() {
    if (!hasPendingPhoneCall()) return;
    const stage = getTargetPhoneStage();
    if (state.lastRungStage === stage) return;
    state.lastRungStage = stage;
    AudioFX.playPhoneRing();
    updateStageVisuals();
    if (state.currentRoomId !== 'room1') {
      showToast('☎ Study rotary phone is ringing! (Next clue)', 3200);
    }
  }

  function checkBookshelfUnlock() {
    const g = state.game;
    if (!g.bookshelfUnlocked && g.synthCodePlayed && g.transformerPowered && g.basementBoosterOnline) {
      g.bookshelfUnlocked = true;
      savePersistedState();
      AudioFX.playBookshelfClunk();
      triggerShake();
      pulseNotesButton();
      updateStageVisuals();
      showToast('★ ALL 3 HOUSE LOCKS CLEAR! The crooked bookshelf in the Study is now unlatched!');
      window.setTimeout(() => notifyPhoneRingIfNeeded(), 900);
      return true;
    }
    return false;
  }

  function updateStageVisuals() {
    const g = state.game;
    const isRoom1 = state.currentRoomId === 'room1';
    const isRoom2 = state.currentRoomId === 'room2';
    const isLiving = state.currentRoomId === 'living-room';
    const isKitchen = state.currentRoomId === 'kitchen';
    const isSolarium = state.currentRoomId === 'solarium';
    const isBasement = state.currentRoomId === 'basement';
    const isDebugEdit = state.debug.enabled && state.debug.editMode;

    // Toggle Act III Blue Sky Sabotage lighting + Sunny Badge + Recorder shortcut + Rumor Wall SVG layer
    const isBlueSky = Boolean(g.blueSkySabotage);
    dom.gameFrame.classList.toggle('blue-sky-sabotage', isBlueSky);
    if (dom.fxBlueSkyBadge) dom.fxBlueSkyBadge.classList.toggle('hidden', !isBlueSky);
    if (dom.fxR1SunnyWindow) dom.fxR1SunnyWindow.classList.toggle('hidden', !isRoom1 || !isBlueSky || g.room1SpaceWindow);
    if (dom.fxLivingSunnyWindow) dom.fxLivingSunnyWindow.classList.toggle('hidden', !isLiving || !isBlueSky);
    if (dom.fxKitchenSunnyWindow) dom.fxKitchenSunnyWindow.classList.toggle('hidden', !isKitchen || !isBlueSky);
    if (dom.fxSolariumSunnyWindow) dom.fxSolariumSunnyWindow.classList.toggle('hidden', !isSolarium || !isBlueSky);
    const hasRec = Boolean(g.fieldRecorderOwned || hasItem('field_recorder'));
    if (dom.btnRecorder) dom.btnRecorder.classList.toggle('hidden', !hasRec);
    if (dom.btnConsole) dom.btnConsole.classList.toggle('hidden', !(g.bookshelfUnlocked || g.visitedRoom2));
    if (dom.btnBunk) dom.btnBunk.classList.toggle('hidden', !(g.hallwayUnlocked || g.bunkDiscovered || g.visitedRoom2));
    if (dom.synthRecBtn) dom.synthRecBtn.classList.toggle('hidden', !hasRec);
    if (window.MaximalWidgets) {
      window.MaximalWidgets.renderRumorWall(state.currentRoomId === 'rumor_wall');
      window.MaximalWidgets.syncPortholeRain(
        state.currentRoomId === 'porthole_bunk',
        Boolean(g.fairyLightsPlaced || g.bunkCozyLevel >= 2),
        Boolean(g.blueSkySabotage)
      );
    }

    // Progressive 16:9 Porthole Bunk Trophies (reveal ONLY items the player actually earned!)
    const showCozyBunkTrophies =
      state.currentRoomId === 'porthole_bunk' && Boolean(g.fairyLightsPlaced || g.bunkCozyLevel >= 2);
    if (dom.bunkTrophySvg) {
      dom.bunkTrophySvg.classList.toggle('hidden', !showCozyBunkTrophies);
      if (showCozyBunkTrophies) {
        const trophies = new Set(g.retiredTrophies || []);
        dom.fxBunkQuilt.classList.toggle('hidden', !g.quiltPlaced);
        dom.fxBunkScruffy.classList.toggle('hidden', !(g.bookshelfUnlocked || g.visitedRoom2 || trophies.has('scruffy')));
        dom.fxBunkWagon.classList.toggle('hidden', !(g.wagonBatteryCharged || trophies.has('model_wagon')));
        dom.fxBunkDuck.classList.toggle('hidden', !(g.tubValveOpened || trophies.has('captain_duck')));
        dom.fxBunkLamp.classList.toggle('hidden', !g.cozyLampPlaced);
        dom.fxBunkScotch.classList.toggle('hidden', !(g.tapeHeadsCleaned || trophies.has('loch_static_18')));
      }
    }

    // 16:9 Maximal Room Visual Props, Clean-Plate Item Removals & Sunny Windows
    if (dom.maximalFxSvg) {
      const picked = new Set(g.pickedUpItems || []);
      const retired = new Set(g.retiredTrophies || []);
      const rid = state.currentRoomId;
      const showRec = rid === 'study_console' && !picked.has('field_recorder') && !g.fieldRecorderOwned;
      const showBeam = rid === 'dm_war_room' && Boolean(g.redSlideProjected);
      const showBathClosed = rid === 'steamy_bathroom' && !g.tubValveOpened;
      const showBathOpen = rid === 'steamy_bathroom' && Boolean(g.tubValveOpened);
      const showPoolProps = rid === 'poolroom_annex';
      const showDmSunny = rid === 'dm_war_room' && isBlueSky;
      const showAtticSunny = rid === 'storm_engine_attic' && isBlueSky;
      const showGarageSunny = rid === 'garage' && isBlueSky;
      const showBathSunny = rid === 'steamy_bathroom' && isBlueSky;
      const showShedSunny = rid === 'garden_shed' && isBlueSky;

      // Clean-plate item removal patches for every maximal room pickup/retirement
      const showGarageNoWrench = rid === 'garage' && picked.has('pipe_wrench');
      const showGarageNoScrew = rid === 'garage' && picked.has('flathead_screwdriver');
      const showGarageNoFuse = rid === 'garage' && (picked.has('blown_fuse') || g.wagonBatteryCharged);
      const showBathNoBottle = rid === 'steamy_bathroom' && picked.has('red_apothecary_bottle');
      const showBathNoPlunger = rid === 'steamy_bathroom' && picked.has('wall_plunger');
      const showBathNoSponge = rid === 'steamy_bathroom' && picked.has('bath_sponge');
      const showBathNoDuck = rid === 'steamy_bathroom' && (g.tubValveOpened || retired.has('captain_duck'));
      const showPoolNoSlide = rid === 'poolroom_annex' && picked.has('blank_slide');
      const showPoolNoCapsule = rid === 'poolroom_annex' && Boolean(g.capsuleRetrieved);
      const showShedNoClip = rid === 'garden_shed' && picked.has('giant_paperclip');
      const showShedNoTwine = rid === 'garden_shed' && picked.has('shed_twine');
      const showDmNoScotch = rid === 'dm_war_room' && (picked.has('loch_static_18') || retired.has('loch_static_18'));

      const anyMaxFx =
        showRec ||
        showBeam ||
        showBathClosed ||
        showBathOpen ||
        showPoolProps ||
        showDmSunny ||
        showAtticSunny ||
        showGarageSunny ||
        showBathSunny ||
        showShedSunny ||
        showGarageNoWrench ||
        showGarageNoScrew ||
        showGarageNoFuse ||
        showBathNoBottle ||
        showBathNoPlunger ||
        showBathNoSponge ||
        showBathNoDuck ||
        showPoolNoSlide ||
        showPoolNoCapsule ||
        showShedNoClip ||
        showShedNoTwine ||
        showDmNoScotch;
      dom.maximalFxSvg.classList.toggle('hidden', !anyMaxFx);
      if (dom.fxConsoleRecorder) dom.fxConsoleRecorder.classList.toggle('hidden', !showRec);
      if (dom.fxDmRedBeam) dom.fxDmRedBeam.classList.toggle('hidden', !showBeam);
      if (dom.fxBathHatchClosed) dom.fxBathHatchClosed.classList.toggle('hidden', !showBathClosed);
      if (dom.fxBathHatchOpen) dom.fxBathHatchOpen.classList.toggle('hidden', !showBathOpen);
      if (dom.fxPoolTowelsProps) dom.fxPoolTowelsProps.classList.toggle('hidden', !showPoolProps);
      if (dom.fxDmSunnyWindow) dom.fxDmSunnyWindow.classList.toggle('hidden', !showDmSunny);
      if (dom.fxAtticSunnyWindow) dom.fxAtticSunnyWindow.classList.toggle('hidden', !showAtticSunny);
      if (dom.fxGarageSunnyWindow) dom.fxGarageSunnyWindow.classList.toggle('hidden', !showGarageSunny);
      if (dom.fxBathSunnyWindow) dom.fxBathSunnyWindow.classList.toggle('hidden', !showBathSunny);
      if (dom.fxShedSunnyWindow) dom.fxShedSunnyWindow.classList.toggle('hidden', !showShedSunny);
      if (dom.fxGarageNoWrench) dom.fxGarageNoWrench.classList.toggle('hidden', !showGarageNoWrench);
      if (dom.fxGarageNoScrewdriver) dom.fxGarageNoScrewdriver.classList.toggle('hidden', !showGarageNoScrew);
      if (dom.fxGarageNoFuse) dom.fxGarageNoFuse.classList.toggle('hidden', !showGarageNoFuse);
      if (dom.fxBathNoBottle) dom.fxBathNoBottle.classList.toggle('hidden', !showBathNoBottle);
      if (dom.fxBathNoPlunger) dom.fxBathNoPlunger.classList.toggle('hidden', !showBathNoPlunger);
      if (dom.fxBathNoSponge) dom.fxBathNoSponge.classList.toggle('hidden', !showBathNoSponge);
      if (dom.fxBathNoDuck) dom.fxBathNoDuck.classList.toggle('hidden', !showBathNoDuck);
      if (dom.fxPoolNoSlide) dom.fxPoolNoSlide.classList.toggle('hidden', !showPoolNoSlide);
      if (dom.fxPoolNoCapsule) dom.fxPoolNoCapsule.classList.toggle('hidden', !showPoolNoCapsule);
      if (dom.fxShedNoPaperclip) dom.fxShedNoPaperclip.classList.toggle('hidden', !showShedNoClip);
      if (dom.fxShedNoTwine) dom.fxShedNoTwine.classList.toggle('hidden', !showShedNoTwine);
      if (dom.fxDmNoScotch) dom.fxDmNoScotch.classList.toggle('hidden', !showDmNoScotch);
    }

    // Toggle classic FX layer off on 16:9 maximal plates (keeps classic overlays cleanly scoped)
    const isMaximal = Boolean(state.roomData && state.roomData.isMaximalRoom);
    if (dom.stageFxLayer) {
      dom.stageFxLayer.classList.toggle('hidden', isMaximal);
    }

    // Pixel-art crisp rendering for expansion rooms
    dom.roomBg.classList.toggle('is-pixel-art', Boolean(state.roomData && state.roomData.pixelArt));

    // Room 1 Clean-Plate Item Removal Patches + Grounded Wrench + Desk Field Recorder + Ajar Book + Cross-Room Safe
    dom.fxNoUmbrella.classList.toggle('hidden', !isRoom1 || !g.hasUmbrella);
    dom.fxNoKey.classList.toggle('hidden', !isRoom1 || !g.hasKey);
    dom.fxNoWrench.classList.toggle('hidden', !isRoom1 || !g.gravityFixed);
    dom.fxGroundedWrench.classList.toggle('hidden', !isRoom1 || !g.gravityFixed || g.hasWrench);
    if (dom.fxR1FieldRecorder) {
      const recTaken = Boolean(g.fieldRecorderOwned || (g.pickedUpItems || []).includes('field_recorder'));
      dom.fxR1FieldRecorder.classList.toggle('hidden', !isRoom1 || recTaken);
    }

    // Kitchen Turnip Knife, Leak Sealed & Fallen Pot Payoff + Solarium Leak, Trimmed Fern & Mega-Sprout
    dom.fxNoTurnipKnife.classList.toggle('hidden', !isKitchen || !g.hasKnife);
    dom.fxNoFloatingPot.classList.toggle('hidden', !isKitchen || !g.kitchenLeakFixed);
    dom.fxKitchenLeakSealed.classList.toggle('hidden', !isKitchen || !g.kitchenLeakFixed);
    dom.fxFallenPot.classList.toggle('hidden', !isKitchen || !g.kitchenLeakFixed);
    dom.fxSolariumLeakSealed.classList.toggle('hidden', !isSolarium || !g.solariumLeakFixed);
    dom.fxTrimmedFern.classList.toggle('hidden', !isSolarium || !g.fernTrimmed);
    if (dom.fxSolariumNoShears) {
      dom.fxSolariumNoShears.classList.toggle('hidden', !isSolarium || !(g.hasShears || g.fernTrimmed));
    }
    dom.fxMegaPlant.classList.toggle('hidden', !isSolarium || !g.seedlingPlanted);

    // Basement Clean-Plate Frozen Fuse Patch + Breaker Powered Glow + Pull-Chain Dark Mode
    dom.fxNoFrozenFuse.classList.toggle('hidden', !isBasement || !g.hasFrozenFuse);
    dom.fxBasementPowered.classList.toggle('hidden', !isBasement || !g.basementBoosterOnline);
    dom.fxBasementDark.classList.toggle('hidden', !isBasement || g.basementLightOn);

    // Living Room Badger & Model Glue Removal Patches + DM Voodoo Dollhouse Synthwave Chandelier Wash
    const badgerInRoom = isLiving && !g.hasBadger;
    dom.fxNoBadger.classList.toggle('hidden', !isLiving || badgerInRoom);
    if (dom.fxLivingNoGlue) {
      dom.fxLivingNoGlue.classList.toggle('hidden', !isLiving || !(g.hasModelGlue || (g.kitchenLeakFixed && g.solariumLeakFixed)));
    }
    if (dom.fxLivingVoodoo) {
      dom.fxLivingVoodoo.classList.toggle('hidden', !isLiving || !g.dollhouseLivingTurbo);
    }

    // Solarium Creeping Garden Gnome (nudges subtly closer to glass on lightning flashes, zero commentary)
    const showGnomeCreep = isSolarium && g.gnomeShiftCount > 0;
    dom.fxCreepingGnome.classList.toggle('hidden', !showGnomeCreep);
    if (showGnomeCreep) {
      const steps = Math.min(4, g.gnomeShiftCount);
      const scale = 1 + steps * 0.085;
      const dx = steps * 4.5;
      const dy = steps * 2;
      dom.fxCreepingGnome.style.transform = `translate(${dx}px, ${dy}px) scale(${scale})`;
    }

    // Atmosphere canvas active in Solarium (rain), Kitchen (120 BPM drips), and Living Room (CRT static/radar)
    const needsAtmos = isSolarium || isKitchen || isLiving;
    dom.fxAtmosCanvas.classList.toggle('hidden', !needsAtmos);
    if (needsAtmos) {
      startAtmosLoop();
    } else {
      stopAtmosLoop();
    }

    if (isSolarium && !isBlueSky) {
      scheduleSolariumLightning();
    } else {
      clearSolariumLightning();
    }

    dom.fxAjarBook.classList.toggle('hidden', !isRoom1);
    dom.fxAjarBook.classList.toggle('is-unlocked', isRoom1 && g.bookshelfUnlocked);

    dom.fxPaintingSafe.classList.toggle('hidden', !isRoom1 || !g.safeUnlocked);
    dom.fxSafeTrophy.classList.toggle('hidden', !isRoom1 || !g.safeUnlocked || g.hasTrophy);
    if (dom.fxBunkAlcove) {
      dom.fxBunkAlcove.classList.toggle('hidden', !isRoom1);
    }
    if (dom.fxBunkCurtainGlow) {
      dom.fxBunkCurtainGlow.classList.toggle('hidden', !isRoom1 || !g.fairyLightsPlaced);
    }

    // Room 1 Progressive Phone Ring Bubble (rings on cold open + each new milestone!)
    const showPhoneRing = isRoom1 && hasPendingPhoneCall() && !isDebugEdit;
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

    // Room 2 Reel-to-Reel Tape Deck Loop Badge & Broadcast Ready Pill
    dom.fxPodMusic.classList.toggle('hidden', !isRoom2 || !AudioFX.isPodMusicPlaying());
    dom.fxBroadcastReady.classList.toggle('hidden', !isRoom2 || !isBroadcastReady() || g.broadcastComplete);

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

    // Keep classic room exit pills in sync when hallway door or crooked bookshelf unlocks!
    if (state.roomData && !state.roomData.isMaximalRoom) {
      renderMaximalExits(state.roomData);
    }

    // Top-strip Notes progress badge & Room star badge
    const locksDone = [g.synthCodePlayed, g.transformerPowered, g.basementBoosterOnline].filter(Boolean).length;
    if (g.broadcastComplete) {
      dom.btnNotes.textContent = 'Notes ★';
    } else if (g.bookshelfUnlocked) {
      dom.btnNotes.textContent = 'Notes (Pod Open!)';
    } else if (g.hallwayUnlocked) {
      dom.btnNotes.textContent = `Notes (${locksDone}/3)`;
    } else {
      dom.btnNotes.textContent = g.hasChecklist ? 'Notes (0/3)' : 'Notes';
    }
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
    dom.modalDumbwaiter.classList.toggle('hidden', name !== 'dumbwaiter');
    dom.modalTransformer.classList.toggle('hidden', name !== 'transformer');
    dom.modalStairs.classList.toggle('hidden', name !== 'stairs');
    dom.modalMap.classList.toggle('hidden', name !== 'map');
    dom.modalEnding.classList.toggle('hidden', name !== 'ending');
    dom.modalDev.classList.toggle('hidden', name !== 'dev');
    if (dom.modalRecorder) dom.modalRecorder.classList.toggle('hidden', name !== 'recorder');
    if (dom.modalLockpick) dom.modalLockpick.classList.toggle('hidden', name !== 'lockpick');
    if (dom.modalConsoleTuner) dom.modalConsoleTuner.classList.toggle('hidden', name !== 'console-tuner');
    if (dom.modalConsoleToggles) dom.modalConsoleToggles.classList.toggle('hidden', name !== 'console-toggles');
    if (dom.modalDollhouse) dom.modalDollhouse.classList.toggle('hidden', name !== 'dollhouse');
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
    dom.modalDumbwaiter.classList.add('hidden');
    dom.modalTransformer.classList.add('hidden');
    dom.modalStairs.classList.add('hidden');
    dom.modalMap.classList.add('hidden');
    dom.modalEnding.classList.add('hidden');
    dom.modalDev.classList.add('hidden');
    if (dom.modalRecorder) dom.modalRecorder.classList.add('hidden');
    if (dom.modalLockpick) dom.modalLockpick.classList.add('hidden');
    if (dom.modalConsoleTuner) dom.modalConsoleTuner.classList.add('hidden');
    if (dom.modalConsoleToggles) dom.modalConsoleToggles.classList.add('hidden');
    if (dom.modalDollhouse) dom.modalDollhouse.classList.add('hidden');
  }

  /* --- 1. Notes Checklist Modal (Starter Door -> 3 House Locks -> Secret Pod Finale) --- */
  function openNotesModal() {
    const g = state.game;
    const step1Status = {
      hallway: g.hallwayUnlocked,
    };
    const lockStatus = {
      synth: g.synthCodePlayed,
      power: g.transformerPowered,
      basement: g.basementBoosterOnline,
    };

    dom.notesAct2Wrap.classList.toggle('hidden', !(g.hallwayUnlocked || g.visitedRoom2));
    dom.notesGoLiveRow.classList.toggle('hidden', !g.visitedRoom2);
    dom.notesGoLiveBtn.textContent = g.broadcastComplete
      ? '★ Replay ON AIR Finale'
      : '★ Launch Lost Astronaut Radio Broadcast!';

    if (g.broadcastComplete) {
      dom.notesIntro.textContent = '★ Broadcast Complete! Lost Astronaut Radio is officially back on the air.';
    } else if (g.visitedRoom2) {
      dom.notesIntro.textContent = 'You reached the Secret Broadcast Pod! Use the Boom Mic (or click below) whenever you are ready to go ON AIR.';
    } else if (g.bookshelfUnlocked) {
      dom.notesIntro.textContent = 'All 3 house locks are green! Head back to the Study and pull the crooked bookshelf wide open!';
    } else if (g.hallwayUnlocked) {
      dom.notesIntro.textContent = 'The whole house is open! Clear all 3 locks below to unlatch the crooked bookshelf in the Study:';
    } else {
      dom.notesIntro.textContent = 'Step 1 — Unlock the Study hallway door to explore the rest of the house:';
    }

    dom.notesList.querySelectorAll('li[data-obj]').forEach((li) => {
      const done = Boolean(step1Status[li.dataset.obj]);
      li.classList.toggle('is-done', done);
      const checkEl = li.querySelector('.obj-check');
      if (checkEl) checkEl.textContent = done ? '[✓]' : '[ ]';
    });

    dom.notesAct2List.querySelectorAll('li[data-obj]').forEach((li) => {
      const done = Boolean(lockStatus[li.dataset.obj]);
      li.classList.toggle('is-done', done);
      const checkEl = li.querySelector('.obj-check');
      if (checkEl) checkEl.textContent = done ? '[✓]' : '[ ]';
    });

    if (dom.notesAct3Wrap && dom.notesAct3List) {
      const showAct3 = Boolean(g.act1LocksCleared || g.visitedGarage || g.visitedBathroom || g.visitedAttic);
      dom.notesAct3Wrap.classList.toggle('hidden', !showAct3);
      const act3Status = {
        act2_wings: Boolean(g.wagonBatteryCharged && g.tubValveOpened),
        act2_dm: Boolean(g.capsuleRetrieved && g.redSlideProjected && g.dollhouseSolved),
        act3_attic: Boolean(g.stormRestarted),
        act3_broadcast: Boolean(g.broadcastLive),
      };
      dom.notesAct3List.querySelectorAll('li[data-obj]').forEach((li) => {
        const done = Boolean(act3Status[li.dataset.obj]);
        li.classList.toggle('is-done', done);
        const checkEl = li.querySelector('.obj-check');
        if (checkEl) checkEl.textContent = done ? '[✓]' : '[ ]';
      });
    }

    openModal('notes');
  }

  /* --- 11. Grand Finale ON AIR Cutscene & Personalized Epilogue --- */
  function openEndingModal() {
    const g = state.game;
    g.broadcastComplete = true;
    savePersistedState();
    updateStageVisuals();

    AudioFX.playVictoryFanfare();
    triggerLedBurst(6000);

    const bullets = [];
    if (g.livingTapeDecoded) {
      bullets.push('Decoded the 7.5V Living Room floor reel-to-reel—certified 1993 adventure-game logic.');
    } else {
      bullets.push('Brought the 7.5V Living Room model-train power bus online via dumbwaiter badger counterweight.');
    }

    if (g.bearSunglasses) {
      bullets.push('Deployed emergency pixel sunglasses to plush morale officers across both rooms.');
    } else {
      bullets.push('Kept both teddy bears classic and shades-free throughout the mission.');
    }

    if (g.starsPlaced && g.starlightActivated) {
      bullets.push('Recharged 30-year-old plastic ceiling stars with lab phosphor and unlocked the 4242 shooting-star planetarium.');
    } else if (g.starsPlaced) {
      bullets.push('Decorated the Study rafters with freshly recharged 1990s glow-in-the-dark ceiling stars.');
    }

    if (g.redButtonPresses >= 4) {
      bullets.push(`Ignored the giant "DO NOT PRESS" hazard sign ${g.redButtonPresses} times without flinching.`);
    }

    if (g.talkedToUmbrellaStand) {
      bullets.push('Survived an extended dad-joke ambush from a kiln-fired ceramic umbrella stand.');
    }

    if (g.gnomeShiftCount > 0) {
      bullets.push(`The Solarium garden gnome silently crept ${g.gnomeShiftCount} step${g.gnomeShiftCount > 1 ? 's' : ''} closer to the glass. Nobody mentioned it.`);
    }

    if (g.basementBoosterOnline) {
      bullets.push('Ventured into the Utility Catacombs, defrosted a frozen ceramic fuse in the exiled microwave, and revived the Sump Pump & Sub-Bass Booster.');
    }

    if (g.kitchenLeakFixed && g.solariumLeakFixed) {
      bullets.push('Bonus Master Plumber: sealed BOTH major house leaks with 1989 model-ship epoxy (and finally forced the floating Kitchen pot to obey Newton).');
    } else if (g.kitchenLeakFixed) {
      bullets.push('Patched the Kitchen ceiling crack with vintage 1989 model glue and watched the floating saucepan finally drop onto the toaster oven.');
    } else if (g.solariumLeakFixed) {
      bullets.push('Patched the Solarium skylight leak with vintage 1989 model-ship glue.');
    }

    if (g.seedlingPlanted) {
      bullets.push('Dropped the tiny dumbwaiter seedling into the Solarium sink; it mutated immediately and plugged the shattered glass hole.');
    }

    if (g.wagonBatteryCharged) {
      bullets.push('Jammed a giant mouse-scale paperclip across a dead Garage fuse to revive a 299,999 km wood-paneled wagon.');
    }

    if (g.tubValveOpened && g.capsuleRetrieved) {
      bullets.push('Retired Captain Duck from 2F tub duty and fished a brass capsule out of an unpermitted 90s Play-Place Poolroom with a tethered plunger.');
    }

    if (g.dollhouseLivingTurbo) {
      bullets.push('Flipped the DM War Room voodoo dollhouse chandelier into synthwave violet reverse-turbo HO train mode.');
    }

    if (g.tapeHeadsCleaned && g.stormRestarted) {
      bullets.push('Cleaned a 1978 Attic tape deck with Loch Static 18 single malt, terminated unauthorized Tuesday sunshine, and restarted Project Cozy Storm.');
    }

    if (g.bunkCozyLevel >= 4) {
      bullets.push('Transformed a damp submarine berth into an elite storm-watch sanctuary complete with fairy lights, patchwork quilt, and retired trophies.');
    }

    bullets.push('Zero microwaves were permitted on the main floor during this production.');

    dom.endingEpilogue.innerHTML = '';
    for (const line of bullets) {
      const li = document.createElement('li');
      li.textContent = line;
      dom.endingEpilogue.appendChild(li);
    }

    openModal('ending');
  }

  /* --- 2. Progressive Rotary Phone Calls + Hotline Dialer --- */
  function answerPhoneIntro() {
    const g = state.game;
    const stage = getTargetPhoneStage(g);
    AudioFX.playClick();
    g.answeredPhone = true;
    g.phoneAnsweredStage = stage;
    const unlockedNow = !g.hasChecklist;
    g.hasChecklist = true;
    savePersistedState();
    updateStageVisuals();
    if (unlockedNow) {
      pulseNotesButton();
      showToast('Step 1 added to Notes!');
    }

    if (stage === 0) {
      showDialogue(
        "\"*KSHHH*—Earth? We listened to your Voyager Golden Record. Chuck Berry slapped, the whale songs dragged—we want REAL pirate radio on 89.7 MHz! Right now you barely clear your neighbor's baby monitor. Grab the spare brass key up high, unlock the Study door, and get your Secret Broadcast Booth open!\""
      );
    } else if (stage === 1) {
      showDialogue(
        "\"*KSHHH*—Nice, the house is open! Three relays are keeping your Broadcast Booth locked behind the crooked bookshelf: the Study synth override, the 2F Living Room power bus, and the Basement circuit. Clear all three!\""
      );
    } else if (stage === 2) {
      const remaining = !g.synthCodePlayed
        ? 'the Study Synth override'
        : !g.transformerPowered
          ? 'the Living Room power bus'
          : 'the Basement breaker fuse';
      showDialogue(
        `"Two relays green, just one left! Clear ${remaining} and pull that crooked bookshelf open—our alien playlist is counting on you!"`
      );
    } else {
      showDialogue(
        "\"All three house relays are green! Pull the crooked bookshelf wide open, step into the Secret Broadcast Booth, and test the boom mic to see how far your signal gets!\""
      );
    }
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

    if (!g.hallwayUnlocked) {
      if (!g.hasUmbrella && !g.hasKey) {
        return "Hint Desk (Step 1): Start by unlocking the Study hallway door! Notice the brass key dangling way up on the ceiling mobile? Grab something long with a hooked handle from near the hallway door.";
      }
      if (g.hasUmbrella && !g.hasKey) {
        return 'Hint Desk (Step 1): Try using your Umbrella on the hanging ceiling mobile above the armchair to hook the Brass Key!';
      }
      return 'Hint Desk (Step 1): Use that Brass Key on the locked Study hallway door on the far left to open up the rest of the house! (Good news: you keep the key for the desk drawer too.)';
    }

    if (!g.synthCodePlayed) {
      if (!g.hasWrench) {
        if (!g.hasKey && !g.drawerUnlocked) {
          return 'Hint Desk (Lock 1 · Study): Grab the Brass Key from the ceiling mobile using the Umbrella, then unlock the bottom computer desk drawer.';
        }
        if (g.hasKey && !g.drawerUnlocked) {
          return 'Hint Desk (Lock 1 · Study): Use your Brass Key on the locked bottom drawer of the computer desk to grab NEON_OS.DSK.';
        }
        if (g.hasFloppy && !g.floppyInserted) {
          return 'Hint Desk (Lock 1 · Study): Slide NEON_OS.DSK into the retro CRT computer—either Use the Floppy Disk with the CRT, or click the CRT directly.';
        }
        if (g.floppyInserted && !g.gravityFixed) {
          return 'Hint Desk (Lock 1 · Study): Launch NEON_OS.EXE on the CRT and set Gravity Constant (Fg) back to Earth normal: 9.8.';
        }
        return 'Hint Desk (Lock 1 · Study): Gravity is back! Pick up the grounded wrench off the NEON 0.1 rig.';
      }
      if (!g.turntableFixed) {
        if (!g.hasGear && !g.gearInstalled) {
          return 'Hint Desk (Lock 1 · Study): Rummage through the open cardboard box of parts on the Study floor for a spare Brass Gear.';
        }
        if (g.hasGear && !g.gearInstalled) {
          return 'Hint Desk (Lock 1 · Study): Use your Brass Gear on the vintage record player cabinet on the right.';
        }
        return 'Hint Desk (Lock 1 · Study): The replacement gear is slotted in—now Use your Wrench on the record player to tighten it down.';
      }
      if (!g.heardMelody) {
        return 'Hint Desk (Lock 1 · Study): The turntable is humming! Use the record player (or vinyl crate) to spin the hidden B-side override record.';
      }
      return 'Hint Desk (Lock 1 · Study): You heard the B-side chime (C – E – G). Use the compact synthesizer beside the bookshelf and play C – E – G!';
    }

    if (!g.transformerPowered) {
      if (!g.fernTrimmed) {
        return 'Hint Desk (Lock 2 · House Wing): Head out the Study hallway door through Living Room & Kitchen into the Solarium! Grab the Rusty Shears off the potting bench and use them on the overgrown Boston fern.';
      }
      if (!g.noteDried) {
        return 'Hint Desk (Lock 2 · House Wing): Dry that Soggy Note inside the Kitchen Toaster Oven (right above the NOT A MICROWAVE sign).';
      }
      if (!g.dumbwaiterCounterweight) {
        return 'Hint Desk (Lock 2 · House Wing): Pick up the heavy Taxidermy Badger in the Living Room, load him into the Dumbwaiter, and send the carriage up to the Solarium floor!';
      }
      return 'Hint Desk (Lock 2 · House Wing): Dial the Living Room Model Train Transformer to 7.5V and apply voltage!';
    }

    if (!g.basementBoosterOnline) {
      if (!g.hasKnife && !g.hasFrozenFuse) {
        return "Hint Desk (Lock 3 · Basement): Head down the Kitchen stairs to the Basement! You'll need a sharp kitchen tool first—borrow the Chef's Knife stuck in the Kitchen's grumpy turnip.";
      }
      if (!g.hasFrozenFuse) {
        return "Hint Desk (Lock 3 · Basement): Use the Chef's Knife on the icy green boiler pipe in the Basement to chip loose the Frozen Fuse!";
      }
      if (!g.fuseDefrosted) {
        return 'Hint Desk (Lock 3 · Basement): Defrost that Frozen Fuse inside the Basement’s Exiled Microwave (or upstairs in the Kitchen Toaster Oven)!';
      }
      return 'Hint Desk (Lock 3 · Basement): Snap that warm Ceramic Fuse into the empty socket on the Basement Breaker Panel to revive the sump pump & final house lock!';
    }

    if (!g.visitedRoom2) {
      return 'Hint Desk: ★ ALL 3 HOUSE LOCKS ARE GREEN! Head back to the Study and Use the crooked bookshelf to swing open the Secret Broadcast Pod!';
    }

    if (!g.broadcastComplete) {
      return 'Hint Desk: You reached the Secret Broadcast Pod! Enjoy the orbital toys as long as you like, and click Use or Talk to on the Boom Broadcast Mic whenever you are ready to go ON AIR!';
    }

    if (!g.tentacleAppeased) {
      if (!g.safeUnlocked) {
        if (!g.room1SpaceWindow) {
          return "Hint Desk (Bonus Mystery): Press Room 2's big red button until Room 1's window swaps to the Deep-Space Nebula, then pulse the glowing ON AIR sign!";
        }
        return "Hint Desk (Bonus Mystery): Nebula window is live! Click Use on Room 2's glowing ON AIR sign to pop open the hidden safe behind Room 1's far-right alien painting.";
      }
      if (!g.hasTrophy) {
        return "Hint Desk (Bonus Mystery): Grab the Golden Tentacle Figurine from the open safe behind Room 1's far-right alien painting!";
      }
      return 'Hint Desk (Bonus Mystery): Use the Golden Tentacle Figurine on Room 2’s brass space porthole!';
    }

    if (!(g.kitchenLeakFixed && g.solariumLeakFixed)) {
      return 'Hint Desk (Bonus Master Plumber): Grab the 1989 Model Glue beside the model ship on the Living Room shelf and patch BOTH the Kitchen ceiling crack and the Solarium skylight!';
    }

    if (!g.starsPlaced) {
      return 'Hint Desk (Bonus Planetarium): Combine the Corkboard’s Faded Stars with a Glow Vial from the cyan flask, stick them up high in the Study, and turn off both lamps!';
    }

    return "Hint Desk: 100% solved across all 6 rooms! You've conquered the Study, Living Room, Kitchen, Solarium, Basement, and the Secret Broadcast Pod.";
  }

  function dialPhoneNumber(code) {
    const clean = String(code || '').trim();
    if (clean.length < 3) {
      AudioFX.playErrorBuzz();
      dom.phoneReply.textContent = 'Enter a 3-digit or 4-digit extension, or hit Quick Dial 5555 / 411 for the Hint Desk.';
      return;
    }

    if (window.MaximalWidgets && window.MaximalWidgets.handleMaximalDial(clean, dom.phoneReply)) {
      return;
    }

    if (clean.length < 4) {
      AudioFX.playErrorBuzz();
      dom.phoneReply.textContent = `Extension ${clean} isn't wired—try an extension spotted around the house, or Quick Dial 411 / 5555.`;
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
    const done = state.game.synthCodePlayed;
    const labels = done ? ['C', 'E', 'G'] : state.synthBuffer;

    dom.synthSlots.forEach((slotEl, idx) => {
      const ch = labels[idx] || '—';
      slotEl.textContent = ch;
      slotEl.classList.toggle('is-lit', !done && Boolean(labels[idx]));
      slotEl.classList.toggle('is-success', done);
    });

    dom.synthStatus.classList.toggle('is-success', done);
    dom.synthStatus.textContent = state.game.bookshelfUnlocked
      ? 'ALL 3 LOCKS CLEAR · BOOKSHELF UNLATCHED'
      : done
        ? 'LOCK 1 CLEAR · OVERRIDE STORED'
        : 'PLAY 3-NOTE OVERRIDE';
  }

  function pressSynthKey(noteCode, label, keyEl) {
    AudioFX.playSynthNote(noteCode);

    if (keyEl) {
      keyEl.classList.add('is-pressed');
      window.setTimeout(() => keyEl.classList.remove('is-pressed'), 140);
    }

    if (state.game.synthCodePlayed) return;

    state.synthBuffer.push(label);
    if (state.synthBuffer.length > 3) {
      state.synthBuffer.shift();
    }
    renderSynthDisplay();

    if (state.synthBuffer.join('-') === 'C-E-G') {
      state.game.synthCodePlayed = true;
      state.game.consoleChordArmed = true;
      savePersistedState();
      const unlockedNow = checkBookshelfUnlock();
      renderSynthDisplay();
      updateStageVisuals();

      if (!unlockedNow) {
        AudioFX.playObjectiveCheck();
        pulseNotesButton();
        showToast('Lock 1 Clear: Study Synth Override Stored!');
        notifyPhoneRingIfNeeded();
      }

      window.setTimeout(() => {
        if (state.openModal === 'synth') {
          closeModal(true);
          if (unlockedNow) {
            showDialogue(
              'CLUNK! All 3 house locks are clear—the heavy latch behind the crooked bookshelf snaps wide open! Use the crooked bookshelf to enter the Secret Broadcast Pod!'
            );
          } else {
            const left = [];
            if (!state.game.transformerPowered) left.push('Living Room Power Bus');
            if (!state.game.basementBoosterOnline) left.push('Basement Breaker Fuse');
            showDialogue(
              `BEEP-CHIME! Lock 1 (Study Synth Override) locked in green! Clear the remaining house lock${left.length > 1 ? 's' : ''} (${left.join(' & ')}) to unlatch the crooked bookshelf.`
            );
          }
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
      if (closest.requiresBasement && !state.game.basementBoosterOnline) {
        dom.radioSignalTag.textContent = 'WEAK CARRIER';
        dom.radioStationId.textContent = 'OFFLINE';
        dom.radioStationName.textContent = '104.2 MHz — SUB-BASEMENT BOOSTER OFFLINE';
        dom.radioTranscriptText.textContent =
          'Faint 60 Hz hum from somewhere way below the kitchen floor... Install the missing ceramic fuse in the Basement breaker panel to bring this sub-bass channel online!';
        if (playAudio) AudioFX.playRadioStatic();
        state.lastRadioStationId = null;
        return;
      }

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

  /* --- 12. Hidden Dev / Teleport Drawer (Ctrl+Shift+D or 'iddqd') --- */
  function openDevModal() {
    renderDevModal();
    openModal('dev');
  }

  function renderDevModal() {
    const g = state.game;
    const rooms = [
      { id: 'room1', label: 'I · Study' },
      { id: 'study_console', label: 'I · Broadcast Console' },
      { id: 'porthole_bunk', label: 'I · Porthole Bunk' },
      { id: 'living-room', label: 'I · Living Rm' },
      { id: 'kitchen', label: 'I · Kitchen' },
      { id: 'solarium', label: 'I · Solarium' },
      { id: 'basement', label: 'I · Basement' },
      { id: 'room2', label: 'I · Secret Pod' },
      { id: 'rumor_wall', label: 'II · Rumor Wall' },
      { id: 'garage', label: 'II · Garage' },
      { id: 'steamy_bathroom', label: 'II · Steamy Bath' },
      { id: 'poolroom_annex', label: 'II · Poolroom Annex' },
      { id: 'garden_shed', label: 'II · Giant Shed' },
      { id: 'dm_war_room', label: 'III · DM War Room' },
      { id: 'storm_engine_attic', label: 'III · Storm Attic' },
    ];
    dom.devRooms.innerHTML = '';
    for (const r of rooms) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `dev-chip${state.currentRoomId === r.id ? ' is-on' : ''}`;
      btn.textContent = r.label;
      btn.addEventListener('click', () => {
        closeModal(true);
        transitionToRoom(r.id, null);
      });
      dom.devRooms.appendChild(btn);
    }

    const flags = [
      { key: 'hallwayUnlocked', label: 'Hallway Open' },
      { key: 'synthCodePlayed', label: 'Lock 1: Synth' },
      { key: 'transformerPowered', label: 'Lock 2: 7.5V' },
      { key: 'basementBoosterOnline', label: 'Lock 3: Fuse' },
      { key: 'bookshelfUnlocked', label: 'Bookshelf Open' },
      { key: 'act1LocksCleared', label: 'Act II Unlocked' },
      { key: 'fairyLightsPlaced', label: 'Bunk Lights' },
      { key: 'quiltPlaced', label: 'Bunk Quilt' },
      { key: 'cozyLampPlaced', label: 'Bunk Lamp' },
      { key: 'rumorWallUnlocked', label: 'Rumor Wall' },
      { key: 'wagonBatteryCharged', label: 'Wagon Charged' },
      { key: 'tubValveOpened', label: 'Tub Valve' },
      { key: 'capsuleRetrieved', label: 'Pool Capsule' },
      { key: 'redSlideProjected', label: 'Red Slide' },
      { key: 'dollhouseSolved', label: 'Dollhouse' },
      { key: 'blueSkySabotage', label: 'Blue Sky Twist' },
      { key: 'tapeHeadsCleaned', label: 'Scotch Swab' },
      { key: 'chordTransportedToAttic', label: 'C-E-G Attic' },
      { key: 'stormRestarted', label: 'Storm Restart' },
      { key: 'broadcastLive', label: '89.7 ON AIR' },
    ];
    dom.devFlags.innerHTML = '';
    for (const f of flags) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `dev-chip${g[f.key] ? ' is-on' : ''}`;
      btn.textContent = `${g[f.key] ? '✓ ' : ''}${f.label}`;
      btn.addEventListener('click', () => {
        g[f.key] = !g[f.key];
        if (f.key === 'fairyLightsPlaced') {
          g.bunkCozyLevel = g.fairyLightsPlaced ? Math.max(2, g.bunkCozyLevel) : 0;
        }
        checkBookshelfUnlock();
        savePersistedState();
        if (state.roomData && state.roomData.isMaximalRoom) {
          loadRoom(state.currentRoomId);
        } else {
          updateStageVisuals();
        }
        renderDevModal();
      });
      dom.devFlags.appendChild(btn);
    }

    const polaroidBtn = document.createElement('button');
    polaroidBtn.type = 'button';
    polaroidBtn.className = 'dev-chip';
    polaroidBtn.textContent = '📷 Test Polaroid';
    polaroidBtn.addEventListener('click', () => {
      closeModal(true);
      MaximalPack.showPolaroid('captain_duck', ITEMS, AudioFX.playPolaroidSnap, pulseBunkButton);
    });
    dom.devFlags.appendChild(polaroidBtn);

    const tickerBtn = document.createElement('button');
    tickerBtn.type = 'button';
    tickerBtn.className = 'dev-chip is-danger';
    tickerBtn.textContent = '⚡ Test Ticker Alert';
    tickerBtn.addEventListener('click', () => {
      closeModal(true);
      if (MaximalPack.Ticker) MaximalPack.Ticker.triggerInterrupt('blue_sky_triggered');
    });
    dom.devFlags.appendChild(tickerBtn);

    dom.devItems.innerHTML = '';
    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'dev-chip is-danger';
    clearBtn.textContent = '× Clear Pockets';
    clearBtn.addEventListener('click', () => {
      g.inventory = [];
      state.selectedItemId = null;
      savePersistedState();
      renderInventory();
      renderDevModal();
    });
    dom.devItems.appendChild(clearBtn);

    for (const item of Object.values(ITEMS)) {
      const owned = hasItem(item.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `dev-chip${owned ? ' is-on' : ''}`;
      btn.textContent = item.short;
      btn.addEventListener('click', () => {
        if (owned) {
          removeItem(item.id);
        } else if (!addItem(item.id)) {
          showToast(`Pockets full (${MAX_INVENTORY}/${MAX_INVENTORY}) — click Clear Pockets first`);
        }
        renderDevModal();
      });
      dom.devItems.appendChild(btn);
    }
  }

  /* --- 7. Shared House Dumbwaiter Modal (2F Living Room <-> 1F Kitchen -> 1F Solarium Elbow <-> B1 Basement) --- */
  const FLOOR_LABELS = {
    'living-room': '2F · Living Room (Top)',
    kitchen: '1F · Kitchen (Main)',
    solarium: '1F · Solarium (Pulley Elbow)',
    basement: 'B1 · Basement (Sub-Level)',
  };

  function checkDumbwaiterBadgerWeight() {
    const g = state.game;
    if (
      !g.dumbwaiterCounterweight &&
      g.dumbwaiter.currentFloor === 'solarium' &&
      g.dumbwaiter.contents.includes('badger')
    ) {
      g.dumbwaiterCounterweight = true;
      savePersistedState();
      AudioFX.playObjectiveCheck();
      showToast('★ Badger counterweighted the Solarium pulley! Living Room relay cleared!');
      return true;
    }
    return false;
  }

  function renderDumbwaiterModal(statusText = '') {
    const g = state.game;
    const here = state.currentRoomId;
    const atHere = g.dumbwaiter.currentFloor === here;

    dom.dwHereLabel.textContent = FLOOR_LABELS[here] || here;
    dom.dwFloorLabel.textContent = FLOOR_LABELS[g.dumbwaiter.currentFloor] || g.dumbwaiter.currentFloor;
    dom.dwSummonWrap.classList.toggle('hidden', atHere);
    dom.dwCarriageWrap.classList.toggle('hidden', !atHere);
    if (statusText) {
      dom.dwMsg.textContent = statusText;
    }

    if (!atHere) return;

    // Render Tray Contents (click to retrieve into pockets)
    dom.dwTray.innerHTML = '';
    if (!g.dumbwaiter.contents.length) {
      dom.dwTray.innerHTML = '<span class="dw-empty-note">Tray is empty.</span>';
    } else {
      for (const itemId of g.dumbwaiter.contents) {
        const item = ITEMS[itemId];
        if (!item) continue;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'dw-chip';
        btn.textContent = `Take: ${item.name}`;
        btn.addEventListener('click', () => {
          if (!addItem(itemId)) {
            AudioFX.playErrorBuzz();
            dom.dwMsg.textContent = 'Pockets full (8/8)! Put an item down with × first.';
            return;
          }
          g.dumbwaiter.contents = g.dumbwaiter.contents.filter((id) => id !== itemId);
          savePersistedState();
          renderDumbwaiterModal(`Retrieved ${item.name} from the dumbwaiter tray.`);
        });
        dom.dwTray.appendChild(btn);
      }
    }

    // Render Pocket Items (click to load onto tray, max 2)
    dom.dwPockets.innerHTML = '';
    if (!g.inventory.length) {
      dom.dwPockets.innerHTML = '<span class="dw-empty-note">Your pockets are empty.</span>';
    } else {
      for (const itemId of g.inventory) {
        const item = ITEMS[itemId];
        if (!item) continue;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'dw-chip';
        btn.textContent = `Load: ${item.name}`;
        btn.addEventListener('click', () => {
          if (g.dumbwaiter.contents.length >= 2) {
            AudioFX.playErrorBuzz();
            dom.dwMsg.textContent = 'Carriage tray only holds 2 items at once.';
            return;
          }
          removeItem(itemId);
          g.dumbwaiter.contents.push(itemId);
          savePersistedState();
          AudioFX.playClick();
          const tripped = checkDumbwaiterBadgerWeight();
          renderDumbwaiterModal(
            tripped
              ? 'CLUNK! The dense Taxidermy Badger settled on the Solarium pulley—auxiliary power relay in the Living Room just unlocked!'
              : `Loaded ${item.name} onto the dumbwaiter tray.`
          );
        });
        dom.dwPockets.appendChild(btn);
      }
    }

    // Highlight current floor button (and keep Basement stop locked until ceramic fuse is installed)
    dom.dwFloorBtns.forEach((btn) => {
      const target = btn.dataset.dwSend;
      const lockedBasement = target === 'basement' && !g.basementBoosterOnline;
      btn.disabled = target === g.dumbwaiter.currentFloor || lockedBasement;
      btn.classList.toggle('is-active', target === g.dumbwaiter.currentFloor);
      if (target === 'basement') {
        btn.title = lockedBasement ? 'Install the Ceramic Fuse in the Basement breaker panel to unlock this stop' : 'Send carriage to Basement';
      }
    });
  }

  function openDumbwaiterModal(initialMsg = '') {
    dom.dwMsg.textContent = initialMsg || 'Use the tray to shuttle heavy or awkward items between floors.';
    renderDumbwaiterModal(initialMsg);
    openModal('dumbwaiter');
  }

  /* --- 8. Living Room Model Train Transformer Modal --- */
  function renderTransformerModal() {
    const g = state.game;
    const v = Number(dom.xfmSlider.value) || 0;
    dom.xfmVoltVal.textContent = v.toFixed(1);
    dom.xfmRelayBadge.classList.toggle('is-ready', g.dumbwaiterCounterweight);
    dom.xfmRelayBadge.textContent = g.dumbwaiterCounterweight
      ? g.transformerPowered
        ? '7.5V LOCKED · BUS ONLINE'
        : 'PULLEY RELAY: CLEAR'
      : 'PULLEY RELAY: JAMMED';
  }

  function openTransformerModal() {
    dom.xfmSlider.value = String(state.game.transformerVoltage || 0);
    dom.xfmMsg.textContent = state.game.transformerPowered
      ? 'Clean 7.5V DC feeding the train table, CRT weather radar, and floor tape deck.'
      : 'Turn the red dial and click APPLY VOLTAGE. (Check the toasted Solarium blueprint if you forgot the exact voltage!)';
    renderTransformerModal();
    openModal('transformer');
  }

  function applyTransformerVoltage() {
    const g = state.game;
    const volts = Number(dom.xfmSlider.value) || 0;
    g.transformerVoltage = volts;
    savePersistedState();
    AudioFX.playTransformerHum(volts);

    if (volts === 0) {
      dom.xfmMsg.textContent = '0.0V — everything stays politely asleep.';
      return;
    }

    if (!g.dumbwaiterCounterweight) {
      AudioFX.playErrorBuzz();
      triggerShake();
      dom.xfmMsg.textContent =
        'BZZT! The auxiliary pulley breaker tripped! Send something heavy up the Dumbwaiter to the Solarium floor to weigh down the switch first.';
      return;
    }

    if (Math.abs(volts - 7.5) < 0.05) {
      g.transformerPowered = true;
      savePersistedState();
      const unlockedNow = checkBookshelfUnlock();
      if (!unlockedNow) {
        AudioFX.playObjectiveCheck();
        triggerShake();
        pulseNotesButton();
        showToast('★ Lock 2 Clear: 7.5V Power Bus Online! Train, CRT & Tape Deck active!');
        notifyPhoneRingIfNeeded();
      }
      renderTransformerModal();
      updateStageVisuals();
      dom.xfmMsg.textContent = unlockedNow
        ? 'HUMMMM! 7.5V locked — AND THAT WAS THE FINAL LOCK! The crooked bookshelf back in the Study just unlatched! (Also: look at the HO train chugging around the track!)'
        : 'HUMMMM! 7.5V locked (House Lock 2 clear)! The HO train starts chugging around the track, the CRT switches to green storm radar, and the floor tape deck is powered!';
    } else if (volts > 7.5) {
      AudioFX.playErrorBuzz();
      dom.xfmMsg.textContent = `${volts.toFixed(1)}V is running way too hot—smells like toasted Bakelite. Back it down to the exact blueprint voltage!`;
    } else {
      AudioFX.playClick();
      dom.xfmMsg.textContent = `${volts.toFixed(1)}V — tiny spark leaps across the track, but not quite enough juice to clear the CRT snow.`;
    }
  }

  /* --- 9. Stairwell Landing & 10. House Map Modals --- */
  function openStairsModal(subtitle, options) {
    dom.stairsSubtitle.textContent = subtitle;
    dom.stairsChoices.innerHTML = '';
    for (const opt of options) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'stair-btn';
      btn.innerHTML = `<span>${opt.label}</span><span class="map-room-meta">${opt.meta || '→'}</span>`;
      btn.addEventListener('click', () => {
        closeModal(true);
        opt.onSelect();
      });
      dom.stairsChoices.appendChild(btn);
    }
    openModal('stairs');
  }

  function openHouseMapModal() {
    const g = state.game;
    const rooms = getHouseRoomsCatalog(g);

    dom.mapGrid.innerHTML = '';
    for (const r of rooms) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `map-room-btn${state.currentRoomId === r.id ? ' is-current' : ''}${r.isUnvisitedNew ? ' is-new-room' : ''}`;
      btn.disabled = !r.unlocked || state.currentRoomId === r.id;

      const tags = [];
      if (state.currentRoomId === r.id) tags.push('HERE');
      if (r.isUnvisitedNew) tags.push('★ NEW — CLICK TO GO');
      if (g.dumbwaiter.currentFloor === r.id) tags.push('DUMBWAITER');
      if (!r.unlocked) tags.push('LOCKED');

      const routeLine = r.unlocked ? `<span class="map-room-route">${r.howToReach}</span>` : '';
      btn.innerHTML = `<span class="map-room-main"><span>${r.unlocked ? r.label : (r.lockLabel || '??? (Locked)')}</span>${routeLine}</span><span class="map-room-meta">${tags.join(' · ') || r.floor}</span>`;
      btn.addEventListener('click', () => {
        closeModal(true);
        AudioFX.playDoorTransition();
        transitionToRoom(r.id, null);
      });
      dom.mapGrid.appendChild(btn);
    }
    openModal('map');
  }

  /* ------------------------------------------------------------------------
     Expansion Rooms Pixel Atmosphere Canvas & Solarium Lightning/Gnome FX
     ------------------------------------------------------------------------ */

  let atmosTimer = null;
  let lightningTimer = null;
  let radarAngle = 0;
  let trainProgress = 0;

  // Exact outer oval track waypoints in 672x314 canvas space (tunnel exit -> front loop -> tunnel entry)
  const TRAIN_TRACK = [
    { x: 218, y: 246 },
    { x: 202, y: 258 },
    { x: 199, y: 273 },
    { x: 216, y: 285 },
    { x: 268, y: 289 },
    { x: 345, y: 289 },
    { x: 412, y: 285 },
    { x: 438, y: 274 },
    { x: 441, y: 261 },
    { x: 429, y: 248 },
  ];

  function sampleTrackPoint(t) {
    // t in [0, 1] maps along the visible front loop (values > 1 represent train hidden inside mountain tunnel!)
    if (t < 0 || t > 1) return null;
    const maxSeg = TRAIN_TRACK.length - 1;
    const scaled = t * maxSeg;
    const idx = Math.min(maxSeg - 1, Math.floor(scaled));
    const frac = scaled - idx;
    const a = TRAIN_TRACK[idx];
    const b = TRAIN_TRACK[idx + 1];
    return {
      x: a.x + (b.x - a.x) * frac,
      y: a.y + (b.y - a.y) * frac,
      angle: Math.atan2(b.y - a.y, b.x - a.x),
    };
  }
  const rainDrops = Array.from({ length: 52 }, () => ({
    x: Math.random() * 672,
    y: Math.random() * 165,
    len: 7 + Math.random() * 9,
    speed: 6 + Math.random() * 6,
  }));

  function stopAtmosLoop() {
    if (atmosTimer !== null) {
      window.clearInterval(atmosTimer);
      atmosTimer = null;
    }
  }

  function startAtmosLoop() {
    if (atmosTimer !== null) return;
    const canvas = dom.fxAtmosCanvas;
    if (!canvas) return;
    const ctx2d = canvas.getContext('2d');
    if (!ctx2d) return;

    const renderFrame = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx2d.clearRect(0, 0, w, h);

      if (state.currentRoomId === 'solarium') {
        if (state.game.blueSkySabotage) {
          // Sunny Tuesday sabotage! No rain streaks or splashing funnels while the storm rig is offline!
          return;
        }
        // 12 FPS 1px diagonal cyan/white rain streaks clipped to upper vaulted glass (y < 0.50)
        ctx2d.strokeStyle = 'rgba(186, 230, 253, 0.52)';
        ctx2d.lineWidth = 1;
        ctx2d.beginPath();
        for (const d of rainDrops) {
          d.x -= d.speed * 0.42;
          d.y += d.speed;
          if (d.y > h * 0.52 || d.x < 0) {
            d.x = Math.random() * (w + 60);
            d.y = -Math.random() * 25;
          }
          ctx2d.moveTo(Math.round(d.x), Math.round(d.y));
          ctx2d.lineTo(Math.round(d.x - d.len * 0.42), Math.round(d.y + d.len));
        }
        ctx2d.stroke();

        // Tiny funnel splash pixels on top funnel (stops cleanly once Solarium leak is sealed!)
        if (!state.game.solariumLeakFixed) {
          const tick = Math.floor(performance.now() / 120) % 3;
          ctx2d.fillStyle = '#7dd3fc';
          ctx2d.fillRect(118 + tick * 2, 148 - tick, 2, 2);
          ctx2d.fillRect(125 - tick * 2, 147 - tick, 2, 2);
        }
      } else if (state.currentRoomId === 'kitchen') {
        // Exact 120 BPM (500ms) cyan droplets — speeds up slightly out of pure spite if player cranks the faucet!
        const cranks = state.game.faucetCranks || 0;
        const faucetPeriod = Math.max(260, 500 - cranks * 55);
        const sinkPhase = (performance.now() % faucetPeriod) / faucetPeriod;
        const leakPhase = (performance.now() % 500) / 500;
        const sinkDropY = Math.round(191 + sinkPhase * 22);
        ctx2d.fillStyle = '#7dd3fc';
        ctx2d.fillRect(208, sinkDropY, 2, 3);
        if (!state.game.kitchenLeakFixed) {
          const potDropY = Math.round(33 + leakPhase * 59);
          ctx2d.fillRect(281, potDropY, 2, 4);
        }
        if (leakPhase > 0.86 && !state.game.kitchenLeakFixed) {
          ctx2d.fillStyle = '#e0f2fe';
          ctx2d.fillRect(278, 92, 2, 2);
          ctx2d.fillRect(284, 92, 2, 2);
        }
        if (sinkPhase > 0.86) {
          ctx2d.fillStyle = '#e0f2fe';
          ctx2d.fillRect(206, 212, 2, 2);
          ctx2d.fillRect(210, 212, 2, 2);
        }
      } else if (state.currentRoomId === 'living-room') {
        // Hi-res CRT screen inner box in 672x314 space: x=495..528, y=174..209
        const sx = 495;
        const sy = 174;
        const sw = 33;
        const sh = 35;
        if (state.game.transformerPowered) {
          // Crisp green weather radar sweep once 7.5V transformer is powered!
          ctx2d.fillStyle = '#071a0e';
          ctx2d.fillRect(sx, sy, sw, sh);
          const cx = sx + sw / 2;
          const cy = sy + sh / 2;
          ctx2d.strokeStyle = 'rgba(74, 222, 128, 0.35)';
          ctx2d.lineWidth = 1;
          ctx2d.beginPath();
          ctx2d.arc(cx, cy, 13, 0, Math.PI * 2);
          ctx2d.arc(cx, cy, 7, 0, Math.PI * 2);
          ctx2d.stroke();
          radarAngle = (radarAngle + 0.32) % (Math.PI * 2);
          ctx2d.strokeStyle = '#86efac';
          ctx2d.beginPath();
          ctx2d.moveTo(cx, cy);
          ctx2d.lineTo(cx + Math.cos(radarAngle) * 15, cy + Math.sin(radarAngle) * 15);
          ctx2d.stroke();
          ctx2d.fillStyle = '#4ade80';
          ctx2d.fillRect(cx + 5, cy - 4, 2, 2);
          ctx2d.fillRect(cx - 7, cy + 3, 2, 2);

          // Cute animated 3-car HO-scale miniature train chugging around the outer oval track!
          // (DM War Room voodoo dollhouse flips it into reverse turbo synthwave mode!)
          const isVoodooTurbo = Boolean(state.game.dollhouseLivingTurbo);
          trainProgress = isVoodooTurbo
            ? (trainProgress - 0.032 + 1.32) % 1.32
            : (trainProgress + 0.014) % 1.32;
          const cars = [
            { offset: 0, color: isVoodooTurbo ? '#c084fc' : '#ef4444', trim: isVoodooTurbo ? '#5ffbf1' : '#fde047', len: 10, isEngine: true },
            { offset: isVoodooTurbo ? 0.048 : -0.048, color: isVoodooTurbo ? '#89b4fa' : '#22c55e', trim: '#bbf7d0', len: 9, isEngine: false },
            { offset: isVoodooTurbo ? 0.094 : -0.094, color: isVoodooTurbo ? '#f38ba8' : '#b45309', trim: '#fed7aa', len: 8, isEngine: false },
          ];
          for (const car of cars) {
            const pt = sampleTrackPoint(trainProgress + car.offset);
            if (!pt) continue;
            ctx2d.save();
            ctx2d.translate(Math.round(pt.x), Math.round(pt.y));
            ctx2d.rotate(isVoodooTurbo ? pt.angle + Math.PI : pt.angle);
            if (car.isEngine) {
              // Warm headlight beam cone (or electric cyan beam in voodoo synthwave mode!)
              ctx2d.fillStyle = isVoodooTurbo ? 'rgba(95, 251, 241, 0.45)' : 'rgba(254, 240, 138, 0.34)';
              ctx2d.beginPath();
              ctx2d.moveTo(5, 0);
              ctx2d.lineTo(18, -5);
              ctx2d.lineTo(18, 5);
              ctx2d.closePath();
              ctx2d.fill();
            }
            ctx2d.fillStyle = '#141821';
            ctx2d.fillRect(-car.len / 2 - 1, -3.5, car.len + 2, 7);
            ctx2d.fillStyle = car.color;
            ctx2d.fillRect(-car.len / 2, -2.5, car.len, 5);
            ctx2d.fillStyle = car.trim;
            ctx2d.fillRect(-car.len / 2 + 2, -1, car.len - 4, 2);
            ctx2d.restore();

            // Tiny puffing steam dot drifting up from locomotive smokestack
            if (car.isEngine) {
              const puff = (performance.now() % 600) / 600;
              ctx2d.fillStyle = isVoodooTurbo
                ? `rgba(203, 166, 247, ${(1 - puff) * 0.8})`
                : `rgba(241, 245, 249, ${(1 - puff) * 0.7})`;
              ctx2d.fillRect(Math.round(pt.x - puff * 4), Math.round(pt.y - 5 - puff * 8), 3, 3);
            }
          }
        } else {
          // 10 FPS randomized grayscale CRT static snow
          for (let y = sy; y < sy + sh; y += 2) {
            for (let x = sx; x < sx + sw; x += 2) {
              const v = 90 + Math.floor(Math.random() * 145);
              ctx2d.fillStyle = `rgb(${v},${v},${v + 12})`;
              ctx2d.fillRect(x, y, 2, 2);
            }
          }
        }

        // Subtle diegetic Act II visual tease: faint warm steam curling from the upper stairwell hall!
        const stPhase = (performance.now() % 3200) / 3200;
        for (let i = 0; i < 3; i++) {
          const p = (stPhase + i * 0.33) % 1;
          const sxPos = 54 + Math.sin(p * Math.PI * 2 + i) * 7 + i * 6;
          const syPos = 96 - p * 36;
          ctx2d.fillStyle = `rgba(218, 238, 250, ${(1 - p) * 0.24})`;
          ctx2d.fillRect(Math.round(sxPos), Math.round(syPos), 6, 4);
        }
      }
    };

    renderFrame();
    atmosTimer = window.setInterval(renderFrame, 85); // ~12 FPS authentic VGA crunch
  }

  function clearSolariumLightning() {
    if (lightningTimer !== null) {
      window.clearTimeout(lightningTimer);
      lightningTimer = null;
    }
    dom.fxLightning.classList.add('hidden');
  }

  function scheduleSolariumLightning() {
    if (lightningTimer !== null || state.currentRoomId !== 'solarium') return;
    const waitMs = 15000 + Math.random() * 10000; // 15-25s per spec
    lightningTimer = window.setTimeout(() => {
      lightningTimer = null;
      if (state.currentRoomId !== 'solarium') return;

      // 2-frame white/cyan lightning flash
      dom.fxLightning.classList.add('hidden');
      void dom.fxLightning.offsetWidth;
      dom.fxLightning.classList.remove('hidden');
      AudioFX.playThunder();

      // 1-in-10 (slightly bumped to 20% so players can catch it!) silent gnome creep toward glass
      if (state.game.gnomeShiftCount < 4 && Math.random() < 0.2) {
        state.game.gnomeShiftCount += 1;
        savePersistedState();
        updateStageVisuals();
      }

      window.setTimeout(() => {
        dom.fxLightning.classList.add('hidden');
      }, 240);

      scheduleSolariumLightning();
    }, waitMs);
  }

  /* ------------------------------------------------------------------------
     Smooth Room Transition (All 5 Interconnected Rooms)
     ------------------------------------------------------------------------ */

  function transitionToRoom(targetRoomId, arrivalDialogue) {
    if (state.isTransitioning) return;
    if (window.MaximalWidgets && window.MaximalWidgets.isChillActive()) {
      window.MaximalWidgets.exitChillMode();
    }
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
      if (!state.game.discoveredRooms.includes(targetRoomId)) {
        state.game.discoveredRooms.push(targetRoomId);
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
          return { overrideLine: 'Pockets are full (8/8)! Try using or combining two items in your inventory first.' };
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
          return { overrideLine: 'Pockets are full (8/8)! Try using or combining two items in your inventory first.' };
        }
        g.hasKey = true;
        savePersistedState();
        updateStageVisuals();
        showToast('Picked up: Brass Key');
        return;
      }

      case 'unlock_hallway_door': {
        if (g.hallwayUnlocked) {
          return { overrideLine: 'The hallway door is already unlocked! Click Use to step out into the Living Room.' };
        }
        g.hallwayUnlocked = true;
        AudioFX.playObjectiveCheck();
        if (g.drawerUnlocked) {
          removeItem('key');
        }
        savePersistedState();
        updateStageVisuals();
        pulseNotesButton();
        showToast('Hallway Door Unlocked! Rest of the House Open!');
        window.setTimeout(() => notifyPhoneRingIfNeeded(), 700);
        if (!g.drawerUnlocked) {
          return {
            overrideLine:
              'Click! Unlocked the hallway door to the rest of the house! Kept the Brass Key handy—looks like it fits the locked desk drawer too.',
          };
        }
        return;
      }

      case 'unlock_drawer_get_floppy': {
        if (g.drawerUnlocked) return;
        const willConsumeKey = Boolean(g.hallwayUnlocked);
        if (!willConsumeKey && state.game.inventory.length >= MAX_INVENTORY) {
          AudioFX.playErrorBuzz();
          return {
            overrideLine:
              'Pockets are full (8/8)! Put an item down with × (or unlock the hallway door first) so there is room for NEON_OS.DSK.',
          };
        }
        if (willConsumeKey) {
          removeItem('key');
        }
        g.drawerUnlocked = true;
        g.hasFloppy = true;
        addItem('floppy');
        savePersistedState();
        showToast('Unlocked drawer! Got NEON_OS.DSK');
        if (!willConsumeKey) {
          return {
            overrideLine:
              "Click! Inside is a dusty 3.5-inch floppy labeled 'NEON_OS.DSK'! Kept the Brass Key handy—looks like it fits the Study hallway door too.",
          };
        }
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
          return { overrideLine: 'Pockets are full (8/8)! Try using or combining two items in your inventory first.' };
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
          return { overrideLine: `Pockets are full (${MAX_INVENTORY}/${MAX_INVENTORY})! Put an item down with × first.` };
        }
        g.hasGear = true;
        savePersistedState();
        showToast('Picked up: Brass Gear');
        return;
      }

      case 'pickup_fairy_lights': {
        if (g.hasFairyLights || g.fairyLightsPlaced) {
          return { overrideLine: 'Just tangled wires and packing peanuts left in the box now.' };
        }
        if (!addItem('fairy_lights')) {
          AudioFX.playErrorBuzz();
          return { overrideLine: `Pockets are full (${MAX_INVENTORY}/${MAX_INVENTORY})! Put an item down with × first.` };
        }
        g.hasFairyLights = true;
        savePersistedState();
        showToast('Picked up: Warm Fairy Lights (Hang in Porthole Bunk!)');
        return {
          overrideLine:
            'Pulled out a strand of Warm String Fairy Lights tagged "NON-PUZZLE COZY GEAR — HANG IN PORTHOLE BUNK!" Click Bunk in the top bar to try them out!',
        };
      }

      case 'pickup_quilt': {
        if (g.hasQuilt || g.quiltPlaced) {
          return { overrideLine: 'Already grabbed the handmade patchwork quilt off the sofa.' };
        }
        if (!addItem('patchwork_quilt')) {
          AudioFX.playErrorBuzz();
          return { overrideLine: `Pockets are full (${MAX_INVENTORY}/${MAX_INVENTORY})! Put an item down with × first.` };
        }
        g.hasQuilt = true;
        savePersistedState();
        showToast('Picked up: Handmade Patchwork Quilt (Porthole Bunk!)');
        return;
      }

      case 'pickup_faded_stars': {
        if (g.hasStars) return;
        if (!addItem('faded_stars')) {
          AudioFX.playErrorBuzz();
          return { overrideLine: 'Pockets are full (8/8)! Try using or combining two items in your inventory first.' };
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
          return { overrideLine: 'Pockets are full (8/8)! Try using or combining two items in your inventory first.' };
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
        if (hasPendingPhoneCall()) {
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
          ? 'YOU MADE IT! Welcome to the Secret Lost Astronaut Radio Pod! All 3 house locks are clear and the flight deck is humming—enjoy the orbital toys as long as you like, and click the Boom Mic whenever you’re ready to go ON AIR!'
          : 'Back inside the Secret Lost Astronaut Radio Pod.';
        transitionToRoom('room2', welcome);
        if (firstVisit) {
          window.setTimeout(() => showToast('★ Grand Finale Room Unlocked: Secret Broadcast Pod!'), 360);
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
          return { overrideLine: 'Pockets are full (8/8)! Try using or combining items in your inventory first.' };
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
        state.game.talkedToUmbrellaStand = true;
        savePersistedState();
        AudioFX.playClick();
        openConversation('umbrella_stand');
        return { suppressDialogue: true };
      }

      case 'pickup_field_recorder': {
        if (!Array.isArray(g.pickedUpItems)) g.pickedUpItems = [];
        if (!g.pickedUpItems.includes('field_recorder')) g.pickedUpItems.push('field_recorder');
        g.fieldRecorderOwned = true;
        addItem('field_recorder');
        AudioFX.playPickup();
        savePersistedState();
        updateStageVisuals();
        renderHotspots();
        showToast('★ Got 1970s Pocket Field Recorder! (Now in top bar & inventory)');
        return {};
      }

      case 'enter_broadcast_console': {
        AudioFX.playClick();
        transitionToRoom('study_console', null);
        return { suppressDialogue: true };
      }

      case 'attempt_go_live': {
        if (g.stormRestarted || g.broadcastLive) {
          openEndingModal();
          return { suppressDialogue: true };
        }
        g.act1LocksCleared = true;
        g.rumorWallUnlocked = true;
        if ((g.currentAct || 1) < 2) g.currentAct = 2;
        savePersistedState();
        AudioFX.playObjectiveCheck();
        triggerShake();
        pulseNotesButton();
        updateStageVisuals();
        if (MaximalPack.Ticker) {
          MaximalPack.Ticker.markProgress();
          MaximalPack.Ticker.triggerInterrupt(
            'act2_unlocked',
            'ACT I COMPLETE // RANGE: NEIGHBOR BABY MONITOR ONLY // 2F GARAGE & STEAMY BATHROOM UNLATCHED FOR POWER BOOST!',
            'info'
          );
        }
        showToast('★ ACT II: Garage & Steamy Bathroom unlocked off 2F Living Room (check Map!)');
        showActTitleCard(2);
        return { suppressDialogue: true };
      }

      /* --- 3-Room Expansion Actions (Living Room, Kitchen, Solarium, Dumbwaiter, Transformer) --- */
      case 'enter_living_room': {
        AudioFX.playDoorTransition();
        transitionToRoom('living-room', null);
        return { suppressDialogue: true };
      }

      case 'enter_kitchen': {
        AudioFX.playDoorTransition();
        transitionToRoom('kitchen', null);
        return { suppressDialogue: true };
      }

      case 'enter_solarium': {
        AudioFX.playDoorTransition();
        transitionToRoom('solarium', null);
        return { suppressDialogue: true };
      }

      case 'open_living_stairs': {
        AudioFX.playClick();
        const act2Open = Boolean(g.act1LocksCleared || g.visitedGarage || g.visitedBathroom);
        openStairsModal('2F Living Room Hub — choose a doorway or wing:', [
          {
            label: '↑ Upstairs: The Cozy Stormy Study',
            meta: '3F Study',
            onSelect: () => {
              AudioFX.playDoorTransition();
              transitionToRoom('room1', null);
            },
          },
          {
            label: '↑ Upper Loft: The Porthole Bunk',
            meta: '3F Storm Berth',
            onSelect: () => {
              AudioFX.playDoorTransition();
              transitionToRoom('porthole_bunk', null);
            },
          },
          {
            label: '↓ Downstairs: The Analog Galley (Kitchen)',
            meta: '1F Kitchen',
            onSelect: () => {
              AudioFX.playDoorTransition();
              transitionToRoom('kitchen', null);
            },
          },
          {
            label: act2Open ? '→ Side Breezeway: The Rain-Lashed Garage' : '🔒 Side Breezeway: Garage (Locked)',
            meta: act2Open ? 'Act II' : 'Act II · Locked',
            onSelect: () => {
              if (!act2Open) {
                AudioFX.playErrorBuzz();
                showDialogue(
                  'Bolted tight on the house security relay! Faint motor oil and thunder drift through the jamb—clear Act I behind the Study’s crooked bookshelf first to pop this latch.'
                );
                return;
              }
              AudioFX.playDoorTransition();
              transitionToRoom('garage', null);
            },
          },
          {
            label: act2Open ? '↑ Steamy Linen Hall: Upstairs Bathroom' : '🔒 Steamy Linen Hall: 2F Bathroom (Locked)',
            meta: act2Open ? 'Act II' : 'Act II · Locked',
            onSelect: () => {
              if (!act2Open) {
                AudioFX.playErrorBuzz();
                showDialogue(
                  'Warm steam curls right under the locked linen-hall door, with faint splashing behind it! Finish Act I behind the Study’s crooked bookshelf first to unlatch the upper wing.'
                );
                return;
              }
              AudioFX.playDoorTransition();
              transitionToRoom('steamy_bathroom', null);
            },
          },
        ]);
        return { suppressDialogue: true };
      }

      case 'open_kitchen_stairs': {
        AudioFX.playClick();
        openStairsModal('Kitchen Stairwell — head back upstairs or brave the basement?', [
          {
            label: "↑ Upstairs: The Living Room (Hoarder's Den)",
            meta: 'Living Room',
            onSelect: () => {
              AudioFX.playDoorTransition();
              transitionToRoom('living-room', null);
            },
          },
          {
            label: '↓ Downstairs: The Utility Catacombs (Basement)',
            meta: 'Basement',
            onSelect: () => {
              AudioFX.playDoorTransition();
              transitionToRoom('basement', null);
            },
          },
        ]);
        return { suppressDialogue: true };
      }

      case 'enter_basement': {
        AudioFX.playDoorTransition();
        transitionToRoom('basement', null);
        return { suppressDialogue: true };
      }

      case 'enter_porthole_bunk': {
        AudioFX.playDoorTransition();
        transitionToRoom('porthole_bunk', null);
        return { suppressDialogue: true };
      }

      case 'pickup_knife': {
        if (g.hasKnife) return;
        if (!addItem('knife')) {
          AudioFX.playErrorBuzz();
          return { overrideLine: 'Pockets are full (8/8)! Put an item down with × or stash something in the dumbwaiter.' };
        }
        g.hasKnife = true;
        savePersistedState();
        updateStageVisuals();
        showToast("Picked up: Chef's Knife");
        return;
      }

      case 'chip_frozen_fuse': {
        if (g.hasFrozenFuse) return;
        removeItem('knife');
        if (!addItem('frozen_fuse')) {
          addItem('knife');
          AudioFX.playErrorBuzz();
          return { overrideLine: 'Pockets are full (8/8)!' };
        }
        g.hasFrozenFuse = true;
        savePersistedState();
        AudioFX.playClang();
        AudioFX.playPickup();
        updateStageVisuals();
        showToast('Chipped loose: Frozen Ceramic Fuse!');
        return;
      }

      case 'defrost_fuse': {
        if (g.fuseDefrosted) return;
        removeItem('frozen_fuse');
        addItem('ceramic_fuse');
        g.fuseDefrosted = true;
        savePersistedState();
        AudioFX.playMicrowaveDefrost();
        showToast('Defrosted: Warm Ceramic Fuse!');
        return;
      }

      case 'install_ceramic_fuse': {
        if (g.basementBoosterOnline) return;
        removeItem('ceramic_fuse');
        g.basementBoosterOnline = true;
        savePersistedState();
        AudioFX.playSubBassBoom();
        const unlockedNow = checkBookshelfUnlock();
        updateStageVisuals();
        if (unlockedNow) {
          return {
            overrideLine:
              'BWWOOOOM!! Sump pump roaring, vacuum tubes glowing—AND THAT WAS THE FINAL HOUSE LOCK! You hear a heavy clunk echo upstairs: the crooked bookshelf in the Study is now unlatched!',
          };
        }
        AudioFX.playObjectiveCheck();
        triggerShake();
        pulseNotesButton();
        showToast('★ Lock 3 Clear: Sump Pump, Sub-Bass Booster & 4th Dumbwaiter Stop Online!');
        notifyPhoneRingIfNeeded();
        return;
      }

      case 'toggle_basement_light': {
        g.basementLightOn = !g.basementLightOn;
        savePersistedState();
        AudioFX.playLampSwitch(g.basementLightOn);
        updateStageVisuals();
        return {
          overrideLine: g.basementLightOn
            ? '*Click.* Warm bare tungsten bulb back on.'
            : '*Click.* Lights out in the catacombs—just the eerie green glow of the exiled microwave and the amber vacuum tubes.',
        };
      }

      case 'open_basement_dumbwaiter': {
        if (!g.basementBoosterOnline) {
          AudioFX.playErrorBuzz();
          return {
            overrideLine:
              'The Basement dumbwaiter brake is locked out—needs a working Ceramic Fuse in the breaker panel right beside it!',
          };
        }
        AudioFX.playClick();
        openDumbwaiterModal();
        return { suppressDialogue: true };
      }

      case 'talk_exiled_microwave': {
        AudioFX.playClick();
        openConversation('exiled_microwave');
        return { suppressDialogue: true };
      }

      /* --- Bonus House Leak-Sealing Puzzle (1989 Industrial Model Glue) --- */
      case 'pickup_model_glue': {
        if (g.hasModelGlue) return;
        if (!addItem('model_glue')) {
          AudioFX.playErrorBuzz();
          return { overrideLine: 'Pockets are full (8/8)! Put an item down with × or stash something in the dumbwaiter.' };
        }
        g.hasModelGlue = true;
        savePersistedState();
        showToast('Picked up: 1989 Industrial Model Glue');
        return;
      }

      case 'seal_kitchen_leak': {
        if (g.kitchenLeakFixed) {
          return { overrideLine: 'Already sealed that ceiling crack solid—and the pot is resting safely on top of the toaster oven.' };
        }
        g.kitchenLeakFixed = true;
        AudioFX.playClang();
        triggerShake();
        if (g.solariumLeakFixed) {
          removeItem('model_glue');
          AudioFX.playObjectiveCheck();
          showToast('★ CLANG! Pot dropped & Master Plumber Complete!');
        } else {
          showToast('CLANG! Kitchen leak sealed & floating pot dropped! (Still glue left...)');
        }
        savePersistedState();
        updateStageVisuals();
        if (dom.fxFallenPot) {
          dom.fxFallenPot.classList.remove('is-dropping');
          void dom.fxFallenPot.getBoundingClientRect();
          dom.fxFallenPot.classList.add('is-dropping');
        }
        return;
      }

      case 'crank_kitchen_faucet': {
        g.faucetCranks = Math.min(4, (g.faucetCranks || 0) + 1);
        savePersistedState();
        AudioFX.playSqueak();
        const bpms = ['120.5', '124', '132', '145'];
        const bpm = bpms[g.faucetCranks - 1] || '145';
        return {
          overrideLine:
            g.faucetCranks === 1
              ? "I cranked the tap shut as hard as I could. Now it's dripping at 120.5 BPM out of pure spite."
              : `Cranked it even tighter—the faucet escalated to a defiant ${bpm} BPM. We are now officially in drum-and-bass territory.`,
        };
      }

      case 'seal_solarium_leak': {
        if (g.solariumLeakFixed) {
          return { overrideLine: 'Already sealed the cracked Solarium skylight above the top funnel.' };
        }
        g.solariumLeakFixed = true;
        if (g.kitchenLeakFixed) {
          removeItem('model_glue');
          AudioFX.playObjectiveCheck();
          showToast('★ Bonus: Master Plumber! Every house leak sealed!');
        } else {
          AudioFX.playPickup();
          showToast('Solarium skylight leak sealed! (Still plenty of glue left...)');
        }
        savePersistedState();
        updateStageVisuals();
        return;
      }

      case 'plant_solarium_seedling': {
        if (g.seedlingPlanted) {
          return { overrideLine: 'The giant vine mutant is already comfortably plugging the shattered glass hole.' };
        }
        removeItem('seedling');
        g.seedlingPlanted = true;
        savePersistedState();
        AudioFX.playPlantGrow();
        triggerShake();
        updateStageVisuals();
        if (dom.fxMegaPlant) {
          dom.fxMegaPlant.classList.remove('is-sprouting');
          void dom.fxMegaPlant.getBoundingClientRect();
          dom.fxMegaPlant.classList.add('is-sprouting');
        }
        showToast('★ Bonus Gag: Mega-Sprout Plugged the Broken Window!');
        return;
      }

      case 'open_dumbwaiter': {
        AudioFX.playClick();
        openDumbwaiterModal();
        return { suppressDialogue: true };
      }

      case 'pickup_shears': {
        if (g.hasShears) return;
        if (!addItem('shears')) {
          AudioFX.playErrorBuzz();
          return { overrideLine: 'Pockets are full (8/8)! Put an item down with × or stash something in the dumbwaiter.' };
        }
        g.hasShears = true;
        savePersistedState();
        showToast('Picked up: Rusty Pruning Shears');
        return;
      }

      case 'trim_fern': {
        if (g.fernTrimmed) return;
        removeItem('shears');
        if (!addItem('soggy_note')) {
          addItem('shears');
          AudioFX.playErrorBuzz();
          return { overrideLine: 'Pockets are full (8/8)!' };
        }
        g.fernTrimmed = true;
        savePersistedState();
        AudioFX.playSnip();
        AudioFX.playPickup();
        updateStageVisuals();
        showToast('Found Soggy Note! Needs drying somewhere warm...');
        return;
      }

      case 'dry_soggy_note': {
        if (g.noteDried) return;
        removeItem('soggy_note');
        addItem('dry_note');
        g.noteDried = true;
        savePersistedState();
        AudioFX.playToasterDing();
        showToast('Toasted Clue: Living Room Transformer = 7.5V!');
        return;
      }

      case 'pickup_badger': {
        if (g.hasBadger) return;
        if (!addItem('badger')) {
          AudioFX.playErrorBuzz();
          return { overrideLine: 'Pockets are full (8/8)! Put an item down with × or load something into the dumbwaiter first.' };
        }
        g.hasBadger = true;
        savePersistedState();
        updateStageVisuals();
        showToast('Picked up: Taxidermy Badger (Heavy!)');
        return;
      }

      case 'open_transformer': {
        AudioFX.playClick();
        openTransformerModal();
        return { suppressDialogue: true };
      }

      case 'smack_static_crt': {
        AudioFX.playClang();
        if (g.transformerPowered) {
          return {
            overrideLine: 'Already locked onto the crisp green Toronto storm radar at 7.5V—no percussive maintenance needed!',
          };
        }
        return {
          overrideLine: 'One solid Fonzie-smack clears the snow for half a second into a blurred weather map, then gives up again.',
        };
      }

      case 'play_living_tape': {
        if (!g.transformerPowered) {
          AudioFX.playErrorBuzz();
          return {
            overrideLine:
              'Plays back a slow, warbly hum—either a coded message recorded at the wrong voltage, or a haunted dehumidifier. Needs steady juice from the train transformer.',
          };
        }
        const firstDecode = !g.livingTapeDecoded;
        g.livingTapeDecoded = true;
        savePersistedState();
        AudioFX.playRecordMelody();
        if (firstDecode) {
          AudioFX.playObjectiveCheck();
          pulseNotesButton();
          showToast('★ House Wing Complete: Floor Tape Decoded!');
        }
        return {
          overrideLine:
            "The reels lock onto exact 7.5V speed! A warm voice crackles out: 'Log 1993-B: If you bypassed an antigravity pot, toasted a soggy blueprint, and shipped a taxidermy badger up a dumbwaiter to power a model train—congratulations, you officially think like a 1993 adventure designer.'",
        };
      }

      default: {
        // Data-driven Maximilkious v3.0 actions (Step 1 room navigation, pickups & widget stubs for Steps 2-6)
        if (typeof actionName === 'string' && actionName.startsWith('max:')) {
          const maxAct = actionName.slice(4);
          const meta = hotspot && hotspot.maxMeta ? hotspot.maxMeta : {};

          if (maxAct === 'follow_exit') {
            if (!meta.unlocked) {
              AudioFX.playErrorBuzz();
              return { overrideLine: `Locked for now — solve the room puzzle first to open ${meta.label}.` };
            }
            AudioFX.playDoorTransition();
            transitionToRoom(meta.resolvedTarget || meta.targetRoom, null);
            return { suppressDialogue: true };
          }

          if (maxAct === 'pickup_item' && meta.pickupItem) {
            if (g.pickedUpItems.includes(meta.pickupItem)) {
              return { overrideLine: `Already picked up the ${meta.label}.` };
            }
            if (!addItem(meta.pickupItem)) {
              AudioFX.playErrorBuzz();
              return { overrideLine: `Pockets are full (${MAX_INVENTORY}/${MAX_INVENTORY})! Put an item down with × first.` };
            }
            g.pickedUpItems.push(meta.pickupItem);
            if (meta.pickupItem === 'field_recorder') {
              g.fieldRecorderOwned = true;
              if (MaximalPack.Ticker) MaximalPack.Ticker.triggerInterrupt('field_recorder_found');
            }
            savePersistedState();
            updateStageVisuals();
            showToast(`Picked up: ${ITEMS[meta.pickupItem]?.name || meta.label}`);
            loadRoom(state.currentRoomId);
            return { overrideLine: meta.examine || `Grabbed the ${meta.label}!` };
          }

          if (maxAct === 'open_rumor_wall') {
            AudioFX.playDoorTransition();
            transitionToRoom('rumor_wall', null);
            return { suppressDialogue: true };
          }

          if (maxAct === 'open_tuner_widget' && window.MaximalWidgets) {
            AudioFX.playClick();
            window.MaximalWidgets.openConsoleTunerModal();
            return { suppressDialogue: true };
          }

          if (maxAct === 'open_synth_widget') {
            AudioFX.playClick();
            openSynthModal();
            return { suppressDialogue: true };
          }

          if (maxAct === 'open_toggle_bank' && window.MaximalWidgets) {
            AudioFX.playClick();
            window.MaximalWidgets.openConsoleTogglesModal();
            return { suppressDialogue: true };
          }

          if (maxAct === 'attempt_broadcast_override' && window.MaximalWidgets) {
            window.MaximalWidgets.attemptBroadcastOverride();
            return { suppressDialogue: true };
          }

          if (maxAct === 'open_rotary_dialer') {
            AudioFX.playClick();
            openPhoneModal();
            return { suppressDialogue: true };
          }

          if ((maxAct === 'enter_chill_mode' || maxAct === 'open_four_track_mixer') && window.MaximalWidgets) {
            AudioFX.playClick();
            window.MaximalWidgets.enterChillMode();
            return { suppressDialogue: true };
          }

          if (maxAct === 'open_lockpick_widget' && window.MaximalWidgets) {
            if (g.garageToolboxUnlocked) {
              return { overrideLine: 'Already picked open the red toolbox and claimed the Clip-On Reading Lamp!' };
            }
            if (!hasItem('giant_paperclip') || !hasItem('flathead_screwdriver')) {
              AudioFX.playErrorBuzz();
              return {
                overrideLine:
                  'Heavy 3-pin brass padlock. No key in sight—grab the Flathead Screwdriver off the Garage pegboard AND the Giant Paperclip from the Garden Shed to pick it!',
              };
            }
            AudioFX.playClick();
            window.MaximalWidgets.openLockpickModal();
            return { suppressDialogue: true };
          }

          if (maxAct === 'open_dollhouse_modal' && window.MaximalWidgets) {
            AudioFX.playClick();
            window.MaximalWidgets.openDollhouseModal();
            return { suppressDialogue: true };
          }

          if (maxAct === 'trigger_blue_sky_twist' && window.MaximalWidgets) {
            window.MaximalWidgets.triggerBlueSkyTwist();
            return { suppressDialogue: true };
          }

          if (maxAct === 'try_hang_fairy_lights') {
            if (hasItem('fairy_lights')) {
              removeItem('fairy_lights');
              g.fairyLightsPlaced = true;
              g.bunkCozyLevel = Math.max(2, (g.bunkCozyLevel || 0) + 2);
              const pMeta = MaximalPack.showPolaroid('fairy_lights', ITEMS, AudioFX.playPolaroidSnap, pulseBunkButton);
              if (MaximalPack.Ticker) {
                MaximalPack.Ticker.markProgress();
                MaximalPack.Ticker.triggerInterrupt('fairy_lights_placed');
              }
              savePersistedState();
              loadRoom(state.currentRoomId);
              return { overrideLine: (pMeta && pMeta.narratorLine) || 'Warm fairy lights click on—instantly 90% less haunted!' };
            }
            AudioFX.playClick();
            return {
              overrideLine:
                'Bare rusty ceiling hooks—practically begging for those Warm Fairy Lights tucked inside the Study cardboard box!',
            };
          }

          if (maxAct === 'try_place_quilt') {
            if (hasItem('patchwork_quilt')) {
              removeItem('patchwork_quilt');
              g.quiltPlaced = true;
              g.bunkCozyLevel = (g.bunkCozyLevel || 0) + 2;
              const pMeta = MaximalPack.showPolaroid('patchwork_quilt', ITEMS, AudioFX.playPolaroidSnap, pulseBunkButton);
              if (MaximalPack.Ticker) MaximalPack.Ticker.markProgress();
              savePersistedState();
              loadRoom(state.currentRoomId);
              return { overrideLine: (pMeta && pMeta.narratorLine) || 'Bedding upgraded! Dangerously high nap probability.' };
            }
            AudioFX.playClick();
            return {
              overrideLine:
                'Plain camp blanket. Grab the Handmade Patchwork Quilt off the Living Room sofa to upgrade this bed!',
            };
          }

          if (maxAct === 'try_place_lamp') {
            if (hasItem('cozy_clip_lamp')) {
              removeItem('cozy_clip_lamp');
              g.cozyLampPlaced = true;
              g.bunkCozyLevel = (g.bunkCozyLevel || 0) + 1;
              const pMeta = MaximalPack.showPolaroid('cozy_clip_lamp', ITEMS, AudioFX.playPolaroidSnap, pulseBunkButton);
              if (MaximalPack.Ticker) MaximalPack.Ticker.markProgress();
              savePersistedState();
              loadRoom(state.currentRoomId);
              return { overrideLine: (pMeta && pMeta.narratorLine) || 'Warm amber clip-on reading lamp installed!' };
            }
            AudioFX.playClick();
            return {
              overrideLine:
                'Empty shelf rail—pick the padlock on the Garage red toolbox to claim the Clip-On Reading Lamp for this spot!',
            };
          }

          if (maxAct === 'use_bath_pool_hatch') {
            if (!g.tubValveOpened) {
              AudioFX.playErrorBuzz();
              return {
                overrideLine:
                  'Sealed tight by hydraulic steam pressure! You can hear faint echoing water below—turn that seized brass tub valve first to pop the lock!',
              };
            }
            AudioFX.playDoorTransition();
            transitionToRoom('poolroom_annex', null);
            return { suppressDialogue: true };
          }

          if (maxAct === 'retire_shed_multitool') {
            if (g.retiredTrophies.includes('red_multitool')) {
              return { overrideLine: 'Already hauled that oversized red multi-tool out and retired it to your Porthole Bunk!' };
            }
            g.retiredTrophies.push('red_multitool');
            const pMeta = MaximalPack.showPolaroid('red_multitool', ITEMS, AudioFX.playPolaroidSnap, pulseBunkButton);
            if (MaximalPack.Ticker) MaximalPack.Ticker.markProgress();
            savePersistedState();
            return {
              overrideLine:
                (pMeta && pMeta.narratorLine) ||
                'Shrunk right back down to pocket-size the instant you carried it out—retired proudly to your Porthole Bunk!',
            };
          }

          if (maxAct === 'use_attic_mic') {
            if (g.chordTransportedToAttic) {
              return { overrideLine: 'The Study’s synth resonance is already phase-locked! Throw the Master Restart Lever.' };
            }
            if (!g.tapeHeadsCleaned) {
              AudioFX.playErrorBuzz();
              return {
                overrideLine:
                  'The chrome mic is wired straight into the 1978 reel-to-reel, whose heads are oxidized solid—clean them first with high-proof alcohol on something absorbent!',
              };
            }
            if (g.recordedStems && g.recordedStems.includes('study_ceg_chord')) {
              g.chordTransportedToAttic = true;
              savePersistedState();
              AudioFX.playTapeSample(false, true);
              AudioFX.playObjectiveCheck();
              if (MaximalPack.Ticker) MaximalPack.Ticker.markProgress();
              showToast('★ Synth Resonance Phase-Locked into Storm Engine!');
              return {
                overrideLine:
                  'Pressed PLAY on your Pocket Field Recorder right into the chrome mic! Warm analog resonance locks the Storm Engine’s phase—throw the Master Restart Lever now!',
              };
            }
            AudioFX.playErrorBuzz();
            return {
              overrideLine:
                'Wired into the Storm Engine’s resonant phase-lock. Grab your Pocket Field Recorder, record the Study synth override melody, and play it back into this mic!',
            };
          }

          if (maxAct === 'restart_storm_engine') {
            if (g.stormRestarted) {
              return {
                overrideLine:
                  'PROJECT: COZY STORM is already humming at 100%! Take the Fireman’s Chute straight down to the Study Console and broadcast!',
              };
            }
            if (!g.tapeHeadsCleaned || !g.chordTransportedToAttic) {
              AudioFX.playErrorBuzz();
              const need = [];
              if (!g.tapeHeadsCleaned) need.push('clean the oxidized 1978 tape heads');
              if (!g.chordTransportedToAttic) need.push('play the recorded Study synth chord into the chrome mic');
              return { overrideLine: `Lever won’t latch yet! First: ${need.join(' AND ')}.` };
            }
            g.stormRestarted = true;
            g.blueSkySabotage = false;
            g.stormActive = true;
            savePersistedState();
            AudioFX.setBlueSkyBirds(false);
            AudioFX.playThunder();
            AudioFX.playVictoryFanfare();
            triggerShake();
            if (MaximalPack.Ticker) {
              MaximalPack.Ticker.markProgress();
              MaximalPack.Ticker.triggerInterrupt('storm_restarted');
            }
            updateStageVisuals();
            loadRoom(state.currentRoomId);
            showToast('★ COZY STORM RESTARTED! Fireman’s Chute to Study Open!');
            return {
              overrideLine:
                'KA-THUNK! Sheet-metal thunder plates crash, skylight sprinklers roar back to life, and that disgusting Tuesday sunshine vanishes! Check the wall blueprint for the toggle pattern, then take the Fireman’s Chute straight down to the Study Console!',
            };
          }

          if (maxAct === 'apply_item_to_hotspot') {
            if (meta.acceptsItem && hasItem(meta.acceptsItem)) {
              removeItem(meta.acceptsItem);
            }
            if (meta.setsFlag) g[meta.setsFlag] = true;
            if (meta.clearsFlag) g[meta.clearsFlag] = false;
            if (meta.grantsItem) addItem(meta.grantsItem);

            // Cozy Bunk Upgrade: Fairy Lights (instant derelict -> cozy transformation!)
            if (meta.id === 'bare_rafter_hooks' && meta.acceptsItem === 'fairy_lights') {
              g.fairyLightsPlaced = true;
              g.bunkCozyLevel = Math.max(2, (g.bunkCozyLevel || 0) + 2);
              const pMeta = MaximalPack.showPolaroid('fairy_lights', ITEMS, AudioFX.playPolaroidSnap, pulseBunkButton);
              if (MaximalPack.Ticker) {
                MaximalPack.Ticker.markProgress();
                MaximalPack.Ticker.triggerInterrupt('fairy_lights_placed');
              }
              savePersistedState();
              loadRoom(state.currentRoomId);
              return { overrideLine: (pMeta && pMeta.narratorLine) || 'Warm fairy lights click on—instantly 90% less haunted!' };
            }

            // Cozy Bunk Upgrade: Patchwork Quilt
            if (meta.id === 'stained_mattress' && meta.acceptsItem === 'patchwork_quilt') {
              g.quiltPlaced = true;
              g.bunkCozyLevel = (g.bunkCozyLevel || 0) + 2;
              const pMeta = MaximalPack.showPolaroid('patchwork_quilt', ITEMS, AudioFX.playPolaroidSnap, pulseBunkButton);
              if (MaximalPack.Ticker) MaximalPack.Ticker.markProgress();
              savePersistedState();
              loadRoom(state.currentRoomId);
              return { overrideLine: (pMeta && pMeta.narratorLine) || 'Bedding upgraded! Dangerously high nap probability.' };
            }

            // Auto-retire iconic trophies to the Porthole Bunk with 3.2s Caretaker's Polaroid + LED Ticker!
            let retiredMeta = null;
            if (meta.retiresTrophy && !g.retiredTrophies.includes(meta.retiresTrophy)) {
              g.retiredTrophies.push(meta.retiresTrophy);
              if (meta.retiresTrophy === 'loch_static_18' && hasItem('loch_static_18')) {
                removeItem('loch_static_18');
              }
              retiredMeta = MaximalPack.showPolaroid(
                meta.retiresTrophy,
                ITEMS,
                AudioFX.playPolaroidSnap,
                pulseBunkButton
              );
              if (MaximalPack.Ticker) {
                if (meta.retiresTrophy === 'captain_duck') MaximalPack.Ticker.triggerInterrupt('captain_duck_retired');
                else if (meta.retiresTrophy === 'model_wagon') MaximalPack.Ticker.triggerInterrupt('model_wagon_retired');
                else if (meta.retiresTrophy === 'loch_static_18') MaximalPack.Ticker.triggerInterrupt('tape_heads_cleaned');
              }
            }

            if (MaximalPack.Ticker) MaximalPack.Ticker.markProgress();
            AudioFX.playObjectiveCheck();
            savePersistedState();
            loadRoom(state.currentRoomId);
            if (meta.setsFlag === 'tubValveOpened') {
              showToast('★ NEW ROOM UNLOCKED: Subterranean Poolroom Annex! (Open Floor Trapdoor here or check Map!)', 5000);
            } else if (meta.setsFlag === 'capsuleRetrieved') {
              if ((g.currentAct || 1) < 3) {
                g.currentAct = 3;
                savePersistedState();
              }
              showToast('★ NEW ROOM UNLOCKED: DM War Room! (Take Service Stair bottom-right here or open Map!)', 5000);
              showActTitleCard(3);
              return { suppressDialogue: true };
            }
            return {
              overrideLine:
                meta.onSuccessLine ||
                (retiredMeta && retiredMeta.narratorLine) ||
                `Nice! That worked on the ${meta.label}!`,
            };
          }

          // Graceful Step 1 response for interactive widgets coming in Steps 4-6
          AudioFX.playClick();
          return { overrideLine: meta.examine || `Interactive ${meta.label} ready — full widget wiring arrives in Steps 2–6!` };
        }
        return;
      }
    }
  }

  function resolveInteraction(hotspot, verbKey, itemId) {
    const verbs = hotspot.verbs || {};
    const g = state.game;

    // 1. Item-with-Hotspot combination ("useWith:<itemId>")
    if (verbKey === 'use' && itemId) {
      // Step 4: Pocket Field Recorder captures recordable ambient & puzzle stems cleanly anywhere!
      if (itemId === 'field_recorder' && window.MaximalWidgets) {
        if (hotspot.id === 'attic_broadcast_mic') {
          window.MaximalWidgets.openRecorderModal();
          return { suppressDialogue: true };
        }
        const stem = window.MaximalWidgets.getRecordableStemForContext(hotspot, state.currentRoomId, g);
        if (stem) {
          const isNew = window.MaximalWidgets.recordStem(stem);
          return {
            line:
              stem === 'study_ceg_chord'
                ? '● Recorded the Study’s warm analog C–E–G synth chord straight onto cassette! Ready to transport up to the Storm Engine Attic.'
                : stem === 'unauthorized_robins'
                  ? '● Logged TRACK 04: UNAUTHORIZED ROBINS (DELETE IMMEDIATELY). Whatever you do, don’t play this near Scruffy.'
                  : isNew
                    ? `● Captured clean analog loop onto cassette! Blend it inside Porthole Bunk Chill Mode anytime.`
                    : 'Already got a crisp loop of this on cassette!',
          };
        }
      }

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

      // Allow loading ANY inventory item straight into the Dumbwaiter by Using it on a dumbwaiter hatch
      if (hotspot.isDumbwaiter) {
        if (state.currentRoomId === 'basement' && !g.basementBoosterOnline) {
          AudioFX.playErrorBuzz();
          return {
            line: 'The Basement dumbwaiter brake is locked out until the breaker panel gets its missing Ceramic Fuse.',
          };
        }
        if (g.dumbwaiter.currentFloor !== state.currentRoomId) {
          openDumbwaiterModal('Pull the rope to summon the carriage to this floor first, then load your item.');
          return { suppressDialogue: true };
        }
        if (g.dumbwaiter.contents.length >= 2) {
          AudioFX.playErrorBuzz();
          openDumbwaiterModal('The carriage tray already holds 2 items—take one out before loading another.');
          return { suppressDialogue: true };
        }
        const loadedItem = ITEMS[itemId];
        removeItem(itemId);
        g.dumbwaiter.contents.push(itemId);
        savePersistedState();
        AudioFX.playClick();
        const tripped = checkDumbwaiterBadgerWeight();
        openDumbwaiterModal(
          tripped
            ? 'CLUNK! The heavy Taxidermy Badger settled on the Solarium pulley—Living Room relay unlocked!'
            : `Loaded ${loadedItem.name} onto the dumbwaiter tray. Pick a destination floor below!`
        );
        return { suppressDialogue: true };
      }

      if (itemId === 'model_glue' && hotspot.id === 'dripping_sink') {
        const res = runAction('seal_kitchen_leak', hotspot);
        return {
          line:
            res?.overrideLine ||
            'Reached up and smeared 1989 ship-modeling epoxy over the Kitchen ceiling crack! The leak stops dead—and the hovering saucepan immediately surrenders to gravity and CLANG! drops right onto the toaster oven!',
        };
      }

      const gagKey = `${itemId}+${hotspot.id}`;
      if (ITEM_PROP_GAGS[gagKey]) {
        const gag = ITEM_PROP_GAGS[gagKey];
        if (gag.sfx) playMicroSfx(gag.sfx);
        return { line: gag.line };
      }

      if (typeof MaximalPack.getCursedHotspotRejection === 'function') {
        const cursedHotspotLine = MaximalPack.getCursedHotspotRejection(itemId, hotspot.id);
        if (cursedHotspotLine) {
          AudioFX.playErrorBuzz();
          return { line: cursedHotspotLine };
        }
      }

      const comboKey = `useWith:${itemId}`;
      const combo = verbs[comboKey];

      if (!combo) {
        AudioFX.playErrorBuzz();
        const item = ITEMS[itemId];
        return {
          line: getDeadpanRejection(item.name, hotspot.name),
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

      if (combo['ifFlag:kitchenLeakFixed'] && g.kitchenLeakFixed) {
        AudioFX.playClang();
        return { line: combo['ifFlag:kitchenLeakFixed'] };
      }

      if (hotspot.id === 'floating_pot' && itemId === 'umbrella') {
        AudioFX.playClang();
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
        return { line: 'Pockets are full (8/8)! Put an item down with × first.' };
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
        'broadcastComplete',
        'tentacleAppeased',
        'hasTrophy',
        'safeUnlocked',
        'hasWrench',
        'bookshelfUnlocked',
        'hallwayUnlocked',
        'turntableFixed',
        'gravityFixed',
        'drawerUnlocked',
        'hasKey',
        'hasUmbrella',
        'hasGear',
        'hasStars',
        'hasGlowVial',
        'room1SpaceWindow',
        'fernTrimmed',
        'hasShears',
        'hasBadger',
        'transformerPowered',
        'hasKnife',
        'hasFrozenFuse',
        'basementBoosterOnline',
        'hasModelGlue',
        'kitchenLeakFixed',
        'solariumLeakFixed',
        'seedlingPlanted',
        'fairyLightsPlaced',
      ];

      for (const flag of priorityFlags) {
        const flagKey = `ifFlag:${flag}`;
        if (entry[flagKey] && g[flag]) {
          let actionName = null;
          if (flag === 'bookshelfUnlocked' && entry.actionIfUnlocked) {
            actionName = entry.actionIfUnlocked;
          } else if (flag === 'hallwayUnlocked' && entry.actionIfHallwayUnlocked) {
            actionName = entry.actionIfHallwayUnlocked;
          } else if (flag === 'gravityFixed' && entry.actionIfGravityFixed && !g.hasWrench) {
            actionName = entry.actionIfGravityFixed;
          } else if (flag === 'turntableFixed' && entry.actionIfFixed) {
            actionName = entry.actionIfFixed;
          } else if (flag === 'safeUnlocked' && entry.actionIfSafeUnlocked && !g.hasTrophy) {
            actionName = entry.actionIfSafeUnlocked;
          } else if (flag === 'hasGear' && entry.actionIfHasGear) {
            actionName = entry.actionIfHasGear;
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
      (verbs.use.action ||
        verbs.use.actionIfUnlocked ||
        verbs.use.actionIfHallwayUnlocked ||
        verbs.use.actionIfFixed ||
        verbs.use.actionIfSafeUnlocked)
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

  function getClassicRoomExits(roomId) {
    const g = state.game;
    if (roomId === 'room1') {
      const list = [
        {
          label: '← 2F Living Room',
          resolvedTarget: 'living-room',
          unlocked: Boolean(g.hallwayUnlocked),
          lockHint: 'Unlock the Study hallway door first with the Brass Key from the ceiling mobile!',
        },
      ];
      if (g.bookshelfUnlocked || g.visitedRoom2) {
        list.push({ label: '★ Secret Broadcast Booth', resolvedTarget: 'room2', unlocked: true });
      }
      return list;
    }
    if (roomId === 'living-room') {
      const act2Open = Boolean(g.act1LocksCleared || g.visitedGarage || g.visitedBathroom);
      return [
        { label: '↑ 3F Study', resolvedTarget: 'room1', unlocked: true },
        { label: '↑ 3F Storm Bunk', resolvedTarget: 'porthole_bunk', unlocked: true },
        { label: '↓ 1F Kitchen', resolvedTarget: 'kitchen', unlocked: true },
        {
          label: '→ Garage (Act II)',
          resolvedTarget: 'garage',
          unlocked: act2Open,
          lockHint:
            'Bolted shut on the house security relay—faint rain and motor oil seep under the jamb. Crack open the Study’s crooked bookshelf & test the Broadcast Booth mic to unlock Act II!',
        },
        {
          label: '↑ 2F Steamy Bath (Act II)',
          resolvedTarget: 'steamy_bathroom',
          unlocked: act2Open,
          lockHint:
            'Warm steam curls out from under the locked linen-hall door! Finish Act I behind the Study’s crooked bookshelf & test the Broadcast Booth mic to unlock Act II!',
        },
      ];
    }
    if (roomId === 'kitchen') {
      return [
        { label: '↑ 2F Living Room', resolvedTarget: 'living-room', unlocked: true },
        { label: '↓ B1 Basement', resolvedTarget: 'basement', unlocked: true },
        { label: '→ 1F Solarium', resolvedTarget: 'solarium', unlocked: true },
      ];
    }
    if (roomId === 'solarium') {
      return [{ label: '← 1F Kitchen', resolvedTarget: 'kitchen', unlocked: true }];
    }
    if (roomId === 'basement') {
      return [{ label: '↑ 1F Kitchen', resolvedTarget: 'kitchen', unlocked: true }];
    }
    if (roomId === 'room2') {
      return [
        { label: '← Back to 3F Study', resolvedTarget: 'room1', unlocked: true },
        { label: '→ 89.7 Override Console', resolvedTarget: 'study_console', unlocked: true },
        { label: '→ Cozy Porthole Bunk', resolvedTarget: 'porthole_bunk', unlocked: true },
      ];
    }
    return [];
  }

  function renderMaximalExits(data) {
    if (!dom.maximalExits) return;
    const exits =
      data && data.isMaximalRoom && Array.isArray(data.exits)
        ? data.exits
        : getClassicRoomExits(state.currentRoomId);

    if (!exits.length) {
      dom.maximalExits.classList.add('hidden');
      dom.maximalExits.innerHTML = '';
      return;
    }

    dom.maximalExits.innerHTML = '';
    dom.maximalExits.classList.remove('hidden');
    const newRoomIds = new Set(
      getHouseRoomsCatalog(state.game)
        .filter((r) => r.isUnvisitedNew)
        .map((r) => r.id)
    );
    for (const ex of exits) {
      const targetId = MaximalPack.resolveRoomId(ex.resolvedTarget || ex.targetRoom);
      const isNewDest = Boolean(ex.unlocked && newRoomIds.has(targetId));
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `maximal-exit-btn${ex.unlocked ? '' : ' is-locked'}${isNewDest ? ' is-new-room-exit' : ''}`;
      btn.textContent = !ex.unlocked ? `🔒 ${ex.label}` : isNewDest ? `★ NEW! ${ex.label}` : ex.label;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!ex.unlocked) {
          AudioFX.playErrorBuzz();
          showDialogue(ex.lockHint || `Not open yet — solve the nearby puzzle first (${ex.label}).`);
          return;
        }
        AudioFX.playDoorTransition();
        transitionToRoom(ex.resolvedTarget || ex.targetRoom, null);
      });
      dom.maximalExits.appendChild(btn);
    }
  }

  async function loadRoom(rawRoomId) {
    await MaximalPack.ready;
    const roomId = MaximalPack.resolveRoomId(rawRoomId);
    const isMaximal = MaximalPack.isMaximalRoom(roomId);
    const dataPath = `data/${roomId}.json`;
    try {
      let data = null;
      if (isMaximal) {
        data = MaximalPack.buildRoomData(roomId, state.game);
        if (!data) throw new Error(`Maximal room '${roomId}' not found in data/maximal/rooms.json`);
      } else {
        data = state.roomDataCache[roomId];
        if (!data) {
          const res = await fetch(dataPath, { cache: 'no-store' });
          if (!res.ok) {
            throw new Error(`HTTP ${res.status} loading ${dataPath}`);
          }
          data = await res.json();
          state.roomDataCache[roomId] = data;
        }
      }

      // Track room discovery & Act transitions cleanly across ALL 15 rooms
      let flagChanged = false;
      let triggerActCardNum = null;
      if (!Array.isArray(state.game.discoveredRooms)) state.game.discoveredRooms = ['room1'];
      if (!state.game.discoveredRooms.includes(roomId)) {
        state.game.discoveredRooms.push(roomId);
        flagChanged = true;
      }
      if (data.onEnterFlag && !state.game[data.onEnterFlag]) {
        state.game[data.onEnterFlag] = true;
        flagChanged = true;
      }
      if (roomId === 'porthole_bunk' && !state.game.bunkDiscovered) {
        state.game.bunkDiscovered = true;
        flagChanged = true;
      }
      if (['garage', 'steamy_bathroom', 'poolroom_annex', 'garden_shed'].includes(roomId)) {
        if (!state.game.rumorWallUnlocked) {
          state.game.rumorWallUnlocked = true;
          flagChanged = true;
        }
        if ((state.game.currentAct || 1) < 2) {
          state.game.currentAct = 2;
          flagChanged = true;
          triggerActCardNum = 2;
        }
      }
      if (['dm_war_room', 'storm_engine_attic'].includes(roomId) && (state.game.currentAct || 1) < 3) {
        state.game.currentAct = 3;
        flagChanged = true;
        triggerActCardNum = 3;
      }
      if (flagChanged) savePersistedState();

      state.currentRoomId = roomId;
      state.roomData = data;
      state.hoveredHotspot = null;
      state.debug.selectedId = data.hotspots[0]?.id || null;
      state.debug.undoStack = [];
      dismissDialogue();
      closeConversation();
      hideTouchPopover();

      dom.stageViewport.classList.toggle('is-widescreen-16x9', Boolean(data.isWidescreen16x9));
      document.body.classList.toggle('is-widescreen-16x9', Boolean(data.isWidescreen16x9));
      dom.roomBg.src = data.background;
      dom.roomBg.alt = data.title || roomId;
      if (typeof dom.roomBg.decode === 'function') {
        await dom.roomBg.decode().catch(() => {});
      }

      if (data.viewBox) {
        dom.hotspotSvg.setAttribute('viewBox', data.viewBox);
      }

      renderHotspots();
      renderMaximalExits(data);
      renderInventory();
      updateStageVisuals();
      updateSentenceLine();
      AudioFX.setRoomAmbience(roomId);
      if (MaximalPack.Ticker) MaximalPack.Ticker.refresh();
      if (triggerActCardNum) {
        showActTitleCard(triggerActCardNum);
      }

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
      if (
        hotspot.id === 'study_field_recorder' &&
        (state.game.fieldRecorderOwned || (state.game.pickedUpItems || []).includes('field_recorder'))
      ) {
        continue;
      }
      const color = DEBUG_COLORS[originalIndex % DEBUG_COLORS.length];
      const poly = document.createElementNS(SVG_NS, 'polygon');
      poly.setAttribute('points', hotspot.points);
      poly.dataset.hotspotId = hotspot.id;
      poly.classList.add('hotspot-poly');
      if (getBunkKeepsakeTag(hotspot)) {
        poly.classList.add('is-bunk-keepsake');
      }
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

    dom.dbgRoomBtns.forEach((btn) => {
      btn.addEventListener('click', () => loadRoom(btn.dataset.dbgRoom));
    });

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

    dom.dbgRoomBtns.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.dbgRoom === state.currentRoomId);
    });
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

      // Step 2: Drag-and-drop inventory combining alongside click-to-combine
      slotEl.addEventListener('dragstart', (e) => {
        const itemId = slotEl.dataset.itemId;
        if (!itemId) {
          e.preventDefault();
          return;
        }
        e.dataTransfer.setData('text/plain', itemId);
        e.dataTransfer.effectAllowed = 'move';
      });

      slotEl.addEventListener('dragover', (e) => {
        if (!slotEl.dataset.itemId) return;
        e.preventDefault();
        slotEl.classList.add('is-drag-over');
      });

      slotEl.addEventListener('dragleave', () => {
        slotEl.classList.remove('is-drag-over');
      });

      slotEl.addEventListener('drop', (e) => {
        e.preventDefault();
        slotEl.classList.remove('is-drag-over');
        const fromId = e.dataTransfer.getData('text/plain');
        const toId = slotEl.dataset.itemId;
        if (fromId && toId && fromId !== toId) {
          combineInventoryItems(fromId, toId);
        }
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

    // Rotary Phone Modal events (auto-dials 3-digit 411/361/204/897 AND 4-digit Study codes!)
    const AUTO_3_DIGIT = new Set(['411', '361', '204', '897']);
    dom.modalPhone.querySelectorAll('button[data-digit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const digit = btn.dataset.digit;
        AudioFX.playDialBeep(digit);
        if (state.phoneDigits.length >= 4 || AUTO_3_DIGIT.has(state.phoneDigits)) {
          state.phoneDigits = '';
        }
        state.phoneDigits += digit;
        renderPhoneDisplay();
        if (AUTO_3_DIGIT.has(state.phoneDigits) || state.phoneDigits.length === 4) {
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

    if (dom.phone411Quick) {
      dom.phone411Quick.addEventListener('click', () => {
        state.phoneDigits = '411';
        renderPhoneDisplay();
        dialPhoneNumber('411');
      });
    }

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
    if (dom.btnRecorder) {
      dom.btnRecorder.addEventListener('click', () => {
        if (window.MaximalWidgets) {
          AudioFX.playCassetteClunk();
          window.MaximalWidgets.openRecorderModal();
        }
      });
    }

    if (dom.synthRecBtn) {
      dom.synthRecBtn.addEventListener('click', () => {
        if (window.MaximalWidgets) {
          AudioFX.playTapeSample(false, true);
          window.MaximalWidgets.recordStem('study_ceg_chord', 'STUDY SYNTH: C-E-G RESONANCE');
          dom.synthStatus.textContent = '● C-E-G RECORDED TO CASSETTE!';
          dom.synthStatus.classList.add('is-success');
        }
      });
    }

    if (dom.synthToConsoleBtn) {
      dom.synthToConsoleBtn.addEventListener('click', () => {
        closeModal(true);
        AudioFX.playDoorTransition();
        transitionToRoom('study_console', null);
      });
    }

    if (dom.btnConsole) {
      dom.btnConsole.addEventListener('click', () => {
        AudioFX.playDoorTransition();
        if (state.currentRoomId === 'study_console') {
          transitionToRoom('room1', null);
        } else {
          transitionToRoom('study_console', null);
        }
      });
    }

    if (dom.btnBunk) {
      dom.btnBunk.addEventListener('click', () => {
        AudioFX.playDoorTransition();
        if (state.currentRoomId === 'porthole_bunk') {
          transitionToRoom('room1', null);
        } else {
          transitionToRoom('porthole_bunk', null);
        }
      });
    }

    dom.btnMap.addEventListener('click', () => {
      AudioFX.playClick();
      openHouseMapModal();
    });

    dom.btnNotes.addEventListener('click', () => {
      AudioFX.playClick();
      openNotesModal();
    });

    dom.notesGoLiveBtn.addEventListener('click', () => {
      openEndingModal();
    });

    dom.endingExploreBtn.addEventListener('click', () => {
      closeModal();
      showToast('Sandbox mode — explore all 5 rooms freely!');
    });

    dom.endingReplayBtn.addEventListener('click', () => {
      dom.btnReset.click();
    });

    // Dumbwaiter Modal events
    dom.dwSummonBtn.addEventListener('click', () => {
      AudioFX.playPulleyCreak();
      state.game.dumbwaiter.currentFloor = state.currentRoomId;
      savePersistedState();
      const tripped = checkDumbwaiterBadgerWeight();
      renderDumbwaiterModal(
        tripped
          ? 'CREEEAK—CLUNK! The Taxidermy Badger arrived at the Solarium and weighed down the upper pulley—Living Room relay cleared!'
          : 'CREEEAK... The wooden dumbwaiter carriage rattled up to your floor!'
      );
    });

    dom.dwFloorBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const dest = btn.dataset.dwSend;
        if (!dest || dest === state.game.dumbwaiter.currentFloor) return;
        AudioFX.playPulleyCreak();
        state.game.dumbwaiter.currentFloor = dest;
        savePersistedState();
        const tripped = checkDumbwaiterBadgerWeight();
        renderDumbwaiterModal(
          tripped
            ? 'CREEEAK—CLUNK! Sent the Taxidermy Badger up to the Solarium! Distant pulley locked in—Living Room transformer relay is now CLEAR!'
            : `Sent the dumbwaiter carriage to ${FLOOR_LABELS[dest] || dest}.`
        );
      });
    });

    // Model Train Transformer Modal events
    dom.xfmSlider.addEventListener('input', () => {
      renderTransformerModal();
    });

    dom.xfmApplyBtn.addEventListener('click', () => {
      applyTransformerVoltage();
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
      if (window.MaximalWidgets && window.MaximalWidgets.isChillActive()) {
        window.MaximalWidgets.exitChillMode();
      }
      AudioFX.stopPodMusic();
      AudioFX.setBlueSkyBirds(false);
      AudioFX.stopAllMixerStems();
      state.game = createDefaultGameState();
      state.lookCounts = {};
      state.gagCounts = {};
      state.lastRungStage = -1;
      state.convo.asked = {};
      state.ledBurstActive = false;
      try {
        window.localStorage.removeItem(STORAGE_KEY);
        window.localStorage.removeItem(LEGACY_STORAGE_KEY);
      } catch {
        // ignore
      }
      setActiveVerb('look');
      dismissDialogue();
      loadRoom('room1').then(() => {
        showActTitleCard(1, true);
      });
      showToast('New Game — all saved progress cleared!');
    });

    // Keyboard Shortcuts + Secret IDDQD / Ctrl+Shift+D Dev Drawer
    let cheatBuf = '';
    window.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        if (state.openModal === 'dev') closeModal();
        else openDevModal();
        return;
      }

      if (e.key === 'Escape' && window.MaximalWidgets && window.MaximalWidgets.isChillActive()) {
        e.preventDefault();
        window.MaximalWidgets.exitChillMode();
        return;
      }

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

      if (!e.ctrlKey && !e.metaKey && !e.altKey && /^[a-z]$/i.test(e.key) && !state.openModal) {
        cheatBuf = (cheatBuf + e.key.toLowerCase()).slice(-5);
        if (cheatBuf === 'iddqd') {
          cheatBuf = '';
          AudioFX.playShadesDing();
          openDevModal();
          return;
        }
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
          if (state.phoneDigits.length >= 4 || ['411', '361', '204', '897'].includes(state.phoneDigits)) {
            state.phoneDigits = '';
          }
          state.phoneDigits += e.key;
          renderPhoneDisplay();
          if (['411', '361', '204', '897'].includes(state.phoneDigits) || state.phoneDigits.length === 4) {
            dialPhoneNumber(state.phoneDigits);
          }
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
        if (dom.actCardOverlay && !dom.actCardOverlay.classList.contains('hidden')) {
          e.preventDefault();
          dismissActTitleCard();
        } else if (state.dialogue.isOpen) {
          e.preventDefault();
          advanceOrDismissDialogue();
        } else {
          hideTouchPopover();
        }
      }
    });

    if (dom.actCardOverlay) {
      dom.actCardOverlay.addEventListener('click', dismissActTitleCard);
    }
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */

  function init() {
    AudioFX.setEnabled(state.sfxEnabled);
    bindEvents();
    initDebugMode();
    if (MaximalPack.Ticker) {
      MaximalPack.Ticker.init({
        getGameState: () => state.game,
        getActiveRoom: () => state.currentRoomId,
        onBlip: (isAlert) => AudioFX.playTickerBlip(isAlert),
      });
    }
    if (window.MaximalWidgets) {
      window.MaximalWidgets.init({
        getGame: () => state.game,
        getCurrentRoomId: () => state.currentRoomId,
        getSelectedItemId: () => state.selectedItemId,
        getHoveredHotspot: () => state.hoveredHotspot,
        hasItem,
        addItem,
        removeItem,
        save: savePersistedState,
        openModal,
        closeModal,
        dismissDialogue,
        showToast,
        showDialogue,
        updateVisuals: updateStageVisuals,
        reloadRoom: () => loadRoom(state.currentRoomId),
        audio: AudioFX,
        openEndingWithCustomLead: (customLead) => {
          if (dom.endingLead) {
            dom.endingLead.textContent =
              customLead ||
              'SIGNAL LOCKED PAST THE KUIPER BELT! Your pirate broadcast finally blew clean past Mrs. Henderson’s baby monitor, punched out of the stratosphere, and hit deep orbit—where the aliens have officially archived the Voyager Golden Record in favor of Lost Astronaut Radio 89.7 MHz.';
          }
          openEndingModal();
        },
      });
    }
    if (state.game.blueSkySabotage) {
      AudioFX.setBlueSkyBirds(true);
    }
    renderInventory();

    const validSavedRooms = [
      'room1',
      'room2',
      'living-room',
      'kitchen',
      'solarium',
      'basement',
      ...MaximalPack.MAXIMAL_ROOM_IDS,
    ];
    const requestedRoom = params.get('room');
    const startRoom =
      state.debug.enabled && validSavedRooms.includes(requestedRoom)
        ? requestedRoom
        : !state.debug.enabled &&
            validSavedRooms.includes(state.game.room) &&
            (state.game.room !== 'room2' || state.game.bookshelfUnlocked)
          ? state.game.room
          : 'room1';
    loadRoom(startRoom).then(() => {
      if (
        !state.debug.enabled &&
        startRoom === 'room1' &&
        !state.game.hallwayUnlocked &&
        !state.game.act1LocksCleared &&
        !(state.game.shownActCards || []).includes(1)
      ) {
        showActTitleCard(1);
      }
    });
  }

  init();
})();
