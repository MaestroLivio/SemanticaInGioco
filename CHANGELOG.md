# Changelog

## 1.6.1 — 3 dicembre 2026

- Esercizi e storie partono senza indizi automatici: gli esempi si aprono su richiesta, le scelte composte si valutano alla conferma e la barra CAA non mostra il bersaglio. Corretti l’ordine delle coppie, delle frasi e delle alternative nei racconti.
- Consegna, feedback e stato dei dialoghi vengono ripristinati quando si cambia attività o si riavvia una sessione. L’editor apre in anteprima l’esercizio selezionato.
- Layout responsive corretto per esercizi, barra CAA, dialoghi, ambienti, mappe e report adulti. Le tabelle ampie scorrono nel proprio contenitore.
- Verifiche e limiti in [AUDIT_INTERFACCIA.md](AUDIT_INTERFACCIA.md): sei viewport su Chromium e WebKit, 154 test unitari e 25 end-to-end.

## 1.6.0 — 2 dicembre 2026

Release che chiude tutti i 43 interventi del piano.

### Aggiunto

- **Attività aperte con criterio dichiarato** (`DID-005`): 15 attività `open-recall` (una per ogni modulo da m4 a m18) e criterio di accettazione obbligatorio per attività aperte, intruso e categorizzazione. La banca passa a **447 item validati**, 0 celle sotto soglia.
- **Gruppi classe** (`TCH-003`): nome, membri, percorso facoltativo, tentativi e risposte autonome del gruppo, eliminazione sicura; un profilo eliminato esce dai gruppi nella stessa transazione.
- **Editor di esercizi** (`TCH-004`): composizione `choose-image`, `choose-label` e `ordering` con concetti esistenti, validazione, salvataggio separato dalla banca curata, gioco nella sessione «custom», esportazione JSON.
- **Missioni con progressione** (`GAM-001`) e **album delle parole** (`GAM-002`): stato completato per profilo e album per categoria con spazi ancora vuoti, disattivabile.
- **Ripasso più mirato** (`ADP-002`): la coda dichiara scadenza, difficoltà, parola mai vista o familiare, con limite e senza duplicati.
- **Percorso più controllabile** (`UX-002`, `UX-005`–`UX-007`, `UX-009`): conferma e ripresa dell’uscita, home a un solo pulsante, sessione essenziale, ritorno fisso all’area bambino, rotte con hash e tasto indietro.
- **Linguaggio coerente** (`UX-010`): glossario delle azioni («Avvia», «Apri», «Ascolta», «Torna», «Esci») applicato e documentato.
- **Strumenti di qualità**: suggeritore deterministico delle lacune (`AI-001`, `CONTENT_SUGGESTIONS.md`), baseline di avvio/memoria/bundle (`PERF-001`, `docs/performance/baseline.json`), baseline visiva Playwright (`GFX-002`), laboratorio LLM locale opt-in e non eseguito (`AI-002`, `docs/LLM_LAB.md`).
- **Schema e revisione** (`ARCH-001`): audit delle revisioni nel report, con 0 revisioni umane dichiarate su 814 contenuti; nessuna revisione inventata.

### Cambiato

- **Interruttore inglese ritirato** (`BUG-006`): la copertura non è completa e un’interfaccia mezza tradotta è peggio dell’italiano. La scelta è dichiarata nelle impostazioni.
- **Renderer della sessione** (`ARCH-002`): `ExerciseView` e riepilogo estratti in `src/ui/session/`; `SessionPlayer` passa da 1354 a 119 righe.

### Note

- Verificato con `npx tsc -b --force`, **154 test unitari**, **13 test end-to-end** (inclusi i nuovi flussi e la baseline visiva) e `npm run content:report`: 447 item, 0 celle sotto soglia, schema 0 problemi.
- **Limiti dichiarati**: nessuna macchina Windows, nessun lettore di schermo reale, nessuna revisione didattica umana dei contenuti, `AI-002` non eseguito senza modello locale, `PERF-001`/`GFX-002` su una sola piattaforma (Apple M2/Chromium).
- La verifica visiva è una baseline di regressione, non una revisione estetica: gli screenshot sono in `e2e/visual.spec.ts-snapshots/`.

## Non rilasciato

### Aggiunto

- **Prerequisiti verificabili** (`DID-004`): i percorsi dichiarano i moduli che conviene aver incontrato (`requirements` in `paths.ts`). L'area adulti confronta i requisiti con i tentativi del profilo attivo, spiega quale modulo manca e perché, e lascia avviare in un clic; nessun avviso nel percorso del bambino.
- **Report operativo e confronto tra periodi** (`TCH-001`, `TCH-002`): `src/engine/report.ts` aggrega un periodo scelto (7, 14, 30 giorni o tutto), tiene separate le dimensioni con la loro numerosità e propone 3–5 azioni avviabili con la ragione. Il confronto con il periodo precedente dichiara n per cella e segnala i campioni sotto 5; nessun punteggio complessivo. La stampa ripete le intestazioni e riporta «dati locali, non clinici».
- **Report di copertura della banca** (`DID-001`): `npm run content:report` misura modulo × livello × tipo e scrive `docs/improvement-plan/CONTENT_COVERAGE.md` con matrice, buchi sotto la soglia di 3 item e concetti del lessico non ancora esercitati. Il report si rigenera dai dati: nessun numero resta scritto a mano. `src/data/coverage.test.ts` fallisce se un modulo attivo scende sotto soglia in un livello dichiarato.
- **72 item curati** in `src/data/bank-coverage.ts`: la banca passa da 360 a **432 item validati**, con copertura piena dei livelli 5–6 dei moduli che li dichiarano (associazioni, sinonimi, contrari, polisemia) e delle celle che erano vuote. Restano 10 combinazioni modulo × tipo dichiarate senza item, elencate nel report.

### Note

- Verificato con `npx tsc -b --force`, **139 test unitari** e **10 test end-to-end**. Gli item nuovi sono validati a runtime da `engine/validate.ts`; la revisione didattica umana degli item aggiunti resta da fare prima dell'uso in classe. La stampa del report è verificata solo per regole CSS, non con una stampa PDF reale.
- Questa sezione è successiva al tag `v1.5.1` e arriverà nella release seguente.

## 1.5.1 — pacchetti desktop riparati, regione live unica e schermi piccoli

### Aggiunto

- **Una sola regione live per schermata** (`A11Y-003`): un annunciatore unico con canali polite/assertive e accorpamento a 400 ms (`src/ui/announcer.tsx`, montato in `main.tsx`). Storie, sessioni, impostazioni voce e aggiornamenti non hanno più regioni live locali: l'annuncio di una risposta è sintetico (esito, spiegazione e conteggio insieme), e sequenza ordinata e osservazione del transfer passano dallo stesso canale. Un test end-to-end verifica che a schermo ci sia una sola regione live non vuota.

- **Sessione a schermo pieno su telefono e tablet**: durante gli esercizi la pagina non scorre più. L'esercizio usa l'altezza reale del viewport, le immagini si restringono per lasciare spazio a consegna e comandi, e solo aiuti e feedback possono scorrere dentro il proprio riquadro. Su telefono e tablet l'intestazione dell'app lascia il posto all'esercizio; l'uscita resta nel comando «Esci».
- **Menu e contenuti adattati**: recall e descrizione passano a una colonna sotto i 720 px, niente scorrimento orizzontale e niente spazio morto in fondo alla pagina.

- **Scala di aiuti a sei passi** (`DID-002`): riflessione, indizio semantico, supporto visivo, strategia, caso simile, guida completa. La soluzione compare solo nell'ultimo passo; ogni passo è ascoltabile e ha un'etichetta per l'adulto. Il limite (1–6) si sceglie nel profilo.
- **Adattamento guidato dal tipo di errore** (`ADP-001`): il tentativo registra la famiglia dell'errore (categoria, relazione, ordine, percezione, altro) e il primo aiuto cambia di conseguenza. `suggestLevel` ora rispetta le soglie di padronanza del profilo.
- **Audit WCAG 2.2 AA automatico** (`A11Y-001`): `e2e/a11y.spec.ts` esegue axe su dieci schermate e fallisce su violazioni `critical`/`serious`; gira in CI con gli altri test end-to-end.

### Corretto

- **Pacchetti desktop senza la build web**: la release automatica eseguiva `electron-builder` senza `npm run build`. Il pacchetto Windows 1.5.0 conteneva solo gli asset della voce neurale, senza `index.html`: all'avvio l'app rispondeva «Risorsa non trovata» su una pagina bianca. Ora la workflow compila prima di impacchettare e `beforePack` rifiuta un `dist` senza `index.html` o con asset mancanti.
- Nomi accessibili che non contenevano il testo visibile (WCAG 2.5.3): pulsanti lingua «IT»/«EN», pulsanti «Gioca» dei moduli, pulsante «Ascolta», immagini selezionabili con numero del tasto.
- Contrasto dei testi su fondo soft: contatori dei gruppi e etichette delle relazioni passano da 3,7–4,3:1 a ≥ 5,6:1.
- L'audit misura lo stato d'uso: le animazioni d'ingresso non vengono campionate a metà transizione.

### Note

- Verificato con `npx tsc -b --force`, **123 test unitari** e **9 test end-to-end** (inclusi audit axe e regione live unica). La sessione è verificata senza scorrimento a 390×844, 768×1024 e 844×390 (`e2e/mobile.spec.ts`). Non sono state fatte prove con lettori di schermo reali, su dispositivi fisici o a zoom 200%: i limiti sono elencati in `ACCESSIBILITA.md`.
- 20 interventi su 43 completati; i 23 restanti sono elencati in `docs/improvement-plan/IMPLEMENTATION_CHECKLIST.md`.

## 1.5.0 — accessibilità, transfer osservabile e release automatizzata

### Corretto

- **Scansione assistita**: la callback inline del player riavviava l'effetto a ogni render, azzerando la scansione. Ora passa da un ref e l'indice è limitato al numero di alternative (`BUG-001`).
- **Mappe semantiche**: il grafo aveva `role="img"`, che rendeva presentazionali i pulsanti dei nodi e li toglieva ai lettori di schermo. Ora è un gruppo etichettato (`BUG-002`).
- **Dialoghi**: focus trap, ritorno del focus all'elemento di partenza e Escape stabile senza riavvii (`BUG-004`).
- **Radiogroup**: roving tabindex, frecce, Home/End (`BUG-005`).
- **Registrazioni audio**: l'object URL veniva creato a ogni render e mai revocato, trattenendo in memoria tutte le voci. Ora nasce in un effetto e viene rilasciato alla smontaggio (`BUG-007`).
- **Suite end-to-end**: non era eseguibile. I metadati `._*` di macOS rompevano la raccolta e la porta 4173 era occupata da un'altra applicazione, così i test giravano sul progetto sbagliato. Ora la suite usa la porta 4377 con `--strictPort`, ignora i metadati e gira anche in CI (`BUG-003`).

### Aggiunto

- **Transfer registrabile**: nel riepilogo tre pulsanti *Fatto* / *Da riprovare* / *Non fatto* salvano un'osservazione dell'adulto; la dashboard la mostra senza trasformarla in punteggio (`DID-003`).
- **«Avvia la sessione consigliata»**: dal report il prossimo passo si avvia con un pulsante, usando moduli, livello, modalità e concetti già calcolati (`UX-001`).
- **Alta leggibilità**: opzione di profilo con spaziatura e interlinea maggiori, più regole per il contrasto forzato di Windows (`A11Y-002`).
- **Attesa delle rotte differite**: segnaposto con titolo e struttura invece di una riga di testo (`UX-008`).
- **Informativa privacy per la scuola** in `docs/PRIVACY_SCUOLA.md`, con avviso prima di esportare un backup che contiene registrazioni (`PRIV-001`).
- **Guida «I primi 15 minuti»** con dieci domande frequenti, in `docs/GUIDA_PRIMI_15_MINUTI.md` (`DOC-003`).
- **Licenza del codice MIT** con `LICENSE` e `NOTICE`: i pittogrammi ARASAAC restano CC BY-NC-SA 4.0, uso non commerciale, e il vincolo è dichiarato (`DOC-001`).
- **Presidio delle vulnerabilità** in `SECURITY.md`, con le CVE transitive di `sharp`, il rischio effettivo e la data di revisione; audit informativo in CI (`SEC-001`).
- **Release automatica**: `.github/workflows/release.yml` compila macOS, Windows e Linux su tag, genera `SHA256SUMS.txt` e pubblica i pacchetti (`DIST-001`, `DIST-002`).

### Cambiato

- Versione 1.5.0; `license` dichiarata in `package.json`.

### Note

- **Release incrementale**: 17 interventi su 43 sono completati e verificati. I restanti 26 (inglese completo, audit axe, scala di aiuti a sette passi, editor esercizi, gruppi classe, rotte con URL, missioni, laboratorio LLM e altri) sono elencati in `docs/improvement-plan/IMPLEMENTATION_CHECKLIST.md` e non sono inclusi in questa versione.
- Verificato con `npx tsc -b --force`, **110 test** e **3 test e2e**. Non sono state fatte prove con lettori di schermo reali, su tablet o LIM, né misure prestazionali: i limiti sono in `ACCESSIBILITA.md` e in `SECURITY.md`.
- I pacchetti non sono firmati né notarizzati: macOS richiede l'apertura con tasto destro › Apri, Windows mostra l'avviso SmartScreen.

## 1.4.0 — nuova veste grafica, animazioni e uso comodo da telefono

### Aggiunto

- **Nuovo design system**: sfondo caldo con atmosfera morbida, testata in vetro, tipografia più grande e leggibile, spaziature più generose. I token di colore, raggio, ombra e movimento in `:root` sono stati riscritti; il resto è un livello di override in coda a `styles.css`, senza riscrivere le classi esistenti.
- **Pulsanti e carte con profondità**: rilievo 3D, riflesso diagonale al passaggio, stato premuto che si abbassa; le carte hanno bordo colorato e ombra propria.
- **Home del bambino colorata per area**: ogni gruppo di attività ha la sua tinta, così il bambino riconosce dove si trova senza leggere.
- **Coriandoli** (`src/ui/Confetti.tsx`): decorativi, `aria-hidden`, compaiono sulla risposta corretta e nel riepilogo di sessione (28 pezzi). Non aggiungono testo né suoni.
- **Movimento sulle immagini-stimolo**: comparsa con leggero rimbalzo, cenno di diniego sull'errore; barra di avanzamento con gradiente animato; barra CAA che sale dal basso; comparsa ordinata delle carte; apertura ammorbidita di modali e pannelli.
- **Layout per telefono**: punti di rottura a 900, 720 e 430 px, orientamento orizzontale basso e `hover: none`, con bersagli tattili più ampi e testata che resta utilizzabile su schermi stretti.

### Cambiato

- Colore del tema portato a `#fff8ee` in `index.html` e in `public/manifest.webmanifest` (sfondo e barra del browser coerenti con la nuova atmosfera).
- Le classi delle modalità visive (`is-contrast`, `is-reduced-motion`, `is-essential`) sono applicate anche a `<html>`, perché sfondo e livelli sovrapposti stanno fuori da `.app`.
- Versione 1.4.0.

### Note

- **Accessibilità del movimento invariata**: le animazioni si spengono con `prefers-reduced-motion`, con la modalità movimento ridotto, con la modalità essenziale e con l'alto contrasto.
- Nessun font esterno e nessuna dipendenza nuova: l'app resta utilizzabile offline. Il carattere è quello di sistema, reso più espressivo con pesi, spaziatura e colore.
- Alcuni bordi usano `color-mix()`, con il valore precedente come ripiego nei browser che non lo supportano.
- Verificato con `npx tsc -b`, **110 test** e `npm run build:web`; la home è stata ispezionata nella preview. Non è stata fatta una prova su dispositivo mobile reale né una revisione di tutti i contrasti con uno strumento esterno.

## 1.3.0 — menu unificato, voce neurale più affidabile e integrità dei dati

### Aggiunto

- **Menu principale a sottomenu** nella home del bambino: quattro aree (Parole e categorie, Relazioni e racconto, Storie e mappe, Esplora il mondo) al posto di tre sezioni sovrapposte e di venti schede tutte visibili. I moduli 19 e 20 non sono più duplicati tra “Attività” e “Storie e mappe”.
- **Area adulti a due livelli**: tre gruppi (Bambini, Didattica, Dati e impostazioni) con sottomenu per le sezioni operative; “Progressi e note” unifica dashboard e annotazioni, “Backup, qualità e sicurezza” unifica i controlli sui dati.
- **Verifica SHA-256 degli aggiornamenti**: l’updater legge `SHA256SUMS.txt` dalla release, calcola l’hash del file scaricato e rifiuta i download non corrispondenti. Il pannello Aggiornamenti dichiara se il file è verificato.
- **Backup completo delle registrazioni**: i Blob audio vengono serializzati in base64 nell’export JSON e ricostruiti all’importazione.
- **Cancellazione a cascata del profilo** in una sola transazione IndexedDB: profilo, tentativi, note, contenuti personalizzati, sessioni e registrazioni collegate.
- **Test CI** (`.github/workflows/ci.yml`): typecheck, test unitari, build web e controllo dei file AppleDouble.
- **Soglia di autonomia configurabile** nel profilo (`masteryIndependent`), usata dalla home e dal riepilogo.
- Test aggiuntivi per il parsing dei checksum e le regole di aggiornamento: **110 test totali**.

### Cambiato

- **Piper più affidabile**: con motore `auto`, dopo un riavvio l’app usa il modello neurale già installato invece di ricadere subito sulla voce di sistema; l’installazione imposta il profilo su `neural`; `prepareSpeech('auto')` carica Piper se presente.
- **Coppie**: l’abbinamento esplorativo sbagliato mostra il feedback ma non registra un tentativo: l’errore entra nelle statistiche solo alla conferma.
- **Prossimo passo**: per le parole in difficoltà il livello non è più fissato a 2, ma deriva da `suggestLevel`.
- **Importazione backup**: ricarica anche le impostazioni globali (`meta`) e applica i valori di riserva ai profili importati.
- **Registrazioni**: le nuove registrazioni sono legate al profilo attivo; quelle precedenti restano visibili come libreria condivisa.
- **Code-splitting delle route**: la home carica subito solo il necessario; area adulti, sessione, atlante, storie, mappe, ambienti e impostazioni arrivano su richiesta.
- Versione 1.3.0.

### Note

- La build web continua a non includere Piper: usa la voce del dispositivo o le registrazioni locali e lo dichiara.
- Se una release non pubblica `SHA256SUMS.txt`, l’aggiornamento procede ma il pannello segnala che il file non è stato verificato.
- I pacchetti restano non firmati con certificato di sviluppatore: macOS e Windows mostrano l’avviso al primo avvio.

## 1.2.0 — ridisegno didattico e versione web

### Aggiunto

- **Ciclo didattico della sessione** (`src/engine/pedagogy.ts`): riscaldamento con una parola nota, esempio svolto con ragionamento esplicito (I do), pratica guidata (we do), pratica autonoma senza riduzione automatica delle alternative (you do), chiusura con compiti di transfer. Ogni fase dichiara che cosa sente il bambino e perché esiste, e mostra o nasconde gli aiuti di conseguenza.
- **Scheda parola** (`src/ui/WordCard.tsx`): immagine, definizione, categoria, funzione, caratteristiche, luogo, uso, esempio e parole collegate, tutti ascoltabili riga per riga. Si apre dalla parola del giorno, dall'atlante e come modello in sessione. L'esempio non è più duplicato nella griglia.
- **Feedback contrastivo sull'errore**: `analyseSelection`, `analysePair`, `analyseCategorize`, `analyseOrder` distinguono errore di categoria affine, gruppo diverso, relazione tematica, selezione parziale e ordine, e spiegano la differenza con i dati reali del lessico. Nessun messaggio punitivo.
- **Esempio svolto** (`workedExample`) con i passaggi del ragionamento e il modello completo dopo due tentativi.
- **Transfer fuori dallo schermo**: ogni sessione chiude con due o tre compiti derivati dalle relazioni, funzioni e contesti dei concetti incontrati.
- **Prossimo passo** (`nextStepRecommendation`): proposta didattica con ragione scritta, concetti, moduli, livello e modalità; visibile nella home del bambino, nel riepilogo e nella dashboard, e avviabile con un tocco.
- **Parola del giorno** e **mini-lezione** sul concetto scelto (`conceptLesson`): tre attività generate sul concetto, senza passare dalla banca, così la parola mostrata è davvero quella.
- **Guida per l'adulto in sessione**: pannello richiudibile con obiettivo del modulo e indicazioni operative, accanto al bambino e non davanti.
- **Build web** (`npm run build:web`): sostituisce il motore neurale con una variante che dichiara il limite, elimina il chunk WebAssembly da ~45 MB e produce 482 file / 3,7 MB.
- **Aggiornamento automatico dell'app desktop** (`electron/updater.cjs`, `electron/updater-rules.cjs`): a ogni avvio l'app interroga le release GitHub, confronta la versione, scarica solo il file della propria piattaforma (DMG arm64/x64 per macOS, installer NSIS x64 per Windows, AppImage per Linux), poi si chiude e apre l'installer. Avanzamento visibile in un avviso non invasivo; durante una sessione non si chiude da sola. Pannello «Aggiornamenti» in Impostazioni con «Controlla ora», note della release e interruttore «Installa automaticamente all'avvio» (preferenza salvata in `aggiornamenti.json` nella cartella dati). Il renderer non ha accesso alla rete: parla al processo principale via `electron/preload.cjs` (`contextBridge` + IPC), con URL delle release limitati a `https://github.com/`.
- **Progressive Web App pubblicata**: build statica servita da GitHub Pages su <https://maestrolivio.github.io/SemanticaInGioco/> (branch `gh-pages`), installabile da Chrome/Edge e Safari, offline dopo la prima visita. Release dedicata `v1.2.0-pwa` con `semantica-in-gioco-1.2.0-pwa.zip` (500 file, 3,7 MB).
- **Distribuzione su GitHub**: repository <https://github.com/MaestroLivio/SemanticaInGioco> e release con installer macOS arm64, Windows x64 e archivio web.
- 23 nuovi test (modello didattico e mini-lezione) e 10 sulle regole dell'aggiornamento: **105 test totali**.

### Cambiato

- I pittogrammi sono serviti in **WebP** (q78): stessa resa, circa un quarto del peso; lo script `npm run stimuli` converte al download.
- `planSession` accetta `startWithModel` per le mini-lezioni nate da una scheda parola.
- Un plugin di build rimuove i file `._*` creati da macOS sui volumi ExFAT, che alcuni host rifiutano.
- Vitest esclude i file `._*` dalla raccolta dei test.
- Versione 1.2.0; la documentazione didattica è in `PEDAGOGIA.md`.

### Note

- Nella build web la voce neurale Piper non è disponibile: si usa la voce italiana del dispositivo o le registrazioni personalizzate, e l'app lo dichiara in Impostazioni → Voce e modello. L'app desktop continua a includerla.
- Pacchetti 1.2.0 rigenerati per macOS arm64 (`npm run dist:mac:arm`) e Windows x64 (`npm run dist:win:x64`); le altre architetture restano alla 1.0.0.
- L'aggiornamento automatico apre l'installer ma non firma nulla: su macOS il DMG va trascinato in Applicazioni, su Windows l'installer NSIS chiede conferma. Non c'è ancora una verifica crittografica del file scaricato oltre al TLS di GitHub.
- Il modello didattico è motivato e verificato nei suoi comportamenti software, non con uno studio controllato: resta uno strumento educativo, non una terapia.

## 1.1.0 — motore vocale neurale (in verifica)

### Aggiunto

- **Livello audio astratto** (`src/state/tts/`): `SpeechEngine` con tre implementazioni — `NeuralSpeechEngine` (Piper via WebAssembly, modello `it_IT-paola-medium`), `RecordedSpeechEngine` (pacchetto audio pregenerato) e `SystemSpeechEngine` (voce del dispositivo come fallback).
- **Normalizzazione italiana** prima della sintesi: numeri, decimali, migliaia, unità di misura, sigle, simboli; dizionario di pronuncia per gli omografi, applicato solo all'audio e mai al testo mostrato.
- **Coda vocale** con priorità, interruzione immediata e ripetizioni; una sola voce alla volta.
- **Cache audio persistente** su IndexedDB separato (`semantica-tts-cache`), con chiave testo+voce+versione+velocità, limite di spazio e rimozione delle voci meno usate.
- **Pannello adulti “Voce e modello”** in Impostazioni: stato del motore, download esplicito del modello, dimensione, licenza, stato offline, spazio occupato dalla cache, rimozione del modello.
- Nuove preferenze di profilo audio: motore, velocità lenta, ripetizioni della consegna, pausa prima/dopo, ripetizione della sola parola target, lettura dei feedback.
- 18 nuovi test automatici (normalizzazione, coda, chiave di cache): **72 test totali**.

### Note

- I profili creati con la 1.0.0 ricevono i nuovi campi audio con valori di riserva, senza migrazioni distruttive del database.
- La build copia in `dist/` gli asset WebAssembly di Piper (`onnx/`, `piper/`, `worker/`, ~108 MB) e carica il runtime in un chunk separato (~45 MB, ~12,9 MB gzip) solo quando serve. Con `SEMANTICA_SKIP_TTS_ASSETS=1` la copia viene saltata.

## 1.0.0 — prima versione completa

### Fase 1 — Fondamenta

- Architettura React + TypeScript + Vite, PWA installabile con service worker e funzionamento offline.
- Profili locali pseudonimi su IndexedDB, import/export JSON, cancellazione effettiva.
- Archivio lessicale con relazioni tipizzate e 289 concetti illustrati tramite pittogrammi ARASAAC locali (CC BY-NC-SA 4.0, con attribuzione).
- Sintesi vocale italiana del dispositivo con ripetizione illimitata, velocità/volume, avviso quando la voce italiana manca.
- Design system accessibile: alt contrasto, animazioni ridotte, modalità essenziale/standard/esplorazione, bersagli grandi per LIM.
- Opzione per profilo **Solo caratteri maiuscoli**: l'intera interfaccia, comprese le etichette dei simboli, passa in maiuscolo senza modificare i contenuti salvati.

### Fase 2 — Nucleo semantico

- Moduli 1-6 completi e operativi: parole e immagini, categorie, funzioni, attributi, associazioni, intruso semantico.
- Banca curata con validazione automatica: risposta corretta fra le opzioni, immagini non duplicate, contenitori coerenti, tutte le risposte accettate.
- Categorizzazione, coppie, intruso con criterio esplicito e spiegazione assistita.

### Fase 3 — Espansione didattica

- Moduli 7-15: sinonimi, contrari, relazioni spaziali, temporali, verbi, agente-azione-oggetto, indovina dalla descrizione, descrizione con mappa semantica, recupero lessicale con aiuti graduati e indizio fonologico opzionale.
- Scena spaziale interattiva con alternativa al trascinamento.
- Composizione di frasi con simboli.

### Fase 4 — Semantica avanzata

- Moduli 16-18: assurdità e anomalie (con distinzione reale/fantastico), inferenze e cause, polisemia.
- 20 microstorie illustrate con domande esplicite, inferenziali, di sequenza e lessicali.
- 30 mappe semantiche con relazioni tipizzate ed elenco accessibile equivalente al grafo.

### Fase 5 — Ambientazioni

- Sei ambienti 2D: casa, supermercato, fattoria, città, bosco, scuola.
- Esplorazione libera senza valutazione e missioni con obiettivo semantico.

### Fase 6 — Adattività e monitoraggio

- Motore adattivo con alternative, indizi e richiesta di recupero regolati sulle prestazioni; i tempi non penalizzano.
- Consolidamento basato su sessioni e tipi di attività diversi, con soglie configurabili.
- Ripetizione distribuita 1-3-7-14 giorni.
- Generatore di sessioni bilanciato con alternanza dei moduli e filtro sui concetti.
- Dashboard con dimensioni separate, export CSV, stampa/PDF, annotazioni osservative.
- Barra CAA con nove parole funzionali sempre disponibile.

### Fase 7 — Completamento e validazione

- 360 esercizi validati (nessuno escluso), 10 percorsi didattici, 6 ambienti, 30 mappe, 20 storie.
- Test automatici (Vitest) su contenuti e motore: 54 test; test end-to-end Playwright inclusi ed eseguiti con Chromium (3/3).
- Documentazione: README, architettura, guida insegnante, guida contenuti, accessibilità, test.
- Contenuti personalizzati con fotografie e registrazioni vocali facoltative.

### Correzioni dopo la verifica in browser

- Scrittura su IndexedDB: i `put` passavano una chiave esplicita a store con chiave in-line, causando `DataError` e la perdita di profili e tentativi al ricaricamento. Ora la chiave resta nel record.
- Miniature delle storie nella schermata bambino: la sorgente immagine era sempre vuota e mostrava "Immagine non disponibile". Ora usa il pittogramma della parola chiave della storia.
- Barra CAA: la parola in gioco veniva passata come `undefined`. Ora il pulsante "Simboli" può ripetere la parola dell'esercizio e inserirla nella frase.

### Fase 8 — Distribuzione desktop

- Contenitore Electron con isolamento (`contextIsolation`, `sandbox`, nessun Node nel renderer), istanza singola, menu italiano, stampa/PDF e apertura dei link esterni nel browser di sistema.
- Correzione durante la verifica: la build è servita dal protocollo interno `app://bundle` invece di `file://`, che bloccava i moduli ES lasciando la finestra vuota.
- Pacchetti generati in `release/`: DMG e ZIP macOS arm64/x64, installer NSIS e ZIP Windows x64, AppImage/deb/tar.gz Linux arm64/x64, archivio PWA per ChromeOS.
- Avvio del pacchetto macOS verificato con Playwright; guida di installazione per i quattro sistemi in `INSTALLAZIONE.md`.
- Icona e metadati (nome, versione, descrizione) applicati all'eseguibile e all'installer Windows tramite wine di Wineskin, con prefisso isolato; verifica delle risorse PE nel file finale.
- I pacchetti non sono firmati digitalmente e non includono aggiornamenti automatici.

### Fase 9 — Revisione dei contenuti e ascolto

- Consegne riscritte per essere univoche: le attività sulle azioni chiedono "Quale immagine mostra l'azione di…" invece di "Chi…?", che poteva far pensare a una persona; funzioni, categorie e scene spaziali usano articoli e preposizioni corretti ("Metti la palla dentro la scatola").
- Domande delle storie: ogni opzione concreta mostra i pittogrammi dei concetti che sostiene; prima delle domande compare il riepilogo illustrato di tutte le scene, riascoltabili una per una.
- Ascolto esteso a moduli, ambienti, missioni, atlante, mappe, scene della storia, domande, opzioni e spiegazioni, con pulsanti dedicati e ripetizione illimitata.
- Simboli grafici SVG locali in tutti i pulsanti: icona a sinistra del testo, controlli di ascolto con altoparlante dedicato e bersagli più ampi, così l'azione è riconoscibile anche senza leggere.
- Test aggiornati a 54 (27 contenuti + 27 motore), inclusi i controlli su immagini delle storie, consegne delle azioni e grammatica delle scene spaziali.

### Lingua dell'interfaccia: italiano e inglese britannico

- Nuova preferenza del dispositivo `GlobalSettings.language` (`it` | `en`), con selettore **IT / EN** nell'intestazione e in Impostazioni. È una scelta del dispositivo, non del singolo profilo: non modifica profili, tentativi, annotazioni o contenuti.
- Dizionario centrale `src/i18n/strings.ts` con chiavi semantiche `{ it, en }` (inglese britannico: *colour, organisation, licence, programme, recognise, behaviour*) e API `translate(language, key, vars)` / `useI18n()` con `htmlLang` (`it` / `en-GB`).
- `<html lang>` ora segue la lingua scelta, così screen reader e correttori ricevono il codice corretto.
- Interfaccia convertita: struttura e navigazione, PIN dell'area adulti, home, home del bambino (attività, ambienti, storie, mappe, scelta del livello), impostazioni, pannello Voce e modello, informazioni e licenze, pulsanti comuni (Ascolta, Chiudi, Annulla, Ripeti).
- Barra CAA bilingue: le nove parole funzionali hanno etichetta e pronuncia inglese (`I want`, `I don't want`, `More`, `Stop`, `Help`, `Repeat`…), così resta utilizzabile quando l'interfaccia è in inglese.
- Dati strutturali con campi inglesi facoltativi: titolo e obiettivo dei 20 moduli, etichetta, singolare e definizione delle 26 categorie, con gli helper `moduleTitleIn`, `moduleGoalIn`, `categoryLabel`, `categorySingular`, `categoryDefinition` e riserva italiana se il campo manca.
- I contenuti lessicali (lemmi, definizioni, consegne, banca esercizi, storie, mappe, ambienti, percorsi) **restano in italiano**: nessuna traduzione automatica non revisionata. In inglese l'app li mostra in italiano e lo dichiara in *Informazioni → Lingua dei contenuti*.
- Verifiche: `npx tsc -b` pulito, 72 test invariati (27 contenuti + 27 motore + 18 voce), `npm run build` riuscito con `SEMANTICA_SKIP_TTS_ASSETS=1`. L'interfaccia inglese non è stata ancora ispezionata in browser: va guardata su schermo, comprese le etichette lunghe dei moduli.

### Pacchetti rigenerati (5 novembre 2026)

- Release desktop ricostruita dopo le modifiche alla lingua, con la stessa versione 1.0.0: macOS (DMG e ZIP, arm64 e x64), Windows (installer NSIS e ZIP x64), Linux (AppImage, deb e tar.gz per x64 e arm64), più l'archivio PWA per ChromeOS e Android.
- Gli ZIP macOS e i tar.gz Linux della prima passata erano troncati perché la compressione di un payload di ~950 MB superava il tempo disponibile: sono stati rifatti fino al completamento e verificati per dimensione e data.
- Windows è stato prodotto **senza wine**: electron-builder ha aggiornato le risorse dell'eseguibile con i propri strumenti, firma saltata. Formato verificato (PE32 NSIS), icona e metadati non ispezionati.
- `release/SHA256SUMS.txt` rigenerato su tutti gli artefatti; i log di build sono stati rimossi dalla cartella di release.
- Android: nessun pacchetto nativo (Electron non produce APK). La via documentata è la PWA installata da Chrome. ChromeOS usa la stessa PWA oppure il .deb su Crostini.
- Nessun pacchetto è stato avviato su Windows, Linux, ChromeOS o Android in questa sessione: la verifica è limitata a formato, dimensione e integrità degli archivi.

### Limiti dichiarati in questa versione

- Sincronizzazione cloud non implementata (per scelta: local-first).
- Riconoscimento vocale non implementato: non è un prerequisito e non verrebbe usato per valutare la pronuncia.
- Il PIN dell'area adulti è un filtro locale, non una protezione crittografica.
- I browser per i test end-to-end non sono inclusi nel repository.
- Le risposte astratte delle storie (per esempio "Che cosa vuol dire simile?") restano senza pittogramma: un'immagine sarebbe fuorviante. Le opzioni concrete hanno sempre il supporto visivo.
