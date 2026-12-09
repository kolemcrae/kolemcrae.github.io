/**
 * SIGNAL RUNNER — Embeddable Mount Controller
 * Exports mountGame(container, options?) with full lifecycle cleanup.
 */

import {
  WORLD_W,
  WORLD_H,
  FIXED_DT,
  MAX_FRAME_DT,
  STATES,
  createEngine,
} from './engine.js';
import { createAudio } from './audio.js';
import { createRenderer, MUTE_BTN_RECT, PHASE_BTN_RECT } from './renderer.js';

const SCROLL_KEYS = new Set([
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Space',
  ' ',
]);

function hitRect(pt, rect) {
  return (
    pt.x >= rect.x &&
    pt.x <= rect.x + rect.w &&
    pt.y >= rect.y &&
    pt.y <= rect.y + rect.h
  );
}

/**
 * Mounts SIGNAL RUNNER cleanly inside any DOM container.
 * Never depends on external stylesheets or window layout assumptions.
 *
 * @param {HTMLElement} container
 * @param {{ autoFocus?: boolean, konamiBonus?: boolean, onEvent?: (type: string, payload: any) => void }} [options]
 */
export function mountGame(container, options = {}) {
  if (!(container instanceof HTMLElement)) {
    throw new Error('mountGame(container) requires a valid HTMLElement.');
  }

  const { autoFocus = true, konamiBonus = false, onEvent } = options;

  const wrapper = document.createElement('div');
  wrapper.tabIndex = 0;
  wrapper.setAttribute('role', 'application');
  wrapper.setAttribute('aria-label', 'Signal Runner retro arcade mini-game');
  Object.assign(wrapper.style, {
    position: 'relative',
    width: '100%',
    height: '100%',
    minHeight: '180px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#070b18',
    overflow: 'hidden',
    outline: 'none',
    userSelect: 'none',
    WebkitUserSelect: 'none',
    touchAction: 'none',
  });

  const canvas = document.createElement('canvas');
  Object.assign(canvas.style, {
    display: 'block',
    imageRendering: 'pixelated',
    backgroundColor: '#070b18',
    cursor: 'crosshair',
  });
  canvas.style.setProperty('image-rendering', 'crisp-edges');
  canvas.style.setProperty('image-rendering', 'pixelated');

  wrapper.appendChild(canvas);
  container.appendChild(wrapper);

  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) {
    wrapper.remove();
    throw new Error('Unable to acquire 2D canvas context.');
  }

  const audio = createAudio();
  const renderer = createRenderer();

  const engine = createEngine(
    (type, payload) => {
      if (type === 'pickup') {
        audio.playPickup(payload?.multiplier || 1);
      } else if (type === 'graze') {
        audio.playGraze();
      } else if (type === 'boost') {
        audio.playBoost();
      } else if (type === 'shieldUp') {
        audio.playShieldUp();
      } else if (type === 'shieldBreak') {
        audio.playShieldBreak();
      } else if (type === 'warning') {
        audio.playWarning();
      } else if (type === 'stageClear') {
        audio.playStageClear();
      } else if (type === 'crash') {
        audio.playCrash();
      }

      if (typeof onEvent === 'function') {
        onEvent(type, payload);
      }
    },
    { konamiBonus }
  );

  let mounted = true;
  let rafId = 0;
  let lastTimestamp = 0;
  let accumulator = 0;
  let scale = 1;
  let dpr = 1;
  let isFocused = false;
  let lastTapTime = 0;
  let steerPointerId = null;

  let showTouchControls = Boolean(
    window.matchMedia?.('(pointer: coarse)')?.matches ||
      navigator.maxTouchPoints > 0
  );

  let fpsFrames = 0;
  let fpsTimer = 0;

  function resizeCanvas() {
    if (!mounted) return;
    const rect = wrapper.getBoundingClientRect();
    const availW = Math.max(160, rect.width || container.clientWidth || WORLD_W);
    const availH = Math.max(90, rect.height || container.clientHeight || WORLD_H);

    const fitScale = Math.min(availW / WORLD_W, availH / WORLD_H);
    const cssW = Math.max(160, Math.floor(WORLD_W * fitScale));
    const cssH = Math.max(90, Math.floor(WORLD_H * fitScale));

    dpr = Math.min(window.devicePixelRatio || 1, 3);
    const targetW = Math.round(cssW * dpr);
    const targetH = Math.round(cssH * dpr);

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    canvas.style.width = `${cssW}px`;
    canvas.style.height = `${cssH}px`;
    scale = targetW / WORLD_W;
  }

  function clientToWorld(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const nx = (clientX - rect.left) / Math.max(1, rect.width);
    const ny = (clientY - rect.top) / Math.max(1, rect.height);
    return {
      x: nx * WORLD_W,
      y: ny * WORLD_H,
    };
  }

  function isGameFocused() {
    return (
      isFocused ||
      document.activeElement === wrapper ||
      wrapper.contains(document.activeElement)
    );
  }

  function handleKeyDown(e) {
    if (!isGameFocused()) return;

    audio.unlock();

    if (SCROLL_KEYS.has(e.code) || SCROLL_KEYS.has(e.key)) {
      e.preventDefault();
    }

    switch (e.code) {
      case 'ArrowUp':
      case 'KeyW':
        engine.state.input.up = true;
        break;
      case 'ArrowDown':
      case 'KeyS':
        engine.state.input.down = true;
        break;
      case 'ArrowLeft':
      case 'KeyA':
        engine.state.input.left = true;
        break;
      case 'ArrowRight':
      case 'KeyD':
        engine.state.input.right = true;
        break;
      case 'Space':
      case 'ShiftLeft':
      case 'ShiftRight':
        if (!e.repeat) {
          engine.triggerBoost();
        }
        break;
      case 'KeyR':
        if (
          !e.repeat &&
          (engine.state.mode === STATES.GAME_OVER ||
            engine.state.mode === STATES.PLAYING ||
            engine.state.mode === STATES.PAUSED)
        ) {
          engine.startRun();
        }
        break;
      case 'Enter':
        if (
          !e.repeat &&
          (engine.state.mode === STATES.TITLE || engine.state.mode === STATES.GAME_OVER)
        ) {
          engine.startRun();
        }
        break;
      case 'KeyP':
        if (!e.repeat) {
          engine.togglePause();
        }
        break;
      case 'KeyM':
        if (!e.repeat) {
          audio.toggleMute();
        }
        break;
      default:
        break;
    }
  }

  function handleKeyUp(e) {
    switch (e.code) {
      case 'ArrowUp':
      case 'KeyW':
        engine.state.input.up = false;
        break;
      case 'ArrowDown':
      case 'KeyS':
        engine.state.input.down = false;
        break;
      case 'ArrowLeft':
      case 'KeyA':
        engine.state.input.left = false;
        break;
      case 'ArrowRight':
      case 'KeyD':
        engine.state.input.right = false;
        break;
      default:
        break;
    }
  }

  function handlePointerDown(e) {
    wrapper.focus({ preventScroll: true });
    isFocused = true;
    audio.unlock();

    if (e.pointerType === 'touch') {
      showTouchControls = true;
    }

    const pt = clientToWorld(e.clientX, e.clientY);

    // HUD mute button hit
    if (hitRect(pt, MUTE_BTN_RECT)) {
      audio.toggleMute();
      return;
    }

    // Mobile on-canvas [PHASE] pill hit (supports multi-touch while steering!)
    if (
      showTouchControls &&
      engine.state.mode === STATES.PLAYING &&
      hitRect(pt, PHASE_BTN_RECT)
    ) {
      engine.triggerBoost();
      return;
    }

    if (engine.state.mode === STATES.TITLE || engine.state.mode === STATES.GAME_OVER) {
      engine.startRun();
      return;
    }
    if (engine.state.mode === STATES.PAUSED) {
      engine.resume();
      return;
    }

    if (e.button === 2) {
      engine.triggerBoost();
      return;
    }

    const now = performance.now();
    if (now - lastTapTime < 260) {
      engine.triggerBoost();
    }
    lastTapTime = now;

    steerPointerId = e.pointerId;
    engine.state.input.pointerActive = true;
    engine.state.input.pointerX = pt.x;
    engine.state.input.pointerY = pt.y;
    canvas.setPointerCapture?.(e.pointerId);
  }

  function handlePointerMove(e) {
    const pt = clientToWorld(e.clientX, e.clientY);
    const overButton =
      hitRect(pt, MUTE_BTN_RECT) ||
      (showTouchControls &&
        engine.state.mode === STATES.PLAYING &&
        hitRect(pt, PHASE_BTN_RECT));
    canvas.style.cursor = overButton ? 'pointer' : 'crosshair';

    if (!engine.state.input.pointerActive || e.pointerId !== steerPointerId) return;
    engine.state.input.pointerX = pt.x;
    engine.state.input.pointerY = pt.y;
  }

  function handlePointerUp(e) {
    if (e.pointerId === steerPointerId) {
      steerPointerId = null;
      engine.state.input.pointerActive = false;
    }
  }

  function handleContextMenu(e) {
    e.preventDefault();
  }

  function handleFocus() {
    isFocused = true;
  }

  function handleWrapperBlur() {
    isFocused = false;
    engine.clearDirectionalInputs();
  }

  function handleWindowBlur() {
    engine.pause();
  }

  function handleVisibilityChange() {
    if (document.hidden) {
      engine.pause();
    }
  }

  function frame(timestamp) {
    if (!mounted) return;

    if (lastTimestamp === 0) {
      lastTimestamp = timestamp;
    }

    const rawDt = Math.max(0, (timestamp - lastTimestamp) / 1000);
    const dt = Math.min(rawDt, MAX_FRAME_DT);
    lastTimestamp = timestamp;

    fpsFrames += 1;
    fpsTimer += rawDt;
    if (fpsTimer >= 0.5) {
      engine.state.fps = Math.round(fpsFrames / fpsTimer);
      fpsFrames = 0;
      fpsTimer = 0;
    }

    accumulator += dt;
    while (accumulator >= FIXED_DT) {
      engine.step(FIXED_DT);
      accumulator -= FIXED_DT;
    }

    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.imageSmoothingEnabled = false;
    renderer.render(ctx, engine.state, audio.isMuted(), showTouchControls);

    rafId = window.requestAnimationFrame(frame);
  }

  const resizeObserver = new ResizeObserver(() => resizeCanvas());
  resizeObserver.observe(wrapper);

  window.addEventListener('resize', resizeCanvas);
  window.addEventListener('keydown', handleKeyDown, { passive: false });
  window.addEventListener('keyup', handleKeyUp);
  window.addEventListener('blur', handleWindowBlur);
  document.addEventListener('visibilitychange', handleVisibilityChange);

  wrapper.addEventListener('focus', handleFocus);
  wrapper.addEventListener('blur', handleWrapperBlur);
  canvas.addEventListener('pointerdown', handlePointerDown);
  canvas.addEventListener('pointermove', handlePointerMove);
  canvas.addEventListener('pointerup', handlePointerUp);
  canvas.addEventListener('pointercancel', handlePointerUp);
  canvas.addEventListener('contextmenu', handleContextMenu);

  resizeCanvas();
  if (autoFocus) {
    wrapper.focus({ preventScroll: true });
    isFocused = true;
  }
  rafId = window.requestAnimationFrame(frame);

  return {
    unmount() {
      if (!mounted) return;
      mounted = false;
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      audio.dispose();

      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleWindowBlur);
      document.removeEventListener('visibilitychange', handleVisibilityChange);

      wrapper.removeEventListener('focus', handleFocus);
      wrapper.removeEventListener('blur', handleWrapperBlur);
      canvas.removeEventListener('pointerdown', handlePointerDown);
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerup', handlePointerUp);
      canvas.removeEventListener('pointercancel', handlePointerUp);
      canvas.removeEventListener('contextmenu', handleContextMenu);

      wrapper.remove();
    },
    pause() {
      engine.pause();
    },
    resume() {
      engine.resume();
    },
    focus() {
      wrapper.focus({ preventScroll: true });
      isFocused = true;
    },
    toggleMute() {
      return audio.toggleMute();
    },
    getState() {
      return engine.state.mode;
    },
  };
}
