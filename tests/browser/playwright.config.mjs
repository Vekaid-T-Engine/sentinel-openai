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
    locale: 'fr-FR',
    serviceWorkers: 'allow',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    {
      name: 'webkit',
      testMatch: '**/post-recette.spec.mjs',
      use: { browserName: 'webkit' },
    },
  ],
  webServer: {
    command: 'node server.mjs',
    cwd: import.meta.dirname,
    url: origin + '/health',
    reuseExistingServer: false,
    timeout: 10_000,
  },
});
