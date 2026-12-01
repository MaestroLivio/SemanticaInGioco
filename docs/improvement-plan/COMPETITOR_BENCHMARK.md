# Benchmark di prodotti pertinenti

Fonti consultate il **1 dicembre 2026** (elenco completo in [BIBLIOGRAPHY.md](BIBLIOGRAPHY.md)). I dati di prezzo e piattaforma sono quelli dichiarati dalle fonti; dove una fonte non copre un aspetto, la cella dice «n.d.» invece di essere riempita a stima.

## 1. Criterio di selezione

Due famiglie:
- **CAA/AAC**: strumenti che condividono con Semantica in Gioco i pittogrammi ARASAAC, la logica di selezione e i bisogni motori/comunicativi.
- **Editor e risorse CAA**: strumenti che risolvono il problema opposto (produrre materiali), utili come modello di authoring.

Non sono inclusi quiz commerciali per bambini: il confronto non sarebbe onesto, perché il progetto non è un quiz.

## 2. Tabella comparativa

| Prodotto | Produttore | Piattaforme | Simboli | Punti di forza | Limiti rispetto al progetto | Fonte |
|---|---|---|---|---|---|---|
| **Proloquo2Go** | AssistiveWare | iPad, iPhone | SymbolStix (oltre 27.000) | vocabolario Crescendo con posizione stabile dei core word, grammatica, 4 lingue, oltre 100 voci | proprietario, costo una tantum elevato, non insegna semantica con relazioni tipizzate | [assistiveware.com](https://www.assistiveware.com/products/proloquo2go) |
| **Proloquo** | AssistiveWare | iPad, iPhone | SymbolStix | impostazione guidata, pubblico dall'infanzia all'età adulta, Proloquo Coach per famiglie e docenti | non è uno strumento di potenziamento lessicale curricolare | [assistiveware.com](https://www.assistiveware.com/products/proloquo) |
| **TD Snap** | Tobii Dynavox | iPad, Windows | PCS | 22 lingue, vocabolari Core First e Motor Plan, accesso con switch e eye gaze | abbonamento, ecosistema chiuso | confronto [pictalk.org](https://www.pictalk.org/en/article/aac-apps-2026-comparison/) |
| **Grid 3 / Grid for iPad** | Smartbox | Windows, iPad | SymbolStix, PCS, Widgit | accesso con switch, eye gaze, joystick, testa e voce; oltre 30 lingue | costo e complessità elevati per un singolo bambino | confronto [pictalk.org](https://www.pictalk.org/en/article/aac-apps-2026-comparison/) |
| **Grid Player** | Sensory Software | iPad | simboli e immagini | gratuito, quattro grid set pronti, valutazione e pratica | solo comunicazione, nessun percorso didattico | valutazione [Barnsley AT](https://assistivetech.barnsleyhospital.nhs.uk/wp-content/uploads/2021/04/Symbol-Based-App-Resource.pdf) |
| **Avaz** | Avaz Inc. | iPhone, iPad, Android | SymbolStix | vocabolario a 3 livelli, accesso con eye gaze, modello di scansione | abbonamento; didattica non basata su relazioni semantiche | confronto [pictalk.org](https://www.pictalk.org/en/article/aac-apps-2026-comparison/) |
| **TouchChat** | PRC-Saltillo | iPad, iPhone, iPod | SymbolStix, PCS | ampiezza di vocabolari e lingue, personalizzazione profonda | complessità di configurazione per un docente non esperto | [touchchatapp.com](https://touchchatapp.com/) |
| **simPODD** | AssistiveWare | iPad | SymbolStix | unisce page set PODD digitali e stampa nello stesso strumento | richiede conoscenza del metodo PODD | [assistiveware.com](https://www.assistiveware.com/products/simpodd) |
| **LetMeTalk** | produttore indipendente | iPhone, iPad | ARASAAC | gratuito, 17 lingue, libreria ARASAAC | nessun modello didattico, solo comunicazione | confronto [pictalk.org](https://www.pictalk.org/en/article/aac-apps-2026-comparison/) |
| **Buddy (Pictalk)** | Pictalk | iOS, Android, Windows, Mac, watch | ARASAAC, Mulberry, Tawasol, Sclera, OpenMoji, foto personali | prezzo «pay what you want», formato aperto OBZ, vocabolari pronti | non è pensato per la scuola primaria italiana | confronto [pictalk.org](https://www.pictalk.org/en/article/aac-apps-2026-comparison/) |
| **LuCAA** | progetto open source italiano | Web | ARASAAC | gratuito e open source, testo→simboli con analisi morfologica italiana (Morph.it), simboli secondari, marcatori grammaticali | è un editor di materiali, non un percorso di apprendimento | [lucaa.org](https://lucaa.org/cos-e-lucaa) |
| **ARASAAC** | Governo di Aragona | Web + API | proprio catalogo | licenza CC BY-NC-SA chiara, catalogo enorme, localizzazioni | non è un'app: è la risorsa | [arasaac.org](https://beta.arasaac.org/terms-of-use) |

## 3. Che cosa fanno meglio dei concorrenti (e il progetto dovrebbe prendere)

1. **Posizione stabile dei simboli** (Crescendo, Motor Plan): riduce il carico di ricerca e costruisce memoria motoria. Il progetto ha una barra CAA fissa di 9 parole, quindi è già sulla strada giusta; potrebbe fissare anche la posizione delle alternative per tipo di esercizio.
2. **Vocabolari a livelli con passaggio graduale** (Avaz 3 livelli, Crescendo 3 livelli): il progetto ha 6 livelli didattici ma non un «livello di vocabolario» esplicito e confrontabile.
3. **Analisi morfologica italiana** (LuCAA con Morph.it): utile per il riconoscimento delle forme flesse, che il lessico già dichiara con `forms`.
4. **Accesso con switch ed eye gaze** (Grid, TD Snap, Avaz): il progetto ha la scansione a un interruttore; il difetto `BUG-001` la rende inutilizzabile, ed è l'unico punto in cui il divario con i concorrenti è netto.
5. **Authoring e stampa di materiali** (simPODD, LuCAA): il progetto esporta CSV e stampa la dashboard, ma non genera materiali CAA stampabili dalla scheda parola. Opportunità concreta e coerente con l'uso scolastico.
6. **Coach per famiglie e docenti** (Proloquo Coach): il progetto ha il pannello «Per l'adulto» e la guida, ma non un percorso di accompagnamento in-app.

## 4. Che cosa il progetto fa meglio

- **Insegnamento esplicito della semantica**: nessun concorrente esaminato dichiara un ciclo riscaldamento → modellamento → pratica guidata → autonoma → transfer.
- **Errore come informazione contrastiva** con dati del lessico: i prodotti AAC correggono la comunicazione, non spiegano la differenza tra *pera* e *mela*.
- **Consolidamento multi-contesto**: richiede sessioni e tipi diversi, non una percentuale.
- **Local-first senza account**: nessun concorrente esaminato offre lo stesso livello di assenza di backend con questa profondità didattica.
- **Licenze e limiti dichiarati**: README, LICENZE e Informazioni dichiarano cosa l'app non fa; è una prassi rara.

## 5. Conclusioni per il backlog

| Idea presa dal benchmark | Proposta |
|---|---|
| Posizioni stabili e memoria motoria | `UX-005`, `A11Y-001` |
| Livello di vocabolario esplicito | `ADP-002` |
| Forme flesse nel riconoscimento | `DID-005` |
| Scansione affidata e regolabile | `BUG-001`, `A11Y-001` |
| Materiali stampabili dalla scheda parola | `TCH-001` |
| Accompagnamento dell'adulto | `UX-008` (onboarding), `DOC-003` |

Nessun contenuto, codice o asset dei prodotti esaminati è stato copiato: il benchmark serve a orientare le scelte di interazione, non a riprodurre interfacce.
