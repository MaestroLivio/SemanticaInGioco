# Audit tecnico

## 1. Architettura e confini

**Punti di forza [V]**
- Strati con dipendenze unidirezionali; motore puro testabile senza DOM.
- Nessuna dipendenza runtime superflua (3 pacchetti).
- Contenuti come dati tipizzati, player generico rispetto ai tipi di esercizio: aggiungere un tipo significa aggiungere un renderer, non una schermata.
- Persistenza isolata in `db.ts`/`store.tsx`; nessuna schermata legge IndexedDB direttamente.
- Validazione degli esercizi a runtime con esclusione registrata (`REJECTED_EXERCISES`).
- PRNG deterministico: gli esercizi generati sono riproducibili e testabili.

**Debiti [V]**
- `SessionPlayer.tsx` 1.221 righe e `Teacher.tsx` 979: contengono decine di rami di rendering e tutta la logica di interazione. Sono i due file che rendono costoso ogni intervento.
- `src/styles.css` ~4.000 righe con un livello di override in coda: funziona, ma due sorgenti di verità sui token.
- i18n applicato a metà (vedi `BUG-006`): il dizionario esiste, l'adozione no.
- Nessuno schema formale per i contenuti: i dati sono TypeScript, quindi la revisione di un docente richiede un intervento di codice.
- `URL.createObjectURL` chiamato nel render per ogni registrazione (`Teacher.tsx`), mai revocato: crescita di memoria in sessioni lunghe (`BUG-007`).

## 2. Gestione dello stato

`StoreProvider` carica tutto all'avvio (profili, tentativi, note, contenuti, sessioni, registrazioni) e deriva `stats` dai tentativi del profilo attivo. Scritture ottimistiche con persistenza successiva.

**Rischio**: con molti tentativi (uso quotidiano per mesi, più profili) il caricamento integrale e la derivazione a ogni scrittura diventano il collo di bottiglia. Non misurato (`PERF-001`). Mitigazione naturale: derivazione incrementale e paginazione dei tentativi per data.

## 3. Correttezza del motore

Osservazioni dal codice:
- `alternativesForLevel` restituisce 2/3/4/4: i livelli 4–6 non aumentano le alternative. È una scelta legittima (la difficoltà sta nel tipo di compito), ma non è documentata e il campo `Exercise.alternatives` non viene usato da `alternativesForLevel`.
- `categoriesOf`/`suggestLevel` usano le soglie di default e non quelle del profilo: `suggestLevel` in `adaptive.ts` chiama `statusOf(stats)` senza `MasteryThresholds`. **Conseguenza [S]**: un adulto che alza le soglie vede comunque il livello salire secondo i default. Proposta `ADP-001` include l'allineamento delle soglie.
- `scheduleNext` con risultato `con-aiuto` mantiene l'indice: corretto per non premiare né penalizzare, ma non è spiegato nella UI.
- `composeSession` riprova la stessa lista filtrata quando non raggiunge `count`: se il pool è piccolo restituisce meno item del richiesto senza segnalarlo alla UI (solo `skipped`). Proposta: esporre `shortfall`.

## 4. Tipi e test

- TypeScript strict (tsconfig), `tsc -b --force` pulito.
- 110 test su 8 file: motore, pedagogia, contenuti, db, coda e cache audio, normalizzazione, updater.
- **Non coperti**: componenti React (nessun test di rendering), accessibilità, e2e funzionanti, migrazioni di dati reali, updater con rete simulata.

## 5. Electron e sicurezza del processo

`contextIsolation`, `nodeIntegration` disattivato, preload con `contextBridge` che espone solo `semantica.updates.*`, URL esterni limitati a GitHub. Buone pratiche rispettate. Manca una Content-Security-Policy esplicita nel documento servito dall'app desktop (da verificare in `electron/main.cjs` e `index.html`): proposta inclusa in `SEC-001`.

## 6. Build e riproducibilità

- Due build (`build`, `build:web`) con alias su `neural-unavailable.ts`: soluzione semplice e corretta.
- Plugin che rimuove `._*`: necessario su ExFAT, documentato.
- Build Electron su ExFAT fallisce per `RangeError` in `asar/integrity.ts`; workaround documentato (compilare in `/tmp`). È un limite d'ambiente, non del progetto, ma va scritto in `INSTALLAZIONE.md` come noto.
- Nessun lockfile pin esatto delle versioni Electron: `^33.4.11` può portare minor con comportamento diverso.

## 7. Manutenibilità: mappa del rischio

| File | Righe | Rischio | Intervento suggerito |
|---|---|---|---|
| `SessionPlayer.tsx` | 1.221 | Alto | estrarre i renderer per tipo (`ARCH-002`) |
| `Teacher.tsx` | 979 | Alto | separare le sei schede in file |
| `styles.css` | ~4.000 | Medio | consolidare i token, rimuovere override morti |
| `pedagogy.ts` | 656 | Medio | coperto da test, stabile |
| `store.tsx` | 397 | Medio | derivazione incrementale |

## 8. Giudizio

**Architettura 85/100**, **manutenibilità 80/100**, **estensibilità 82/100**, **stabilità 84/100**. Il progetto è sano; il costo futuro è concentrato in due file e nella doppia lingua.
