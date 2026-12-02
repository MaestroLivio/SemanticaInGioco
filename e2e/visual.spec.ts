import { expect, test } from '@playwright/test'

/**
 * Baseline visiva (GFX-002): tre schermate stabili, con animazioni disattivate.
 * Gli screenshot sono versionati e si aggiornano solo con
 * `npx playwright test e2e/visual.spec.ts --update-snapshots`.
 */

test.use({ viewport: { width: 1280, height: 800 }, colorScheme: 'light' })

test('schermate principali: home, sessione, area adulti', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel(/Pseudonimo/).fill('Gufo baseline')
  await page.getByRole('button', { name: 'Crea e inizia' }).click()
  await page.addStyleTag({
    content: '*,*::before,*::after{animation-duration:0s !important;animation-delay:0s !important;transition:none !important}',
  })
  await expect(page.getByRole('heading', { name: 'Che cosa esploriamo oggi?' })).toBeVisible()
  await expect(page).toHaveScreenshot('home-bambino.png', { fullPage: true, maxDiffPixelRatio: 0.02 })

  await page.getByRole('button', { name: /Avvia il modulo Parole e immagini/ }).click()
  await page.getByRole('button', { name: 'Avvia la sessione', exact: true }).click()
  await expect(page.getByRole('progressbar', { name: 'Avanzamento della sessione' })).toBeVisible()
  await expect(page).toHaveScreenshot('sessione.png', { fullPage: true, maxDiffPixelRatio: 0.02 })

  await page.getByRole('button', { name: 'Esci dalla sessione' }).click()
  await page.getByRole('dialog', { name: 'Vuoi uscire dalla sessione?' }).getByRole('button', {
    name: 'Esci e salva il riepilogo',
  }).click()
  await page.getByRole('button', { name: 'Torna al menu' }).click()
  await page.getByRole('banner').getByRole('button', { name: 'Area adulti' }).click()
  await expect(page.getByRole('heading', { name: 'Insegnante, educatore, logopedista' })).toBeVisible()
  await expect(page).toHaveScreenshot('area-adulti.png', { fullPage: true, maxDiffPixelRatio: 0.02 })
})
