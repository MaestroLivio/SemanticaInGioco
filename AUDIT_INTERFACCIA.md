# Audit anti-spoiler e responsive — Semantica in Gioco

**Versione analizzata:** 1.6.0 · **Verifica:** 2–3 dicembre 2026

**Ambiente:** applicazione locale, Chromium e WebKit eseguiti tramite Playwright su macOS. Le dimensioni sono in pixel CSS. Sulle quattro viewport mobili è stato abilitato l’input touch emulato.

## 1. Perimetro e metodo

L’audit combina analisi dei renderer, del motore e dei dati, navigazione nell’app, screenshot, misure DOM e prove di interazione. La verifica responsive ha incluso il documento e i contenitori annidati della sessione e dei dialoghi: una pagina può avere `scrollWidth` corretto e contenere comunque controlli tagliati, immagini schiacciate o pulsanti coperti. Nessun test usa un profilo reale.

- **Navigazione e profili:** home, creazione profilo, menu bambino e sottomenu, parola del giorno, avvio attività, Impostazioni e Informazioni.
- **Esplorazione:** atlante iniziale e popolato, scheda parola e album, elenco ambienti e scheda oggetto, missioni, elenco racconti, scene, domande e feedback, mappa e dettaglio nodo.
- **Sessione:** avvio, consegna, alternative, aiuto, modellamento esplicito, CAA chiusa/aperta, feedback, uscita, riepilogo, ripresa e nuova sessione.
- **Area adulti:** profili, gruppi classe, progressi e annotazioni, report operativo e confronto tra periodi con dati, sessione rapida, percorsi, contenuti personali, editor e anteprima, backup e dialoghi.
- **Player:** un elemento della banca per ciascuno degli **11 tipi di esercizio**; per ogni tipo sono stati verificati stato neutro, risposta, feedback e successivo riavvio tramite l’entry point dell’anteprima. Per coppie e categorizzazione la prova include un primo abbinamento o collocamento errato, ancora esplorativo.

## 2. Anomalie anti-spoiler e correzioni

I rilievi della tabella si applicano a tutte le risoluzioni: dipendono da dati, stato o logica di rendering.

| ID | Schermata / file | Difetto osservato | Correzione |
|---|---|---|---|
| AS-01 | Player, `src/ui/session/ExerciseView.tsx` | Entrando in «Guardiamo insieme» erano immediatamente visibili il modello, la soluzione e, per la scelta singola, l’alternativa corretta colorata. Inoltre, dopo errori successivi si avanzava automaticamente nella scala degli aiuti e in pratica guidata potevano sparire alternative. | La fase parte neutra. «Mostra l’esempio» e «Aiuto» aprono i rispettivi supporti. Il feedback resta disponibile dopo la risposta; nessuna alternativa sparisce automaticamente al nuovo tentativo. |
| AS-02 | Barra CAA, `src/ui/App.tsx`, `src/ui/SessionPlayer.tsx`, `src/ui/CommunicationBar.tsx` | La parola bersaglio era visibile a barra chiusa; a barra aperta compariva anche come simbolo e poteva entrare nella frase, persino prima di una risposta. | La barra mantiene le parole funzionali e la composizione; il bersaglio non viene fornito dal player. La frase si resetta al cambio di rotta o di sessione. |
| AS-03 | Denominazione e recupero, `src/ui/session/ExerciseView.tsx`, `src/data/bank-open.ts`, `src/ui/screens/SessionScreen.tsx` | Il pulsante audio pronunciava direttamente il lemma e tutti gli indizi; alcune consegne nominavano proprio la parola da recuperare. Nella mini-lezione il titolo poteva ripetere il lemma. | Consegnare la prova senza nominare il bersaglio; figura con nome accessibile neutro; aiuti su richiesta e titolo neutro dentro la mini-lezione. Nelle domande d’uso è lecito nominare l’oggetto quando l’obiettivo è riferirne funzione, posizione o contesto. |
| AS-04 | Riconoscimento e scelta di parole, `src/ui/session/ExerciseView.tsx`, `src/data/bank-core.ts` | Le etichette delle foto permettevano di confrontare due parole identiche invece di riconoscere l’immagine; la consegna del cane nominava già la risposta. Un’immagine del bersaglio poteva comparire anche negli esercizi testuali non basati su una figura. | La scelta di immagini del modulo 1 parte senza etichette sovrapposte. Le letture delle alternative si attivano singolarmente. La figura da denominare compare solo nelle attività di abbinamento immagine–parola; in modalità senza testo si risponde usando alternative numerate e ascoltabili. |
| AS-05 | Coppie, `src/ui/session/ExerciseView.tsx` | Le due colonne seguivano lo stesso ordine: bastava abbinare per riga. Una coppia errata mostrava già la compagna attesa durante la composizione. | Colonna destra in ordine diverso; feedback e valutazione solo dopo «Conferma». |
| AS-06 | Categorizzazione e selezione multipla, `src/ui/session/ExerciseView.tsx`, `src/ui/Picture.tsx` | Un elemento collocato nel contenitore errato scompariva, mentre un elemento corretto restava visibile. Il segno di spunta della selezione poteva sembrare un esito. | Tutti gli elementi sono visibili dove sono stati messi; la selezione neutra è distinta dalla spunta di esito. |
| AS-07 | Descrizione, `src/ui/session/ExerciseView.tsx`, `src/engine/generator.ts` | La definizione e l’aiuto alla categoria contenevano informazioni da trovare. La prima domanda duplicava l’identità già data dalla consegna; le opzioni cambiavano stile appena toccate. | Rimossi gli indizi automatici e la domanda ridondante; la scelta è neutra fino a «Concludi descrizione». Resta possibile confermare manualmente una risposta aperta. |
| AS-08 | Sequenze, frasi e posizioni, `src/engine/generator.ts`, `src/ui/session/ExerciseView.tsx` | La frase prendeva la sequenza corretta dall’ordine mescolato e lo mostrava come ordine iniziale. Nelle scene, il testo del pulsante ripeteva la preposizione della consegna. | Separati ordine grammaticale e ordine delle tessere, con protezione anche per sequenze già salvate. Le alternative spaziali presentano sei disposizioni illustrate e numerate, con descrizioni accessibili, senza etichetta che ripeta la preposizione. |
| AS-09 | Storie, `src/data/stories.ts`, `src/ui/screens/Stories.tsx` | Le alternative erano presentate nell’ordine editoriale, con un pattern ripetuto nella posizione corretta. La storia, il riepilogo delle scene e il lessico da riusare erano presenti durante il quiz; il semplice tocco dava già un esito. | Alternative mescolate in modo stabile per domanda; immagini con presentazione uniforme quando disponibili per tutte le opzioni. Ripasso apribile su richiesta; parole da riusare dopo le conferme. Selezione e «Conferma la risposta» sono due azioni. |
| AS-10 | Cambio attività, riavvio, PIN, `src/ui/App.tsx`, `src/ui/announcer.tsx`, `src/ui/components.tsx`, `src/ui/screens/Stories.tsx`, `src/ui/session/ExerciseView.tsx` | «Un’altra sessione» poteva lasciare il riepilogo montato; gli annunci precedenti restavano nella regione live. Le scorciatoie potevano interferire con un dialogo o un altro controllo. Il PIN poteva riaprire con uno stato precedente usando la cronologia. | Nuova istanza di sessione, reset dell’esito e degli annunci pendenti, isolamento dei tasti del player da modali e campi. Campi ed errori del PIN si svuotano a ogni apertura. |
| AS-11 | Anteprima dell’editor, `src/ui/screens/Teacher.tsx`, `src/ui/screens/SessionScreen.tsx` | «Gioca» ricomponeva una sessione per concetti e poteva presentare un altro esercizio della banca che condivideva le parole selezionate. | L’anteprima apre la voce esatta; il riavvio la mantiene e riparte senza feedback. |

Una scelta singola nel player (immagine, parola, intruso o posizione) viene inviata con il tocco dell’alternativa. Le attività composte e le storie usano invece un comando di conferma. La consegna può contenere l’informazione che definisce il compito — per esempio «Tocca il cane» o la categoria di un intruso — senza marcare o ripetere automaticamente la risposta nell’interfaccia. Le chiavi necessarie alla valutazione restano nel codice dell’app locale.

## 3. Anomalie responsive e correzioni

| ID | Schermata e viewport | File / componente | Difetto osservato e intervento |
|---|---|---|---|
| R-01 | Area adulti → Progressi, **360×800, 375×812**; anche 320 px | `Dashboard.tsx`, `styles.css` | Il confronto e la tabella concetti allargavano il documento: rilevati **+171 px** a 360 e **+156 px** a 375. «Avvia» finiva disposto lettera per lettera in una riga stretta. Tabelle in regioni scrollabili e raggiungibili da tastiera; azione sotto il testo su schermi stretti. |
| R-02 | Area adulti → Contenuti, **360×800**; Contenuti e Profili anche a 320 px | `Teacher.tsx`, `styles.css` | La larghezza intrinseca di campi, selettori e schede superava la colonna (+6 px a 360; fino a +46 px nei Contenuti a 320). Colonne riducibili a zero come minimo CSS e limiti di larghezza sui campi. |
| R-03 | Sessione e riepilogo, **360×800, 375×812, 1024×768**; altri breakpoint con attività complesse | `App.tsx`, `ExerciseView.tsx`, `styles.css` | L’altezza bloccata faceva sparire opzioni, transfer o pulsanti; la barra CAA aperta sottraeva spazio senza rendere recuperabile il contenuto. Ora CAA e area operativa occupano spazi distinti: in viewport basse l’area di lavoro e la barra aperta possono scorrere in verticale, senza coprirsi. |
| R-04 | Immagini e simboli in sessione, soprattutto **375×812 WebKit**; CAA anche a **1024×768** | `Picture.tsx`, `CommunicationBar.tsx`, `styles.css` | In WebKit una tessera senza etichetta misurava circa **22 px**, con immagine larga **6 px**; nella CAA i riquadri avevano dimensione ma alcune immagini risultavano senza area. Definite le tracce interne e mantenuta la superficie di tocco. Comandi audio affiancati o sotto l’immagine. |
| R-05 | Ambienti e mappe, **360×800–1024×768**, controllo desktop a **1440×900 e 1920×1080** | `Explore.tsx`, `Maps.tsx`, `styles.css` | Gli hotspot assoluti si sovrapponevano su mobile. Al passaggio del puntatore il `transform` sovrascriveva la centratura anche sul desktop: il bersaglio si spostava proprio al clic. Centratura separata dall’animazione; schede in griglia per gli ambienti fino a 1024 px e per i nodi delle mappe sui telefoni. |
| R-06 | Dialoghi parola, oggetto, impostazione sessione, uscita, cancellazione e PIN; soprattutto smartphone e finestre ridotte | `components.tsx`, `App.tsx`, `styles.css` | Altezza massima basata sul viewport di layout, anche quando si riduceva l’area visibile. Dialoghi scrollabili entro il minore tra viewport dinamico e area visibile del browser; scheda oggetto a colonna singola su smartphone. Verifiche con altezza ridotta; tastiera a schermo di iOS/Android non provata su dispositivi fisici. |
| R-07 | Menu, report, atlante e player su viewport touch | `styles.css`, `components.tsx` | Alcuni comandi audio erano larghi 40–42 px; chip, relazioni, slider e guida avevano area verticale ridotta. Aumentati i bersagli più piccoli misurati; separati ascolto e risposta per evitare tocchi involontari. Lo scorrimento verticale resta necessario nelle schermate lunghe. |

## 4. Esito della verifica finale

| Viewport | Chromium | WebKit | Controllo distintivo |
|---|---|---|---|
| 360×800 | Verificato | Verificato | Report e tabelle, campi dell’area adulti, scelte e CAA |
| 375×812 | Verificato | Verificato | Pittogrammi senza etichette, schede, quiz delle storie, ritorno dal riepilogo |
| 768×1024 | Verificato | Verificato | Dialoghi, ambienti, player e pannello CAA |
| 1024×768 | Verificato | Verificato | CAA aperta, accesso ai comandi e layout dei pannelli |
| 1440×900 | Verificato | Verificato | Mappa, interazione con hotspot e report |
| 1920×1080 | Verificato | Verificato | Racconti, flussi adulti, allineamento e larghezza delle pagine |

La matrice comprende **30 stati per viewport**. I tipi di esercizio sono stati provati separatamente (**11 × 6 per motore**). Nei casi verificati non è rimasto overflow orizzontale di pagina; lo scorrimento orizzontale delle tabelle è circoscritto alle tabelle. L’operatività dei controlli è stata verificata anche dopo lo scorrimento. La prova supplementare di esportazione e reimportazione del backup, annullamento della cancellazione, PIN errato e riapertura con PIN corretto è riuscita in tutte e sei le viewport su entrambi i motori. Per le viewport touch è stata ripetuta con il dialogo aperto e l’altezza ridotta a 330 px.

Controlli aggiuntivi Chromium: 320 px, telefono in orizzontale 844×390, desktop 1280 px e simulazione del reflow e dell’ingrandimento del testo al 150% e al 200% su schermate campione.

Regressioni riproducibili nel repository: `e2e/anti-spoiler.spec.ts`, `e2e/mobile.spec.ts`, `e2e/a11y.spec.ts` e baseline visiva `e2e/visual.spec.ts`. **154 test unitari e 25 end-to-end superati**, compreso il controllo automatico axe sulle dieci schermate principali. TypeScript e build di produzione hanno completato senza errori. I file PNG e le misure di dettaglio dell’audit sono stati raccolti in una cartella temporanea locale.

**Limiti:** viewport emulati con layout effettivo di due browser, non una certificazione su tutti i dispositivi fisici. Il passaggio copre tutte le schermate e le tipologie tramite scenari rappresentativi, non ogni combinazione di contenuti, voce installata, impostazione o ausilio. La tastiera nativa, il microfono, la resa di VoiceOver/TalkBack e l’updater Electron non sono convalidati da questa prova browser.
