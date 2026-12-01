# Audit UX/UI

Metodo: lettura dei componenti e del design system (`src/styles.css`, ~4.000 righe con il restyle 1.4), verifica del flusso di navigazione nel codice. **Non** è stata svolta una revisione visiva di tutte le schermate né una prova su dispositivo reale: le osservazioni visive sono limitate a ciò che il CSS e la struttura dichiarano.

## 1. Mappa delle schermate

| Schermata | Scopo | Stato |
|---|---|---|
| `Home` | scelta/creazione profilo, principi | Completa, i18n attivo |
| `ChildHome` | hero, prossimo passo, parola del giorno, 4 gruppi di menu | Completa, i18n attivo, densa |
| `SessionScreen` + `SessionPlayer` | sessione con fasi, aiuti, feedback, riepilogo | Completa, i18n **assente** |
| `Teacher` | 3 gruppi / 6 schede | Completa, i18n **assente** |
| `Dashboard` | dimensioni, prossimo passo, sessioni, tabelle | Completa, parziale i18n |
| `Atlas` | parole incontrate, ricerca, scheda | Completa |
| `Stories` | elenco, lettore a pannelli, domande | Completa |
| `Maps` | grafo + equivalente testuale | Completa, difetto ARIA |
| `Explore` | 6 ambienti, hotspot, missioni | Completa |
| `Settings` | accessibilità, audio, apprendimento | Completa, i18n attivo |
| `About` | licenze, privacy, limiti | Completa, i18n attivo |

## 2. Gerarchia e densità

**ChildHome** è la schermata più a rischio: hero + prossimo passo + parola del giorno + striscia di ripasso + quattro gruppi di menu + accessi rapidi. Il menu a gruppi ha ridotto la lunghezza, ma un bambino di 5 anni vede comunque sei blocchi prima di giocare. Il pulsante «Iniziamo da qui» mitiga il problema; una modalità «solo un pulsante» per la fascia 3–5 sarebbe più coerente con la modalità essenziale già esistente (proposta `UX-005`).

**SessionPlayer** mostra contemporaneamente: banner di fase, barra di avanzamento, pulsante audio, «Esci», consegna, immagine/opzioni, aiuti, modello. In modalità essenziale il CSS riduce la decorazione, ma la struttura resta la stessa. Proposta `UX-006`: in modalità essenziale nascondere il banner di fase dietro un pulsante «Perché?».

**Area adulti**: tre gruppi con sottomenu a fisarmonica. Il modello a due livelli funziona, ma il gruppo attivo è determinato dalla scheda corrente e il click sul gruppo apre sempre la prima scheda: chi sta su «Progressi e note» e clicca «Didattica» perde il contesto senza un indicatore di ritorno. Proposta `UX-007` (breadcrumb o cronologia interna).

## 3. Feedback e stati

- **Corretto**: coriandoli + feedback testuale + voce. Tre canali simultanei; con `prefers-reduced-motion` restano due.
- **Errore**: analisi contrastiva, nessun rosso punitivo, nessun suono aspro. Buono.
- **Attesa**: la schermata di caricamento è un testo (`app.loading`), senza skeleton. Con code-splitting il passaggio a sessione può mostrare un lampo bianco su dispositivi lenti. Proposta `UX-008`.
- **Vuoto**: `EmptyState` usato in atlante, dashboard, profili. Buono.
- **Conferma**: l'uscita dalla sessione **non chiede conferma** e interrompe il riepilogo. Proposta `UX-002`.

## 4. Navigazione

Il router è a stato interno senza URL: **non si può ricaricare la pagina su una schermata**, non si può condividere un percorso, il tasto «indietro» del browser esce dall'app. Per un uso scolastico è un limite concreto (proposta `UX-009`, hash routing leggero senza dipendenze).

## 5. Microinterazioni e motion

Il restyle 1.4 ha introdotto pulsanti 3D, testata glass, coriandoli e transizioni. Tre regole sono rispettate: animazioni disattivabili, `prefers-reduced-motion`, nessun lampeggio. Manca una verifica sistematica su schermi piccoli e in landscape (proposta `GFX-002`).

## 6. Tipografia e leggibilità

`clamp()` per i titoli, nessun testo in immagine, contrasto dichiarato AA. Non è presente una opzione di font ad alta leggibilità (proposta `A11Y-002`), utile per DSA. Le etichette sotto i pittogrammi sono già nascondibili, il che è un presidio importante.

## 7. Coerenza

Buona: una sola `Btn`, una sola `Card`, una sola `Picture`. Il difetto è di **lessico delle azioni**: «Avvia», «Inizia», «Iniziamo da qui», «Gioca», «Leggi la storia», «Prova» convivono per azioni equivalenti. Proposta `UX-010`: glossario delle azioni e revisione delle etichette.

## 8. Problemi prioritari

| # | Problema | Gravità | Proposta |
|---|---|---|---|
| 1 | Uscita dalla sessione senza conferma | Media | `UX-002` |
| 2 | Router senza URL/indietro | Media | `UX-009` |
| 3 | ChildHome densa per 3–5 anni | Media | `UX-005` |
| 4 | Nessun indicatore di attesa sulle rotte lazy | Bassa | `UX-008` |
| 5 | Lessico delle azioni incoerente | Bassa | `UX-010` |
| 6 | Dashboard descrittiva ma non operativa | Alta | `TCH-001`, `UX-001` |

## 9. Giudizio

**UX 76/100**, **grafica 78/100**. L'interfaccia è coerente, accessibile e non infantile; i limiti sono densità nella home, assenza di URL e un'area adulti che descrive senza guidare.
