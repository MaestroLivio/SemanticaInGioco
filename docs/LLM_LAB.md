# Laboratorio LLM locale (sperimentale)

`AI-002` è uno strumento separato: **non** fa parte del percorso del bambino, non
gira nell’app e non modifica la banca curata. Genera bozze di esercizi da un
modello linguistico locale e le lascia in stato «da revisionare».

## Perché è separato

- **Offline**: parla solo con un endpoint locale (Ollama o compatibile). Nessuna
  chiamata a servizi esterni.
- **Nessun dato personale**: il prompt contiene soltanto lemma, definizione e
  caratteristiche del concetto pubblico. Non contiene profili, pseudonimi,
  tentativi, note o registrazioni.
- **Nessuna scrittura automatica**: le bozze finiscono in un file JSON esterno;
  non entrano in `src/data/bank*.ts`.
- **Revisione obbligatoria**: ogni bozza è priva del campo `review`, quindi il
  report la elenca come da revisionare.

## Uso

```bash
npx vite-node scripts/llm-lab.ts --concepts cane,gatto,mela --out /tmp/bozze.json
```

Variabili facoltative:

- `SEMANTICA_LLM_URL` (default `http://127.0.0.1:11434/api/generate`)
- `SEMANTICA_LLM_MODEL` (default `llama3.2:3b`)

Se il modello non è raggiungibile, lo script esce con errore e **non** inventa
bozze.

## Criteri di revisione (50 bozze)

Una bozza si accetta solo se:

1. la consegna è in italiano naturale e termina con punteggiatura;
2. c’è una sola risposta corretta e le alternative sono plausibili;
3. il concetto target e i concetti delle alternative esistono nel lessico;
4. la scena o l’immagine non contraddice la definizione;
5. non introduce stereotipi, giudizi o contenuti non adatti all’età;
6. il livello dichiarato corrisponde a difficoltà e familiarità del concetto.

Le bozze che non superano lo schema vengono scartate automaticamente; quelle che
lo superano richiedono comunque la revisione umana.

## Limiti dichiarati

- La valutazione manuale di 50 bozze **non è stata eseguita** in questa sede:
  richiede un modello locale con licenza compatibile e un revisore.
- La qualità del modello non è garantita e non è misurata.
- Lo strumento è sperimentale e può cambiare senza preavviso.
