import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.audora.app',
  appName: 'Audora',
  webDir: 'dist',
  plugins: { SystemBars: { style: 'LIGHT' } }, // dark status bar icons on our white UI
};

export default config;
