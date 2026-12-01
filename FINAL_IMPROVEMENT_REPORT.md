# Relazione finale — Semantica in Gioco 1.5.0

Data: 1 dicembre 2026.

## 1. Versione precedente

1.4.0 (commit `89b8228`, release GitHub «Semantica in Gioco 1.4.0», Latest).

## 2. Nuova versione

**1.5.0** — incremento MINOR: nuove funzionalità retrocompatibili, nessuna
modifica incompatibile a dati o formati. Tag `v1.5.0` sul commit `208ddfc`.

## 3. Miglioramenti proposti

**43**, documentati in `docs/improvement-plan/`: 0 P0, 10 P1, 21 P2, 12 P3,
9 quick win. Ogni proposta ha problema, evidenza, soluzione, motivazione
pedagogica e tecnica, criteri di accettazione, test, rischi e rollback.

## 4. Miglioramenti selezionati

**Tutti i 43**, per scelta esplicita del titolare. Registrati in
`SELECTED_IMPROVEMENTS.json`.

## 5. Miglioramenti completati

**17 su 43**, completati e verificati:

BUG-001, BUG-002, BUG-003, BUG-004, BUG-005, BUG-007, DID-003, UX-001,
UX-008, A11Y-002, PRIV-001, SEC-001, DOC-001, DOC-003, DIST-001, DIST-002
(più DOC-001 risolto con licenza MIT).

## 6. Interventi esclusi

Nessuno escluso per scelta. **26 restano non realizzati** e sono dichiarati nel
changelog e nelle note di rilascio: A11Y-001, A11Y-003, BUG-006, DID-001,
DID-002, DID-004, DID-005, ADP-001, ADP-002, UX-002, UX-005, UX-006, UX-007,
UX-009, UX-010, TCH-001, TCH-002, TCH-003, TCH-004, ARCH-001, ARCH-002,
PERF-001, GAM-001, GAM-002, GFX-002, AI-001, AI-002.

## 7. Interventi bloccati

Nessuno bloccato in modo definitivo. Due richiedono risorse esterne:
`AI-002` (modello linguistico locale con licenza compatibile) e `PERF-001`
(misure su tre profili hardware reali).

## 8. Nuove funzionalità

- Transfer fuori dallo schermo registrabile come osservazione (tre esiti).
- «Avvia la sessione consigliata» dal report.
- Opzione di alta leggibilità con spaziatura e interlinea maggiori.
- Attesa strutturata delle rotte caricate in modo differito.
- Guida «I primi 15 minuti» e informativa privacy per la scuola.
- Release automatica multipiattaforma con checksum.

## 9. Bug risolti

- Scansione assistita che ripartiva da zero a ogni render.
- Nodi delle mappe nascosti ai lettori di schermo da `role="img"`.
- Dialoghi senza focus trap e senza ritorno del focus.
- Radiogroup insensibile alle frecce.
- Object URL delle registrazioni mai revocati.
- Suite end-to-end non eseguibile (metadati macOS e porta occupata).
- `npm ci` impossibile su Linux per il download CUDA di `onnxruntime-node`.

## 10. Miglioramenti pedagogici

Il transfer diventa un dato osservabile e separato dalle statistiche di
competenza: l'adulto registra se la parola è servita fuori dallo schermo senza
trasformarlo in un punteggio. Il prossimo passo consigliato è avviabile in un
clic, riducendo la distanza tra lettura del report e azione didattica.

## 11. Miglioramenti grafici

Segnaposto di caricamento coerenti con la struttura della schermata; modalità
ad alta leggibilità; regole per il contrasto forzato di Windows. Nessuna
ridisegnatura dell'interfaccia.

## 12. Miglioramenti prestazionali

Nessuna misura: `PERF-001` non è stato eseguito. L'unico effetto indiretto è il
rilascio degli object URL delle registrazioni, che evita di trattenere in
memoria tutte le voci della libreria.

## 13. Valutazione iniziale e finale

La scorecard iniziale (`SCORECARD_BEFORE.json`, media 78,25 su 20 dimensioni) non
è stata ripetuta: senza misure strumentali e prove con utenti, un punteggio
finale sarebbe un'opinione. `SCORECARD_AFTER.json` **non è stato prodotto** per
non inventare evidenze. Le dimensioni toccate sono documentate per intervento.

## 14. Test eseguiti

- `npx tsc -b --force` — pulito.
- `npm test` (Vitest) — 110/110 su 8 file.
- `npm run e2e` (Playwright, Chromium) — 3/3.
- `npm run build` — riuscita, con gli avvisi noti su chunk > 500 kB e `eval` in
  `piper-tts-web`.
- `npm audit --omit=dev` — 3 high, nessun fix disponibile.
- CI GitHub Actions su `main` — verde (typecheck, unit, e2e, build web, audit
  informativo, controllo metadati AppleDouble).
- Release workflow su tag — Windows e Linux verdi; macOS annullato dal runner.

## 15. Risultati dei test

Tutti i test eseguiti sono passati. **Non** sono stati eseguiti: prove con
lettori di schermo reali (NVDA, VoiceOver, TalkBack), prove su tablet e LIM,
installazione su macchina pulita, misure di avvio e memoria, validazione
pedagogica con bambini.

## 16. Piattaforme supportate

Windows 10/11 x64, macOS 12+ (Apple Silicon e Intel), Linux x86_64. Web/PWA
come build separata non pubblicata in questa release.

## 17. Installer prodotti

- `semantica-in-gioco-1.5.0-windows-x64-installer.exe` (NSIS)
- `semantica-in-gioco-1.5.0-win-x64.zip`
- `semantica-in-gioco-1.5.0-mac-arm64.dmg` e `.zip`
- `semantica-in-gioco-1.5.0-mac-x64.dmg` e `.zip`
- `semantica-in-gioco-1.5.0-linux-x86_64.AppImage`
- `semantica-in-gioco-1.5.0-linux-amd64.deb`
- `semantica-in-gioco-1.5.0-linux-x64.tar.gz`
- `SHA256SUMS.txt` con i nove pacchetti

Nessun pacchetto è firmato o notarizzato: macOS richiede tasto destro › Apri,
Windows mostra SmartScreen. I pacchetti macOS sono stati compilati in locale su
APFS perché il runner macOS non è partito e perché l'asar si corrompe su ExFAT.

## 18. Release pubblicata

https://github.com/MaestroLivio/SemanticaInGioco/releases/tag/v1.5.0

Non è una draft, non è una prerelease.

## 19. Collegamenti ai pacchetti

Gli asset sono elencati nella pagina della release; i nomi coincidono con quelli
del punto 17 e i digest sono in `SHA256SUMS.txt`.

## 20. Problemi noti

- Pacchetti non firmati né notarizzati.
- 3 vulnerabilità high transitive (`sharp`/`transformers`) senza correzione
  upstream: rischio e mitigazioni in `SECURITY.md`, revisione prevista al
  1 marzo 2027.
- Interfaccia inglese parziale (BUG-006 aperto).
- 26 interventi del piano non inclusi in questa versione.
- Il job macOS del workflow di release non parte su questo repository: i
  pacchetti macOS vanno costruiti in locale e allegati con `gh release upload`.

## 21. Miglioramenti consigliati per la release successiva

1. `A11Y-001`: audit axe sulle dieci schermate e checklist manuale, per
   verificare con strumenti i correttivi già introdotti.
2. `DID-002` e `ADP-001`: scala di aiuti a sette passi e primo indizio scelto
   dal tipo di errore.
3. `BUG-006`: completare l'inglese o ritirare l'interruttore lingua.
4. `TCH-001` e `UX-009`: report stampabile con azioni e rotte con URL.
5. `PERF-001` e `SCORECARD_AFTER.json`, con misure reali invece di stime.
