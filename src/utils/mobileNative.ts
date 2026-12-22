import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';
import { App as CapApp } from '@capacitor/app';

export const isNativeApp = (): boolean => Capacitor.isNativePlatform();
export const getNativePlatform = (): 'ios' | 'android' | 'web' =>
  Capacitor.getPlatform() as 'ios' | 'android' | 'web';

/**
 * Initializes native mobile polish (StatusBar, SplashScreen, Android hardware back button).
 * Safe to call on web/Electron — no-ops outside Capacitor.
 */
export async function initMobileNative(): Promise<void> {
  if (!isNativeApp()) return;

  try {
    await StatusBar.setStyle({ style: Style.Light });
    if (getNativePlatform() === 'android') {
      await StatusBar.setBackgroundColor({ color: '#FFFFFF' });
    }
  } catch {
    // StatusBar plugin unavailable
  }

  try {
    await SplashScreen.hide();
  } catch {
    // SplashScreen plugin unavailable
  }

  try {
    CapApp.addListener('backButton', ({ canGoBack }) => {
      if (canGoBack) {
        window.history.back();
      } else {
        CapApp.exitApp();
      }
    });
  } catch {
    // App plugin unavailable
  }
}

export async function hapticTap(style: 'light' | 'medium' | 'heavy' = 'light'): Promise<void> {
  if (!isNativeApp()) return;
  try {
    const map = {
      light: ImpactStyle.Light,
      medium: ImpactStyle.Medium,
      heavy: ImpactStyle.Heavy,
    };
    await Haptics.impact({ style: map[style] });
  } catch {
    // Haptics unavailable
  }
}

export async function hapticNotify(type: 'success' | 'warning' | 'error' = 'success'): Promise<void> {
  if (!isNativeApp()) return;
  try {
    const map = {
      success: NotificationType.Success,
      warning: NotificationType.Warning,
      error: NotificationType.Error,
    };
    await Haptics.notification({ type: map[type] });
  } catch {
    // Haptics unavailable
  }
}
