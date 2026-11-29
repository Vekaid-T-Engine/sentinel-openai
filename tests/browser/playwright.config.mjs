import { defineConfig } from '@playwright/test';

const origin = 'http://127.0.0.1:4210';

export default defineConfig({
  testDir: '.',
  fullyParallel: false,
  workers: 1,
  timeout: 30_000,
  outputDir: 'test-results',
  reporter: [['line'], ['json', { outputFile: 'test-results/results.json' }]],
  use: {
    baseURL: origin,
    browserName: 'chromium',
    locale: 'fr-FR',
    serviceWorkers: 'allow',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'node server.mjs',
    cwd: import.meta.dirname,
    url: origin + '/health',
    reuseExistingServer: false,
    timeout: 10_000,
  },
});
