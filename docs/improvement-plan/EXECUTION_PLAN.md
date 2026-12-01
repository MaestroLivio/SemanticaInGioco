# Piano di esecuzione — tutti i 43 interventi

Selezione: **tutti i 43** (1 dicembre 2026). Baseline `89b8228`, versione 1.4.0. Autorizzazione ricevuta per implementazione, test, versionamento e pubblicazione.

## 1. Stato al termine della sessione corrente

| Milestone | Contenuto | Stato |
|---|---|---|
| M0 — Fondamenta di accessibilità | `BUG-001`, `BUG-002`, `BUG-004`, `BUG-005` | **completata e verificata** |
| M0b — Presidio e2e | `BUG-003` (selettori, `testIgnore`, porta dedicata, CI) | **completata e verificata** |
| M1 — Verifica e strumenti di qualità | `A11Y-001`, `A11Y-003`, `BUG-007` | da iniziare |
| M2 — Ciclo didattico | `DID-002`, `DID-003`, `DID-001`, `ADP-001` | da iniziare |
| M3 — Docente e dati | `TCH-001`, `UX-001`, `TCH-002`, `DID-004` | da iniziare |
| M4 — Contenuti e architettura | `DID-005`, `ARCH-001`, `ARCH-002`, `ADP-002` | da iniziare |
| M5 — Piattaforma | `UX-009`, `UX-002`, `UX-005`–`UX-008`, `UX-010`, `BUG-006` | da iniziare |
| M6 — Distribuzione e privacy | `DIST-002`, `DIST-001`, `PRIV-001`, `SEC-001`, `DOC-001`, `DOC-003` | parziale |
| M7 — Estensioni | `TCH-003`, `TCH-004`, `GAM-001`, `GAM-002`, `GFX-002`, `PERF-001`, `AI-001`, `AI-002` | da iniziare |

**5 interventi su 43 completati e verificati.** Nessuna release pubblicata: il release gate non è soddisfatto (vedi §5).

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

Non soddisfatto. Motivi dichiarati:

- 37 interventi non iniziati e 1 bloccato su 43;
- nessuna verifica manuale con screen reader, telefono, LIM;
- `DOC-001` richiede una decisione che l'agente non può prendere;
- `SEC-001` non ha una correzione disponibile, solo mitigazioni da documentare.

Pubblicare ora una release significherebbe dichiarare completati interventi non realizzati: il protocollo lo vieta. La release 1.4.0 resta l'ultima pubblicata.

## 6. Prossima sessione: primi tre passi

1. `A11Y-001`: axe-core in Vitest/Playwright sulle 10 schermate, checklist manuale, esiti in `ACCESSIBILITA.md`.
2. `DID-003`: pulsanti fatto/da riprovare/non fatto nel riepilogo, registrati come osservazione, visibili in dashboard.
3. `DID-002`: estensione della scala di aiuti a sette passi con limite configurabile.

## 7. Come riprendere

Leggere `contesto.md` §11, poi `IMPLEMENTATION_CHECKLIST.md`; verificare `git log -3` e che `npm test` e `npm run e2e` siano verdi prima di toccare il codice.
