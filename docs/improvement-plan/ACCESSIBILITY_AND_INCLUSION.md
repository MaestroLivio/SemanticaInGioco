# Accessibilità e inclusione

Obiettivo dichiarato dal progetto: **WCAG 2.2 AA** ove applicabile, con attenzione a bisogni comunicativi, cognitivi e motori. Questo documento verifica cosa è presente, cosa è dichiarato ma non funzionante e cosa manca.

## 1. Cosa è effettivamente implementato [V]

| Area | Implementazione | Evidenza |
|---|---|---|
| Percezione | contrasto elevato, nessuno stato comunicato solo dal colore, simboli ✓/! accanto al colore | `Picture.tsx`, `styles.css` |
| Testo | `clamp()`, nessun testo in immagine, zoom 200% previsto | CSS, ACCESSIBILITA.md |
| Tastiera | controlli nativi, focus visibile 4 px, skip link, scorciatoie 1-9/R/H/Invio | `components.tsx`, `SessionPlayer.tsx` |
| Motorio | bersagli 56/64 px, drag mai obbligatorio, alternative per selezione | CSS, `SessionPlayer` |
| Uditivo | consegna ripetibile, volume/velocità, feedback vocali | `speech.ts`, `SpeechPanel` |
| Cognitivo | modalità essenziale, una consegna, nessun timer, errori informativi | `profile.visualMode`, `pedagogy.ts` |
| CAA | 9 parole funzionali, composizione frase, lettura, sempre disponibile in sessione/storie/ambienti | `CommunicationBar.tsx` |
| Movimento | `prefers-reduced-motion`, `is-reduced-motion`, coriandoli disattivabili | CSS, `App.tsx` |
| Immagini | testo alternativo derivato dalla definizione | `Picture.tsx` |
| Mappe | equivalente testuale elencato | `Maps.tsx` (elenco) |

## 2. Difetti verificati [V]

### 2.1 Scansione assistita non funzionante (P1)
`useScan(enabled, count, onActivate)` ha `onActivate` nelle dipendenze dell'effetto. In `SessionPlayer` la callback è una funzione inline ricreata a ogni render; ogni `setIndex` provoca un render, quindi l'effetto si smonta e si rimonta azzerando l'indice e il timer. **Conseguenza [S]**: l'evidenziazione resta ferma sulla prima alternativa e la scansione non permette di raggiungere le altre. È una funzione di accessibilità di punta, documentata in ACCESSIBILITA.md come funzionante.

Correzione proposta (`BUG-001`): memorizzare la callback in un ref e togliere `onActivate` dalle dipendenze; aggiungere un test con `@testing-library/react` o un test e2e che verifichi l'avanzamento.

### 2.2 Mappe: nodi invisibili agli screen reader (P1)
`<div className="map-graph" role="img" aria-label="…">` contiene i `<button>` dei nodi. Il ruolo `img` rende presentazionale il sottoalbero: i pulsanti non sono esposti. **Conseguenza**: chi usa uno screen reader non può esplorare il grafo. L'elenco testuale nella colonna destra mitiga, ma non sostituisce l'interazione.

Correzione (`BUG-002`): togliere `role="img"` dal contenitore, dare al grafo `role="group"` con etichetta e mantenere la descrizione testuale in un paragrafo associato; lasciare l'SVG decorativo come già è.

### 2.3 Dialoghi senza gestione del focus (P2)
`Modal` sposta il focus sul contenitore e chiude con `Escape`, ma non intrappola il focus e non lo restituisce all'elemento di apertura. Con tastiera, `Tab` esce dal dialogo e finisce nel contenuto sottostante. Correzione (`BUG-004`).

### 2.4 Radiogroup senza pattern completo (P2)
`Segmented` usa `role="radiogroup"` e `role="radio"` su pulsanti: mancano `tabIndex` roving e navigazione con le frecce. Un lettore di schermo annuncia un radiogroup che non risponde ai tasti attesi. Correzione (`BUG-005`).

### 2.5 Più regioni live simultanee (P2)
In `Stories` ogni domanda ha un `Feedback` con `role="status"`, più un paragrafo `aria-live="polite"` con il conteggio: risposte multiple in rapida sequenza producono annunci sovrapposti. Correzione (`A11Y-003`): una sola regione live per schermata, con throttle.

## 3. Lacune non coperte

- **Nessun test automatico di accessibilità**: axe o equivalente non è in CI, e non esiste una verifica con NVDA, VoiceOver o TalkBack. Le dichiarazioni AA sono quindi non verificate da strumenti.
- **Font ad alta leggibilità** e supporto `forced-colors`: assenti (`A11Y-002`).
- **Alternative testuali delle mappe** correttamente presenti, ma i testi alternativi delle immagini ripetono la definizione e in griglie fitte diventano verbosi.
- **Consegne meta**: «intruso», «categoria», «relazione» non hanno un esempio accessibile in linea.
- **Lingua dei contenuti**: `lang` viene aggiornato da `App` per l'interfaccia; i testi didattici restano italiani anche con interfaccia inglese, senza marcatura `lang="it"` sui blocchi.

## 4. Inclusione: analisi per profilo

| Profilo | Cosa funziona | Cosa manca |
|---|---|---|
| Bambino senza linguaggio verbale | CAA, risposta per selezione, audio | Nessuna personalizzazione della barra CAA (9 parole fisse) |
| Disabilità motoria | touch 64 px, scansione, no drag obbligatorio | Scansione non funzionante; nessun tempo di scansione regolabile |
| DSA | etichette nascondibili, audio, maiuscole | Nessun font ad alta leggibilità, nessuna spaziatura regolabile |
| ADHD | modalità essenziale, nessun timer | La home resta densa; nessuna «modalità un pulsante» |
| Autismo | nessun suono aspro, prevedibilità delle fasi | Nessun supporto a routine visive/agenda |
| Difficoltà linguistica | definizioni semplici, immagini, ripetizione | Nessun glossario in linea dei termini meta |
| Alto potenziale | livelli 5–6, inferenze, polisemia | Poca apertura (un solo formato corretto) |

## 5. Raccomandazioni

1. `BUG-001`, `BUG-002`, `BUG-004`, `BUG-005`: correggere i quattro difetti ARIA/focus prima di qualsiasi nuova funzione.
2. `A11Y-001`: introdurre un audit automatico (axe-core in Vitest con jsdom o in Playwright) e una checklist manuale con screen reader; pubblicare l'esito.
3. `A11Y-002`, `A11Y-003`: alta leggibilità, `forced-colors`, regione live unica.
4. `ACCESSIBILITA.md`: distinguere «implementato e verificato» da «implementato ma non verificato», come già fa il README per i limiti.

## 6. Giudizio

**Accessibilità 72/100** (confidenza alta: difetti letti nel codice). **Inclusione 86/100**. L'impianto è tra i migliori visti in un progetto didattico autonomo; il problema è che due funzioni dichiarate (scansione, mappe accessibili) non sono utilizzabili come descritto.
