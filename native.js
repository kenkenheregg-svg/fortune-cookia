import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { SplashScreen } from '@capacitor/splash-screen';

export async function initNativeFeatures() {
  const native = Capacitor.isNativePlatform();
  window.FortuneCookiaNative = {
    isNative: native,
    async setNotificationsEnabled(enabled) {
      localStorage.setItem('notifications', String(enabled));
      if (!native || !enabled) return { enabled: false };
      const permission = await LocalNotifications.requestPermissions();
      return { enabled: permission.display === 'granted' };
    },
    async notify(title, body) {
      if (!native || localStorage.getItem('notifications') === 'false') return;
      await LocalNotifications.schedule({ notifications: [{ id: Date.now() % 2147483647, title, body, schedule: { at: new Date(Date.now() + 250) } }] });
    }
  };
  if (native) await SplashScreen.hide();
}
