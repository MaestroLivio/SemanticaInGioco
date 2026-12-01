# Opportunità di intelligenza artificiale

Principio adottato: **un algoritmo deterministico è preferibile a un modello quando produce lo stesso risultato**. Il progetto ha già scelto questa strada (generatore con PRNG, analisi contrastiva a regole, adattamento a soglie). Le proposte IA sono quindi poche, opzionali e offline.

## 1. Ciò che è già «intelligente» senza IA

| Funzione | Metodo attuale | Perché è sufficiente |
|---|---|---|
| Scelta dei distrattori | regole per categoria e livello | spiegabile, testabile, deterministico |
| Analisi dell'errore | 7 famiglie con dati del lessico | produce una spiegazione vera, non plausibile |
| Adattamento difficoltà | soglie su sessioni/tipi/accuratezza | verificabile e controllabile dall'adulto |
| Ripasso | SM-2 semplificato 1-3-7-14-30 | standard, trasparente |
| Prossimo passo | regole su stato e streak | motivato con una ragione scritta |
| Voce | Piper locale (MIT) | offline, nessun dato inviato |

Nessuna di queste funzioni trarrebbe vantaggio reale da un LLM: perderebbe spiegabilità e offline.

## 2. Dove l'IA avrebbe un vantaggio effettivo

### AI-001 — Suggeritore di lacune di copertura (P3, deterministico)
Dopo `DID-001` (conteggio di copertura) si può aggiungere un suggeritore che, dato il lessico e la banca, elenca le combinazioni concetto × tipo × livello senza item e propone all'adulto quali colmare. **Non è IA generativa**: è un algoritmo di copertura. Rientra qui perché è il prerequisito corretto per qualsiasi generazione automatica.
- Valore: alto per il docente, rischio nullo, offline.

### AI-002 — Bozze di esercizi con LLM locale, opt-in (P3, sperimentale)
Solo se l'adulto lo attiva e solo su macchina con risorse adeguate (≥ 8 GB, GPU o CPU recente):
- modello locale (es. famiglia Llama/Qwen quantizzata via runtime WebGPU/llama.cpp), nessuna chiamata di rete;
- input: concetto, categoria, relazioni, livello; output: bozza di consegna e distrattori;
- **ogni bozza passa `validateExercise` e resta in stato «da revisionare»** finché un adulto non la approva;
- nessun invio di dati del bambino: il prompt contiene solo il concetto.
- Rischi: licenza del modello, qualità linguistica italiana, costo hardware, aspettative degli insegnanti. Va prima sperimentato fuori dal percorso dei bambini.

### Escluso — valutazione della produzione orale
Il progetto dichiara di non valutare la pronuncia. Un riconoscimento vocale che assegnasse un punteggio introdurrebbe un giudizio non richiesto e un rischio per i minori. **Non proposto.**

### Escluso — traduzione automatica dei contenuti
Tradurrebbe 289 concetti e centinaia di consegne senza revisione pedagogica, con rischio di errori semantici in un'app che insegna semantica. Se serve l'inglese, va revisionato da una persona (`BUG-006`).

### Escluso — sintesi vocale neurale aggiuntiva
Piper fa già il lavoro offline con licenze compatibili. Cambiare modello non aggiunge valore didattico.

## 3. Criteri di ammissione per qualsiasi funzione IA

1. Deve funzionare **offline** o essere esplicitamente opt-in.
2. Non deve inviare dati di minori né testo prodotto dal bambino.
3. Deve essere **spiegabile**: l'adulto vede perché il sistema propone qualcosa.
4. Deve degradare senza bloccare l'app.
5. Deve avere licenza compatibile e peso dichiarato.
6. Non deve introdurre un giudizio sulla persona.

## 4. Raccomandazione

Nel prossimo ciclo: **nessuna IA generativa nel percorso del bambino**. Prima `DID-001` (misura), poi `AI-001` (suggeritore deterministico). `AI-002` solo come laboratorio separato, con l'adulto nel ruolo di revisore e senza dati personali.

## 5. Giudizio

Il progetto è già nel posto giusto: usa l'informazione strutturata invece del modello statistico. L'aggiunta di IA sarebbe un peggioramento se non risolvesse un problema che le regole non risolvono.
