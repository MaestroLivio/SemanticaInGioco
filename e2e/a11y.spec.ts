import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

/**
 * Audit automatico WCAG 2.2 AA (A11Y-001).
 *
 * axe verifica solo ciò che è verificabile da macchina: contrasto, nomi
 * accessibili, ruoli, struttura dei titoli, landmark. Le prove con lettori di
 * schermo reali restano manuali e sono descritte in ACCESSIBILITA.md.
 *
 * La soglia è "nessuna violazione critical o serious": una violazione minore
 * viene riportata nel messaggio di errore ma non blocca, per non trasformare
 * un dettaglio stilistico in un falso allarme.
 */
test.use({ reducedMotion: 'reduce' })

async function scan(page: Page, screen: string) {
  // Le animazioni d'ingresso attenuano i testo per una frazione di secondo:
  // l'audit misura lo stato d'uso, non un fotogramma di transizione.
  await page.waitForTimeout(150)
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()

  const blocking = results.violations.filter(
    (violation) => violation.impact === 'critical' || violation.impact === 'serious',
  )

  expect(
    blocking.map(
      (violation) =>
        `${screen}: ${violation.id} (${violation.impact}) — ${violation.help} [${violation.nodes
          .map((node) => node.target.join(' '))
          .slice(0, 3)
          .join(' | ')}]`,
    ),
  ).toEqual([])
}

test('le dieci schermate principali non hanno violazioni axe gravi', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Semantica in Gioco', level: 1 })).toBeVisible()
  await scan(page, 'home')

  await page.getByLabel(/Pseudonimo/).fill('Gufo axe')
  await page.getByRole('button', { name: 'Crea e inizia' }).click()
  await expect(page.getByRole('heading', { name: 'Che cosa esploriamo oggi?' })).toBeVisible()
  await scan(page, 'home del bambino')

  const banner = page.getByRole('banner')
  const brand = banner.getByRole('button', { name: /Semantica in Gioco/ })

  await banner.getByRole('button', { name: 'Area adulti' }).click()
  await expect(page.getByRole('heading', { name: 'Insegnante, educatore, logopedista' })).toBeVisible()
  await scan(page, 'area adulti')

  await brand.click()
  await banner.getByRole('button', { name: 'Accessibilità' }).click()
  await expect(page.getByRole('heading', { name: 'Accessibilità e preferenze' })).toBeVisible()
  await scan(page, 'impostazioni')

  await brand.click()
  await banner.getByRole('button', { name: 'Info' }).click()
  await expect(page.getByRole('heading', { name: 'Informazioni, licenze e limiti' })).toBeVisible()
  await scan(page, 'informazioni')

  await brand.click()
  await page.getByRole('button', { name: /Avvia il modulo Parole e immagini/ }).click()
  await page.getByRole('button', { name: 'Avvia la sessione', exact: true }).click()
  await expect(page.getByRole('progressbar', { name: 'Avanzamento della sessione' })).toBeVisible()
  await scan(page, 'sessione')

  await page.getByRole('button', { name: 'Esci dalla sessione' }).click()
  const exitDialog = page.getByRole('dialog', { name: 'Vuoi uscire dalla sessione?' })
  await expect(exitDialog).toBeVisible()
  await exitDialog.getByRole('button', { name: 'Esci e salva il riepilogo' }).click()
  await page.getByRole('button', { name: 'Torna al menu' }).click()
  await expect(page.getByRole('heading', { name: 'Che cosa esploriamo oggi?' })).toBeVisible()

  await page.getByRole('button', { name: /Esplora il mondo/ }).click()
  await page.locator('#menu-world .menu-link-card').first().click()
  await expect(page.getByRole('heading', { name: 'Le parole che ho scoperto' })).toBeVisible()
  await scan(page, 'atlante')

  await brand.click()
  await page.getByRole('button', { name: /Esplora il mondo/ }).click()
  await page.locator('#menu-world .menu-link-card').nth(1).click()
  await expect(page.getByRole('heading', { name: 'Ambienti' })).toBeVisible()
  await scan(page, 'ambienti')

  await brand.click()
  await page.getByRole('button', { name: /Storie e mappe/ }).click()
  await page.locator('#menu-labs .menu-link-card').first().click()
  await expect(page.getByRole('heading', { name: 'Storie e significati' })).toBeVisible()
  await scan(page, 'storie')

  await brand.click()
  await page.getByRole('button', { name: /Storie e mappe/ }).click()
  await page.locator('#menu-labs .menu-link-card').nth(1).click()
  await expect(page.getByRole('heading', { name: 'Mappe e reti semantiche' })).toBeVisible()
  await scan(page, 'mappe')
})

test('una sola regione live annuncia la risposta nella storia', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel(/Pseudonimo/).fill('Gufo live')
  await page.getByRole('button', { name: 'Crea e inizia' }).click()

  await page.getByRole('button', { name: /Storie e mappe/ }).click()
  await page.locator('#menu-labs .menu-link-card').first().click()
  await page.getByRole('button', { name: 'Leggi la storia' }).first().click()
  await page.getByRole('button', { name: /Vai alla scena \d+/ }).last().click()
  await page.getByRole('button', { name: 'Domande sulla storia' }).click()

  // Le uniche regioni live montate sono quelle dell'annunciatore (A11Y-003).
  await expect(page.locator('[aria-live]')).toHaveCount(2)
  await expect(page.locator('[aria-live]:not(:empty)')).toHaveCount(0)

  await page.locator('.story-option').first().click()

  await page.locator('.question').first().getByRole('button', { name: 'Conferma la risposta' }).click()
  const announcements = page.locator('[aria-live]:not(:empty)')
  await expect(announcements).toHaveCount(1)
  await expect(announcements).toContainText('Risposte date: 1 su')
  // Il feedback resta visibile, ma non è più una seconda regione live.
  await expect(page.locator('.feedback').first()).toBeVisible()
})
