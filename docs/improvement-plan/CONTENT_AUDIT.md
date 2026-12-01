# Audit dei contenuti

## 1. Inventario verificato

| Elemento | Quantità | Fonte | Qualità rilevata |
|---|---|---|---|
| Concetti | 289 | `src/data/concepts-*.ts` | Campi obbligatori completi, relazioni tipizzate, licenza per record |
| Categorie | 28 | `categories.ts` | Distinzione tassonomica/tematica, definizione e colore |
| Esercizi curati | 360 | `bank-core.ts`, `bank-advanced.ts` | Validati a runtime, 0 scartati dichiarati |
| Tipi di esercizio | 11 | `exercise.ts` | Tutti implementati nel player |
| Moduli | 20 | `modules.ts` | Obiettivi, supporti, indicazioni per l'adulto |
| Storie | 20 | `stories.ts` | Pannelli, domande esplicite/inferenziali/sequenza/lessico, riuso |
| Mappe | 30 | `maps.ts` | Nodo centrale e relazioni tipizzate |
| Percorsi | 10 | `paths.ts` | Prerequisiti, sequenza, criteri osservativi, generalizzazione |
| Ambienti | 6 | `environments.ts` | Hotspot e missioni |
| Pittogrammi | 473 file | `public/pictograms` | WebP locali, ARASAAC CC BY-NC-SA |

## 2. Coerenza linguistica

**Punti di forza.** Italiano corretto e omogeneo; consegne brevi; uso del tu; nessun anglicismo nell'interfaccia bambini; definizioni costruite su categoria + funzione + caratteristiche; niente stereotipi di genere rilevati nei lemmi campione (mestieri declinati al maschile neutro o con entrambe le forme, da mantenere come criterio).

**Rischi.**
- Alcune consegne contengono meta-vocabolario («intruso», «categoria», «relazione») non spiegato con un esempio: per 3–5 anni sono comprensibili solo con mediazione dell'adulto.
- La fascia d'età è dichiarata per profilo ma le storie riportano `ageBand` testuale: se un adulto cambia la fascia, il filtro storie non si adegua automaticamente.
- Le etichette di stato (`in-apprendimento`, `in-consolidamento`) sono corrette ma gergali per un genitore: la dashboard le usa senza glossario in linea.

## 3. Copertura della banca (analisi statica)

**[S]** La banca è distribuita su `bank-core` (moduli 1–10 + extra) e `bank-advanced` (11–18). I moduli 19 (mappe) e 20 (storie) non hanno item di banca per scelta progettuale: si svolgono nelle sezioni dedicate. Ne segue che:

- il numero medio di item per modulo attivo è ~20, ma la distribuzione non è uniforme;
- i livelli 5–6 sono rappresentati meno dei livelli 2–4;
- i tipi `open-describe`, `sentence-build`, `spatial-place` hanno meno occorrenze dei tipi a scelta;
- i concetti con `difficulty: 5` e `familiarity: 1` compaiono raramente, quindi la coda difficile del lessico è poco esercitata.

Questa è una **stima da verificare con un conteggio automatico** (proposta `DID-001`, che include lo script di copertura come criterio di accettazione). Non va presentata come dato finché lo script non esiste.

## 4. Qualità pedagogica degli item

| Criterio | Valutazione | Evidenza |
|---|---|---|
| Distrattori plausibili e non ingannevoli | Buona | `pickDistractors` sceglie stessa categoria ai livelli alti, categorie diverse ai bassi |
| Una sola risposta corretta o tutte le corrette | Buona | `multiSelectOptions` accetta tutte; `isCorrectSelection` confronta insiemi |
| Assenza di item irrisolvibili | Buona | `validateExercise` blocca risposta fuori dalle opzioni, sequenze incomplete, zone inesistenti |
| Ambiguità dichiarate | Buona | campo `ambiguity` per i concetti polisemici |
| Generalizzazione | Parziale | le rappresentazioni alternative esistono ma non tutte le voci le usano |
| Revisione docente tracciata | **Assente** | non c'è un campo «revisionato da» né una data di revisione per item |

## 5. Bisogni di contenuto

1. **Item per la coda difficile** (livelli 5–6) e per i concetti rari, senza rendere l'app un test.
2. **Almeno un item aperto o a più strategie per modulo ≥ 4** (proposta `DID-005`).
3. **Attività preparatorie** per i prerequisiti dei percorsi (proposta `DID-004`).
4. **Contenuti interdisciplinari**: scienze (ambienti), matematica (spaziale/temporale), educazione civica (contesti). Oggi gli ambienti sono il miglior candidato, ma restano 6.
5. **Glossario in linea** per i termini di stato e per le consegne meta.

## 6. Licenze dei contenuti

I testi originali sono dichiarati CC BY-SA 4.0 «a scelta del titolare»; i pittogrammi sono CC BY-NC-SA 4.0 con attribuzione visibile; i pesi Piper sono MIT con dataset CC0. **Manca una decisione formale sulla licenza del codice** (vedi `DOC-001`). Le schede di licenza per record (`Concept.license`) esistono e sono un buon presidio.

## 7. Giudizio

**Qualità dei contenuti 82/100**, **varietà 88/100**. Il contenuto è curato e coerente; il debito è di copertura misurata e di tracciabilità della revisione, non di qualità della scrittura.
