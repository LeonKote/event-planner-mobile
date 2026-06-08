import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.eventplanner.app',
  appName: 'EventPlanner',
  webDir: 'dist',
  plugins: {
    SystemBars: {
      style: "DARK"
    }
  }
};

export default config;
