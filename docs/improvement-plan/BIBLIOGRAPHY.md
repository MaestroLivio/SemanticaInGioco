# Bibliografia e fonti

Due elenchi separati: **A) fonti consultate** durante questa analisi (1 dicembre 2026), con URL; **B) riferimenti teorici** che il modello didattico presuppone, **non** consultati in questa sessione. Nessun riferimento è stato inventato; nessun dato è attribuito a una fonte che non lo contiene.

## A. Fonti consultate

### Prodotti e risorse CAA
1. Pictalk — *AAC apps in 2026: a comparison* (28 settembre 2026). Tabella comparativa di Buddy, Proloquo2Go, TD Snap, Grid, Avaz, LetMeTalk: prezzi, piattaforme, modalità di accesso, lingue, set di simboli, vocabolari, offline, formato. <https://www.pictalk.org/en/article/aac-apps-2026-comparison/>
2. AssistiveWare — *Proloquo2Go* (oltre 27.000 simboli SymbolStix, vocabolario Crescendo, 4 lingue, oltre 100 voci). <https://www.assistiveware.com/products/proloquo2go>
3. AssistiveWare — *Proloquo and Proloquo Coach*. <https://www.assistiveware.com/products/proloquo>
4. AssistiveWare — *Vocabularies* (Crescendo e Gateway, posizione stabile dei core word). <https://www.assistiveware.com/vocabularies>
5. AssistiveWare — *simPODD*. <https://www.assistiveware.com/products/simpodd>
6. PRC-Saltillo — *TouchChat*. <https://touchchatapp.com/>
7. LuCAA — *Cos'è LuCAA* (editor open source italiano, simboli ARASAAC, Morph.it, marcatori grammaticali). <https://lucaa.org/cos-e-lucaa>
8. Barnsley Assistive Technology Team — *Non-Specialised Symbol-Based AAC app evaluations* (rev. 7 gennaio 2025), scheda Grid Player. <https://assistivetech.barnsleyhospital.nhs.uk/wp-content/uploads/2021/04/Symbol-Based-App-Resource.pdf>

### Licenze delle risorse usate dal progetto
9. ARASAAC — *Terms of use*: licenza CC BY-NC-SA per pittogrammi, immagini, locuzioni e video; opere derivate con la stessa licenza; esclusione dell'uso commerciale. <https://beta.arasaac.org/terms-of-use>
10. ARASAAC — *Aula abierta, Terms of Use*: stessa licenza per i materiali della classe virtuale, con obbligo di citare autore, origine e licenza. <https://aulaabierta.arasaac.org/en/terms-of-use>

### Vulnerabilità delle dipendenze
11. `npm audit --omit=dev` eseguito nel repository il 1 dicembre 2026: 3 vulnerabilità high, advisory **GHSA-f88m-g3jw-g9cj** per `sharp` (CVE-2026-33327, CVE-2026-33328, CVE-2026-35590, CVE-2026-35591, libvips), transitive su `@huggingface/transformers` e `piper-tts-web`, nessun fix disponibile. Output locale, non pubblico.

## B. Riferimenti teorici del modello (non consultati in questa sessione)

Indicati perché il progetto li cita o li presuppone; **da verificare** prima di usarli in una pubblicazione.

| Tema | Riferimento | Uso nel progetto |
|---|---|---|
| Progettazione universale per l'apprendimento | CAST, *Universal Design for Learning Guidelines* (versione 2.2) | molteplicità di rappresentazione, azione ed espressione; modalità essenziale e alternative |
| Carico cognitivo | Sweller, *Cognitive load during problem solving*, Cognitive Science (1988) | una consegna per schermata, riduzione dei distrattori solo nella pratica guidata |
| Doppia codifica | Paivio, *Mental representations: a dual coding approach* (1986) | immagine + parola + audio |
| Pratica di recupero | Roediger & Karpicke, *Test-enhanced learning*, Psychological Science (2006) | recupero lessicale con aiuti graduati |
| Ripetizione distribuita | Cepeda et al., *Distributed practice in verbal recall tasks* (2006) | intervalli 1-3-7-14-30 |
| Mastery learning | Bloom, *Learning for mastery* (1968) | soglie di consolidamento multi-sessione |
| Zona di sviluppo prossimale e scaffolding | Vygotskij (1934); Wood, Bruner & Ross (1976) | fasi guidata/autonoma e fading degli aiuti |
| Analisi contrastiva in logopedia | letteratura su disturbo del linguaggio e intervento lessicale | spiegazione della differenza tra parole vicine |
| Apprendimento significativo | Ausubel (1968) | lessico come rete di relazioni, non elenco |
| Didattica metacognitiva | letteratura su autoregolazione | «prossimo passo» con motivazione |
| Valutazione formativa | Black & Wiliam, *Assessment and classroom learning* (1998) | nessun voto, dimensioni separate, osservazione |

Questi riferimenti sono coerenti con il modello descritto in [PEDAGOGIA.md](../../PEDAGOGIA.md); **non** sono stati usati per affermare un'efficacia misurata. Il progetto dichiara correttamente di non essere uno strumento validato con uno studio controllato.

## C. Documentazione interna consultata

README.md · ARCHITETTURA.md · PEDAGOGIA.md · ACCESSIBILITA.md · LICENZE.md · TEST.md · CHANGELOG.md · contesto.md · INSTALLAZIONE.md · DIAGNOSTICA.md · GUIDA_INSEGNANTE.md · GUIDA_CONTENUTI.md · `e2e/app.spec.ts` · `.github/workflows/ci.yml` · `package.json` · release GitHub `v1.4.0`.

## D. Come citare questo piano

> Semantica in Gioco — piano di miglioramento, analisi del 1 dicembre 2026, commit `89b8228`, versione 1.4.0. Documenti in `docs/improvement-plan/`.
