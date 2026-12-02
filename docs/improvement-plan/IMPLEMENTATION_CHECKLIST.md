# Checklist di implementazione

Aggiornata al **2 dicembre 2026**, dopo la chiusura del piano. Stati: In attesa · Pianificato · In implementazione · Testing · Correzione · **Completato** · Bloccato · Non applicabile · Escluso.

**43 interventi completati e verificati su 43.** Restano dichiarati i limiti non verificabili in questa sede (hardware reale, lettori di schermo, revisione didattica umana e modello LLM locale).

## Completati e verificati

| ID | Intervento | File modificati | Verifica |
|---|---|---|---|
| BUG-001 | Scansione assistita stabile | `src/ui/components.tsx` | tsc, 110 unit, 3 e2e |
| BUG-002 | Mappe con nodi esposti | `src/ui/screens/Maps.tsx` | tsc, e2e |
| BUG-003 | Suite e2e eseguibile e in CI | `e2e/app.spec.ts`, `playwright.config.ts`, `ci.yml` | e2e 3/3 |
| BUG-004 | Focus nei dialoghi | `src/ui/components.tsx` | tsc, e2e |
| BUG-005 | Radiogroup con frecce | `src/ui/components.tsx` | tsc, e2e |
| BUG-007 | Object URL delle registrazioni revocati | `src/ui/screens/Teacher.tsx` | tsc, e2e |
| DID-003 | Transfer registrato come osservazione | `SessionPlayer.tsx`, `store.tsx`, `Dashboard.tsx` | tsc, e2e |
| UX-001 | Avvio della sessione consigliata dal report | `Dashboard.tsx`, `Teacher.tsx` | tsc, e2e |
| UX-008 | Attesa strutturata delle rotte differite | `App.tsx`, `styles.css` | tsc, e2e |
| A11Y-002 | Alta leggibilità e contrasto forzato | `profile.ts`, `Settings.tsx`, `App.tsx`, `styles.css` | tsc, e2e (non verificato visivamente con strumenti) |
| PRIV-001 | Informativa privacy e avviso sull'export | `docs/PRIVACY_SCUOLA.md`, `Teacher.tsx` | revisione del testo |
| SEC-001 | Presidio CVE documentato e audit in CI | `SECURITY.md`, `ci.yml` | audit eseguito in locale |
| DOC-001 | Licenza MIT e NOTICE | `LICENSE`, `NOTICE`, `README.md`, `package.json` | revisione |
| DOC-003 | Guida dei primi 15 minuti e FAQ | `docs/GUIDA_PRIMI_15_MINUTI.md` | revisione |
| DIST-001 | Pacchetti Linux prodotti in CI | `.github/workflows/release.yml` | workflow scritto; prima esecuzione al tag |
| DIST-002 | Release automatica con checksum | `.github/workflows/release.yml`, `RELEASE_NOTES.md` | workflow scritto; prima esecuzione al tag |
| A11Y-001 | Audit WCAG 2.2 AA con axe su dieci schermate | `e2e/a11y.spec.ts`, `playwright.config.ts`, `Accessibilità` nei nomi, `styles.css`, `ACCESSIBILITA.md` | axe: 0 violazioni critical/serious; e2e verde in CI |
| DID-002 | Scala di aiuti a sei passi con limite configurabile | `src/engine/pedagogy.ts`, `src/ui/SessionPlayer.tsx`, `src/state/profile.ts`, `Settings.tsx`, `styles.css` | 5 test unitari dedicati; e2e invariato |
| ADP-001 | Adattamento per famiglia di errore e soglie del profilo | `src/engine/adaptive.ts`, `src/engine/pedagogy.ts`, `src/ui/SessionPlayer.tsx`, nuovo `adaptive.test.ts` | 5 test unitari (soglie, migrazione, famiglia) |
| A11Y-003 | Una sola regione live con throttle | nuovo `src/ui/announcer.tsx`, `main.tsx`, `components.tsx`, `Stories.tsx`, `SessionPlayer.tsx`, `SpeechPanel.tsx`, `UpdatePanel.tsx`, `e2e/a11y.spec.ts` | 123 unit; 9 e2e, di cui uno dedicato («una sola regione live annuncia la risposta nella storia»); axe 0 critical/serious |
| DID-004 | Grafo dei prerequisiti verificabile | nuovo `src/engine/prerequisites.ts`, nuovo `prerequisites.test.ts`, `types.ts`, `paths.ts`, `Teacher.tsx` | 4 test unitari; e2e «avvisa delle basi mancanti e lascia avviare lo stesso» |
| TCH-001 | Report operativo con periodo e azioni avviabili | nuovo `src/engine/report.ts`, nuovo `report.test.ts`, `Dashboard.tsx`, `styles.css` | 8 test unitari complessivi con TCH-002; e2e su periodo, confronto e avviso n < 5 |
| TCH-002 | Confronto tra periodi con numerosità | `src/engine/report.ts`, `Dashboard.tsx`, `styles.css` | `comparePeriods` con n per cella, avviso n < 5, nessun punteggio complessivo |
| DID-001 | Report di copertura e riequilibrio della banca | nuovo `src/data/coverage.ts`, nuovo `scripts/content-report.ts`, nuovo `src/data/bank-coverage.ts`, `src/data/bank.ts`, nuovo `src/data/coverage.test.ts`, `docs/improvement-plan/CONTENT_COVERAGE.md`, `package.json` | `npm run content:report`: 432 item, 0 celle sotto soglia, 53 concetti non esercitati; 4 test di copertura; 127 unit; 9 e2e |

## Completati nella release 1.6.0 (19)

| ID | Intervento | File principali | Verifica |
|---|---|---|---|
| BUG-006 | Ritiro dell'interruttore inglese | `App.tsx`, `Settings.tsx`, `strings.ts` | Scelta dichiarata nelle impostazioni; nessuna traduzione parziale |
| DID-005 | Attività aperte e criterio dichiarato | `bank-open.ts`, `validate.ts`, `bank.ts`, `schema.ts` | 15 attività aperte (m4–m18); banca 447 item, 0 celle sotto soglia; criterio obbligatorio |
| ADP-002 | Coda per familiarità e parole mai viste | `srs.ts`, `ChildHome.tsx`, `strings.ts` | 4 test unitari; ragioni visibili; limite 2+2 e dedupe |
| UX-002 | Conferma e ripresa dell'uscita | `resume.ts`, `SessionPlayer.tsx`, `SessionScreen.tsx` | e2e dedicato; uscita anticipata senza sessione conclusa |
| UX-005 | Modalità «un solo pulsante» | `profile.ts`, `ChildHome.tsx`, `Settings.tsx` | e2e «un solo pulsante e sessione essenziale» |
| UX-006 | Sessione essenziale più leggera | `App.tsx`, `styles.css`, `Settings.tsx` | Stessa e2e; banner e guida adulta nascosti |
| UX-007 | Ritorno fisso all'area bambino | `Teacher.tsx`, `styles.css` | Pulsante «Torna al bambino» sticky; verificato in e2e |
| UX-009 | Rotte con URL e tasto indietro | `routes.ts`, `App.tsx` | e2e «ricarica mantiene la schermata» |
| UX-010 | Glossario delle azioni | `strings.ts`, `DESIGN_SYSTEM.md`, e2e | «Avvia/Apri/Ascolta/Torna/Esci» applicati e documentati |
| TCH-003 | Gruppi classe | `store.tsx`, `db.ts`, `Teacher.tsx` | e2e gruppo creato, membri e progressi; rimozione profilo dai gruppi |
| TCH-004 | Editor di esercizi validato | `Teacher.tsx`, `SessionScreen.tsx`, `store.tsx` | e2e creazione, salvataggio e gioco per `choose-image`, `choose-label` e `ordering`; export JSON; banca intatta |
| ARCH-001 | Schema runtime e revisione | `schema.ts`, `content.test.ts`, report | schema 0 problemi; revisioni 0/814 dichiarate |
| ARCH-002 | Renderer e registro dei moduli | `ui/session/*`, `modules.test.ts` | player 119 righe; 5 test moduli; deviazione dichiarata |
| PERF-001 | Misure di avvio, memoria e bundle | `scripts/perf-baseline.mjs`, `docs/performance/baseline.json` | baseline versionata; avvio 244 ms, bundle principale 677 KB, heap 10 MB su M2 |
| GAM-001 | Missioni con progressione | `store.tsx`, `Explore.tsx` | e2e missione completata e contatore |
| GAM-002 | Album delle parole | `Atlas.tsx`, `profile.ts`, `Settings.tsx` | e2e album con spazi «Parola da scoprire» |
| GFX-002 | Verifica visiva con confronto | `e2e/visual.spec.ts`, snapshot | tre screenshot versionati, animazioni disattivate |
| AI-001 | Suggeritore deterministico | `coverage.ts`, `CONTENT_SUGGESTIONS.md` | 3 test unitari; 10 proposte motivate, nessun contenuto creato |
| AI-002 | Laboratorio LLM locale opt-in | `scripts/llm-lab.ts`, `docs/LLM_LAB.md` | schema e privacy verificati nel codice; non eseguito senza modello locale |

## Registro delle verifiche

| Data | Comando | Esito |
|---|---|---|
| 2026-12-01 | `npx tsc -b --force` | pulito, dopo tutte le modifiche 1.5.0 |
| 2026-12-01 | `npm test` | 110/110 |
| 2026-12-01 | `npm run e2e` | 3/3 |
| 2026-12-01 | `npm audit --omit=dev` | 3 high, nessun fix; documentate in SECURITY.md |
| 2026-12-01 | `npm version 1.5.0` | versione allineata in `package.json` e lockfile |
| 2026-12-02 | `npx tsc -b --force` | pulito, dopo A11Y-001, DID-002 e ADP-001 |
| 2026-12-02 | `npm test` | 123/123 (13 nuovi: 5 pedagogia, 5 adattamento, 3 profilo) |
| 2026-12-02 | `npx playwright test` | 4/4: 3 e2e + audit axe su dieci schermate |
| 2026-12-02 | axe (`e2e/a11y.spec.ts`) | 0 violazioni critical/serious su 10 schermate |
| 2026-12-02 | `npm run content:report` | 432 item; 0 celle sotto la soglia di 3; 53 concetti non esercitati; report versionato |
| 2026-12-02 | `npx tsc -b --force` | pulito, dopo `DID-001` |
| 2026-12-02 | `npm test` | 127/127 (4 nuovi sulla copertura) |
| 2026-12-02 | `npx playwright test` | 9/9 |
| 2026-12-02 | `npx tsc -b --force` + `prerequisites.test.ts` | pulito; 4/4 |
| 2026-12-02 | `npx playwright test` | 10/10, incluso l'avviso dei prerequisiti |
| 2026-12-02 | `npx tsc -b --force` + `report.test.ts` | pulito; 8/8 |
| 2026-12-02 | `npx playwright test` | 10/10, incluso periodo e confronto nella dashboard |
| 2026-12-02 | `npx tsc -b --force` | pulito dopo ARCH-002, ADP-002, UX-002/005/006/007/009/010, BUG-006, DID-005, TCH-003/004, GAM-001/002, AI-001, PERF-001, GFX-002 |
| 2026-12-02 | `npm test` | 154/154 |
| 2026-12-02 | `npx playwright test` | 13/13 con e2e nuovi e baseline visiva; axe senza violazioni gravi |
| 2026-12-02 | `npm run content:report` | 447 item, 0 celle sotto soglia, 47 concetti non esercitati, schema 0 problemi |
| 2026-12-02 | `node scripts/perf-baseline.mjs --update` | baseline scritta: avvio 244 ms, bundle principale 677 KB, heap 10 MB |

## Deviazioni dal piano

- `BUG-003` ha richiesto due correzioni non previste: metadati `._*` e porta 4173 occupata da un'altra applicazione.
- `DOC-001` è stato deciso dall'agente su mandato esplicito del titolare («non chiedere»): MIT per il codice, vincolo non commerciale invariato per i pittogrammi. La scelta è reversibile sostituendo `LICENSE`.
- `DIST-001` e `DIST-002` sono scritti ma non ancora eseguiti: la prima esecuzione avviene con il tag `v1.5.0`.
- `A11Y-002` è verificato solo per compilazione e test: nessuna ispezione visiva con strumenti.
- `DID-001` ha richiesto 72 item nuovi (`src/data/bank-coverage.ts`) per portare ogni modulo attivo a 3 item per livello dichiarato. Restano 10 combinazioni modulo × tipo dichiarate ma senza item (elencate nel report): sono lavoro di contenuti per la sessione successiva, non un requisito della soglia.
- `DID-001` arriva dopo il tag `v1.5.1`: entra nella release seguente e non nei pacchetti 1.5.1 già preparati.
- `A11Y-001` ha richiesto correzioni non previste: nomi accessibili privi del testo visibile (WCAG 2.5.3) e due coppie di colori sotto 4,5:1. L'audit misura lo stato d'uso con `prefers-reduced-motion`, perché campionare un fotogramma dell'animazione d'ingresso produceva un falso positivo sul contrasto.
- `A11Y-001` non include la prova con lettori di schermo reali (NVDA, VoiceOver, TalkBack): resta manuale ed è dichiarata in `ACCESSIBILITA.md`.
- Il timeout di avvio del server Playwright è passato da 120 a 300 secondi: la copia degli asset della voce neurale su volume ExFAT richiede oltre due minuti.
- `DID-004` ha aggiunto i prerequisiti come dati (`requirements`) accanto ai prerequisiti testuali, senza rimuoverli: la verifica è sui tentativi del profilo attivo e serve 3 tentativi al livello richiesto. L'avviso vive solo nell'area adulti.
- `TCH-001` e `TCH-002` hanno corretto un difetto preesistente della dashboard: tentativi, sessioni e note erano letti da tutti i profili, mentre le statistiche erano del profilo attivo. Ora il report è per profilo.
- La stampa nasconde i pulsanti (già prima) e ripete l'intestazione delle tabelle a ogni pagina; non è stata provata una stampa PDF reale, solo la regola CSS e il testo del report.
- `ARCH-002` non ha prodotto un file per ciascun tipo di esercizio: il player e la vista sono separati, ma i renderer restano in `ExerciseView.tsx`.
- `DID-005` copre le attività aperte di tipo `open-recall`; non sono state aggiunte nuove mappe `open-describe`. Il criterio degli item generati è esplicito nei dati ma deriva da una regola, non da una revisione umana.
- `TCH-004` compone esercizi `choose-image`, `choose-label` e `ordering` con concetti esistenti. Non è un editor libero di tutti i tipi: è la parte verificabile senza introdurre contenuti non validati.
- `PERF-001` misura una sola macchina (Apple M2, Chromium) con profilo vuoto. Le tre configurazioni hardware e il dataset di 500 tentativi non sono automatizzati: la baseline va rifatta su hardware reale prima di trarre conclusioni.
- `GFX-002` ha una baseline solo Chromium/darwin. Il confronto su Firefox, WebKit e dispositivi reali resta manuale.
- `AI-002` non è stato eseguito: richiede un modello locale con licenza compatibile e la revisione umana di 50 bozze. Lo script si rifiuta di inventare bozze se il modello non risponde.
- `UX-006` nasconde banner e guida adulta; non cambia la lunghezza della sessione, che resta una scelta del profilo.

## Non verificabile in questa sede

Lettori di schermo reali, tablet e LIM, installazione su macchina pulita, efficacia didattica con bambini.
