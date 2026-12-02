# Design system

Documento di indirizzo, non duplicazione dei valori: i token vivono in `:root` di `src/styles.css`. Qui si definiscono **ruoli, regole e lacune**, così un intervento futuro non reinventa componenti.

## 1. Principi

1. **La leggibilità viene prima della decorazione.** Un'immagine grande e una consegna breve battono una schermata ricca.
2. **Lo stato non è solo colore.** Contorno, simbolo e testo accompagnano sempre il colore.
3. **Il tocco è il caso normale, non l'eccezione.** Bersagli ≥ 64 px su touch, ≥ 56 px su desktop.
4. **Il movimento è un'informazione, non un requisito.** Ogni animazione ha una versione statica.
5. **Un solo modo di fare la stessa cosa.** Un pulsante, una carta, una immagine: i componenti sono pochi e riusati.

## 2. Ruoli dei token

| Ruolo | Uso | Note |
|---|---|---|
| `background` | superficie dell'app | `#fff8ee` (theme-color e manifest) |
| `surface` | carte, pannelli | deve restare distinguibile dal fondo anche in alto contrasto |
| `text` / `text-muted` | testo primario e secondario | il secondario non deve scendere sotto 4,5:1 |
| `primary` | azione principale | un solo primario per schermata |
| `accent` | evidenziazione didattica (fase, parola del giorno) | non usare per errori |
| `success` / `warning` | feedback corretto / da riprovare | sempre con icona |
| `border` / `focus` | contorni e anello di focus | focus 4 px, sempre visibile |
| `radius`, `shadow`, `space-*` | coerenza geometrica | il restyle 1.4 usa ombre profonde sui pulsanti: non aggiungerne altre |

## 3. Tipografia

- Scala fluida con `clamp()`; nessun testo in immagine.
- Pesi: regular per il corpo, semibold per titoli e pulsanti. Evitare il bold nel corpo (affatica nella lettura lunga).
- Maiuscole: solo con l'opzione dedicata, mai come stile decorativo.
- **Lacuna**: manca un font ad alta leggibilità (proposta `A11Y-002`). Criteri: x-height alta, `a` e `g` a singolo tratto, spaziatura generosa, licenza OFL.

## 4. Spaziatura e layout

- Griglia a 12 colonne solo nelle schermate adulte; il percorso bambino usa colonne singole con massimo 2–4 alternative.
- Breakpoint usati nel restyle: 900, 720, 430 px più `landscape` e `hover: none`.
- **Regola**: nessun contenuto interattivo sotto la piega senza un modo per raggiungerlo da tastiera.

## 5. Componenti e stati

| Componente | Stati | Regole |
|---|---|---|
| `Btn` | primary, secondary, ghost, danger; sm, md, lg; disabled | un solo primary per schermata; icona dedotta dall'etichetta, sovrascrivibile |
| `Picture` | neutral, selected, correct, wrong, dimmed, scanned | `aria-pressed`; segno ✓/! oltre al colore; alt obbligatorio |
| `Card` | default, interactive | non annidare più di due livelli |
| `Modal` | aperto/chiuso | deve intrappolare il focus e restituirlo (`BUG-004`) |
| `Segmented` | selezionato/non | radiogroup con frecce (`BUG-005`) |
| `Feedback` | correct, retry, info | `role="status"`, una sola regione live per schermata |
| `Progress` | — | mostrare sempre «3 di 8» oltre alla barra |
| `EmptyState` | — | titolo + una frase + una azione |

## 6. Movimento

| Situazione | Durata | Regola |
|---|---|---|
| Comparsa feedback | 150–250 ms | nessun rimbalzo |
| Transizione schermata | ≤ 300 ms | mai bloccante |
| Coriandoli | 600–1200 ms, 28 pezzi | solo su risposta corretta e riepilogo, `aria-hidden` |
| Scansione assistita | 1800 ms per passo, regolabile | deve avanzare (`BUG-001`) |

Disattivazione: `prefers-reduced-motion`, `is-reduced-motion`, `is-essential`. Le animazioni non devono mai essere l'unico segnale di stato.

## 7. Colore e contrasto

- Testo normale ≥ 4,5:1; testo grande ≥ 3:1; bordi di controlli ≥ 3:1.
- L'alto contrasto porta bordi e testi a nero e riduce la saturazione.
- **Lacuna**: nessun supporto `forced-colors` (Windows alto contrasto di sistema) — proposta `A11Y-002`.
- Le immagini ARASAAC hanno contrasto variabile: l'app compensa con alt, audio ed etichetta, non modificando il pittogramma.

## 8. Iconografia

`icons.tsx` contiene un set proprio, coerente e senza dipendenze. Le icone sono sempre `aria-hidden` perché l'etichetta testuale è presente. **Regola**: nessuna icona da sola senza nome accessibile.

## 9. Schermate: regole specifiche

- **ChildHome**: massimo sei blocchi; il primo deve essere un'azione («Iniziamo da qui»).
- **Sessione**: una consegna, un compito, un'uscita. In modalità essenziale il banner di fase diventa un pulsante «Perché?».
- **Area adulti**: ogni scheda deve dire che cosa fare con i dati che mostra, non solo mostrarli (`TCH-001`).
- **Report**: intestazione con profilo, periodo, soglie usate; nota «dati locali, non clinici» (già presente).

## 10. Lacune del design system

1. Nessun documento dei token: aggiungere una tabella generata da `styles.css` in CI (proposta minore dentro `GFX-002`).
2. Nessun componente per la scelta della fascia oraria/periodo del report (`TCH-002`).
3. Nessun pattern per tabelle grandi su mobile: oggi `data-table` scrolla, ma senza indicazione visiva.
4. Nessun font ad alta leggibilità, nessun `forced-colors`.
5. Lessico delle azioni non normalizzato (`UX-010`).

## 11. Uso del documento

Ogni nuova schermata deve: usare solo componenti esistenti o proporne uno con stati e regole; dichiarare il comportamento in modalità essenziale, alto contrasto, animazioni ridotte e tastiera; indicare i bersagli touch; verificare il contrasto con uno strumento, non a occhio.

## Glossario delle azioni (UX-010)

Le azioni equivalenti usano lo stesso verbo in tutta l'interfaccia:

| Azione | Verbo | Esempi |
|---|---|---|
| Far partire una sessione o una missione | **Avvia** | «Avvia» su un modulo, «Avvia la sessione», «Avvia la missione», «Avvia» nel report |
| Aprire una sezione o un contenuto | **Apri** | «Apri l’atlante», «Apri la storia», «Apri i simboli» |
| Ascoltare audio o sintesi vocale | **Ascolta** | «Ascolta la consegna», «Ascolta {word}» |
| Tornare indietro | **Torna** | «Torna al bambino», «Torna al menu» |
| Interrompere | **Esci** | «Esci dalla sessione» |

Regole:

- un pulsante che avvia una sessione non si chiama «Gioca», «Inizia», «Prova» o «Leggi»;
- «Inizia» resta solo dentro una frase («Crea e inizia») quando descrive l’onboarding, non un’azione di gioco;
- le etichette accessibili contengono il testo visibile (WCAG 2.5.3) e usano lo stesso verbo.
