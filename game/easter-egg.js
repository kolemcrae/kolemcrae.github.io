/**
 * SIGNAL RUNNER — Hidden Easter Egg Launcher for kolemcrae.com
 * Trigger 1: Click (or Enter/Space) the Hero Rocket Ship.
 * Trigger 2: Type the Konami Code (↑↑↓↓←→←→BA) anywhere on the homepage
 *            for a free starting Energy Shield!
 */

import { mountGame } from './index.js';

const TRIGGER_ID = 'hero-rocket-trigger';
const MODAL_ID = 'signal-runner-modal';

const KONAMI_SEQ = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'KeyB',
  'KeyA',
];

function initEasterEgg() {
  const trigger = document.getElementById(TRIGGER_ID);
  if (!trigger) return;

  let isOpen = false;
  let gameHandle = null;
  let modalEl = null;
  let previousOverflow = '';
  let konamiPos = 0;

  function closeModal() {
    if (!isOpen) return;
    isOpen = false;

    window.removeEventListener('keydown', handleModalKeyDown, true);

    if (gameHandle) {
      gameHandle.unmount();
      gameHandle = null;
    }

    if (modalEl) {
      modalEl.remove();
      modalEl = null;
    }

    document.body.style.overflow = previousOverflow;
    trigger.focus?.({ preventScroll: true });
  }

  function handleModalKeyDown(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      closeModal();
    }
  }

  function openModal({ konamiBonus = false } = {}) {
    if (isOpen) return;
    isOpen = true;
    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const overlay = document.createElement('div');
    overlay.id = MODAL_ID;
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Signal Runner retro arcade mini-game');
    Object.assign(overlay.style, {
      position: 'fixed',
      inset: '0',
      zIndex: '9999',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '16px',
      backgroundColor: 'rgba(5, 8, 20, 0.84)',
      backdropFilter: 'blur(8px)',
      WebkitBackdropFilter: 'blur(8px)',
    });

    const cabinet = document.createElement('div');
    Object.assign(cabinet.style, {
      width: 'min(920px, 100%)',
      maxHeight: '92vh',
      display: 'flex',
      flexDirection: 'column',
      backgroundColor: '#080e22',
      border: konamiBonus
        ? '1px solid rgba(74, 222, 128, 0.58)'
        : '1px solid rgba(56, 189, 248, 0.42)',
      borderRadius: '12px',
      boxShadow: konamiBonus
        ? '0 24px 64px rgba(0, 0, 0, 0.78), 0 0 36px rgba(74, 222, 128, 0.22)'
        : '0 24px 64px rgba(0, 0, 0, 0.78), 0 0 32px rgba(249, 115, 22, 0.16)',
      overflow: 'hidden',
    });

    const header = document.createElement('div');
    Object.assign(header.style, {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '12px',
      padding: '9px 14px',
      backgroundColor: '#050814',
      borderBottom: '1px solid rgba(56, 189, 248, 0.22)',
      fontFamily:
        'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
      fontSize: '12px',
      color: '#cbd5e1',
    });

    const titleWrap = document.createElement('div');
    Object.assign(titleWrap.style, {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      minWidth: '0',
    });

    const led = document.createElement('span');
    Object.assign(led.style, {
      width: '8px',
      height: '8px',
      borderRadius: '50%',
      backgroundColor: konamiBonus ? '#4ade80' : '#f97316',
      boxShadow: konamiBonus
        ? '0 0 8px rgba(74, 222, 128, 0.95)'
        : '0 0 8px rgba(249, 115, 22, 0.9)',
      flexShrink: '0',
    });

    const label = document.createElement('span');
    label.textContent = konamiBonus
      ? 'SIGNAL_RUNNER // KONAMI OVERRIDE (+1 SHIELD)'
      : 'SIGNAL_RUNNER // HIDDEN TELEMETRY ARCADE';
    Object.assign(label.style, {
      color: konamiBonus ? '#86efac' : '#fed7aa',
      fontWeight: '700',
      letterSpacing: '0.06em',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
    });

    titleWrap.append(led, label);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.textContent = 'ESC ×';
    closeBtn.setAttribute('aria-label', 'Close Signal Runner');
    Object.assign(closeBtn.style, {
      backgroundColor: 'rgba(244, 63, 94, 0.14)',
      color: '#fda4af',
      border: '1px solid rgba(244, 63, 94, 0.45)',
      borderRadius: '6px',
      padding: '3px 9px',
      fontFamily: 'inherit',
      fontSize: '11px',
      fontWeight: '700',
      letterSpacing: '0.06em',
      cursor: 'pointer',
      flexShrink: '0',
    });
    closeBtn.addEventListener('click', closeModal);

    header.append(titleWrap, closeBtn);

    const viewport = document.createElement('div');
    Object.assign(viewport.style, {
      width: '100%',
      aspectRatio: '16 / 9',
      maxHeight: 'calc(92vh - 76px)',
      backgroundColor: '#070b18',
      position: 'relative',
      overflow: 'hidden',
    });

    const footer = document.createElement('div');
    footer.textContent =
      'WASD / ARROWS: FLY  ·  SPACE: PHASE BOOST  ·  GRAZE FOR BONUS  ·  P: PAUSE  ·  R: RESTART  ·  M: MUTE';
    Object.assign(footer.style, {
      padding: '7px 14px',
      backgroundColor: '#050814',
      borderTop: '1px solid rgba(56, 189, 248, 0.16)',
      fontFamily:
        'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
      fontSize: '10.5px',
      color: '#8496ae',
      textAlign: 'center',
      letterSpacing: '0.04em',
    });

    cabinet.append(header, viewport, footer);
    overlay.appendChild(cabinet);

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        closeModal();
      }
    });

    document.body.appendChild(overlay);
    modalEl = overlay;
    window.addEventListener('keydown', handleModalKeyDown, true);

    gameHandle = mountGame(viewport, { autoFocus: true, konamiBonus });
  }

  // Trigger 1: Hero Rocket Ship
  trigger.addEventListener('click', (e) => {
    e.preventDefault();
    openModal({ konamiBonus: false });
  });

  trigger.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openModal({ konamiBonus: false });
    }
  });

  // Trigger 2: Konami Code anywhere on homepage
  window.addEventListener('keydown', (e) => {
    if (isOpen) return;
    const tag = e.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || e.target?.isContentEditable) {
      return;
    }

    if (e.code === KONAMI_SEQ[konamiPos]) {
      konamiPos += 1;
      if (konamiPos === KONAMI_SEQ.length) {
        konamiPos = 0;
        openModal({ konamiBonus: true });
      }
    } else {
      konamiPos = e.code === KONAMI_SEQ[0] ? 1 : 0;
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initEasterEgg, { once: true });
} else {
  initEasterEgg();
}
