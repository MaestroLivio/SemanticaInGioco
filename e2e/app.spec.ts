import { expect, test } from '@playwright/test'

test.describe('Semantica in Gioco', () => {
  test('crea un profilo e avvia un modulo rispondendo con la tastiera', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'Semantica in Gioco', level: 1 })).toBeVisible()

    const nickname = page.getByLabel(/Pseudonimo/)
    await nickname.fill('Gufo blu')
    await page.getByRole('button', { name: 'Crea e inizia' }).click()

    await expect(page.getByRole('heading', { name: 'Che cosa esploriamo oggi?' })).toBeVisible()

    // Apri il primo modulo e scegli il livello 1
    await page.getByRole('button', { name: /Avvia il modulo Parole e immagini/ }).click()
    await page.getByRole('button', { name: 'Avvia la sessione', exact: true }).click()

    // La consegna è visibile e la sessione registra il progresso
    await expect(page.getByRole('progressbar', { name: 'Avanzamento della sessione' })).toBeVisible()
    await expect(page.locator('.exercise__prompt')).toBeVisible()

    // Risposta con la tastiera: 1 seleziona la prima alternativa
    await page.keyboard.press('1')

    // Il feedback compare (corretto o da riprovare), mai un messaggio punitivo
    await expect(page.locator('.feedback')).toBeVisible()

    // Uscire chiede conferma e porta al riepilogo, non perde il lavoro.
    await page.getByRole('button', { name: 'Esci dalla sessione' }).click()
    const exitDialog = page.getByRole('dialog', { name: 'Vuoi uscire dalla sessione?' })
    await expect(exitDialog).toBeVisible()
    await exitDialog.getByRole('button', { name: 'Esci e salva il riepilogo' }).click()
    await expect(page.getByRole('heading', { name: 'Bene! Sessione conclusa' })).toBeVisible()
    await page.getByRole('button', { name: 'Torna al menu' }).click()
    await expect(page.getByRole('heading', { name: 'Che cosa esploriamo oggi?' })).toBeVisible()

    // Il report operativo copre un periodo scelto e dichiara le numerosità.
    await page.getByRole('button', { name: 'Area adulti' }).first().click()
    await page.getByRole('tab', { name: 'Progressi e note' }).click()
    await expect(page.getByRole('heading', { name: 'Report operativo del periodo' })).toBeVisible()
    await expect(page.getByRole('group', { name: 'Periodo del report' })).toBeVisible()
    await page.getByRole('radio', { name: '7 giorni' }).click()
    await expect(page.getByRole('heading', { name: 'Confronto tra periodi' })).toBeVisible()
    await expect(page.getByText('n < 5').first()).toBeVisible()
  })

  test('la barra CAA è disponibile durante la sessione', async ({ page }) => {
    await page.goto('/')
    await page.getByLabel(/Pseudonimo/).fill('Volpe verde')
    await page.getByRole('button', { name: 'Crea e inizia' }).click()
    await page.getByRole('button', { name: /Avvia il modulo Parole e immagini/ }).click()
    await page.getByRole('button', { name: 'Avvia la sessione', exact: true }).click()

    await page.getByRole('button', { name: 'Apri la barra dei simboli' }).click()
    await expect(page.getByRole('group', { name: 'Parole per comunicare' })).toBeVisible()
    await page.getByRole('button', { name: /^Voglio\./ }).click()
    await expect(page.locator('.caa-bar__phrase-text')).toContainText('Voglio')
  })

  test('l\'area adulti mostra la dashboard e i contenuti validati', async ({ page }) => {
    await page.goto('/')
    await page.getByLabel(/Pseudonimo/).fill('Lupo rosso')
    await page.getByRole('button', { name: 'Crea e inizia' }).click()
    await page.getByRole('button', { name: 'Area adulti' }).first().click()
    await expect(page.getByRole('heading', { name: 'Insegnante, educatore, logopedista' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Torna al bambino' })).toBeVisible()

    await page.getByRole('tab', { name: 'Progressi e note' }).click()
    // Con un profilo nuovo ma nessun tentativo la dashboard mostra lo stato vuoto.
    await expect(page.getByText('Nessun dato ancora')).toBeVisible()

    await page.getByRole('tab', { name: 'Backup, qualità e sicurezza' }).click()
    await expect(page.getByText('Qualità dei contenuti')).toBeVisible()
  })

  test('un gruppo classe si crea e un esercizio composto si gioca', async ({ page }) => {
    await page.goto('/')
    await page.getByLabel(/Pseudonimo/).fill('Lince ocra')
    await page.getByRole('button', { name: 'Crea e inizia' }).click()
    await page.getByRole('banner').getByRole('button', { name: 'Area adulti' }).click()

    await page.getByRole('button', { name: 'Bambini' }).click()
    await page.getByRole('tab', { name: 'Gruppi classe' }).click()
    await page.getByLabel('Nome del gruppo').fill('Classe prova')
    await page.getByRole('checkbox', { name: 'Lince ocra' }).check()
    await page.getByRole('button', { name: 'Crea gruppo' }).click()
    await expect(page.getByRole('heading', { name: 'Classe prova' })).toBeVisible()
    await expect(page.getByText('1 membri · 0 tentativi')).toBeVisible()

    await page.getByRole('button', { name: 'Didattica' }).click()
    await page.getByRole('tab', { name: 'Editor esercizi' }).click()
    await page.getByRole('button', { name: 'Salva esercizio' }).click()
    await expect(page.getByText('Esercizio salvato e pronto da giocare.')).toBeVisible()
    await page.getByRole('button', { name: 'Gioca' }).click()
    await expect(page.getByRole('heading', { name: /^Tocca / })).toBeVisible()
  })

  test('l’editor compone esercizi di parola e di sequenza', async ({ page }) => {
    // La sessione «a schermo intero» con la sequenza e gli aiuti richiede
    // altezza sufficiente perché le tessere restino tutte toccabili.
    await page.setViewportSize({ width: 1280, height: 960 })
    await page.goto('/')
    await page.getByLabel(/Pseudonimo/).fill('Airone grigio')
    await page.getByRole('button', { name: 'Crea e inizia' }).click()
    await page.getByRole('banner').getByRole('button', { name: 'Area adulti' }).click()
    await page.getByRole('button', { name: 'Didattica' }).click()
    await page.getByRole('tab', { name: 'Editor esercizi' }).click()

    const kind = page.getByLabel('Tipo di esercizio')
    await kind.selectOption('choose-label')
    await page.getByRole('button', { name: 'Salva esercizio' }).click()
    await expect(page.getByRole('listitem').filter({ hasText: 'Quale parola corrisponde' })).toBeVisible()

    // Una sequenza con concetti diversi da quelli della scelta precedente, così
    // la sessione di prova pesca proprio questo esercizio.
    await kind.selectOption('ordering')
    await page.getByLabel('Prima tessera della sequenza').selectOption({ index: 5 })
    await page.getByLabel('Seconda tessera della sequenza').selectOption({ index: 6 })
    await page.getByLabel('Terza tessera della sequenza').selectOption({ index: 7 })
    await page.getByRole('button', { name: 'Salva esercizio' }).click()
    const orderingRow = page.getByRole('listitem').filter({ hasText: 'Metti le tessere' })
    await expect(orderingRow).toBeVisible()

    const sequence = [
      await page.getByLabel('Prima tessera della sequenza').locator('option:checked').textContent(),
      await page.getByLabel('Seconda tessera della sequenza').locator('option:checked').textContent(),
      await page.getByLabel('Terza tessera della sequenza').locator('option:checked').textContent(),
    ]
    await orderingRow.getByRole('button', { name: 'Gioca' }).click()
    await expect(
      page.getByRole('heading', { name: 'Metti le tessere nell’ordine che hai scelto.' }),
    ).toBeVisible()
    const tokens = page.getByRole('group', { name: 'Simboli disponibili' })
    for (const label of sequence) {
      await tokens.getByRole('button', { name: label ?? '' }).click()
    }
    await page.getByRole('button', { name: 'Conferma' }).click()
    await expect(page.locator('.feedback--correct')).toBeVisible()
  })

  test('missioni completate e album delle parole mostrano il progresso', async ({ page }) => {
    await page.goto('/')
    await page.getByLabel(/Pseudonimo/).fill('Tasso blu')
    await page.getByRole('button', { name: 'Crea e inizia' }).click()

    await page.getByRole('button', { name: /Esplora il mondo/ }).click()
    await page.locator('#menu-world .menu-link-card').nth(1).click()
    await page.getByRole('button', { name: 'Segna completata' }).first().click()
    await expect(page.getByText(/Missioni completate: 1 di/)).toBeVisible()

    await page.getByRole('banner').getByRole('button', { name: /Semantica in Gioco/ }).click()
    await page.getByRole('button', { name: /Avvia il modulo Parole e immagini/ }).click()
    await page.getByRole('button', { name: 'Avvia la sessione', exact: true }).click()
    await page.locator('.picture-item button').first().click()
    await page.getByRole('button', { name: 'Esci dalla sessione' }).click()
    await page.getByRole('dialog', { name: 'Vuoi uscire dalla sessione?' }).getByRole('button', {
      name: 'Esci e salva il riepilogo',
    }).click()
    await page.getByRole('button', { name: 'Torna al menu' }).click()

    await page.getByRole('button', { name: /Esplora il mondo/ }).click()
    await page.locator('#menu-world .menu-link-card').first().click()
    await expect(page.getByRole('heading', { name: 'Album delle parole' })).toBeVisible()
    await expect(page.locator('[aria-label="Parola da scoprire"]').first()).toBeVisible()
  })

  test('un solo pulsante e sessione essenziale riducono la schermata', async ({ page }) => {
    await page.goto('/')
    await page.getByLabel(/Pseudonimo/).fill('Ghiro lilla')
    await page.getByRole('button', { name: 'Crea e inizia' }).click()
    await page.getByRole('button', { name: 'Accessibilità' }).click()
    await page.getByLabel('Un solo pulsante nella home del bambino').check()
    await page.getByLabel('Sessione essenziale').check()
    await page.getByRole('button', { name: /Semantica in Gioco/ }).first().click()

    await expect(page.getByRole('button', { name: 'Altro' })).toBeVisible()
    await expect(page.getByRole('button', { name: /Esplora il mondo/ })).toHaveCount(0)

    await page.getByRole('button', { name: 'Altro' }).click()
    await page.getByRole('button', { name: /Avvia il modulo Parole e immagini/ }).click()
    await page.getByRole('button', { name: 'Avvia la sessione', exact: true }).click()
    await expect(page.getByRole('progressbar', { name: 'Avanzamento della sessione' })).toBeVisible()
    await expect(page.locator('.adult-guide')).toBeHidden()
  })

  test('ricarica mantiene la schermata e il tasto indietro torna', async ({ page }) => {
    await page.goto('/')
    await page.getByLabel(/Pseudonimo/).fill('Tasso blu')
    await page.getByRole('button', { name: 'Crea e inizia' }).click()
    await page.getByRole('button', { name: /Esplora il mondo/ }).click()
    await page.locator('#menu-world .menu-link-card').first().click()
    await expect(page.getByRole('heading', { name: 'Le parole che ho scoperto' })).toBeVisible()

    await page.reload()
    await expect(page.getByRole('heading', { name: 'Le parole che ho scoperto' })).toBeVisible()

    await page.goBack()
    await expect(page.getByRole('heading', { name: 'Che cosa esploriamo oggi?' })).toBeVisible()
  })

  test('esce con conferma e riprende la sessione dal punto lasciato', async ({ page }) => {
    await page.goto('/')
    await page.getByLabel(/Pseudonimo/).fill('Riccio rosa')
    await page.getByRole('button', { name: 'Crea e inizia' }).click()
    await page.getByRole('button', { name: /Avvia il modulo Parole e immagini/ }).click()
    await page.getByRole('button', { name: 'Avvia la sessione', exact: true }).click()
    await expect(page.locator('.exercise__prompt')).toBeVisible()
    await page.keyboard.press('1')
    await expect(page.locator('.feedback')).toBeVisible()

    await page.getByRole('button', { name: 'Esci dalla sessione' }).click()
    await page.getByRole('dialog', { name: 'Vuoi uscire dalla sessione?' }).getByRole('button', { name: 'Esci e salva il riepilogo' }).click()
    await page.getByRole('button', { name: 'Torna al menu' }).click()

    await expect(page.getByRole('heading', { name: 'Riprendi la sessione' })).toBeVisible()
    await page.getByRole('button', { name: 'Riprendi', exact: true }).click()
    await expect(page.getByRole('progressbar', { name: 'Avanzamento della sessione' })).toBeVisible()
  })

  test('avvisa delle basi mancanti e lascia avviare lo stesso', async ({ page }) => {
    await page.goto('/')
    await page.getByLabel(/Pseudonimo/).fill('Civetta gialla')
    await page.getByRole('button', { name: 'Crea e inizia' }).click()
    await page.getByRole('button', { name: 'Area adulti' }).first().click()
    await page.getByRole('tab', { name: 'Percorsi' }).click()

    // Il percorso B richiede il modulo 1: un profilo nuovo non lo ha incontrato.
    await page.getByRole('button', { name: /B — Comprendere gli oggetti/ }).click()
    await expect(page.getByText('Basi consigliate, misurate sui tentativi')).toBeVisible()
    await page.getByRole('button', { name: 'Avvia', exact: true }).first().click()

    const dialog = page.getByRole('dialog', { name: 'Mancano alcune basi' })
    await expect(dialog).toBeVisible()
    await expect(dialog).toContainText('Parole e immagini')
    await dialog.getByRole('button', { name: 'Avvia comunque' }).click()

    await expect(page.getByRole('progressbar', { name: 'Avanzamento della sessione' })).toBeVisible()
  })
})
