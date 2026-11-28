import { Capacitor } from '@capacitor/core';
import { SplashScreen } from '@capacitor/splash-screen';
import { LocalNotifications } from '@capacitor/local-notifications';

const app = window.FortuneCookiaApp = {
  notificationsEnabled: localStorage.getItem('notifications') !== 'false',
  reducedMotion: localStorage.getItem('reducedMotion') === 'true',
  texturePack: localStorage.getItem('texturePack') || 'classic',

  async init() {
    if (Capacitor.isNativePlatform()) {
      await SplashScreen.hide();
      if (this.notificationsEnabled) {
        await LocalNotifications.requestPermissions();
      }
    }
  },

  async notify(title, body) {
    if (!this.notificationsEnabled || !Capacitor.isNativePlatform()) return;
    await LocalNotifications.schedule({
      notifications: [{
        id: Date.now() % 2147483647,
        title,
        body,
        schedule: { at: new Date(Date.now() + 250) }
      }]
    });
  }
};

app.init();
