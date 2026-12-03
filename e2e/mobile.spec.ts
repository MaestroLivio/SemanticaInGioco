import { expect, test, type Page } from '@playwright/test'

// La chiusura del contesto Chromium su questo volume esterno può superare i 30
// secondi: il limite più ampio riguarda la chiusura, non le verifiche di layout.
test.describe.configure({ timeout: 60_000 })

/**
 * La pagina resta ferma. Se il contenuto supera lo spazio disponibile,
 * l'area dell'esercizio scorre senza sovrapporsi alla barra dei simboli.
 */
async function startSession(page: Page) {
  await page.goto('/')
  await page.getByLabel(/Pseudonimo/).fill('Gufo mobile')
  await page.getByRole('button', { name: 'Crea e inizia' }).click()
  await page.getByRole('button', { name: /Avvia il modulo Parole e immagini/ }).click()
  await page.getByRole('button', { name: 'Avvia la sessione', exact: true }).click()
  await expect(page.locator('.exercise__prompt')).toBeVisible()
  // La barra CAA entra con una breve animazione: si misura lo stato d'uso,
  // non un fotogramma in cui è ancora qualche pixel più in basso.
  await page.waitForTimeout(450)
}

async function layoutMetrics(page: Page) {
  return page.evaluate(() => {
    const doc = document.documentElement
    const exercise = document.querySelector<HTMLElement>('.exercise')
    const actions = document.querySelector<HTMLElement>('.exercise__actions')
    const caa = document.querySelector<HTMLElement>('.caa-bar')
    const rect = (el: HTMLElement | null) => (el ? el.getBoundingClientRect() : null)
    return {
      viewport: window.innerHeight,
      width: window.innerWidth,
      pageOverflow: doc.scrollHeight - window.innerHeight,
      pageOverflowX: doc.scrollWidth - window.innerWidth,
      exerciseOverflowX: exercise ? exercise.scrollWidth - exercise.clientWidth : null,
      actions: rect(actions),
      caa: rect(caa),
    }
  })
}

function expectFits(metrics: Awaited<ReturnType<typeof layoutMetrics>>) {
  // Un pixel di tolleranza per l'arrotondamento dei decimali CSS.
  expect(metrics.pageOverflow, 'la pagina non deve scorrere').toBeLessThanOrEqual(1)
  expect(metrics.pageOverflowX, 'la pagina non deve uscire in larghezza').toBeLessThanOrEqual(1)
  expect(metrics.exerciseOverflowX, "l'esercizio non deve scorrere in orizzontale").toBeLessThanOrEqual(1)
  expect(metrics.actions, 'i comandi devono essere presenti').not.toBeNull()
  expect(metrics.actions!.bottom, 'i comandi devono restare sopra la barra CAA').toBeLessThanOrEqual(
    (metrics.caa?.top ?? metrics.viewport) + 1,
  )
  expect(metrics.actions!.top, 'i comandi non devono uscire dallo schermo').toBeGreaterThanOrEqual(0)
  expect(metrics.caa, 'la barra CAA chiusa deve essere visibile').not.toBeNull()
  expect(metrics.caa!.bottom).toBeLessThanOrEqual(metrics.viewport + 1)
}

async function reachActions(page: Page) {
  const actions = page.locator('.exercise__actions').last()
  await actions.scrollIntoViewIfNeeded()
  await actions.getByRole('button', { name: 'Passa', exact: true }).click({ trial: true })
}

test.describe('telefono in verticale (390x844)', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })

  test('il menu del bambino non esce dallo schermo in larghezza', async ({ page }) => {
    await page.goto('/')
    await page.getByLabel(/Pseudonimo/).fill('Volpe stretta')
    await page.getByRole('button', { name: 'Crea e inizia' }).click()
    await expect(page.getByRole('heading', { name: 'Che cosa esploriamo oggi?' })).toBeVisible()

    const overflowX = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflowX, 'il menu non deve scorrere in orizzontale').toBeLessThanOrEqual(1)
  })

  test('la sessione sta nello schermo e resta così anche con un aiuto', async ({ page }) => {
    await startSession(page)
    await reachActions(page)
    expectFits(await layoutMetrics(page))

    await page.getByRole('button', { name: 'Aiuto', exact: true }).click()
    await expect(page.locator('.hint-step')).toBeVisible()
    await reachActions(page)
    expectFits(await layoutMetrics(page))

    // l'intestazione dell'app è nascosta, ma l'uscita dalla sessione resta
    await expect(page.getByRole('button', { name: 'Esci dalla sessione' })).toBeVisible()
  })

  test('il dialogo PIN resta utilizzabile quando si riduce l’area visibile', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('banner').getByRole('button', { name: 'Area adulti' }).click()
    await page.getByRole('button', { name: 'Dati e impostazioni' }).click()
    await page.getByLabel('Imposta un PIN (4 cifre)').fill('1234')
    await page.getByRole('button', { name: 'Salva PIN' }).click()
    await page.getByRole('banner').getByRole('button', { name: 'Area adulti' }).click()
    const dialog = page.getByRole('dialog', { name: 'Area adulti protetta' })
    const pin = dialog.getByLabel('PIN', { exact: true })
    await pin.fill('0000')
    await dialog.getByRole('button', { name: 'Entra' }).click()
    await expect(dialog.getByRole('alert')).toBeVisible()
    await dialog.getByRole('button', { name: 'Annulla' }).click()
    await page.getByRole('banner').getByRole('button', { name: 'Area adulti' }).click()
    await expect(pin).toHaveValue('')
    await expect(dialog.getByRole('alert')).toHaveCount(0)

    await page.setViewportSize({ width: 390, height: 330 })
    await expect.poll(() => dialog.evaluate((element) => element.getBoundingClientRect().bottom - innerHeight))
      .toBeLessThanOrEqual(1)
    await pin.fill('1234')
    await dialog.getByRole('button', { name: 'Entra' }).tap()
    await expect(dialog).toHaveCount(0)
  })
})

test.describe('tablet in verticale (768x1024)', () => {
  test.use({ viewport: { width: 768, height: 1024 }, hasTouch: true })

  test('la sessione sta nello schermo senza scorrere', async ({ page }) => {
    await startSession(page)
    await reachActions(page)
    expectFits(await layoutMetrics(page))
  })
})

test.describe('telefono in orizzontale (844x390)', () => {
  test.use({ viewport: { width: 844, height: 390 }, hasTouch: true })

  test('i comandi si raggiungono senza scorrere la pagina', async ({ page }) => {
    await startSession(page)
    await reachActions(page)
    expectFits(await layoutMetrics(page))
  })
})
