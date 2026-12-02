import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  // Su volumi ExFAT macOS crea file `._*` accanto ai sorgenti: non sono test
  // e facevano fallire l'intera suite prima ancora di eseguirla.
  testIgnore: ['**/._*', '**/.DS_Store'],
  timeout: 30_000,
  fullyParallel: false,
  reporter: [['list']],
  use: {
    // Porta dedicata: la 4173 può essere occupata da un'altra app in locale e
    // con reuseExistingServer i test finirebbero sul progetto sbagliato.
    baseURL: 'http://127.0.0.1:4377',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run build && npm run preview -- --host 127.0.0.1 --port 4377 --strictPort',
    url: 'http://127.0.0.1:4377',
    reuseExistingServer: false,
    // La build copia anche gli asset della voce neurale (~45 MB): su volumi
    // esterni ExFAT può superare i due minuti, quindi il margine è maggiore.
    timeout: 300_000,
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
})
