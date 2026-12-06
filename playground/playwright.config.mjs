import { defineConfig } from '@playwright/test';

const executablePath=process.env.FRT_BROWSER_BIN;
export default defineConfig({
  testDir:'./tests/browser',
  workers:1,
  timeout:30000,
  use:{
    baseURL:'http://127.0.0.1:4173/frt/',
    browserName:'chromium',
    launchOptions: executablePath ? {executablePath} : {},
  },
  webServer:{
    command:'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',
    url:'http://127.0.0.1:4173/frt/',
    reuseExistingServer:!process.env.CI,
  },
});
