# Strategia di testing

## 1. Stato attuale [V]

| Livello | Presente | Copertura |
|---|---|---|
| Unit (motore, pedagogia, contenuti, db, audio, updater) | **110 test, 8 file, verdi** | buona sul dominio puro |
| Componenti React | **assenti** | nessuna |
| Accessibilità automatica | **assente** | nessuna |
| End-to-end | 3 test **non eseguibili** (browser assente) e con un selettore obsoleto | da riparare |
| Manuale con tecnologie assistive | non documentata in questa sede | nessuna |
| Installazione e aggiornamento pacchetti | dichiarata in sessioni precedenti, non ripetuta qui | parziale |
| Validazione pedagogica con bambini | assente per definizione | fuori dal perimetro software |

## 2. Piramide proposta

```
        /\
       /  \      Validazione con utenti reali (osservazione, non automatizzabile)
      /____\
     /      \    E2E Playwright: 1 percorso per tipo di esercizio + area adulti + offline
    /________\
   /          \  Componenti + accessibilità (Testing Library + axe)
  /____________\
 /              \ Unit: motore, pedagogia, contenuti, store, audio, updater
/________________\
```

### 2.1 Unit (già buono)
Da aggiungere: equivalenza delle statistiche dopo `PERF-001`; `composeSession` con pool insufficiente (`shortfall`); `scheduleNext` con intervalli personalizzati; `validateExercise` su casi limite (bins sovrapposti, coppie duplicate). La copertura della banca è coperta da `src/data/coverage.test.ts` (`DID-001`).

### 2.2 Componenti e accessibilità
Introdurre `@testing-library/react` + `jsdom` (devDependencies) e `axe-core`:
- `useScan` avanza l'indice a ogni intervallo (test diretto del hook con fake timers) — **il test che avrebbe intercettato `BUG-001`**;
- `Modal` intrappola il focus e lo restituisce (`BUG-004`);
- `Segmented` risponde a frecce e Home/End (`BUG-005`);
- `Mappe` espone i nodi come button nel DOM accessibile (`BUG-002`);
- `axe` senza violazioni critical/serious su Home, ChildHome, Sessione, Area adulti, Atlante, Storie, Mappe, Ambienti, Impostazioni, Informazioni (`A11Y-001`).

Costo: 2 dipendenze di sviluppo, nessuna runtime. Se si preferisce zero dipendenze, `BUG-001`–`BUG-005` si possono coprire con Playwright, ma il ciclo è più lento.

### 2.3 E2E
Riparare e ampliare `e2e/app.spec.ts`:
1. creazione profilo → modulo → risposta da tastiera → feedback → uscita;
2. barra CAA → composizione frase → lettura;
3. area adulti → **schede attuali** («Progressi e note», «Backup, qualità e sicurezza») → dashboard vuota e con dati;
4. un test per ciascuno degli 11 tipi di esercizio, con dati deterministici (seed);
5. offline: caricamento, `context.setOffline(true)`, ricarica, contenuto disponibile;
6. persistenza: crea profilo, ricarica, il profilo resta;
7. import/export: export → wipe → import → dati ripristinati.

Prerequisito: `npx playwright install chromium` (assente in questo ambiente). Va documentato come passaggio di setup e la CI deve installarlo.

### 2.4 Manuale (obbligatorio prima di una release)
- Tastiera: percorso completo senza mouse.
- Screen reader: NVDA (Windows), VoiceOver (macOS/iOS), TalkBack (Android) su Home, sessione, mappe.
- Touch: telefono Android medio, iPad; bersagli ≥ 64 px.
- Modalità visive: essenziale, alto contrasto, animazioni ridotte, solo maiuscole.
- Zoom 200% e 400%; landscape.
- Offline reale (modalità aereo) dopo la prima visita.
- Pacchetti: installazione pulita, primo avvio, aggiornamento dalla versione precedente.

## 3. CI e release gate

**CI attuale**: `npm ci` → `tsc -b` → `npm test` → `build:web` → controllo `._*`.

**CI proposta**:
```
typecheck → unit → component+a11y → build:web → e2e (chromium installato)
          → audit informativo (no fix disponibili) → controllo artefatti
```
`DIST-002` aggiunge un workflow di release che compila macOS/Windows/Linux e allega gli asset con `SHA256SUMS.txt`.

**Release gate** (nessuna release stabile se anche uno fallisce):
1. `tsc -b` pulito;
2. unit + componenti + a11y verdi;
3. e2e verdi su chromium;
4. build web e build desktop riuscite;
5. artefatti presenti per ogni piattaforma dichiarata nel README;
6. checksum generati e verificati;
7. nessuna credenziale o dato personale nei pacchetti;
8. CHANGELOG e versione coerenti;
9. limiti noti aggiornati (firma, Linux, accessibilità non verificata con AT reali).

## 4. Test didattico (distinto dal test software)

Non automatizzabile, ma procedural bile:
- profili simulati: principiante (accuratezza 0,4), intermedio (0,7), esperto (0,95), risponditore casuale, bambino che usa sempre l'aiuto;
- verifiche: nessun esercizio irrisolvibile, distrattori mai corretti, feedback coerente con l'errore, livello che scende dopo errori ripetuti e sale dopo 3 successi, coda di ripasso che include i concetti in difficoltà;
- questi test **si possono** scrivere come unit test sul motore, ed è la parte più utile da aggiungere.

L'efficacia pedagogica resta fuori: richiede osservazione con bambini e un disegno di ricerca. Va dichiarata come non misurata.

## 5. Cosa non dichiarare

- Non dire «accessibile WCAG 2.2 AA» senza audit automatico **e** manuale con almeno uno screen reader.
- Non dire «testato su mobile» senza un dispositivo reale.
- Non dire «aggiornamento verificato» senza una prova da una versione precedente installata.

## 6. Ordine di adozione

1. Riparare e2e e installare chromium in CI (`BUG-003`).
2. Testing Library + axe, con i cinque test dei difetti (`BUG-001`–`BUG-005`, `A11Y-001`).
3. Test dei profili simulati sul motore.
4. E2E per tutti i tipi di esercizio.
5. Release workflow (`DIST-002`).
