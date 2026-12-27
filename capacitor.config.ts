import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.luckybasket.store',
  appName: 'LuckyBasket',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    allowNavigation: ['wa.me', 'api.whatsapp.com', 'mail.google.com'],
  },
  android: {
    allowMixedContent: true,
    backgroundColor: '#FAF8F5',
  },
};

export default config;
