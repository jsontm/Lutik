/**
 * Mobile Virtual Keyboard & Viewport Inset Controller
 *
 * Capacitor iOS configures `scrollEnabled: false` so the game canvas never rubber-bands.
 * Without a `--keyboard-inset` bridge, opening the iOS software keyboard covers `#hud-chat-input`,
 * auth fields, and modal text inputs. This controller listens to both `window.visualViewport`
 * and optional native Capacitor Keyboard plugin events to expose `--keyboard-inset` in CSS
 * and keep focused text inputs comfortably visible above the keyboard.
 */

const MIN_KEYBOARD_HEIGHT_PX = 80;

export function computeKeyboardInsetPx(
  layoutHeight: number,
  visualHeight: number,
  visualOffsetTop = 0
): number {
  if (
    !Number.isFinite(layoutHeight) ||
    !Number.isFinite(visualHeight) ||
    layoutHeight <= 0 ||
    visualHeight <= 0
  ) {
    return 0;
  }
  const safeOffset = Number.isFinite(visualOffsetTop) ? Math.max(0, visualOffsetTop) : 0;
  const rawInset = Math.round(layoutHeight - visualHeight - safeOffset);
  return rawInset >= MIN_KEYBOARD_HEIGHT_PX ? Math.min(rawInset, Math.round(layoutHeight * 0.72)) : 0;
}

function isTextInputElement(el: Element | null): el is HTMLInputElement | HTMLTextAreaElement {
  if (!el) return false;
  if (el.tagName === 'TEXTAREA') return true;
  if (el.tagName !== 'INPUT') return false;
  const type = ((el as HTMLInputElement).type || 'text').toLowerCase();
  return !['checkbox', 'radio', 'range', 'button', 'submit', 'reset', 'file', 'color'].includes(type);
}

export function initMobileViewportController(): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {};
  }

  let nativeKeyboardHeight = 0;
  let lastInsetPx = -1;
  let scrollTimer: ReturnType<typeof setTimeout> | null = null;

  const applyInset = (insetPx: number) => {
    const safe = Math.max(0, Math.round(insetPx));
    if (safe === lastInsetPx) return;
    lastInsetPx = safe;
    document.documentElement.style.setProperty('--keyboard-inset', `${safe}px`);
    document.body.classList.toggle('keyboard-open', safe > 0);
    if (safe > 0) {
      ensureFocusedInputVisible();
    }
  };

  const syncFromVisualViewport = () => {
    const vv = window.visualViewport;
    const vvInset = vv
      ? computeKeyboardInsetPx(window.innerHeight, vv.height, vv.offsetTop)
      : 0;
    applyInset(Math.max(nativeKeyboardHeight, vvInset));
  };

  const ensureFocusedInputVisible = () => {
    const active = document.activeElement;
    if (!isTextInputElement(active)) return;
    if (scrollTimer !== null) clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      scrollTimer = null;
      const cur = document.activeElement;
      if (!isTextInputElement(cur)) return;
      // Only scroll inputs inside scrollable sheets/cards/modals (HUD chat is lifted directly via CSS)
      if (cur.closest('.auth-card, .modal-sheet, .rpg-window-scroll, .rpg-window-body')) {
        try {
          cur.scrollIntoView({ block: 'center', behavior: 'smooth' });
        } catch {
          try {
            cur.scrollIntoView();
          } catch {
            // Ignore in headless environments
          }
        }
      }
    }, 90);
  };

  const onFocusIn = (ev: FocusEvent) => {
    if (isTextInputElement(ev.target as Element | null)) {
      syncFromVisualViewport();
      ensureFocusedInputVisible();
    }
  };

  const onFocusOut = () => {
    setTimeout(() => {
      if (!isTextInputElement(document.activeElement)) {
        nativeKeyboardHeight = 0;
        syncFromVisualViewport();
      }
    }, 120);
  };

  document.documentElement.style.setProperty('--keyboard-inset', '0px');
  window.visualViewport?.addEventListener('resize', syncFromVisualViewport);
  window.visualViewport?.addEventListener('scroll', syncFromVisualViewport);
  window.addEventListener('resize', syncFromVisualViewport);
  document.addEventListener('focusin', onFocusIn);
  document.addEventListener('focusout', onFocusOut);

  // Optional native Capacitor Keyboard plugin bridge (automatically activates when @capacitor/keyboard is installed)
  const capHandles: Array<{ remove: () => Promise<void> | void }> = [];
  const capKeyboard = (
    window as unknown as {
      Capacitor?: {
        Plugins?: {
          Keyboard?: {
            addListener?: (
              event: string,
              cb: (info?: { keyboardHeight?: number }) => void
            ) => Promise<{ remove: () => Promise<void> }> | { remove: () => void };
          };
        };
      };
    }
  ).Capacitor?.Plugins?.Keyboard;

  if (capKeyboard?.addListener) {
    const bindCap = (event: string, cb: (info?: { keyboardHeight?: number }) => void) => {
      try {
        const res = capKeyboard.addListener?.(event, cb);
        if (res && typeof (res as Promise<unknown>).then === 'function') {
          void (res as Promise<{ remove: () => Promise<void> }>)
            .then((h) => capHandles.push(h))
            .catch(() => undefined);
        } else if (res && typeof (res as { remove?: unknown }).remove === 'function') {
          capHandles.push(res as { remove: () => void });
        }
      } catch {
        // Ignore if native plugin is absent
      }
    };
    const onShow = (info?: { keyboardHeight?: number }) => {
      const h = typeof info?.keyboardHeight === 'number' && Number.isFinite(info.keyboardHeight) ? info.keyboardHeight : 0;
      nativeKeyboardHeight = h >= MIN_KEYBOARD_HEIGHT_PX ? Math.round(h) : 0;
      syncFromVisualViewport();
    };
    const onHide = () => {
      nativeKeyboardHeight = 0;
      syncFromVisualViewport();
    };
    bindCap('keyboardWillShow', onShow);
    bindCap('keyboardDidShow', onShow);
    bindCap('keyboardWillHide', onHide);
    bindCap('keyboardDidHide', onHide);
  }

  return () => {
    if (scrollTimer !== null) clearTimeout(scrollTimer);
    window.visualViewport?.removeEventListener('resize', syncFromVisualViewport);
    window.visualViewport?.removeEventListener('scroll', syncFromVisualViewport);
    window.removeEventListener('resize', syncFromVisualViewport);
    document.removeEventListener('focusin', onFocusIn);
    document.removeEventListener('focusout', onFocusOut);
    for (const h of capHandles) {
      try {
        void h.remove();
      } catch {
        // Ignore
      }
    }
  };
}
