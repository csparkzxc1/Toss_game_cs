import { defineConfig } from '@granite-js/react-native/config';

export default defineConfig({
  appName: 'sammae-gyeong',
  scheme: 'sammae-gyeong',
  plugins: [
    // env plugin enables process.env.* in the bundle (required for API_BASE_URL).
    'plugin-env',
  ],
});
