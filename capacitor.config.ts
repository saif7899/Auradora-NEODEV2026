import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.audora.app',
  appName: 'Audora',
  webDir: 'dist',
  plugins: { SystemBars: { style: 'DARK' } }, // light status bar icons for the default dark theme; src/theme.ts follows the toggle
};

export default config;
