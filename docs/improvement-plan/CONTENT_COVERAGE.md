# Copertura della banca

Report generato da `npm run content:report` il **2026-12-02**. Non modificare a mano: si rigenera dai dati.

- Item verificati dalla banca: **432**
- Moduli attivi misurati: **18** (1–18; 19 mappe e 20 storie non usano la banca)
- Soglia per modulo × livello dichiarato: **3 item**
- Celle sotto soglia: **0**
- Concetti del lessico mai usati: **53**
- Concetti con un solo item: **76**

## Matrice modulo × livello

| Modulo | L1 | L2 | L3 | L4 | L5 | L6 | Totale |
|---|---|---|---|---|---|---|---|
| 1. Parole e immagini | 12 | 10 | 12 | 5 | — | — | 39 |
| 2. Categorie semantiche | 8 | 14 | 6 | 3 | 3 | — | 34 |
| 3. Funzioni degli oggetti | 9 | 12 | 3 | 4 | 4 | — | 32 |
| 4. Caratteristiche e attributi | 3 | 7 | 9 | 4 | 4 | — | 27 |
| 5. Associazioni semantiche | — | 3 | 3 | 3 | 3 | 4 | 16 |
| 6. Intruso semantico | 3 | 3 | 5 | 7 | 4 | 3 | 25 |
| 7. Sinonimi | — | — | 3 | 3 | 5 | 9 | 20 |
| 8. Contrari | 3 | 4 | 6 | 6 | 3 | — | 22 |
| 9. Relazioni spaziali | 4 | 5 | 6 | 5 | 3 | — | 23 |
| 10. Relazioni temporali | 3 | 3 | 5 | 4 | 4 | — | 19 |
| 11. Verbi e azioni | 7 | 6 | 10 | 4 | 3 | — | 30 |
| 12. Agente, azione e oggetto | — | 3 | 7 | 3 | 3 | 3 | 19 |
| 13. Indovina dalla descrizione | — | 3 | 10 | 8 | 3 | 3 | 27 |
| 14. Descrivi l'oggetto | — | 3 | 7 | 4 | 3 | 3 | 20 |
| 15. Recupero lessicale | — | 3 | 10 | 6 | 3 | 3 | 25 |
| 16. Assurdità e anomalie | — | 3 | 3 | 4 | 5 | 3 | 18 |
| 17. Inferenze e cause | — | — | 3 | 5 | 5 | 5 | 18 |
| 18. Parole con più significati | — | — | 3 | 3 | 5 | 7 | 18 |

Le celle in grassetto sono sotto soglia; `—` significa livello non dichiarato dal modulo.

## Tipi di esercizio

| Tipo | Item |
|---|---|
| `choose-image` | 187 |
| `choose-label` | 100 |
| `multi-select` | 6 |
| `pair-match` | 13 |
| `ordering` | 13 |
| `categorize` | 6 |
| `odd-one-out` | 26 |
| `spatial-place` | 23 |
| `sentence-build` | 13 |
| `open-recall` | 25 |
| `open-describe` | 20 |

## Buchi sotto soglia

Nessun modulo attivo scende sotto la soglia nei livelli dichiarati.

## Tipi dichiarati e assenti

- 1. Parole e immagini: `multi-select`
- 7. Sinonimi: `choose-image`
- 8. Contrari: `choose-image`, `multi-select`
- 9. Relazioni spaziali: `choose-image`, `choose-label`
- 10. Relazioni temporali: `choose-image`
- 12. Agente, azione e oggetto: `choose-image`
- 13. Indovina dalla descrizione: `choose-label`, `open-recall`
- 16. Assurdità e anomalie: `choose-image`
- 17. Inferenze e cause: `choose-label`
- 18. Parole con più significati: `choose-image`

## Concetti non ancora esercitati

53 concetti del lessico non compaiono in nessun item della banca. Non è un difetto di per sé: la banca non deve esaurire il lessico, ma la coda difficile va guardata.

Nessun concetto della coda difficile resta senza item.

## Revisione pedagogica

Il conteggio misura la presenza, non la qualità. Gli item aggiunti per colmare i buchi seguono i criteri di `CONTENT_AUDIT.md` §4 (distrattori plausibili, una sola risposta corretta, ambiguità dichiarate) e restano soggetti alla revisione del docente prima dell’uso in classe: il report non la sostituisce.

## Revisione dei contenuti

Contenuti con revisione dichiarata: **0** su **799**. Ogni item senza il campo `review { by, at, note }` è elencato come da revisionare; il report non lo dichiara revisionato.

| Collezione | Revisionati | Totale |
|---|---|---|
| Concetti | 0 | 289 |
| Categorie | 0 | 28 |
| Esercizi | 0 | 432 |
| Storie | 0 | 20 |
| Mappe | 0 | 30 |

Da revisionare (primi 20 per collezione):

- **concepts**: cane, gatto, cavallo, mucca, pecora, maiale, gallina, coniglio, topo, leone, elefante, scimmia, orso, volpe, uccello, pesce, ape, farfalla, tartaruga, rana … (289 in totale)
- **categories**: animali, frutta, verdura, alimenti, bevande, vestiti, giocattoli, veicoli, scuola-oggetti, mobili, utensili, corpo, luoghi, professioni, strumenti-musicali, natura, casa-oggetti, igiene, persone, piante … (28 in totale)
- **exercises**: m1-mela-1, m1-cane-1, m1-gatto-1, m1-sedia-1, m1-palla-1, m1-pane-1, m1-scarpe-1, m1-bicchiere-1, m1-sole-1, m1-fiore-1, m1-banana-1, m1-letto-1, m1-mela-2, m1-cavallo-2, m1-torta-2, m1-ombrello-2, m1-matita-2, m1-mucca-2, m1-pesce-2, m1-uccello-2 … (432 in totale)
- **stories**: st-ombrello, st-colazione, st-gatto, st-mela, st-supermercato, st-fattoria, st-scuola, st-medico, st-bosco, st-citta, st-giardino, st-torta, st-pioggia-scuola, st-orto, st-parco, st-inverno, st-forme, st-emozioni, st-analogia, st-inferenza-citta
- **maps**: map-cane, map-gatto, map-pesce, map-uccello, map-mucca, map-mela, map-banana, map-carota, map-pane, map-torta, map-sedia, map-tavolo, map-letto, map-casa, map-cucina, map-scuola, map-supermercato, map-automobile, map-bicicletta, map-medico … (30 in totale)
