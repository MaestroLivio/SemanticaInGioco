import type { Level } from '../engine/types'
import type { ExOption, Exercise } from '../engine/exercise'
import { requireConcept } from './lexicon'
import {
  buildChoice,
  optionFor,
  pairExercise,
  categorizeExercise,
  describeSlots,
  pickDistractors,
  shuffle,
  sentenceExercise,
  spatialExercise,
} from '../engine/generator'

/**
 * Item aggiunti per colmare i buchi misurati da `npm run content:report`.
 * Restano nella banca curata come gli altri: ogni voce dichiara modulo,
 * livello e consegna, e viene validata da `engine/validate.ts`.
 *
 * I criteri sono quelli di `CONTENT_AUDIT.md` §4: distrattori plausibili,
 * una sola risposta corretta, nessun item irrisolvibile. La revisione
 * didattica umana resta necessaria prima dell'uso in classe.
 */

function imageChoice(moduleId: string, targetId: string, level: Level, prompt: string): Exercise {
  const target = requireConcept(targetId)
  const count = level === 1 ? 2 : level === 2 ? 3 : 4
  const options = buildChoice(target, level, `${moduleId}:${targetId}:${prompt}`, count)
  return {
    id: `${moduleId}-${targetId}-cov-${level}`,
    moduleId,
    kind: 'choose-image',
    level,
    prompt,
    conceptIds: [targetId],
    targetConceptId: targetId,
    options,
    correct: [targetId],
    explanation: `${target.lemma[0].toUpperCase() + target.lemma.slice(1)}: ${target.definition}`,
    cue: target.features[0],
    scoring: 'objective',
    origin: 'bank',
    alternatives: count,
  }
}

function textChoice(
  id: string,
  moduleId: string,
  level: Level,
  prompt: string,
  correctLabel: string,
  wrongLabels: string[],
  conceptIds: string[],
  explanation: string,
): Exercise {
  const options: ExOption[] = shuffle(
    [{ id: 'ok', label: correctLabel }, ...wrongLabels.map((l, i) => ({ id: `w${i}`, label: l }))],
    `${id}:t`,
  )
  return {
    id,
    moduleId,
    kind: 'choose-label',
    level,
    prompt,
    conceptIds,
    targetConceptId: conceptIds[0],
    options,
    correct: ['ok'],
    explanation,
    scoring: 'objective',
    origin: 'bank',
    alternatives: options.length,
  }
}

function oddOneOut(
  moduleId: string,
  id: string,
  level: Level,
  prompt: string,
  criterion: string,
  targetId: string,
  groupIds: string[],
  explanation: string,
): Exercise {
  const target = requireConcept(targetId)
  const options = shuffle(
    [optionFor(target), ...groupIds.map((g) => optionFor(requireConcept(g)))],
    `${id}:odd`,
  )
  return {
    id,
    moduleId,
    kind: 'odd-one-out',
    level,
    prompt,
    criterion,
    conceptIds: [targetId, ...groupIds],
    targetConceptId: targetId,
    options,
    correct: [targetId],
    explanation,
    cue: `Tutti gli altri sono ${criterion.toLowerCase()}.`,
    scoring: 'objective',
    origin: 'bank',
    alternatives: options.length,
  }
}

function multiSelect(
  id: string,
  moduleId: string,
  level: Level,
  prompt: string,
  correctIds: string[],
  distractorIds: string[],
): Exercise {
  const options = shuffle([...correctIds, ...distractorIds].map((cid) => optionFor(requireConcept(cid))), `${id}:ms`)
  return {
    id,
    moduleId,
    kind: 'multi-select',
    level,
    prompt,
    conceptIds: [...correctIds, ...distractorIds],
    targetConceptId: correctIds[0],
    options,
    correct: [...correctIds],
    explanation: `Le risposte giuste sono: ${correctIds.map((c) => requireConcept(c).lemma).join(', ')}.`,
    scoring: 'objective',
    origin: 'bank',
    alternatives: options.length,
  }
}

function ordering(
  id: string,
  level: Level,
  prompt: string,
  orderedIds: string[],
  explanation: string,
): Exercise {
  const concepts = orderedIds.map((cid) => requireConcept(cid))
  return {
    id,
    moduleId: 'm10',
    kind: 'ordering',
    level,
    prompt,
    conceptIds: orderedIds,
    targetConceptId: orderedIds[0],
    options: shuffle(concepts.map((c) => optionFor(c)), `${id}:ord`),
    sequence: [...orderedIds],
    correct: [...orderedIds],
    explanation,
    scoring: 'objective',
    origin: 'bank',
    alternatives: concepts.length,
  }
}

function pairItem(moduleId: string, id: string, level: Level, prompt: string, pairs: [string, string][]): Exercise {
  const ex = pairExercise(
    pairs.map(([a, b]) => ({ left: requireConcept(a), right: requireConcept(b) })),
    level,
    id,
    moduleId,
  )
  return {
    ...ex,
    id: `${moduleId}-${id}`,
    prompt,
    origin: 'bank',
    explanation: 'Ogni cosa è collegata a un’altra: guarda il tipo di relazione.',
  }
}

function spatialPlace(referenceId: string, objectId: string, zone: string, level: Level): Exercise {
  return spatialExercise(requireConcept(referenceId), requireConcept(objectId), { id: zone, label: zone }, level)
}

function describe(targetId: string, level: Level): Exercise {
  const target = requireConcept(targetId)
  return {
    id: `m14-${targetId}-cov-${level}`,
    moduleId: 'm14',
    kind: 'open-describe',
    level,
    prompt: `Descrivi ${target.lemma} rispondendo alle domande della mappa.`,
    conceptIds: [targetId],
    targetConceptId: targetId,
    correct: [],
    describe: describeSlots(target),
    explanation: target.definition,
    scoring: 'adult',
    origin: 'bank',
  }
}

function recall(targetId: string, level: Level): Exercise {
  const target = requireConcept(targetId)
  const distractors = pickDistractors(target, 2, Math.max(3, level) as Level, `m15:${targetId}:cov`)
  return {
    id: `m15-${targetId}-cov-${level}`,
    moduleId: 'm15',
    kind: 'open-recall',
    level,
    prompt: 'Che cos’è? Puoi dirlo, indicarlo o usare la barra dei simboli.',
    conceptIds: [targetId],
    targetConceptId: targetId,
    options: [optionFor(target), ...distractors.map((d) => optionFor(d))],
    correct: [targetId],
    explanation: target.definition,
    cue: target.functions?.[0],
    scoring: 'self',
    origin: 'bank',
  }
}

function guess(targetId: string, level: Level): Exercise {
  const target = requireConcept(targetId)
  const clues = [target.features[0], target.features[1], target.functions?.[0] ?? target.features[2]]
    .filter(Boolean)
    .slice(0, level >= 5 ? 3 : 2)
  const prompt = `Ascolta gli indizi: ${clues.map((c) => c!.charAt(0).toUpperCase() + c!.slice(1) + '.').join(' ')} Che cos’è?`
  const count = level <= 2 ? 3 : 4
  return {
    id: `m13-${targetId}-cov-${level}`,
    moduleId: 'm13',
    kind: 'choose-image',
    level,
    prompt,
    conceptIds: [targetId],
    targetConceptId: targetId,
    options: buildChoice(target, level, `m13:${targetId}:cov`, count),
    correct: [targetId],
    explanation: `${target.lemma[0].toUpperCase() + target.lemma.slice(1)}: ${target.definition}`,
    cue: target.functions?.[0],
    scoring: 'objective',
    origin: 'bank',
    alternatives: count,
  }
}

export function buildBankCoveragePart(): Exercise[] {
  const items: Exercise[] = []

  // ---------------- Modulo 2 — categorie (L4 2→3, L5 0→3) ----------------
  const fruttaVerdura = categorizeExercise(
    [
      { label: 'Frutta', concepts: ['pera', 'uva', 'ciliegia'].map((id) => requireConcept(id)) },
      { label: 'Verdura', concepts: ['insalata', 'patata', 'cipolla'].map((id) => requireConcept(id)) },
    ],
    ['pera', 'uva', 'ciliegia', 'insalata', 'patata', 'cipolla'].map((id) => requireConcept(id)),
    4,
    'cov-frutta-verdura',
  )
  if (fruttaVerdura) items.push(fruttaVerdura)

  const domesticiSelvatici = categorizeExercise(
    [
      { label: 'Animali di casa', concepts: ['cane', 'gatto', 'coniglio'].map((id) => requireConcept(id)) },
      { label: 'Animali del bosco', concepts: ['volpe', 'orso', 'leone'].map((id) => requireConcept(id)) },
    ],
    ['cane', 'gatto', 'coniglio', 'volpe', 'orso', 'leone'].map((id) => requireConcept(id)),
    5,
    'cov-domestici-selvatici',
  )
  if (domesticiSelvatici) items.push(domesticiSelvatici)

  items.push(
    oddOneOut(
      'm2',
      'm2-strumenti-legno',
      5,
      'Tre sono strumenti musicali, uno è un mobile: quale?',
      'strumenti musicali',
      'armadio',
      ['flauto', 'tromba', 'violino'],
      'L’armadio è un mobile, non uno strumento.',
    ),
  )
  items.push(
    textChoice(
      'm2-categoria-trasporto',
      'm2',
      5,
      'Quale parola indica il gruppo a cui appartengono autobus, treno e aereo?',
      'i veicoli',
      ['i mobili', 'gli alimenti'],
      ['autobus', 'treno', 'aereo'],
      'Autobus, treno e aereo servono per spostarsi: sono veicoli.',
    ),
  )

  // ---------------- Modulo 3 — funzioni (L4 0→3, L5 0→3) ----------------
  items.push(imageChoice('m3', 'lavatrice', 4, 'Quale elettrodomestico lava i vestiti?'))
  items.push(imageChoice('m3', 'specchio', 4, 'Quale oggetto ci mostra il nostro riflesso?'))
  items.push(imageChoice('m3', 'carrello', 4, 'Quale oggetto si spinge al supermercato per portare la spesa?'))
  items.push(
    pairItem('m3', 'cov-oggetti-funzione', 4, 'Unisci ogni oggetto a ciò che permette di fare.', [
      ['forbici', 'carta'],
      ['spazzolino', 'denti'],
      ['cucchiaio', 'minestra'],
      ['ombrello', 'pioggia'],
    ]),
  )
  items.push(imageChoice('m3', 'orologio', 5, 'Quale oggetto serve per misurare il tempo?'))
  items.push(imageChoice('m3', 'dentifricio', 5, 'Che cosa si usa con lo spazzolino per lavare i denti?'))
  items.push(imageChoice('m3', 'cintura', 5, 'Quale oggetto tiene su i pantaloni?'))
  items.push(
    multiSelect('m3-oggetti-scrivere', 'm3', 5, 'Trova tutti gli oggetti che servono per scrivere.', ['matita', 'penna', 'quaderno'], ['forbici', 'piatto', 'spazzolino']),
  )

  // ---------------- Modulo 4 — attributi (L5 0→3) ----------------
  items.push(imageChoice('m4', 'divano', 5, 'Quale mobile è morbido e lungo, per sedersi in più persone?'))
  items.push(imageChoice('m4', 'specchio', 5, 'Quale oggetto è liscio e riflettente?'))
  items.push(imageChoice('m4', 'tromba', 5, 'Quale strumento ha un suono squillante e si suona soffiando?'))
  items.push(
    textChoice(
      'm4-aggettivo-liscio',
      'm4',
      5,
      'Il vetro è liscio. Quale altro oggetto è liscio?',
      'lo specchio',
      ['il cuscino', 'la spugna'],
      ['specchio'],
      'Lo specchio ha una superficie liscia come il vetro.',
    ),
  )

  // ---------------- Modulo 5 — associazioni (10 item) ----------------
  items.push(
    pairItem('m5', 'cov-scuola', 2, 'Unisci ogni oggetto a ciò con cui si usa a scuola.', [
      ['matita', 'quaderno'],
      ['zaino', 'scuola'],
      ['gomma', 'matita'],
    ]),
  )
  items.push(
    pairItem('m5', 'cov-cucina', 2, 'Unisci ogni oggetto della cucina al suo compagno.', [
      ['piatto', 'cucchiaio'],
      ['pentola', 'coperchio'],
      ['tazza', 'te'],
    ]),
  )
  items.push(
    pairItem('m5', 'cov-vestiti', 3, 'Unisci ogni vestito a quello che si indossa insieme.', [
      ['cappotto', 'guanti'],
      ['scarpe', 'calzini'],
      ['cappello', 'sciarpa'],
    ]),
  )
  items.push(
    pairItem('m5', 'cov-luoghi', 4, 'Unisci ogni luogo a ciò che ci si trova.', [
      ['giardino', 'albero'],
      ['mare', 'nave'],
      ['strada', 'automobile'],
      ['fattoria', 'trattore'],
    ]),
  )
  const cucinaBagno = categorizeExercise(
    [
      { label: 'In cucina', concepts: ['pentola', 'forno', 'piatto'].map((id) => requireConcept(id)) },
      { label: 'In bagno', concepts: ['sapone', 'asciugamano', 'spazzolino'].map((id) => requireConcept(id)) },
    ],
    ['pentola', 'forno', 'piatto', 'sapone', 'asciugamano', 'spazzolino'].map((id) => requireConcept(id)),
    5,
    'cov-cucina-bagno',
  )
  if (cucinaBagno) items.push({ ...cucinaBagno, id: 'm5-cat-cucina-bagno', moduleId: 'm5' })
  items.push(imageChoice('m5', 'stetoscopio', 5, 'Quale strumento si associa al lavoro del medico?'))
  items.push(
    pairItem('m5', 'cov-professioni-cov', 5, 'Unisci ogni persona a ciò che fa nel suo lavoro.', [
      ['panettiere', 'pane'],
      ['postino', 'porta'],
      ['pompiere', 'casa'],
      ['medico', 'ospedale'],
    ]),
  )
  items.push(
    pairItem('m5', 'cov-emozioni', 6, 'Unisci ogni emozione alla situazione in cui nasce.', [
      ['paura', 'notte'],
      ['gioia', 'festa'],
      ['amicizia', 'regalo'],
      ['sogno', 'camera'],
    ]),
  )
  const tempoSpazio = categorizeExercise(
    [
      { label: 'Parole del tempo', concepts: ['prima', 'dopo', 'domani'].map((id) => requireConcept(id)) },
      { label: 'Parole dello spazio', concepts: ['sopra', 'sotto', 'accanto'].map((id) => requireConcept(id)) },
    ],
    ['prima', 'dopo', 'domani', 'sopra', 'sotto', 'accanto'].map((id) => requireConcept(id)),
    6,
    'cov-tempo-spazio',
  )
  if (tempoSpazio) items.push({ ...tempoSpazio, id: 'm5-cat-tempo-spazio', moduleId: 'm5' })
  items.push(imageChoice('m5', 'paura', 6, 'Quale immagine rappresenta la paura?'))
  items.push(imageChoice('m5', 'festa', 6, 'Quale immagine rappresenta una festa con i regali?'))

  // ---------------- Modulo 6 — intruso (L1 2→3) ----------------
  items.push(
    oddOneOut(
      'm6',
      'm6-si-mangia-1',
      1,
      'Quale di queste cose non si mangia?',
      'cose da mangiare',
      'palla',
      ['mela', 'pane', 'banana'],
      'La palla è un giocattolo: non si mangia.',
    ),
  )

  // ---------------- Modulo 7 — sinonimi (L3 0→3, L4 2→3) ----------------
  items.push(
    textChoice(
      'm7-contento-3',
      'm7',
      3,
      'Il cane scodinzola: è contento. Quale parola vuol dire quasi la stessa cosa?',
      'felice',
      ['triste', 'stanco'],
      ['felice'],
      'Contento e felice indicano la stessa gioia.',
    ),
  )
  items.push(
    textChoice(
      'm7-grosso-3',
      'm7',
      3,
      'La palla è grossa. Quale parola assomiglia a «grossa»?',
      'grande',
      ['piccola', 'leggera'],
      ['grande'],
      'Grosso e grande vogliono dire la stessa cosa.',
    ),
  )
  items.push(
    textChoice(
      'm7-ride-3',
      'm7',
      3,
      'Il bambino ride. Come si può dire in un altro modo?',
      'è allegro',
      ['è triste', 'è stanco'],
      ['felice'],
      'Chi ride è allegro: le due parole indicano gioia.',
    ),
  )
  items.push(
    textChoice(
      'm7-casetta-4',
      'm7',
      4,
      'La casa è piccola piccola, una casetta. Quale parola assomiglia a «piccola»?',
      'minuscola',
      ['enorme', 'alta'],
      ['piccolo'],
      '«Minuscola» è ancora più piccola.',
    ),
  )

  // ---------------- Modulo 8 — contrari (L1 0→3, L5 2→3) ----------------
  items.push(
    textChoice('m8-grande-1', 'm8', 1, 'Quale parola vuol dire il contrario di «grande»?', 'piccolo', ['alto', 'grosso'], ['grande'], 'Grande e piccolo sono contrari.'),
  )
  items.push(
    textChoice('m8-caldo-1', 'm8', 1, 'Quale parola vuol dire il contrario di «caldo»?', 'freddo', ['tiepido', 'buono'], ['caldo'], 'Caldo e freddo sono contrari.'),
  )
  items.push(
    textChoice('m8-pieno-1', 'm8', 1, 'Quale parola vuol dire il contrario di «pieno»?', 'vuoto', ['grande', 'pulito'], ['pieno'], 'Pieno e vuoto sono contrari.'),
  )
  items.push(
    textChoice('m8-chiaro-5', 'm8', 5, 'La stanza è chiara: c’è molta luce. Il contrario è…', 'scura', ['grande', 'silenziosa'], ['lampada'], 'Chiara e scura indicano quanta luce c’è.'),
  )

  // ---------------- Modulo 9 — spazio (L5 0→3) ----------------
  items.push(spatialPlace('tavolo', 'piatto', 'sotto', 5))
  items.push(spatialPlace('sedia', 'gatto', 'accanto', 5))
  items.push(spatialPlace('tavolo', 'bicchiere', 'dietro', 5))

  // ---------------- Modulo 10 — tempo (L1 0→3) ----------------
  items.push(ordering('m10-mattina-sera-1', 1, 'Metti in ordine: che cosa viene prima?', ['mattina', 'sera'], 'La mattina viene prima della sera.'))
  items.push(ordering('m10-mangiare-dormire-1', 1, 'Metti in ordine le due azioni.', ['mangiare', 'dormire'], 'Prima si mangia, poi si dorme.'))
  items.push(ordering('m10-ieri-oggi-1', 1, 'Metti in ordine: ieri e oggi.', ['ieri', 'oggi'], 'Ieri viene prima di oggi.'))

  // ---------------- Modulo 11 — verbi (L5 1→3) ----------------
  items.push(
    pairItem('m11', 'cov-azioni', 4, 'Unisci ogni azione a ciò che serve per farla.', [
      ['leggere', 'libro'],
      ['cucinare', 'pentola'],
      ['nuotare', 'mare'],
      ['scrivere', 'quaderno'],
    ]),
  )
  items.push(
    textChoice(
      'm11-tirare-5',
      'm11',
      5,
      'Un oggetto è lontano e vuoi avvicinarlo a te. Quale azione compi?',
      'tirare',
      ['spingere', 'versare'],
      ['tirare'],
      'Tirare porta l’oggetto verso di sé; spingere lo allontana.',
    ),
  )
  items.push(
    textChoice(
      'm11-chiudi-5',
      'm11',
      5,
      'La porta è aperta e entra il freddo. Che cosa fai?',
      'chiudo la porta',
      ['apro la porta', 'spingo la porta'],
      ['chiudere'],
      'Chiudere la porta impedisce al freddo di entrare.',
    ),
  )

  // ---------------- Modulo 12 — frasi (L2 2→3, L6 1→3) ----------------
  items.push(sentenceExercise(requireConcept('bambino'), requireConcept('bere'), requireConcept('latte'), 2, 'cov-bambino-latte'))
  items.push(
    textChoice(
      'm12-riceve-6',
      'm12',
      6,
      'Nella frase «La bambina dà il libro alla mamma», chi riceve il libro?',
      'la mamma',
      ['la bambina', 'il libro'],
      ['bambina', 'mamma', 'libro'],
      'La bambina dà, la mamma riceve.',
    ),
  )
  items.push(
    textChoice(
      'm12-passivo-6',
      'm12',
      6,
      'Nella frase «Il gatto è inseguito dal cane», chi insegue?',
      'il cane',
      ['il gatto', 'nessuno'],
      ['gatto', 'cane'],
      'La frase passiva cambia l’ordine: il cane è chi insegue.',
    ),
  )

  // ---------------- Modulo 13 — indovina (L5 0→3, L6 0→3) ----------------
  for (const id of ['bicicletta', 'pompiere', 'lavatrice']) items.push(guess(id, 5))
  for (const id of ['amicizia', 'paura', 'festa']) items.push(guess(id, 6))

  // ---------------- Modulo 14 — descrizione (L2 2→3, L5 2→3, L6 0→3) ----------------
  items.push(describe('bicchiere', 2))
  items.push(describe('sogno', 5))
  for (const id of ['ricordo', 'idea', 'festa']) items.push(describe(id, 6))

  // ---------------- Modulo 15 — recupero (L5 2→3, L6 0→3) ----------------
  items.push(recall('sogno', 5))
  for (const id of ['idea', 'ricordo', 'gioia']) items.push(recall(id, 6))

  // ---------------- Modulo 16 — assurdità (L2 0→3, L3 2→3) ----------------
  items.push(
    textChoice(
      'm16-cane-vola-2',
      'm16',
      2,
      'Il cane vola nel cielo. È possibile?',
      'No, i cani non volano',
      ['Sì, sempre', 'Sì, se ha le ali'],
      ['cane', 'cielo'],
      'I cani non hanno le ali: non possono volare.',
    ),
  )
  items.push(
    textChoice(
      'm16-mela-parla-2',
      'm16',
      2,
      'La mela parla con il bambino. È possibile?',
      'No, la mela non parla',
      ['Sì, è normale', 'Sì, se è matura'],
      ['mela', 'bambino'],
      'Solo le persone e gli animali comunicano: la mela no.',
    ),
  )
  items.push(
    textChoice(
      'm16-gatto-guida-2',
      'm16',
      2,
      'Il gatto guida l’autobus. Che cosa non va?',
      'I gatti non guidano',
      ['L’autobus è troppo grande', 'Il gatto è piccolo'],
      ['gatto', 'autobus'],
      'Guidare è un’azione delle persone, non dei gatti.',
    ),
  )
  items.push(
    textChoice(
      'm16-pesce-strada-3',
      'm16',
      3,
      'Il pesce cammina sulla strada. Che cosa non va?',
      'I pesci nuotano nell’acqua',
      ['La strada è lunga', 'Il pesce è piccolo'],
      ['pesce', 'strada'],
      'Il pesce vive nell’acqua: non cammina sulla strada.',
    ),
  )

  // ---------------- Modulo 18 — polisemia (L3 0→3, L4 1→2·3) ----------------
  items.push(
    textChoice(
      'm18-palla-neve-3',
      'm18',
      3,
      'In «palla di neve», che cosa significa la parola «palla»?',
      'una forma rotonda',
      ['un gioco con le mani', 'un vestito'],
      ['palla', 'neve'],
      'La palla di neve è una sfera fatta di neve.',
    ),
  )
  items.push(
    textChoice(
      'm18-casa-editrice-3',
      'm18',
      3,
      'In «casa editrice», che cosa significa la parola «casa»?',
      'un’azienda che pubblica libri',
      ['l’edificio dove abito', 'una stanza'],
      ['casa', 'libro'],
      'La casa editrice non è un’abitazione: è un’azienda.',
    ),
  )
  items.push(
    textChoice(
      'm18-mano-colore-3',
      'm18',
      3,
      'In «una mano di colore», che cosa significa la parola «mano»?',
      'uno strato di pittura',
      ['la mano del corpo', 'un tipo di pennello'],
      ['mano'],
      'Una mano di colore è uno strato: non c’entra con il corpo.',
    ),
  )
  items.push(
    textChoice(
      'm18-tempo-4',
      'm18',
      4,
      'In «che tempo fa?», che cosa significa la parola «tempo»?',
      'il clima di oggi',
      ['le ore che passano', 'una partita di calcio'],
      ['sole', 'pioggia'],
      '«Che tempo fa?» chiede del clima: sole, pioggia, vento.',
    ),
  )
  items.push(
    textChoice(
      'm18-carta-4',
      'm18',
      4,
      'In «carta geografica», che cosa significa la parola «carta»?',
      'un disegno di un luogo',
      ['un foglio per scrivere', 'un gioco da tavolo'],
      ['carta'],
      'La carta geografica è una mappa: si chiama carta come il foglio.',
    ),
  )

  return items
}
