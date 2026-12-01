# Executive summary — Semantica in Gioco 1.4.0

Data dell'analisi: **1 dicembre 2026** · Commit di partenza: `89b8228` · Versione: **1.4.0** (ultima release `v1.4.0`, marcata Latest).

## Che cosa è stato analizzato

Repository completo (`src/` 17.540 righe TS/TSX, `electron/`, `public/`, `scripts/`, `e2e/`, CI), documentazione (README, ARCHITETTURA, PEDAGOGIA, ACCESSIBILITÀ, LICENZE, TEST, DIAGNOSTICA, CHANGELOG), cronologia Git, tag e release GitHub, workflow CI. Verifiche eseguite realmente: `npm test` (110/110), `npx tsc -b --force` (pulito), `npm run e2e` (non eseguibile: browser Playwright assente), `npm audit --omit=dev` (3 vulnerabilità high), ispezione statica di player, area adulti, mappe, storie, atlante, service worker, configurazione di build.

Non è stata svolta una prova d'uso con bambini né con tecnologie assistive reali: ogni affermazione su efficacia didattica resta un'ipotesi di progetto, non un esito misurato.

## Giudizio sintetico

Il prodotto è **molto sopra la media** dei Software didattici open source per: modello didattico esplicito e documentato, lessico come grafo tipizzato, feedback contrastivo costruito sui dati, local-first reale, accessibilità strutturale (CAA, scansione, alternative al drag), 110 test e build web leggera da 3,5 MB. Non è un quiz illustrato: è un ambiente di insegnamento.

I limiti non sono di impianto, sono di **rifinitura e di presidio qualità**:

1. una funzione di accessibilità di punta — la **scansione assistita** — non avanza per un difetto di dipendenze in `useScan` (analisi statica, da confermare con test);
2. nelle **mappe semantiche** il contenitore `role="img"` rende inaccessibili da screen reader i nodi interattivi;
3. la **suite e2e è disallineata** dal menu dell'area adulti ristrutturato nella 1.3.0 (selettori `Dati e report`, `Progressi`) e comunque non gira in CI;
4. la **seconda lingua è solo parziale**: Impostazioni e home bambino usano il dizionario, mentre area adulti, player, storie, mappe, ambienti, atlante e dashboard restano in italiano fisso;
5. **3 vulnerabilità high** transitive in dipendenza runtime (`piper-tts-web → @huggingface/transformers → sharp`, CVE libvips) senza fix disponibile;
6. manca un file **LICENSE** e la licenza del codice è ancora «da scegliere dal titolare», mentre l'app distribuisce pittogrammi CC BY-NC-SA e pesi vocali;
7. Linux è dichiarato supportato ma **non esiste alcun artefatto Linux** nelle release.

## Numeri

| Dimensione | Valore |
|---|---|
| Proposte generate | **43** |
| P0 bloccanti | **0** (nessun difetto che impedisca l'uso o corrompa dati) |
| P1 fondamentali | **10** |
| P2 importanti | **21** |
| P3 evolutive | **12** |
| Quick win (impatto ≥ 4, complessità ≤ 2) | **9** |
| Punteggio medio ponderato attuale | **78 / 100** |

Dettaglio e criteri in [SCORECARD_BEFORE.json](SCORECARD_BEFORE.json); proposte in [IMPROVEMENT_BACKLOG.md](IMPROVEMENT_BACKLOG.md) e [BACKLOG.json](BACKLOG.json).

## Le cinque cose che cambierebbero di più il prodotto

1. **Rendere vera la scansione assistita e correggere i tre difetti ARIA** (`BUG-001`, `BUG-002`, `BUG-003`): è la differenza tra «accessibile dichiarato» e «accessibile usato».
2. **Chiudere il ciclo del transfer** (`DID-003`): la sessione propone compiti fuori dallo schermo ma l'app non registra se sono stati fatti; è l'unico punto in cui il modello pedagogico resta aperto.
3. **Portare l'area adulti da report a decisione** (`TCH-001`, `TCH-002`, `UX-001`): oggi la dashboard descrive, ma l'adulto deve ricostruire a mano che cosa fare lunedì.
4. **Completare l'inglese o ritirarlo** (`BUG-005`): un interruttore che traduce metà interfaccia è peggio di nessun interruttore.
5. **Presidio di release** (`DIST-001`, `DIST-002`, `SEC-001`): e2e in CI, artefatti Linux coerenti con il README, vulnerabilità note documentate e monitorate.

## Come procedere

La selezione è in [SELECTION_CHECKLIST.md](SELECTION_CHECKLIST.md) e nella checklist interattiva `selection.html`. Nessuna modifica al codice applicativo è stata effettuata: come previsto dal protocollo, l'implementazione parte solo dopo la selezione esplicita dell'utente.
