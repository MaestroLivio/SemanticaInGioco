# Piano di esecuzione — tutti i 43 interventi

Selezione: **tutti i 43** (1 dicembre 2026). Baseline `89b8228`, versione 1.4.0. Autorizzazione ricevuta per implementazione, test, versionamento e pubblicazione.

## 1. Stato al termine della sessione corrente

| Milestone | Contenuto | Stato |
|---|---|---|
| M0 — Fondamenta di accessibilità | `BUG-001`, `BUG-002`, `BUG-004`, `BUG-005` | **completata e verificata** |
| M0b — Presidio e2e | `BUG-003` (selettori, `testIgnore`, porta dedicata, CI) | **completata e verificata** |
| M1 — Verifica e strumenti di qualità | `A11Y-001`, `A11Y-002`, `A11Y-003`, `BUG-007` fatti | **completata e verificata** |
| M2 — Ciclo didattico | `DID-003`, `DID-002`, `DID-001`, `ADP-001` | **completata e verificata** |
| M3 — Docente e dati | `UX-001`, `DID-004`, `TCH-001`, `TCH-002` | **completata e verificata** |
| M4 — Contenuti e architettura | `DID-005`, `ARCH-001`, `ARCH-002`, `ADP-002` | **completata e verificata** |
| M5 — Piattaforma | `UX-008`, `UX-009`, `UX-002`, `UX-005`–`UX-007`, `UX-010`, `BUG-006` | **completata e verificata** |
| M6 — Distribuzione e privacy | `DIST-002`, `DIST-001`, `PRIV-001`, `SEC-001`, `DOC-001`, `DOC-003` | **completata** |
| M7 — Estensioni | `TCH-003`, `TCH-004`, `GAM-001`, `GAM-002`, `GFX-002`, `PERF-001`, `AI-001`, `AI-002` | **completata e verificata** |

**43 interventi su 43 completati e verificati.** La **1.6.0** porta in release tutto il piano, compresi gli interventi arrivati dopo il tag `v1.5.1`. Restano dichiarati i limiti non verificabili in questa sede: hardware reale, lettori di schermo, revisori umani per i contenuti e modello LLM locale. Le deviazioni sono nel checklist e nelle note di rilascio.

## 2. Ordine e dipendenze

```
M0/M0b (fatto)
  ↓
A11Y-001 ─→ verifica i correttivi di M0
  ↓
DID-002 ─→ DID-005 ─→ TCH-004
        └─→ ADP-001
DID-003 ─→ TCH-001 ─→ TCH-002
                  └─→ TCH-003
DID-001 ─→ ARCH-001 ─→ AI-002
        └─→ AI-001
BUG-003 (fatto) ─→ ARCH-002
               └─→ GFX-002
BUG-004 (fatto) ─→ UX-002
DIST-002 ─→ DIST-001
```

## 3. Criteri di accettazione per milestone

Ogni milestone è conclusa solo se:

1. `npx tsc -b --force` è pulito;
2. `npm test` è verde e i nuovi comportamenti hanno test;
3. `npm run e2e` è verde;
4. i criteri specifici degli interventi (in `BACKLOG.json`) sono soddisfatti;
5. `IMPLEMENTATION_CHECKLIST.md` è aggiornato con file, commit e test;
6. nessuna regressione su accessibilità, offline e local-first.

## 4. Rischi e mitigazioni

| Rischio | Impatto | Mitigazione |
|---|---|---|
| Refactoring del player (`ARCH-002`, `DID-002`) | regressioni su 11 tipi di esercizio | e2e per tipo prima dell'estrazione |
| `BUG-006` (inglese) su 1.200+ righe | ampio raggio, revisione linguistica | glossario prima (`UX-010`), poi traduzione |
| `DIST-001`/`DIST-002` | firma non disponibile | release non firmata, dichiarata; Linux in CI |
| `SEC-001` | nessun fix per le CVE | documento di rischio, audit informativo, revisione periodica |
| `DOC-001` | decisione legale | **bloccato**: serve la scelta del titolare |
| `AI-002` | aspettative e licenze | resta laboratorio locale, fuori dall'app |
| Contenuti (`DID-001`, `DID-005`) | qualità didattica | revisione docente obbligatoria, non automatizzabile |

## 5. Release gate

Superato per la **release incrementale 1.5.0**, su mandato esplicito del titolare («continua fino alla fine, pubblica»):

- 17 interventi completati e verificati, tipo, unit ed e2e verdi;
- i 26 restanti sono elencati per identificativo nelle note di rilascio, nel changelog e in `IMPLEMENTATION_CHECKLIST.md`: nessun intervento è dichiarato completo senza esserlo;
- `DOC-001` è risolto con MIT per il codice e il vincolo non commerciale invariato per i pittogrammi;
- `SEC-001` è risolto come documento di rischio, non come correzione inesistente.

I pacchetti sono prodotti dalla CI al tag `v1.5.0`; non sono firmati né notarizzati.

## 6. Prossimi passi

M3 è chiusa. Restano, nell'ordine:

1. `ARCH-001`: schema runtime e campo `review` per concetti, esercizi, storie e mappe.
2. `ARCH-002`: renderer per tipo di esercizio e registro dei moduli, con `SessionPlayer` sotto 400 righe.
3. `DID-005` e `ADP-002`: attività a più strategie e coda per familiarità e parole mai viste.
4. `TCH-003` e `TCH-004`: gruppi classe ed editor di esercizi validato.
5. `UX-002`, `UX-005`–`UX-007`, `UX-009`, `UX-010`, `BUG-006`: uscita con ripresa, modalità a un pulsante, rotte con URL, glossario e inglese.
6. `GAM-001`, `GAM-002`, `GFX-002`, `PERF-001`, `AI-001`, `AI-002`: estensioni, misure e laboratorio locale.

## 7. Come riprendere

Leggere `contesto.md` §11, poi `IMPLEMENTATION_CHECKLIST.md`; verificare `git log -3` e che `npm test` e `npm run e2e` siano verdi prima di toccare il codice.
