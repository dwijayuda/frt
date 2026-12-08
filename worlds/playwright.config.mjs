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
    command:'npm run preview -- --outDir .generated/canonical-dist --host 127.0.0.1 --port 4178 --strictPort',
    url:'http://127.0.0.1:4178/',
    reuseExistingServer: false,
  }] : [])],
});
