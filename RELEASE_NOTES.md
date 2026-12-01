# Semantica in Gioco 1.5.0

Aggiornamento incrementale dedicato all'accessibilità, all'osservazione del
transfer e alla catena di rilascio. **Non** completa i 43 interventi del piano:
ne include 17 verificati, gli altri 26 sono elencati più sotto e restano nel
backlog.

## Correzioni

- **Scansione assistita**: ripartiva da zero a ogni render e la selezione non avanzava. Ora la callback è stabile e l'indice resta dentro le alternative.
- **Mappe semantiche**: i nodi erano nascosti ai lettori di schermo da `role="img"` sul contenitore. Ora il grafo è un gruppo etichettato e i pulsanti sono raggiungibili.
- **Dialoghi**: focus intrappolato, ripristinato alla chiusura, Escape senza riavvii dell'effetto.
- **Radiogroup**: frecce, Home/End e un solo elemento nel tab order.
- **Registrazioni audio**: l'object URL veniva creato a ogni render e mai rilasciato. Ora nasce e viene revocato in un effetto.
- **Test end-to-end**: la suite non era eseguibile; ora gira su porta dedicata, ignora i metadati macOS e fa parte della CI.

## Novità

- **Transfer registrabile**: nel riepilogo, *Fatto* / *Da riprovare* / *Non fatto* salvano un'osservazione dell'adulto. Compare nella dashboard fra le osservazioni, non fra i punteggi.
- **Avvia la sessione consigliata**: il prossimo passo del report si avvia con un pulsante.
- **Alta leggibilità**: spaziatura e interlinea maggiori, più regole per il contrasto forzato di Windows.
- **Attesa delle rotte differite**: segnaposto con la struttura della schermata e annuncio accessibile.
- **Privacy per la scuola** (`docs/PRIVACY_SCUOLA.md`) e avviso prima di esportare un backup con registrazioni.
- **Guida «I primi 15 minuti»** con dieci domande frequenti.
- **Licenza MIT** per il codice, con `NOTICE` che dichiara il vincolo non commerciale dei pittogrammi ARASAAC.
- **`SECURITY.md`** con le vulnerabilità transitive note e la data di revisione.
- **Release automatica** su tag: macOS, Windows e Linux, con `SHA256SUMS.txt`.

## Accessibilità

Navigazione da tastiera completa nelle parti toccate, scansione assistita
funzionante, focus gestito nei dialoghi, gruppo radio conforme al pattern,
mappe esplorabili. Restano da fare l'audit axe sistematico e la prova con
lettori di schermo reali: non sono dichiarati.

## Requisiti

- Windows 10/11 x64, macOS 12+ (Apple Silicon e Intel), Linux x86_64 (AppImage, deb, tar.gz).
- 4 GB di RAM sufficienti; nessuna connessione richiesta dopo l'installazione.
- Il modello vocale neurale è facoltativo e si scarica solo su richiesta.

## Installazione

- **Windows**: eseguire l'installer `.exe`. Compare l'avviso SmartScreen perché il pacchetto non è firmato: *Ulteriori informazioni* › *Esegui comunque*.
- **macOS**: aprire il `.dmg` e trascinare l'app. Al primo avvio: tasto destro › *Apri*, perché la firma è ad-hoc e non notarizzata.
- **Linux**: rendere eseguibile l'AppImage (`chmod +x`) oppure installare il `.deb`.
- **Aggiornamento**: sostituire l'applicazione; i dati locali restano.

## Problemi noti

- Pacchetti non firmati né notarizzati.
- `npm audit --omit=dev` segnala 3 vulnerabilità high in dipendenze transitive di `sharp`/`transformers`, senza versione corretta disponibile: rischio e mitigazioni in `SECURITY.md`.
- L'interfaccia inglese è parziale: alcune schermate restano in italiano.
- I gruppi classe, le rotte con URL e l'editor di esercizi non sono in questa versione.

## Non incluso in questa versione

BUG-006, A11Y-001, A11Y-003, DID-001, DID-002, DID-004, DID-005, ADP-001,
ADP-002, UX-002, UX-005, UX-006, UX-007, UX-009, UX-010, TCH-001, TCH-002,
TCH-003, TCH-004, ARCH-001, ARCH-002, PERF-001, GAM-001, GAM-002, GFX-002,
AI-001, AI-002. Stato e criteri in
`docs/improvement-plan/IMPLEMENTATION_CHECKLIST.md`.

## Verifica

`npx tsc -b --force` pulito, 110 test unitari, 3 test end-to-end. Nessuna prova
su dispositivi reali, con lettori di schermo o misure di prestazione.
