import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.pulse.app',
  appName: 'Pulse',
  webDir: 'dist',
  plugins: { SystemBars: { style: 'DARK' } }, // light status bar icons on our dark UI
};

export default config;
