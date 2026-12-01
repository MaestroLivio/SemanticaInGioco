# Audit pedagogico e metodologico

Riferimento interno: [PEDAGOGIA.md](../../PEDAGOGIA.md). Qui si valuta la coerenza tra quel modello e ciò che il software fa davvero. Le valutazioni sono basate sulla lettura del codice e dei contenuti, non su osservazione di bambini.

## 1. Griglia di valutazione

| Criterio | Evidenza nel codice | Valore | Nota |
|---|---|---|---|
| Esplicitazione del modello | `engine/pedagogy.ts`, PEDAGOGIA.md, fasi mostrate al bambino | 5/5 | Raro in un progetto di questa dimensione |
| Insegnamento prima della verifica | fase `modellamento` con `workedExample` prima della pratica | 5/5 | Coerente con l'esempio svolto |
| Pratica guidata → autonoma | `scaffoldsFor`, `fullModelAfterRetry`, nessuna rimozione distrattori in autonomia | 5/5 | Il fading è progettato, non casuale |
| Feedforward sull'errore | 7 famiglie di analisi contrastiva | 5/5 | Usa categoria, definizione e relazione reale |
| Generalizzazione | rappresentazioni multiple, tipi diversi per «consolidato», transfer finale | 4/5 | Il transfer è proposto ma non tracciato |
| Ripetizione distribuita | `srs.ts` 1-3-7-14-30, ritorno al passo 1 dopo errore | 4/5 | Mancano priorità per familiarità e parole mai viste |
| Carico cognitivo | una consegna, modalità essenziale, alternative per livello | 4/5 | Il player cumula fase, consegna, immagine e strumenti |
| Autonomia dell'adulto | impostazioni per profilo, `autoAdaptive` disattivabile | 4/5 | Le soglie sono modificabili ma poco spiegate |
| Metacognizione | «prossimo passo» con la ragione scritta | 3/5 | Mancano domande riflessive per il bambino |
| Apprendimento sociale | CAA, uso con l'adulto | 3/5 | Nessuna attività cooperativa o di coppia |
| Valutazione formativa | dimensioni separate, nessun punteggio unico | 5/5 | Coerente con UDL e mastery |
| Motivazione intrinseca | coriandoli, atlante, missioni, nessuna classifica | 3/5 | Ricompensa ancora prevalentemente estrinseca |
| Transfer misurato | `transferTask` propone 2–3 compiti | **2/5** | Non c'è modo di registrare se sono stati svolti |

## 2. Punti di forza pedagogici (con evidenza)

1. **L'errore è informazione, non giudizio.** `analyseSelection` distingue categoria affine, relazione semantica, categoria diversa, selezione parziale, ordine, fuori tema, nessuna risposta. Il testo usa i dati reali del lessico. È il punto più alto del progetto.
2. **Il consolidamento non è una percentuale.** `statusOf` richiede più sessioni e più tipi di attività: evita il falso positivo di una sessione fortunata.
3. **Nessuna penalizzazione del tempo.** `Attempt.ms` è registrato e mai usato in `adapt`; la dashboard lo dichiara.
4. **Il fading è reale.** Nella pratica autonoma `eliminateDistractors` è `false`: il bambino affronta la scelta completa.
5. **La scheda parola è insegnamento, non verifica.** Si apre senza dover rispondere (parola del giorno, atlante, modello in sessione).

## 3. Criticità pedagogiche

### 3.1 Il ciclo del transfer resta aperto (P1)
La sessione chiude con compiti da fare senza dispositivo, ma nessun dato registra se sono stati svolti. Il modello afferma che «la parola serve se serve nella vita», e questo è l'unico passaggio non verificabile dal software. Proposta `DID-003`: un riscontro dell'adulto (fatto / non fatto / da riprovare) con nota facoltativa, registrato come osservazione e non come punteggio.

### 3.2 Scala di aiuti più corta del protocollo (P1)
Il protocollo prevede sette passi (riflessione → indizio → supporto visivo → suggerimento strategico → esempio → guida → attività equivalente). Oggi: indizio testuale, rimozione di un distrattore nella pratica guidata, modello completo dopo due tentativi. Mancano i passi 1, 4, 5 e 7. Proposta `DID-002`: estendere la scala con una domanda riflessiva prima dell'indizio, un esempio analogo e una proposta di attività equivalente sullo stesso concetto.

### 3.3 Prerequisiti non presidiati (P2)
I percorsi dichiarano prerequisiti testuali, ma nulla impedisce di avviare il modulo 14 senza il 3. Proposta `DID-004`: grafo dei prerequisiti con avviso non bloccante e spiegazione.

### 3.4 Un solo formato di risposta per molti concetti (P2)
Nonostante 11 tipi, la maggior parte della banca è a scelta singola. Proposta `DID-005`: almeno un item aperto o a più strategie per modulo di livello ≥ 4.

### 3.5 Ricompensa e motivazione (P3)
Coriandoli e atlante sono estrinseci ma non manipolativi: nessuna classifica, nessun timer, nessuna serie da non interrompere (lo streak è interno e non mostrato come minaccia). Proposta `GAM-001`: missioni con progressione visiva e scelta, senza punteggi competitivi.

## 4. Adeguatezza per età e bisogni

| Fascia | Adeguatezza | Evidenza | Rischio |
|---|---|---|---|
| 3–5 | Parziale | immagini ARASAAC, audio, 2 alternative, nessuna lettura richiesta | Testi dell'area adulti lunghi; qualche consegna presuppone lessico meta (es. «intruso») |
| 6–7 | Buona | 3–4 alternative, categorie tassonomiche | Densità della schermata in modalità standard |
| 8–9 | Buona | descrizione, inferenze, polisemia | Poca scelta di strategia |
| 10–11 | Parziale | testi, storie, mappe | Attività percepite come «da piccoli» se l'interfaccia resta molto infantile |

## 5. Valutazione complessiva

**Pedagogia 86/100** (confidenza alta sul modello dichiarato, bassa sull'efficacia). **Metodologia 84/100**. Il progetto non ha bisogno di un nuovo impianto: ha bisogno di chiudere i tre anelli aperti (transfer, scala di aiuti, prerequisiti) e di rendere misurabile ciò che oggi è solo dichiarato.
