import {defineConfig} from '@playwright/test';

export default defineConfig({
  testDir: './tests/browser',
  workers: 1,
  timeout: 35000,
  use: {baseURL:'http://127.0.0.1:4177/', browserName:process.env.FRT_BROWSER_NAME || 'chromium',
    launchOptions: process.env.FRT_BROWSER_BIN ? {executablePath:process.env.FRT_BROWSER_BIN} : {}},
  webServer: [{
    command:'npm run preview -- --host 127.0.0.1 --port 4177 --strictPort',
    url:'http://127.0.0.1:4177/',
    reuseExistingServer: !process.env.CI,
  }, ...(process.env.FRT_PROFILE_CANONICAL === '1' ? [{
    command:'python3 -m http.server 4178 --bind 127.0.0.1 --directory .generated/canonical-dist',
    url:'http://127.0.0.1:4178/',
    reuseExistingServer: false,
  }, {
    command:'python3 -m http.server 4179 --bind 127.0.0.1 --directory dist',
    url:'http://127.0.0.1:4179/',
    reuseExistingServer: false,
  }] : [])],
});
