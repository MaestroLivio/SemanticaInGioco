# Backlog dei miglioramenti

43 proposte, 0 P0, 10 P1, 21 P2, 12 P3, 9 quick win. Dettaglio completo (problema, evidenza, soluzione, motivazioni, dipendenze, rischio, criteri di accettazione, test, rollback) in [BACKLOG.json](BACKLOG.json). Qui la vista per decidere.

Legenda: **Imp** = impatto atteso (1–5) · **Cplx** = complessità (1–5) · **⚡** = quick win (Impatto ≥ 4 e complessità ≤ 2).

## P1 — fondamentali (10)

| ID | Titolo | Categoria | Imp | Cplx | Dipendenze |
|---|---|---|---|---|---|
| BUG-001 | Riparare la scansione assistita | Accessibilità | 5 | 2 ⚡ | — |
| BUG-002 | Mappe accessibili (role=img) | Accessibilità | 4 | 1 ⚡ | — |
| BUG-003 | Riparare e ampliare gli e2e, eseguirli in CI | Testing | 4 | 2 ⚡ | — |
| A11Y-001 | Audit WCAG 2.2 AA automatico e manuale | Accessibilità | 5 | 3 | — |
| DID-001 | Misurare e riequilibrare la copertura della banca | Pedagogia e contenuti | 4 | 3 | — |
| DID-002 | Scala di aiuti a sette passi | Pedagogia | 5 | 3 | — |
| DID-003 | Registrare il transfer fuori dallo schermo | Pedagogia | 5 | 2 ⚡ | — |
| TCH-001 | Report operativo: piano e stampa curata | Strumenti per il docente | 5 | 3 | DID-003 |
| SEC-001 | Presidio delle vulnerabilità transitive | Privacy e sicurezza | 4 | 2 ⚡ | — |
| DOC-001 | Licenza del codice e NOTICE delle risorse | Documentazione | 4 | 1 ⚡ | — |

## P2 — importanti (21)

| ID | Titolo | Categoria | Imp | Cplx | Dipendenze |
|---|---|---|---|---|---|
| BUG-004 | Focus trap e restituzione del focus | Accessibilità | 4 | 2 ⚡ | — |
| BUG-005 | Radiogroup con frecce | Accessibilità | 3 | 2 | — |
| BUG-006 | Completare l'inglese o ritirare l'interruttore | Internazionalizzazione | 4 | 4 | — |
| BUG-007 | Revocare gli object URL | Bug | 2 | 1 | — |
| A11Y-002 | Alta leggibilità e forced-colors | Accessibilità | 3 | 2 | — |
| A11Y-003 | Una sola regione live | Accessibilità | 3 | 2 | — |
| DID-004 | Grafo dei prerequisiti | Pedagogia | 4 | 3 | — |
| DID-005 | Attività aperte e a più strategie | Nuovi esercizi | 4 | 4 | DID-002 |
| ADP-001 | Adattamento per tipo di errore | Apprendimento adattivo | 4 | 3 | DID-002 |
| ADP-002 | Coda di ripasso per familiarità | Apprendimento adattivo | 3 | 2 | — |
| UX-001 | Avviare la sessione consigliata dal report | Esperienza utente | 4 | 2 ⚡ | — |
| UX-002 | Conferma e ripresa dell'uscita | Esperienza utente | 3 | 1 | BUG-004 |
| UX-009 | Rotte con URL e tasto indietro | Esperienza utente | 4 | 3 | — |
| TCH-002 | Confronto tra periodi | Strumenti per il docente | 4 | 3 | TCH-001 |
| TCH-003 | Gruppi classe e assegnazione percorsi | Strumenti per il docente | 4 | 4 | TCH-001 |
| ARCH-001 | Schema runtime e revisione contenuti | Architettura | 4 | 3 | DID-001 |
| ARCH-002 | Renderer per tipo e registro moduli | Architettura | 4 | 4 | BUG-003 |
| PERF-001 | Misurare avvio, memoria e bundle | Prestazioni | 3 | 3 | — |
| DIST-001 | Artefatti Linux coerenti col README | Distribuzione | 4 | 3 | DIST-002 |
| DIST-002 | Workflow di release con test e checksum | Distribuzione | 5 | 3 | BUG-003 |
| PRIV-001 | Informativa privacy e avvisi sui dati | Privacy e sicurezza | 4 | 2 ⚡ | — |

## P3 — evolutive (12)

| ID | Titolo | Categoria | Imp | Cplx | Dipendenze |
|---|---|---|---|---|---|
| UX-005 | Modalità «un solo pulsante» per 3–5 anni | Esperienza utente | 4 | 3 | — |
| UX-006 | Sessione più leggera in modalità essenziale | Esperienza utente | 3 | 2 | — |
| UX-007 | Indicatore di ritorno nell'area adulti | Esperienza utente | 2 | 2 | — |
| UX-008 | Stati di attesa per rotte lazy | Esperienza utente | 2 | 1 | — |
| UX-010 | Glossario delle azioni | Esperienza utente | 2 | 2 | — |
| TCH-004 | Editor di esercizi con validazione | Strumenti per il docente | 3 | 5 | DID-005 |
| DOC-003 | FAQ e guida stampabile | Documentazione | 2 | 2 | — |
| GAM-001 | Missioni con progressione visiva | Gamification | 4 | 4 | — |
| GAM-002 | Album delle parole scoperte | Gamification | 3 | 3 | — |
| GFX-002 | Verifica visiva sistematica | Grafica | 3 | 2 | BUG-003 |
| AI-001 | Suggeritore deterministico di lacune | Intelligenza artificiale | 3 | 3 | DID-001 |
| AI-002 | Laboratorio LLM locale (opt-in) | Intelligenza artificiale | 3 | 5 | ARCH-001, DID-001 |

## Quick win (9)

`BUG-001`, `BUG-002`, `BUG-003`, `DID-003`, `DOC-001`, `SEC-001`, `BUG-004`, `UX-001`, `PRIV-001`.

Rappresentano il miglior rapporto valore/costo: tre difetti di accessibilità, il presidio e2e, la chiusura del ciclo del transfer, la licenza, il presidio delle vulnerabilità, il passaggio report→azione e l'informativa per la scuola.

## Dipendenze obbligatorie

```
DID-002 ─→ DID-005 ─→ TCH-004
        └─→ ADP-001
BUG-003 ─→ ARCH-002
        └─→ GFX-002
BUG-004 ─→ UX-002
DID-003 ─→ TCH-001 ─→ TCH-002
                  └─→ TCH-003
DID-001 ─→ ARCH-001 ─→ AI-002
        └─→ AI-001
DIST-002 ─→ DIST-001
```

Se si seleziona un intervento, i suoi prerequisiti vengono inclusi automaticamente nel riepilogo. Non vengono inclusi i «consigliati».

## Incompatibilità

Nessuna incompatibilità bloccante. Due coppie richiedono una scelta di sequenza, non un'esclusione:
- `BUG-006` (completare l'inglese) e `UX-010` (glossario azioni): il glossario va deciso **prima** di tradurre, altrimenti si traduce due volte.
- `ARCH-002` (estrarre i renderer) e `DID-002` (scala di aiuti): entrambi toccano il player; conviene `DID-002` prima, per non rifattorizzare due volte.

## Stima complessiva

| Scenario | Interventi | Impegno indicativo |
|---|---|---|
| Solo quick win | 9 | 4–6 giorni |
| P1 completo | 10 | 3–4 settimane |
| P1 + P2 | 31 | 2–3 mesi |
| Tutto | 43 | 3–4 mesi con revisione didattica |

Le stime assumono una persona che conosce il codice; la revisione dei contenuti didattici è esclusa e richiede un docente.

## Come si seleziona

- Checklist interattiva: aprire `docs/improvement-plan/selection.html` nel browser.
- Versione testuale: [SELECTION_CHECKLIST.md](SELECTION_CHECKLIST.md).
- Linguaggio naturale: «applica tutti i P1», «applica i quick win tranne DOC-001», «applica BUG-001, DID-003 e TCH-001».
