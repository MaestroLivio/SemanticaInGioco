# Architettura proposta

Nessuna riscrittura. Le proposte mantengono i confini attuali (`engine`, `data`, `state`, `ui`) e riducono il costo dei tre punti fragili: file giganti, contenuti in TypeScript, derivazione completa delle statistiche.

## 1. Stato attuale (sintesi)

```
engine/  types, exercise, generator, validate, adaptive, srs, session, pedagogy
data/    concepts-*.ts, bank-*.ts, stories, maps, paths, environments, caa, stimuli.json
state/   db, profile, store, speech, tts/*
ui/      App, routes, screens/*, SessionPlayer, components, Picture, WordCard
```

## 2. Bersaglio a costo controllato

```
engine/
  exercise/
    index.ts          tipi + guardie (da exercise.ts)
    renderers/        un componente per ExerciseKind (estratto da SessionPlayer)
  adaptive/
    index.ts
    thresholds.ts     soglie risolte dal profilo (correzione ADP-001)
  coverage.ts         NEW: analisi di copertura banca × concetto × tipo × livello
data/
  content/
    schema.ts         NEW: tipi di validazione runtime (zod-like minimale, senza dipendenze)
    concepts/*.json   opzionale: contenuti revisionabili senza toccare il codice (ARCH-001)
  registry.ts         NEW: registro dei moduli con metadati e capability (ARCH-002)
state/
  store.tsx
  selectors.ts        NEW: derivazioni memoizzate e incrementali (PERF-001)
ui/
  session/
    SessionPlayer.tsx orchestratore (< 300 righe)
    summary/          riepilogo, transfer, prossimo passo
  teacher/            una scheda per file (Profiles, Session, Paths, Content, Data, Notes)
```

## 3. Interventi, in ordine

### 3.1 Estrarre i renderer (ARCH-002)
`SessionPlayer` contiene 11 rami di rendering. Estrarre un componente per `ExerciseKind` con un contratto comune:

```ts
interface ExerciseRendererProps {
  exercise: Exercise
  profile: ChildProfile
  phase?: SessionPhase
  hidden: string[]
  selected: string[]
  scanIndex: number
  onChoose(ids: string[]): void
  onPlace(placement: Record<string, string>): void
}
```

Il player resta proprietario di stato, registrazione dei tentativi, aiuti e avanzamento. **Criterio di accettazione**: nessuna modifica di comportamento, test e2e verdi, `SessionPlayer.tsx` < 400 righe.

### 3.2 Registro dei moduli (ARCH-002)
Oggi un nuovo tipo di esercizio richiede modifiche in `exercise.ts`, `generator.ts`, `validate.ts`, `SessionPlayer.tsx`, `bank.ts`. Un registro dichiarativo riduce i punti di contatto:

```ts
const MODULE_REGISTRY = {
  m12: { id: 'm12', number: 12, kind: 'pair-match', levels: [1,2,3,4], target: 'associations' },
} satisfies Record<string, ModuleSpec>
```

`SessionPlayer` sceglie il renderer dal registro, non da una catena di `if`.

### 3.3 Contenuti validati a runtime (ARCH-001)
I contenuti restano TypeScript (comodi e type-safe) ma guadagnano:
- uno schema runtime (`validateContent`) usato nei test e all'avvio in sviluppo;
- un campo `review?: { by: string; at: number; note?: string }` per tracciare la revisione docente;
- uno script `npm run content:report` che stampa copertura, item senza revisione, concetti senza rappresentazioni alternative.

Non è necessario spostare i dati in JSON: sarebbe un cambio costoso con benefici solo se un docente dovesse modificare i contenuti senza sviluppatore. Va valutato **dopo** `DID-001`.

### 3.4 Statistiche incrementali (PERF-001)
`store` deriva `stats` da tutti i tentativi. Con un accumulatore per concetto aggiornato in `recordAttempt` e ricostruito al caricamento una volta sola, il costo per scrittura diventa O(1). **Criterio**: stessi valori di `summarize` e `statusOf` su un dataset di 500 tentativi (test di equivalenza).

### 3.5 Routing con URL (UX-009)
Hash routing minimale (`#/child`, `#/session`, `#/teacher/progressi`) senza dipendenze: stato sincronizzato con `location.hash`, `popstate` per il tasto indietro. Le richieste di sessione (oggetto complesso) non vanno nell'URL: si conserva solo la rotta e si ricostruisce la sessione dai parametri essenziali.

### 3.6 Errori e degradazione
- Un `ErrorBoundary` per rotta: oggi un errore di rendering in una schermata smonta l'intera app.
- `shortfall` esposto da `composeSession` quando il pool non copre `count` (vedi TECHNICAL_AUDIT).
- Stato di attesa per le rotte lazy (`UX-008`).

## 4. Che cosa non cambiare

- La separazione `engine` puro senza DOM.
- Il PRNG deterministico.
- La validazione degli esercizi come filtro di sicurezza didattica.
- IndexedDB come unica persistenza.
- Le due build (`neural` / `neural-unavailable`).

## 5. Rischi

| Rischio | Mitigazione |
|---|---|
| Estrarre i renderer introduce regressioni | test e2e per tipo di esercizio prima dell'estrazione |
| Il registro moduli duplica `modules.ts` | un solo registro, `modules.ts` diventa derivato |
| Le statistiche incrementali divergono | test di equivalenza su dataset reale |
| Il routing cambia link condivisi | nessun link pubblico esiste oggi: rischio nullo |
| Lo schema runtime appesantisce l'avvio | validazione solo in sviluppo e nei test |

## 6. Ordine consigliato

1. `BUG-001`–`BUG-005` (difetti puntuali).
2. `ARCH-001`/`ARCH-002` solo se si prevede di aggiungere esercizi nel ciclo.
3. `PERF-001` dopo la baseline misurata.
4. `UX-009` indipendente, a basso rischio.
