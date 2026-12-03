import { expect, test } from '@playwright/test'

test('il modellamento si apre su richiesta e un nuovo esercizio parte neutro', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel(/Pseudonimo/).fill('Gufo prova')
  await page.getByRole('button', { name: 'Crea e inizia' }).click()
  await page.getByRole('button', { name: /Avvia il modulo Parole e immagini/ }).click()
  await page.getByRole('button', { name: 'Avvia la sessione', exact: true }).click()

  const exercise = page.locator('.exercise')
  const spoilers = exercise.locator('.worked-example, .hint-step, .feedback, .is-correct, .is-wrong, [data-correct]')
  await exercise.getByRole('button', { name: 'Passa', exact: true }).click()
  await expect(exercise.getByRole('button', { name: 'Mostra l’esempio' })).toBeVisible()
  await expect(spoilers).toHaveCount(0)
  await page.getByRole('button', { name: 'Apri la barra dei simboli' }).click()
  await expect(page.locator('.caa-word--concept')).toHaveCount(0)

  await exercise.getByRole('button', { name: 'Mostra l’esempio' }).click()
  await expect(exercise.locator('.worked-example')).toBeVisible()
  await exercise.getByRole('button', { name: 'Passa', exact: true }).click()
  await expect(spoilers).toHaveCount(0)
})

for (const [width, height] of [[375, 812], [360, 800], [768, 1024], [1024, 768], [1440, 900], [1920, 1080]]) {
  test(`storie: scelta neutra fino alla conferma a ${width}×${height}`, async ({ browser, baseURL }) => {
    const page = await browser.newPage({ baseURL, viewport: { width, height }, hasTouch: width <= 1024 })
    try {
      await page.goto('/#/storie?storia=st-ombrello')
      await page.getByRole('button', { name: 'Vai alla scena 3' }).click()
      await page.getByRole('button', { name: 'Domande sulla storia' }).click()
      const question = page.locator('.question').first()
      const state = question.locator('.feedback, .is-correct, .is-wrong, [data-correct]')
      await expect(state).toHaveCount(0)
      await expect(page.locator('.story-recap')).not.toHaveAttribute('open', '')
      await question.getByRole('button', { name: 'La pioggia', exact: true }).click()
      await expect(state).toHaveCount(0)
      await question.getByRole('button', { name: 'Conferma la risposta' }).click()
      await expect(question.locator('.feedback--correct')).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
    } finally {
      await page.close()
    }
  })
}
