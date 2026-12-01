# Checklist di implementazione

Aggiornata al **1 dicembre 2026**. Stati: In attesa · Pianificato · In implementazione · Testing · Correzione · **Completato** · Bloccato · Non applicabile · Escluso.

## Completati e verificati

| ID | Intervento | File modificati | Verifica | Note |
|---|---|---|---|---|
| BUG-001 | Scansione assistita | `src/ui/components.tsx` | `tsc`, `npm test`, `npm run e2e` | Callback in ref, dipendenze `[enabled, count, intervalMs]`, indice limitato a `count - 1` |
| BUG-002 | Mappe accessibili | `src/ui/screens/Maps.tsx` | `tsc`, e2e | `role="group"` con etichetta; SVG resta decorativo |
| BUG-003 | E2E e CI | `e2e/app.spec.ts`, `playwright.config.ts`, `.github/workflows/ci.yml` | **e2e 3/3 verde** | Selettori aggiornati; `testIgnore` per `._*`; porta 4377; browser installato in CI |
| BUG-004 | Focus nei dialoghi | `src/ui/components.tsx` | `tsc`, e2e | Trap, ripristino, Escape con ref stabile |
| BUG-005 | Radiogroup | `src/ui/components.tsx` | `tsc`, e2e | Roving tabindex, frecce, Home/End |

Nessun test unitario nuovo: i quattro correttivi sono coperti dalla suite e2e esistente solo indirettamente. Il test dedicato è parte di `A11Y-001`.

## Bloccati

| ID | Intervento | Motivo | Sblocco necessario |
|---|---|---|---|
| DOC-001 | Licenza del codice | La licenza è una decisione del titolare, non dell'agente | Indicare MIT o Apache-2.0 (o altra licenza); poi `LICENSE` + `NOTICE` in un'ora |

## In attesa (37)

| ID | Intervento | Dipendenze | Milestone |
|---|---|---|---|
| A11Y-001 | Audit WCAG 2.2 AA | BUG-001…005 (fatti) | M1 |
| A11Y-002 | Alta leggibilità, forced-colors | — | M1 |
| A11Y-003 | Regione live unica | — | M1 |
| BUG-006 | Inglese completo o ritiro | UX-010 prima | M5 |
| BUG-007 | Object URL registrazioni | — | M1 |
| DID-001 | Copertura banca | — | M2 |
| DID-002 | Scala aiuti a 7 passi | — | M2 |
| DID-003 | Transfer registrato | — | M2 |
| DID-004 | Prerequisiti | — | M3 |
| DID-005 | Attività aperte | DID-002 | M4 |
| ADP-001 | Adattamento per tipo di errore | DID-002 | M2 |
| ADP-002 | Coda per familiarità | — | M4 |
| UX-001 | Avvia sessione dal report | — | M3 |
| UX-002 | Conferma uscita | BUG-004 (fatto) | M5 |
| UX-005 | Un solo pulsante | — | M5 |
| UX-006 | Sessione essenziale | — | M5 |
| UX-007 | Ritorno area adulti | — | M5 |
| UX-008 | Attesa rotte lazy | — | M5 |
| UX-009 | URL e indietro | — | M5 |
| UX-010 | Glossario azioni | — | M5 |
| TCH-001 | Report operativo | DID-003 | M3 |
| TCH-002 | Confronto periodi | TCH-001 | M3 |
| TCH-003 | Gruppi classe | TCH-001 | M7 |
| TCH-004 | Editor esercizi | DID-005 | M7 |
| ARCH-001 | Schema e revisione contenuti | DID-001 | M4 |
| ARCH-002 | Renderer e registro | BUG-003 (fatto) | M4 |
| PERF-001 | Misure prestazioni | — | M7 |
| DIST-001 | Artefatti Linux | DIST-002 | M6 |
| DIST-002 | Workflow di release | BUG-003 (fatto) | M6 |
| DOC-003 | FAQ e guida | — | M6 |
| PRIV-001 | Informativa privacy | — | M6 |
| SEC-001 | Presidio CVE | — | M6 |
| GAM-001 | Missioni con progressione | — | M7 |
| GAM-002 | Album delle parole | — | M7 |
| GFX-002 | Verifica visiva | BUG-003 (fatto) | M7 |
| AI-001 | Suggeritore di lacune | DID-001 | M7 |
| AI-002 | LLM locale | ARCH-001, DID-001 | M7 |

## Registro delle verifiche

| Data | Comando | Esito |
|---|---|---|
| 2026-12-01 | `npx tsc -b --force` | pulito |
| 2026-12-01 | `npm test` | 110/110 |
| 2026-12-01 | `npm run e2e` | 3/3 (dopo installazione chromium e isolamento porta) |
| 2026-12-01 | `npm run build` (dentro e2e) | riuscita, con warning noti su chunk > 500 kB e `eval` in piper-tts-web |
| 2026-12-01 | `npm audit --omit=dev` | 3 high, nessun fix |

## Deviazioni dal piano

- `BUG-003` ha richiesto due correzioni non previste: i file `._*` di macOS rompevano la raccolta dei test, e la porta 4173 era occupata da un'altra applicazione con `reuseExistingServer: true`. Entrambe sono ora risolte nel progetto.
- `DOC-001` è passato da "da fare" a "bloccato": non è una scelta tecnica.

## Non applicabile in questa sede

Prova con screen reader reali, su telefono/tablet/LIM, installazione dei pacchetti su macchina pulita, validazione pedagogica con bambini.
