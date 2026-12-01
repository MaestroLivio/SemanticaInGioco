# Checklist di selezione

Come usarla: spunta gli interventi oppure indica in chat una delle scorciatoie in fondo. Le dipendenze obbligatorie vengono aggiunte automaticamente e vanno confermate nel riepilogo. **Nessun codice viene modificato prima della conferma.**

Versione interattiva con filtri e contatori: `docs/improvement-plan/selection.html`.

## P1 — fondamentali

- [ ] **BUG-001** — Riparare la scansione assistita. *La scansione non avanza: chi usa un interruttore non può completare un esercizio.* P1 · Imp 5 · Cplx 2 · ⚡ · dipendenze: —
- [ ] **BUG-002** — Mappe accessibili. *Il grafo ha `role="img"`: i nodi non sono raggiungibili da screen reader.* P1 · Imp 4 · Cplx 1 · ⚡ · dipendenze: —
- [ ] **BUG-003** — Riparare e ampliare gli e2e ed eseguirli in CI. *La suite cerca schede rimosse e non gira in CI: non protegge nulla.* P1 · Imp 4 · Cplx 2 · ⚡ · dipendenze: —
- [ ] **A11Y-001** — Audit WCAG 2.2 AA automatico e manuale. *Le dichiarazioni AA non sono verificate da strumenti né da screen reader.* P1 · Imp 5 · Cplx 3 · dipendenze: —
- [ ] **DID-001** — Misurare e riequilibrare la copertura della banca. *Copertura per livello e tipo oggi stimata, non misurata.* P1 · Imp 4 · Cplx 3 · dipendenze: —
- [ ] **DID-002** — Scala di aiuti a sette passi. *Mancano riflessione, esempio analogo e attività equivalente.* P1 · Imp 5 · Cplx 3 · dipendenze: —
- [ ] **DID-003** — Registrare il transfer fuori dallo schermo. *La sessione propone compiti reali ma non registra se sono stati fatti.* P1 · Imp 5 · Cplx 2 · ⚡ · dipendenze: —
- [ ] **TCH-001** — Report operativo con piano della settimana e stampa curata. *La dashboard descrive ma non dice cosa fare.* P1 · Imp 5 · Cplx 3 · dipendenze: **DID-003**
- [ ] **SEC-001** — Presidio delle vulnerabilità transitive. *3 high senza fix in sharp/libvips; oggi non documentate.* P1 · Imp 4 · Cplx 2 · ⚡ · dipendenze: —
- [ ] **DOC-001** — Licenza del codice e NOTICE. *Nessun LICENSE: il codice è «tutti i diritti riservati» per default.* P1 · Imp 4 · Cplx 1 · ⚡ · dipendenze: —

## P2 — importanti

- [ ] **BUG-004** — Focus trap e restituzione del focus. Imp 4 · Cplx 2 · ⚡ · dipendenze: —
- [ ] **BUG-005** — Radiogroup con frecce. Imp 3 · Cplx 2 · dipendenze: —
- [ ] **BUG-006** — Completare l'inglese o ritirare l'interruttore. Imp 4 · Cplx 4 · dipendenze: —
- [ ] **BUG-007** — Revocare gli object URL. Imp 2 · Cplx 1 · dipendenze: —
- [ ] **A11Y-002** — Alta leggibilità e forced-colors. Imp 3 · Cplx 2 · dipendenze: —
- [ ] **A11Y-003** — Una sola regione live. Imp 3 · Cplx 2 · dipendenze: —
- [ ] **DID-004** — Grafo dei prerequisiti. Imp 4 · Cplx 3 · dipendenze: —
- [ ] **DID-005** — Attività aperte e a più strategie. Imp 4 · Cplx 4 · dipendenze: **DID-002**
- [ ] **ADP-001** — Adattamento per tipo di errore. Imp 4 · Cplx 3 · dipendenze: **DID-002**
- [ ] **ADP-002** — Coda di ripasso per familiarità. Imp 3 · Cplx 2 · dipendenze: —
- [ ] **UX-001** — Avviare la sessione consigliata dal report. Imp 4 · Cplx 2 · ⚡ · dipendenze: —
- [ ] **UX-002** — Conferma e ripresa dell'uscita. Imp 3 · Cplx 1 · dipendenze: **BUG-004**
- [ ] **UX-009** — Rotte con URL e tasto indietro. Imp 4 · Cplx 3 · dipendenze: —
- [ ] **TCH-002** — Confronto tra periodi. Imp 4 · Cplx 3 · dipendenze: **TCH-001**
- [ ] **TCH-003** — Gruppi classe e assegnazione percorsi. Imp 4 · Cplx 4 · dipendenze: **TCH-001**
- [ ] **ARCH-001** — Schema runtime e revisione contenuti. Imp 4 · Cplx 3 · dipendenze: **DID-001**
- [ ] **ARCH-002** — Renderer per tipo e registro moduli. Imp 4 · Cplx 4 · dipendenze: **BUG-003**
- [ ] **PERF-001** — Misurare avvio, memoria e bundle. Imp 3 · Cplx 3 · dipendenze: —
- [ ] **DIST-001** — Artefatti Linux coerenti. Imp 4 · Cplx 3 · dipendenze: **DIST-002**
- [ ] **DIST-002** — Workflow di release. Imp 5 · Cplx 3 · dipendenze: **BUG-003**
- [ ] **PRIV-001** — Informativa privacy e avvisi. Imp 4 · Cplx 2 · ⚡ · dipendenze: —

## P3 — evolutive

- [ ] **UX-005** — Modalità «un solo pulsante» per 3–5 anni. Imp 4 · Cplx 3
- [ ] **UX-006** — Sessione più leggera in modalità essenziale. Imp 3 · Cplx 2
- [ ] **UX-007** — Indicatore di ritorno nell'area adulti. Imp 2 · Cplx 2
- [ ] **UX-008** — Stati di attesa per rotte differite. Imp 2 · Cplx 1
- [ ] **UX-010** — Glossario delle azioni. Imp 2 · Cplx 2
- [ ] **TCH-004** — Editor di esercizi. Imp 3 · Cplx 5 · dipendenze: **DID-005**
- [ ] **DOC-003** — FAQ e guida stampabile. Imp 2 · Cplx 2
- [ ] **GAM-001** — Missioni con progressione visiva. Imp 4 · Cplx 4
- [ ] **GAM-002** — Album delle parole. Imp 3 · Cplx 3
- [ ] **GFX-002** — Verifica visiva sistematica. Imp 3 · Cplx 2 · dipendenze: **BUG-003**
- [ ] **AI-001** — Suggeritore deterministico di lacune. Imp 3 · Cplx 3 · dipendenze: **DID-001**
- [ ] **AI-002** — Laboratorio LLM locale (opt-in). Imp 3 · Cplx 5 · dipendenze: **ARCH-001**, **DID-001**

## Scorciatoie in linguaggio naturale

| Se scrivi… | Vengono selezionati |
|---|---|
| «applica tutti i quick win» | i 9 interventi ⚡ |
| «applica tutti i P1» | 10 interventi |
| «applica P1 e P2» | 31 interventi |
| «applica tutti tranne gamification e IA» | tutti tranne `GAM-001`, `GAM-002`, `AI-001`, `AI-002` |
| «applica BUG-001, DID-003 e TCH-001» | i tre indicati più `DID-003` (già incluso) |
| «applica tutto ciò che mantiene l'offline» | esclude `AI-002` |
| «applica ciò che non cambia i requisiti hardware» | esclude `AI-002`, `PERF-001` |

## Riepilogo da confermare

Prima di procedere, l'agente mostrerà:

1. interventi selezionati e dipendenze aggiunte;
2. interventi esclusi;
3. P1 non selezionati, con la conseguenza dichiarata;
4. impegno stimato e benefici attesi;
5. ordine di implementazione.

## Comando conclusivo

> **APPLICA I MIGLIORAMENTI SELEZIONATI E PUBBLICA LA RELEASE**

Questa conferma autorizza implementazione, test, aggiornamento di versione e CHANGELOG, commit, tag e pubblicazione della release. Restano soggette a una nuova autorizzazione: la firma/notarizzazione dei pacchetti, la pubblicazione su store, l'eliminazione di dati e qualunque modifica fuori dal repository.
