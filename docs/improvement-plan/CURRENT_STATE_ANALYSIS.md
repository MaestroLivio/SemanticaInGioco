# Analisi dello stato attuale

Commit `89b8228`, branch `main`, working tree pulito, versione 1.4.0. Ogni voce è marcata **[V]** se verificata con comando o lettura diretta del codice, **[S]** se derivata per analisi statica non eseguita, **[I]** se ipotesi.

## 1. Identità del prodotto

**[V]** Ambiente educativo per la competenza lessicale e semantica, 3–11 anni, per insegnanti, insegnanti di sostegno, logopedisti, educatori e genitori. Non diagnostico (dichiarato in README, PEDAGOGIA, schermata Informazioni). Tre piattaforme: PWA (GitHub Pages), desktop Electron (macOS/Windows, Linux compilabile), archivio web autonomo.

**[V]** Conteggi reali dichiarati e coerenti con i dati: 289 concetti, 28 categorie, 360 esercizi curati validati, 11 tipi di esercizio, 20 moduli, 10 percorsi, 6 ambienti, 20 storie, 30 mappe, 9 parole CAA, 473 pittogrammi locali.

## 2. Architettura

**[V]** Strati `engine → data`, `data → engine` (solo tipi), `ui → state → engine/data`. Nessuna dipendenza runtime oltre `react`, `react-dom`, `piper-tts-web`. Router a stato interno, grafi in SVG proprio, nessuna libreria UI.

**[V]** Persistenza IndexedDB a 7 store (`profiles`, `attempts`, `notes`, `customConcepts`, `recordings`, `sessions`, `meta`), export/import JSON validati, cancellazione a cascata transazionale, migrazione non distruttiva dei profili (`withProfileDefaults`).

**[V]** Code-splitting per rotta con `React.lazy`; build web senza WebAssembly; service worker con cache-first sui pittogrammi e stale-while-revalidate sugli asset.

## 3. Motore didattico

**[V]** `planSession` aggiunge quattro fasi (aggancio, modellamento, pratica guidata, pratica autonoma) senza riordinare i contenuti; `scaffoldsFor` governa gli aiuti e nella pratica autonoma **non** elimina distrattori. `analyseSelection/Pair/Categorize/Order` producono spiegazioni contrastive con i dati reali del lessico. `workedExample`, `transferTask`, `nextStepRecommendation`, `semanticCard`, `conceptOfTheDay` completano il livello.

**[V]** Adattamento: `statusOf` richiede sessioni e tipi diversi, non solo accuratezza; `adapt` non usa mai il tempo; `suggestLevel` scende dopo un errore e sale dopo 3 risposte corrette consecutive. SRS 1-3-7-14-30 con ritorno al primo passo dopo errore e coda che include i concetti in difficoltà.

**[V]** Composizione sessione: filtro per moduli e concetti target, rilevanza per modalità, evitazione di richieste identiche consecutive, `interleaveByModule`.

## 4. Interfaccia

**[V]** 11 tipi di esercizio gestiti da un player unico (`SessionPlayer.tsx`, 1.221 righe). Fase didattica mostrata e ascoltabile. Errori senza giudizio, modello completo dopo due tentativi. Riepilogo con parole, transfer e prossimo passo.

**[V]** Area adulti a tre gruppi e sei schede: profili e impostazioni, progressi e note, sessione rapida, percorsi, contenuti personali, backup/qualità/sicurezza. Export CSV di concetti e sessioni, stampa/PDF via `window.print()`.

**[V]** Atlante con ricerca limitata alle parole già incontrate; mappe con equivalente testuale; storie con domande esplicite/inferenziali e salvataggio osservazione; ambienti con hotspot e missioni.

## 5. Accessibilità

**[V]** Implementati: skip link, focus visibile, scorciatoie 1-9/R/H/Invio, `aria-live` sui feedback, bersagli 56/64 px, alternative al trascinamento, modalità essenziale, alto contrasto, animazioni ridotte, solo maiuscole, etichette nascondibili, CAA a nove parole, nessun limite di tempo.

**[V] Difetti rilevati**
- `Maps.tsx`: il grafo ha `role="img"` e contiene `<button>`: i discendenti di un ruolo `img` sono presentazionali, quindi i nodi non sono raggiungibili da screen reader.
- `components.tsx` `Modal`: focus iniziale sul contenitore, `Escape` chiude, ma **nessun focus trap** e **nessuna restituzione del focus** all'elemento che ha aperto.
- `Segmented`: `role="radiogroup"` con `role="radio"` su `<button>`, senza navigazione con le frecce né roving tabindex: il pattern ARIA non è rispettato.
- `useScan`: `onActivate` è una funzione inline ricreata a ogni render e compare nelle dipendenze dell'effetto; l'effetto si riavvia a ogni cambio di indice e riporta l'indice a 0. **[S]** La scansione non progredisce oltre la prima alternativa.

## 6. Internazionalizzazione

**[V]** `src/i18n/strings.ts` contiene 575 righe di dizionario IT/EN. Sono collegati al dizionario: `App`, `Home`, `ChildHome`, `Settings`, `About`, `CommunicationBar`, `SpeechPanel`, pannelli di aggiornamento, `Dashboard` (parzialmente).

**[V] Non collegati** (testo italiano inline): `Teacher` (979 righe), `SessionPlayer` (1.221), `Stories` (351), `Explore`, `Maps`, `Atlas`, `WordCard`, `Picture` («Immagine non disponibile»), `Card`/`Feedback`. Con lingua «English» l'area adulti e l'intera sessione restano italiane.

## 7. Qualità e test

**[V]** `npm test` → 8 file, **110 test superati**, 1,4 s. `npx tsc -b --force` → pulito. `npm run build:web` → funzionante (usato per la release).

**[V]** `npm run e2e` → **3 test falliti per browser mancante** (`chrome-headless-shell` non installato): non è un esito sul codice. In aggiunta, **[V]** `e2e/app.spec.ts` cerca le schede `Dati e report` (riga 57) e `Progressi` (riga 53): la prima **non esiste più** nel componente dopo la ristrutturazione 1.3.0, quindi il terzo test fallirebbe anche con il browser installato.

**[V]** CI (`ci.yml`): `npm ci`, typecheck, unit test, build web, controllo file AppleDouble. **Non** esegue e2e, non esegue audit di accessibilità, non compila pacchetti, non pubblica release.

## 8. Distribuzione

**[V]** Release `v1.4.0`: 8 asset (mac arm64 dmg/zip, mac x64 dmg/zip, win x64 zip, installer NSIS, web zip, SHA256SUMS), digest verificati nella sessione precedente. Firma macOS ad-hoc, nessuna notarizzazione, nessuna firma Windows. Updater basato su `/releases/latest` con verifica SHA-256.

**[V]** `npm run dist:linux` esiste e il README dichiara Linux e ChromeOS, ma **nessun artefatto Linux è presente nelle release**.

**[V]** Nessun file `LICENSE` nel repository; `LICENZE.md` indica la licenza del codice come «da scegliere dal titolare».

## 9. Sicurezza e privacy

**[V]** `npm audit --omit=dev` → **3 vulnerabilità high**: `sharp` (CVE-2026-33327, CVE-2026-33328, CVE-2026-35590, CVE-2026-35591, libvips), `@huggingface/transformers` e `piper-tts-web` per transitività. Nessun fix disponibile. `sharp` è usato da transformers.js in ambiente Node, non nel bundle browser: il rischio è di filiera, non di esecuzione nell'app.

**[V]** Local-first reale: nessuna richiesta di rete a Runtime oltre agli asset locali; l'unica rete è l'updater desktop verso `api.github.com` e il download della release. PIN locale dichiarato non crittografico. Backup JSON in chiaro contenente dati pseudonimi del bambino.

## 10. Cosa non è stato possibile verificare

- Uso reale dell'app su telefono, tablet, LIM e con screen reader (NVDA, VoiceOver, TalkBack).
- Misure di avvio, RAM, CPU e GPU su dispositivi da 4–8 GB.
- Installazione dei pacchetti su macchine pulite e aggiornamento da 1.3.0 a 1.4.0.
- Efficacia didattica con bambini: richiede osservazione e disegno di ricerca, non è un test software.
- Esecuzione dei test e2e (browser assente) e dei test di accessibilità automatici (non presenti).
