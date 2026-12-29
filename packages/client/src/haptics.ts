import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { StatusBar, Style } from '@capacitor/status-bar';

export async function initNativeChrome(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await StatusBar.setStyle({ style: Style.Dark });
  } catch {
    // Ignore on platforms where StatusBar plugin is unavailable
  }
}

export function hapticTap(heavy = false): void {
  if (!Capacitor.isNativePlatform()) return;
  void Haptics.impact({ style: heavy ? ImpactStyle.Medium : ImpactStyle.Light }).catch(() => undefined);
}

export function hapticNotify(success: boolean): void {
  if (!Capacitor.isNativePlatform()) return;
  void Haptics.notification({
    type: success ? NotificationType.Success : NotificationType.Warning
  }).catch(() => undefined);
}

/**
 * Bridges web `visibilitychange` + native Capacitor `App.appStateChange` into a single
 * deduplicated background/foreground lifecycle hook for audio, input release, memory trim,
 * and immediate WebSocket reconnect checks.
 */
export function bindNativeAppLifecycle(handlers: {
  onBackground: () => void;
  onForeground: () => void;
}): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {};
  }

  let isBackgrounded = document.visibilityState === 'hidden';
  const emitState = (active: boolean) => {
    if (active && isBackgrounded) {
      isBackgrounded = false;
      handlers.onForeground();
    } else if (!active && !isBackgrounded) {
      isBackgrounded = true;
      handlers.onBackground();
    }
  };

  const onVisibilityChange = () => {
    emitState(document.visibilityState !== 'hidden');
  };
  const onPageHide = () => emitState(false);
  const onPageShow = () => emitState(true);

  document.addEventListener('visibilitychange', onVisibilityChange);
  window.addEventListener('pagehide', onPageHide);
  window.addEventListener('pageshow', onPageShow);

  const capHandles: Array<{ remove: () => Promise<void> | void }> = [];
  const capApp = (
    window as unknown as {
      Capacitor?: {
        Plugins?: {
          App?: {
            addListener?: (
              event: string,
              cb: (state: { isActive: boolean }) => void
            ) => Promise<{ remove: () => Promise<void> }> | { remove: () => void };
          };
        };
      };
    }
  ).Capacitor?.Plugins?.App;

  if (capApp?.addListener) {
    try {
      const res = capApp.addListener('appStateChange', (state) => {
        emitState(Boolean(state?.isActive));
      });
      if (res && typeof (res as Promise<unknown>).then === 'function') {
        void (res as Promise<{ remove: () => Promise<void> }>)
          .then((h) => capHandles.push(h))
          .catch(() => undefined);
      } else if (res && typeof (res as { remove?: unknown }).remove === 'function') {
        capHandles.push(res as { remove: () => void });
      }
    } catch {
      // Ignore if native App plugin is not installed
    }
  }

  return () => {
    document.removeEventListener('visibilitychange', onVisibilityChange);
    window.removeEventListener('pagehide', onPageHide);
    window.removeEventListener('pageshow', onPageShow);
    for (const h of capHandles) {
      try {
        void h.remove();
      } catch {
        // Ignore
      }
    }
  };
}
