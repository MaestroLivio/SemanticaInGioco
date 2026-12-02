# Semantica in Gioco 1.5.1

Aggiornamento incrementale: ripara i pacchetti desktop e porta in release gli
interventi di accessibilità e didattica completati dopo la 1.5.0. **Non**
completa i 43 interventi del piano: ne include 21 verificati, gli altri 22 sono
elencati più sotto e restano nel backlog.

## Correzione principale

- **L'app desktop si apriva su una pagina bianca con «Risorsa non trovata».** La
  release automatica eseguiva `electron-builder` senza `npm run build`: l'archivio
  dell'app conteneva solo gli asset della voce neurale, senza `index.html` né
  `assets/`. Ora la workflow compila prima di impacchettare e la guardia
  `scripts/verify-dist.cjs` (agganciata a `build.beforePack`) rifiuta una `dist`
  senza `index.html` o con risorse referenziate mancanti.
- **Pacchetto Windows verificato**: `app.asar` con 2.929 voci, `dist/index.html`
  presente, 20 file JavaScript, 1 CSS e 473 pittogrammi.

## Accessibilità

- **Una sola regione live per schermata** (`A11Y-003`): un annunciatore unico
  (polite/assertive) con accorpamento a 400 ms. Storie e sessioni non producono
  più annunci sovrapposti fra feedback e conteggio; la sequenza ordinata e
  l'osservazione del transfer passano dallo stesso canale. Le regioni live locali
  di impostazioni voce e aggiornamenti sono state rimosse.
- **Audit WCAG 2.2 AA automatico** (`A11Y-001`): axe su dieci schermate, senza
  violazioni `critical` o `serious`.
- Corretti i nomi accessibili che non contenevano il testo visibile (WCAG 2.5.3) e
  i contrasti dei testi su fondo soft, ora ≥ 5,6:1.

## Didattica

- **Scala di aiuti a sei passi** (`DID-002`): riflessione, indizio semantico,
  supporto visivo, strategia, caso simile, guida completa. La soluzione compare
  solo nell'ultimo passo; il limite (1–6) si sceglie nel profilo.
- **Adattamento guidato dal tipo di errore** (`ADP-001`): il primo aiuto cambia
  con la famiglia dell'errore (categoria, relazione, ordine, percezione, altro).

## Telefono e tablet

- **Sessione a schermo pieno**: durante gli esercizi la pagina non scorre più.
  L'esercizio usa l'altezza reale del viewport; solo aiuti e feedback scorrono
  dentro il proprio riquadro. Su telefono e tablet l'intestazione lascia il posto
  all'esercizio, l'uscita resta nel comando «Esci».
- Recall e descrizione passano a una colonna sotto i 720 px, senza scorrimento
  orizzontale.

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
- Il pacchetto desktop include le dipendenze di `piper-tts-web` (`onnxruntime-node`, `sharp-*`): l'archivio dell'app pesa circa 570 MB, di cui ~200 MB con binari solo macOS, inutili su Windows e Linux.
- L'interfaccia inglese è parziale: alcune schermate restano in italiano.
- I gruppi classe, le rotte con URL e l'editor di esercizi non sono in questa versione.
- Nessuna prova con lettori di schermo reali, a zoom 200% o su dispositivi fisici.

## Non incluso in questa versione

BUG-006, DID-001, DID-004, DID-005, ADP-002, UX-002, UX-005, UX-006, UX-007,
UX-009, UX-010, TCH-001, TCH-002, TCH-003, TCH-004, ARCH-001, ARCH-002,
PERF-001, GAM-001, GAM-002, GFX-002, AI-002. Stato e criteri in
`docs/improvement-plan/IMPLEMENTATION_CHECKLIST.md`.

## Verifica

`npx tsc -b --force` pulito, **123 test unitari**, **9 test end-to-end** (fra cui
l'audit axe e il nuovo controllo «una sola regione live annuncia la risposta
nella storia»). Il pacchetto Windows 1.5.1 è stato costruito e ispezionato in
locale su APFS: `app.asar` con `dist/index.html`, 20 JS, 1 CSS, 473 pittogrammi.
L'app non è stata avviata su una macchina Windows: nessuna disponibile.
