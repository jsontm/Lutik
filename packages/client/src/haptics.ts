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
