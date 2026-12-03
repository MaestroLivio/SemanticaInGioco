import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import type { ExOption, Exercise } from '../../engine/exercise'
import {
  categorizeCorrect,
  isCorrectSelection,
  matchingPairsCorrect,
  orderedCorrect,
} from '../../engine/exercise'
import { describeSlots, shuffle } from '../../engine/generator'
import {
  PHASES,
  analyseCategorize,
  analyseOrder,
  analysePair,
  analyseSelection,
  errorFamilyOf,
  hintStep,
  HINT_MAX,
  workedExample,
  type ErrorAnalysis,
  type SessionPhase,
} from '../../engine/pedagogy'
import { getConcept, primaryImage, requireConcept } from '../../data/lexicon'
import type { ChildProfile } from '../../state/profile'
import { useStore } from '../../state/store'
import { speak, stopSpeaking } from '../../state/speech'
import { Btn, Feedback, Progress, SpeakButton, SpeakInline, useAutoSpeak, useScan } from '../components'
import { useAnnounce, useClearAnnouncement } from '../announcer'
import { Picture } from '../Picture'
import { Confetti } from '../Confetti'
import type { Resolved } from './types'

interface ExerciseViewProps {
  exercise: Exercise
  profile: ChildProfile
  index: number
  total: number
  onResolved: (result: Resolved) => void
  onSkip: () => void
  onExit: () => void
  /** Fase didattica della sessione: decide aiuti, modello e tipo di feedback. */
  phase?: SessionPhase
}

const spatialDescriptions: Record<string, string> = {
  dentro: 'L’oggetto è racchiuso nel contorno del riferimento',
  sopra: 'L’oggetto è più in alto del riferimento',
  sotto: 'L’oggetto è più in basso del riferimento',
  davanti: 'L’oggetto copre in parte il riferimento',
  dietro: 'Il riferimento copre in parte l’oggetto',
  accanto: 'L’oggetto è di lato, alla stessa altezza del riferimento',
}

function visibleOptions(exercise: Exercise, max: number): ExOption[] {
  const options = exercise.options ?? []
  if (options.length <= max) return options
  const correct = options.filter((option) => exercise.correct.includes(option.id))
  const others = options.filter((option) => !exercise.correct.includes(option.id))
  return shuffle([...correct, ...others.slice(0, max - correct.length)], `${exercise.id}:reduced`)
}

export function ExerciseView({ exercise, profile, index, total, onResolved, onSkip, onExit, phase }: ExerciseViewProps) {
  const { recordAttempt } = useStore()
  const promptId = useId()
  const [selected, setSelected] = useState<string[]>([])
  const [mapping, setMapping] = useState<Record<string, string>>({})
  const [pendingLeft, setPendingLeft] = useState<string | null>(null)
  const [order, setOrder] = useState<string[]>([])
  const [placement, setPlacement] = useState<Record<string, string>>({})
  const [activeItem, setActiveItem] = useState<string | null>(null)
  const [slots, setSlots] = useState<Record<number, { choice: string; accepted?: boolean }>>({})
  const [placedZone, setPlacedZone] = useState<string | null>(null)
  const [hint, setHint] = useState(0)
  const [outcome, setOutcome] = useState<'correct' | 'retry' | null>(null)
  const [tries, setTries] = useState(0)
  const [showModel, setShowModel] = useState(false)
  const [analysis, setAnalysis] = useState<ErrorAnalysis | null>(null)
  const model = useMemo(() => workedExample(exercise), [exercise])
  // La scala di aiuti ha un limite scelto dall'adulto: il passo è sempre uno
  // solo, con un contenuto diverso, e non rivela la soluzione prima della guida.
  const hintMax = Math.min(HINT_MAX, Math.max(1, profile.hintMax ?? HINT_MAX))
  const hintContent = hint > 0 ? hintStep(exercise, hint, { errorKind: analysis?.kind }) : null
  const startedAt = useRef(Date.now())
  const recorded = useRef(false)
  const attemptsRef = useRef(0)

  const target = exercise.targetConceptId ? getConcept(exercise.targetConceptId) : undefined
  const promptText = exercise.prompt
  const speechRate = profile.ttsRate
  const speechVolume = profile.ttsVolume
  const announce = useAnnounce()
  const clearAnnouncement = useClearAnnouncement()

  useAutoSpeak(promptText, {
    enabled: profile.autoAudio,
    rate: speechRate,
    volume: speechVolume,
    voiceURI: null,
  })

  useEffect(() => () => {
    stopSpeaking()
    clearAnnouncement()
  }, [clearAnnouncement])

  // Un solo annuncio per esito: feedback, aiuto e analisi non si sovrappongono (A11Y-003).
  useEffect(() => {
    if (!outcome) return
    if (outcome === 'correct') {
      announce(`Risposta corretta. ${exercise.explanation ?? 'Hai trovato la risposta.'}`)
      return
    }
    announce(
      analysis
        ? `Da riprovare. ${analysis.headline}. ${analysis.explanation}`
        : 'Da riprovare. Riguardiamo insieme, con calma.',
    )
  }, [outcome, analysis, exercise.explanation, announce])

  const record = useCallback(
    (result: Resolved) => {
      if (recorded.current) return
      recorded.current = true
      recordAttempt({
        id: `att-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        conceptIds: exercise.conceptIds.length ? exercise.conceptIds : [exercise.targetConceptId ?? ''],
        targetConceptId: exercise.targetConceptId,
        moduleId: exercise.moduleId,
        kind: exercise.kind,
        sessionId: `s-${startedAt.current.toString(36)}`,
        correct: result.correct,
        usedHint: result.usedHint,
        hintLevel: result.hintLevel,
        modality: result.modality,
        errorFamily: result.errorFamily ?? null,
        ms: Date.now() - startedAt.current,
        at: Date.now(),
        origin: exercise.origin,
        level: exercise.level,
      })
    },
    [exercise, recordAttempt],
  )

  const succeed = (hintLevel = hint) => {
    setOutcome('correct')
    record({ correct: true, usedHint: hintLevel > 0, hintLevel, modality: profile.scanMode ? 'keyboard' : 'tap' })
    if (profile.autoAudio) speak('Bravo!', { rate: speechRate, volume: speechVolume })
  }

  const failWith = (next: ErrorAnalysis) => {
    attemptsRef.current += 1
    setTries((t) => t + 1)
    setAnalysis(next)
    setOutcome('retry')
    if (!recorded.current) {
      record({
        correct: false,
        usedHint: attemptsRef.current > 1 || hint > 0,
        hintLevel: hint,
        errorFamily: errorFamilyOf(next.kind),
        modality: profile.scanMode ? 'keyboard' : 'tap',
      })
    }
    if (profile.autoAudio) {
      speak(`${next.headline}. ${next.explanation}`, { rate: speechRate, volume: speechVolume })
    }
  }

  const fail = (selectedIds: string[] = []) => failWith(analyseSelection(exercise, selectedIds))

  const showNextHint = () => {
    const next = Math.min(hint + 1, hintMax)
    setHint(next)
    const step = hintStep(exercise, next, { errorKind: analysis?.kind })
    if (step && profile.autoAudio) {
      speak(`${step.label}. ${step.text}`, { rate: speechRate, volume: speechVolume })
    }
    if (!step && next === hintMax) {
      speak('Siamo all\'ultimo aiuto disponibile: facciamo insieme questo passo.', {
        rate: speechRate,
        volume: speechVolume,
      })
    }
  }

  // ---------------- Scelta semplice (immagine / parola / intruso) ----------------
  const options = useMemo(
    () => visibleOptions(exercise, Math.max(profile.alternatives, exercise.correct.length)),
    [exercise, profile.alternatives],
  )
  const singleChoice = ['choose-image', 'choose-label', 'odd-one-out'].includes(exercise.kind)

  const scanIndex = useScan(
    profile.scanMode && singleChoice && !outcome,
    options.length,
    (i) => {
      const option = options[i]
      if (option) chooseSingle(option.id)
    },
  )

  function chooseSingle(optionId: string) {
    if (outcome) return
    setSelected([optionId])
    if (exercise.correct.includes(optionId)) {
      succeed()
    } else {
      fail([optionId])
    }
  }

  // ---------------- Rendering per tipo ----------------
  const promptConcept = exercise.conceptIds[0] ? getConcept(exercise.conceptIds[0]) : undefined
  const showLabels = profile.showText && profile.symbolLabels
  const imageRecognition = exercise.kind === 'choose-image' && exercise.moduleId === 'm1'
  const phaseInfo = phase ? PHASES[phase] : undefined
  const phaseCue = phase === 'modellamento' ? 'Se vuoi, puoi guardare un esempio prima di provare.' : phaseInfo?.childCue

  // Intestazione didattica comune a tutti i tipi: dice in quale fase siamo e
  // perché, prima della consegna. La stessa frase è ascoltabile.
  const phaseBanner = phaseInfo ? (
    <div className={`phase-banner phase-banner--${phaseInfo.id}`}>
      <div className="phase-banner__text">
        <span className="phase-banner__label">{phaseInfo.label}</span>
        <p>{phaseCue}</p>
      </div>
      <SpeakInline
        text={`${phaseInfo.label}. ${phaseCue}`}
        rate={speechRate}
        volume={speechVolume}
        label="Ascolta che cosa facciamo adesso"
      />
    </div>
  ) : null

  const header = (
    <div className="exercise__header">
      <Progress value={index} total={total} label="Avanzamento della sessione" />
      <div className="exercise__tools">
        <SpeakButton text={promptText} rate={speechRate} volume={speechVolume} />
        <Btn variant="ghost" size="sm" onClick={onExit} ariaLabel="Esci dalla sessione">
          Esci
        </Btn>
      </div>
    </div>
  )

  // Anche nella fase di modellamento la soluzione si apre su richiesta.
  const modelPanel = showModel ? (
    <div className="worked-example">
      <h3>{model.title}</h3>
      <ol className="worked-example__steps">
        {model.steps.map((step, stepIndex) => (
          <li key={stepIndex}>{step}</li>
        ))}
      </ol>
      {model.answer && (
        <p className="worked-example__answer">
          La risposta è <strong>{model.answer}</strong>.
        </p>
      )}
      <SpeakButton
        text={`${model.title}. ${model.steps.join(' ')}`}
        rate={speechRate}
        volume={speechVolume}
        label="Ascolta il ragionamento"
        size="sm"
      />
    </div>
  ) : null

  const hintPanel = (
    <div className="exercise__hints">
      {hintContent && (
        <div className="hint-step">
          <p className="hint-step__label">
            Aiuto {hintContent.level} di {hintMax}: {hintContent.label}
          </p>
          <p className="hint-text">{hintContent.text}</p>
          <SpeakInline
            text={`${hintContent.label}. ${hintContent.text}`}
            rate={speechRate}
            volume={speechVolume}
            label="Ascolta l'aiuto"
          />
        </div>
      )}
      {tries > 0 && hint < hintMax && (
        <Btn variant="secondary" size="sm" onClick={showNextHint}>
          Mostrami un altro indizio
        </Btn>
      )}
      {tries > 0 && hint >= hintMax && (
        <p className="muted">Siamo all\'ultimo aiuto disponibile per questa attività.</p>
      )}
      {modelPanel}
    </div>
  )

  const footer = (
    <div className="exercise__footer">
      {/* Un aiuto chiesto prima di rispondere deve essere visibile subito, non
          solo dopo un errore. */}
      {!outcome && (hint > 0 || showModel) && hintPanel}
      {outcome === 'correct' && <Confetti />}
      {outcome === 'retry' && (
        <Feedback status="retry">
          {analysis ? (
            <div className="error-analysis">
              <p className="error-analysis__headline">{analysis.headline}</p>
              <p>{analysis.explanation}</p>
            </div>
          ) : (
            <p>Riguardiamo insieme, con calma.</p>
          )}
          {hintPanel}
        </Feedback>
      )}
      {outcome === 'correct' && (
        <Feedback status="correct">
          <p>
            {exercise.explanation ?? 'Hai trovato la risposta!'}
            {exercise.cue ? ` ${exercise.cue}` : ''}
          </p>
        </Feedback>
      )}
      <div className="exercise__actions">
        {outcome === 'correct' && (
          <Btn variant="primary" size="lg" onClick={() => onResolved({ correct: true, usedHint: hint > 0 || tries > 0, hintLevel: hint, modality: 'tap' })}>
            Avanti
          </Btn>
        )}
        {!outcome && (
          <>
            <Btn variant="secondary" onClick={showNextHint}>
              Aiuto
            </Btn>
            {phase === 'modellamento' && !showModel && (
              <Btn variant="secondary" onClick={() => { setShowModel(true); setHint(Math.max(1, hint)) }}>
                Mostra l’esempio
              </Btn>
            )}
            <Btn variant="ghost" onClick={onSkip}>
              Passa
            </Btn>
          </>
        )}
        {outcome === 'correct' && exercise.explanation && (
          <SpeakButton
            text={exercise.explanation}
            rate={speechRate}
            volume={speechVolume}
            label="Ascolta la spiegazione"
            size="sm"
          />
        )}
        {outcome === 'retry' && (
          <Btn variant="secondary" size="lg" onClick={() => {
            setSelected([])
            setPlacedZone(null)
            setAnalysis(null)
            setOutcome(null)
            stopSpeaking()
            clearAnnouncement()
          }}>
            Riprova
          </Btn>
        )}
      </div>
    </div>
  )

  // keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.repeat || e.altKey || e.ctrlKey || e.metaKey || document.querySelector('[aria-modal="true"]')) return
      if (e.target instanceof HTMLElement && e.target.closest('input, textarea, select, [contenteditable], .caa-bar')) return
      if (e.key === 'r' || e.key === 'R') speak(promptText, { rate: speechRate, volume: speechVolume })
      if (e.key === 'h' || e.key === 'H') showNextHint()
      const n = Number(e.key)
      if (singleChoice && Number.isFinite(n) && n >= 1 && n <= 9) {
        const option = options[n - 1]
        if (option) {
          e.preventDefault()
          chooseSingle(option.id)
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (exercise.kind === 'choose-image' || exercise.kind === 'odd-one-out') {
    return (
      <section className="exercise" aria-labelledby={promptId}>
        {header}
        {phaseBanner}
        <h2 className="exercise__prompt" id={promptId}>
          {exercise.prompt}
        </h2>
        <div className={`picture-grid picture-grid--${Math.min(options.length, 6)}`}>
          {options.map((option, i) => {
            const concept = option.conceptId ? getConcept(option.conceptId) : undefined
            const isCorrect = exercise.correct.includes(option.id)
            return (
              <div className="picture-item" key={option.id}>
                <Picture
                  src={option.image}
                  alt={concept?.definition ?? option.label ?? 'Immagine'}
                  label={option.label ?? concept?.lemma}
                  showLabel={showLabels && !imageRecognition}
                  size={options.length <= 3 ? 'lg' : 'md'}
                  selected={selected.includes(option.id)}
                  state={
                    outcome === 'correct' && isCorrect
                      ? 'correct'
                      : outcome === 'retry' && selected.includes(option.id)
                        ? 'wrong'
                        : 'neutral'
                  }
                  scanned={scanIndex === i}
                  onClick={() => chooseSingle(option.id)}
                  shortcut={i + 1}
                  badge={<span className="picture__key" aria-hidden="true">{i + 1}</span>}
                />
                <SpeakInline
                  className="picture-item__speak"
                  text={option.label ?? concept?.lemma ?? 'Immagine'}
                  rate={speechRate}
                  volume={speechVolume}
                  label={`Ascolta l’immagine ${i + 1}`}
                />
              </div>
            )
          })}
        </div>
        {footer}
      </section>
    )
  }

  if (exercise.kind === 'choose-label') {
    const showPromptImage = promptConcept && exercise.moduleId === 'm1'
    return (
      <section className="exercise" aria-labelledby={promptId}>
        {header}
        {phaseBanner}
        <h2 className="exercise__prompt" id={promptId}>
          {exercise.prompt}
        </h2>
        {showPromptImage && (
          <div className="exercise__prompt-image">
            <Picture
              src={primaryImage(promptConcept)}
              alt="Figura da denominare"
              size="hero"
            />
          </div>
        )}
          <div className="actions-row">
            <SpeakButton
              text={options.map((option, i) => `${i + 1}. ${option.label}`).join('. ')}
              rate={speechRate}
              volume={speechVolume}
              label="Ascolta le risposte possibili"
              size="sm"
            />
          </div>
          <div className="label-grid">
            {options.map((option, i) => {
                const isCorrect = exercise.correct.includes(option.id)
                return (
                  <div className="label-choice" key={option.id}>
                  <button
                    type="button"
                    className={`label-option ${scanIndex === i ? 'is-scanned' : ''} ${selected.includes(option.id) ? 'is-selected' : ''} ${
                      outcome === 'correct' && isCorrect
                        ? 'is-correct'
                        : outcome === 'retry' && selected.includes(option.id)
                          ? 'is-wrong'
                          : ''
                    }`}
                    onClick={() => chooseSingle(option.id)}
                    aria-label={`Risposta ${i + 1}: ${option.label}`}
                    aria-pressed={selected.includes(option.id)}
                  >
                    <span className="label-option__text">{profile.showText ? option.label : i + 1}</span>
                  </button>
                  {!profile.showText && (
                    <SpeakInline text={option.label ?? ''} label={`Ascolta la risposta ${i + 1}`} rate={speechRate} volume={speechVolume} />
                  )}
                  </div>
                )
              })}
          </div>
        {footer}
      </section>
    )
  }

  if (exercise.kind === 'multi-select') {
    const toggle = (id: string) => {
      if (outcome === 'correct') return
      setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
    }
    return (
      <section className="exercise" aria-labelledby={promptId}>
        {header}
        {phaseBanner}
        <h2 className="exercise__prompt" id={promptId}>
          {exercise.prompt}
        </h2>
        <p className="exercise__hint-line">Puoi scegliere più di una risposta, poi tocca “Conferma”.</p>
        <div className="picture-grid picture-grid--4">
          {(exercise.options ?? [])
            .map((option) => {
              const concept = option.conceptId ? getConcept(option.conceptId) : undefined
              return (
                <div className="picture-item" key={option.id}>
                  <Picture
                    src={option.image}
                    alt={concept?.definition ?? option.label ?? ''}
                    label={option.label ?? concept?.lemma}
                    showLabel={showLabels}
                    selected={selected.includes(option.id)}
                    state={outcome === 'correct' && exercise.correct.includes(option.id) ? 'correct' : 'neutral'}
                    onClick={() => toggle(option.id)}
                  />
                  <SpeakInline
                    className="picture-item__speak"
                    text={`${option.label ?? concept?.lemma ?? 'Immagine'}. ${concept?.definition ?? ''}`.trim()}
                    rate={speechRate}
                    volume={speechVolume}
                    label={`Ascolta ${option.label ?? concept?.lemma ?? 'l\'immagine'}`}
                  />
                </div>
              )
            })}
        </div>
        <div className="exercise__actions">
          <Btn
            variant="primary"
            size="lg"
            disabled={!selected.length || outcome === 'correct'}
            onClick={() => {
              if (isCorrectSelection(exercise, selected)) succeed()
              else fail(selected)
            }}
          >
            Conferma
          </Btn>
        </div>
        {footer}
      </section>
    )
  }

  if (exercise.kind === 'pair-match') {
    const pairs = exercise.pairs ?? []
    const right = shuffle(pairs.map((pair) => pair.right), `${exercise.id}:right`)
    if (right.length > 1 && right.every((option, i) => option.id === pairs[i].right.id)) {
      right.push(right.shift()!)
    }
    const chooseLeft = (id: string) => setPendingLeft(id)
    const chooseRight = (rightId: string) => {
      if (!pendingLeft) return
      setMapping((prev) => ({ ...prev, [pendingLeft]: rightId }))
      setPendingLeft(null)
    }
    const all = pairs.length > 0 && pairs.every((p) => mapping[p.left.id])
    return (
      <section className="exercise" aria-labelledby={promptId}>
        {header}
        {phaseBanner}
        <h2 className="exercise__prompt" id={promptId}>
          {exercise.prompt}
        </h2>
        <p className="exercise__hint-line">Tocca un'immagine a sinistra, poi la sua compagna a destra.</p>
        <div className="pair-columns">
          <div className="pair-column" role="group" aria-label="Prima colonna">
            {pairs.map((p) => (
              <button
                key={p.left.id}
                type="button"
                className={`pair-item ${pendingLeft === p.left.id ? 'is-active' : ''} ${mapping[p.left.id] ? 'is-matched' : ''}`}
                onClick={() => chooseLeft(p.left.id)}
                aria-pressed={pendingLeft === p.left.id}
              >
                <Picture src={p.left.image} alt={p.left.label ?? ''} label={p.left.label} showLabel={showLabels} size="sm" />
                <span className="pair-item__link" aria-hidden="true">
                  {mapping[p.left.id] ? '→' : '•'}
                </span>
              </button>
            ))}
          </div>
          <div className="pair-column" role="group" aria-label="Seconda colonna">
            {right.map((r) => (
              <button
                key={r.id}
                type="button"
                className={`pair-item ${Object.values(mapping).includes(r.id) ? 'is-used' : ''}`}
                onClick={() => chooseRight(r.id)}
              >
                <Picture src={r.image} alt={r.label ?? ''} label={r.label} showLabel={showLabels} size="sm" />
              </button>
            ))}
          </div>
        </div>
        <div className="exercise__actions">
          <Btn
            variant="primary"
            size="lg"
            disabled={!all || Boolean(outcome)}
            onClick={() => {
              if (matchingPairsCorrect(exercise, mapping)) {
                succeed()
              } else {
                const wrong = pairs.find((p) => mapping[p.left.id] !== p.right.id)
                failWith(wrong ? analysePair(exercise, wrong.left.id, mapping[wrong.left.id] ?? '') : analyseSelection(exercise, []))
              }
            }}
          >
            Conferma
          </Btn>
          <Btn variant="ghost" onClick={onSkip}>
            Passa
          </Btn>
        </div>
        {footer}
      </section>
    )
  }

  if (exercise.kind === 'ordering' || exercise.kind === 'sentence-build') {
    const tokens = exercise.kind === 'sentence-build' ? exercise.sentence?.tokens ?? [] : exercise.options ?? []
    const sequence = exercise.sequence ?? exercise.sentence?.correctOrder ?? []
    const displayed = tokens.length > 1 && orderedCorrect(exercise, tokens.map((token) => token.id))
      ? [...tokens.slice(1), tokens[0]]
      : tokens
    const remaining = displayed.filter((token) => !order.includes(token.id))
    return (
      <section className="exercise" aria-labelledby={promptId}>
        {header}
        {phaseBanner}
        <h2 className="exercise__prompt" id={promptId}>
          {exercise.prompt}
        </h2>
        <div className="sequence" aria-label="Sequenza scelta">
          {order.length === 0 && <span className="sequence__placeholder">Tocca i simboli per metterli in ordine.</span>}
          {order.map((id) => {
            const token = tokens.find((t) => t.id === id)
            return (
              <button
                key={id}
                type="button"
                className="token token--placed"
                onClick={() => {
                  const next = order.filter((x) => x !== id)
                  setOrder(next)
                  announce(
                    next.length
                      ? `Sequenza: ${next.map((item) => tokens.find((t) => t.id === item)?.label ?? '').join(', ')}`
                      : 'Sequenza svuotata.',
                  )
                }}
                aria-label={`Rimuovi ${token?.label ?? ''}`}
              >
                {token?.image && <img src={token.image} alt="" />}
                <span>{token?.label}</span>
              </button>
            )
          })}
        </div>
        <div className="token-row" role="group" aria-label="Simboli disponibili">
          {remaining.map((token) => (
            <button
              key={token.id}
              type="button"
              className="token"
              onClick={() => {
                const next = [...order, token.id]
                setOrder(next)
                announce(`Sequenza: ${next.map((item) => tokens.find((t) => t.id === item)?.label ?? '').join(', ')}`)
              }}
            >
              {token.image && <img src={token.image} alt="" />}
              <span>{token.label}</span>
            </button>
          ))}
        </div>
        <div className="exercise__actions">
          <Btn
            variant="primary"
            size="lg"
            disabled={order.length !== sequence.length || Boolean(outcome)}
            onClick={() => {
              if (orderedCorrect(exercise, order)) succeed()
              else failWith(analyseOrder(exercise, order))
            }}
          >
            Conferma
          </Btn>
          <Btn
            variant="ghost"
            onClick={() => {
              setOrder([])
              announce('Sequenza svuotata.')
            }}
          >
            Ricomincia
          </Btn>
        </div>
        {footer}
      </section>
    )
  }

  if (exercise.kind === 'categorize') {
    const items = exercise.options ?? []
    const bins = exercise.bins ?? []
    const unplaced = items.filter((i) => !placement[i.id])
    const place = (binId: string) => {
      if (!activeItem) return
      setPlacement((prev) => ({ ...prev, [activeItem]: binId }))
      setActiveItem(null)
    }
    return (
      <section className="exercise" aria-labelledby={promptId}>
        {header}
        {phaseBanner}
        <h2 className="exercise__prompt" id={promptId}>
          {exercise.prompt}
        </h2>
        <div className="categorize">
          <div className="categorize__items" role="group" aria-label="Elementi da collocare">
            {unplaced.map((item) => (
              <Picture
                key={item.id}
                src={item.image}
                alt={item.label ?? ''}
                label={item.label}
                showLabel={showLabels}
                selected={activeItem === item.id}
                onClick={() => setActiveItem(item.id)}
                size="sm"
              />
            ))}
          </div>
          <div className="categorize__bins">
            {bins.map((bin) => (
              <button
                key={bin.id}
                type="button"
                className="bin"
                onClick={() => place(bin.id)}
                disabled={!activeItem}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault()
                  const id = e.dataTransfer.getData('text/plain')
                  if (id) setPlacement((prev) => ({ ...prev, [id]: bin.id }))
                }}
              >
                <span className="bin__label">{bin.label}</span>
                <span className="bin__contents">
                  {items
                    .filter((item) => placement[item.id] === bin.id)
                    .map((option) => {
                      return (
                        <span key={option.id} className="bin__chip">
                          {option?.image && <img src={option.image} alt="" />}
                          <span>{option?.label}</span>
                        </span>
                      )
                    })}
                </span>
              </button>
            ))}
          </div>
        </div>
        <div className="exercise__actions">
          <Btn
            variant="primary"
            size="lg"
            disabled={Object.keys(placement).length !== items.length || Boolean(outcome)}
            onClick={() => {
              if (categorizeCorrect(exercise, placement)) succeed()
              else failWith(analyseCategorize(exercise, placement, items))
            }}
          >
            Conferma
          </Btn>
          <Btn variant="ghost" onClick={() => { setPlacement({}); setActiveItem(null) }}>
            Ricomincia
          </Btn>
        </div>
        {footer}
      </section>
    )
  }

  if (exercise.kind === 'spatial-place') {
    const scene = exercise.scene
    const ref = scene ? requireConcept(scene.referenceConceptId) : undefined
    const obj = scene ? requireConcept(scene.objectConceptId) : undefined
    return (
      <section className="exercise" aria-labelledby={promptId}>
        {header}
        {phaseBanner}
        <h2 className="exercise__prompt" id={promptId}>
          {exercise.prompt}
        </h2>
        <div className="spatial-options" role="group" aria-label="Scegli una disposizione">
          {scene?.zones.map((zone, i) => (
            <button
              key={zone.id}
              type="button"
              className={`spatial-zone ${placedZone === zone.id ? 'is-placed' : ''}`}
              disabled={Boolean(outcome)}
              onClick={() => {
                setPlacedZone(zone.id)
                if (zone.id === scene.correctZone) {
                  succeed()
                } else {
                  failWith({
                    kind: 'fuori-tema',
                    headline: 'Guardiamo la posizione',
                    explanation: `La richiesta era: «${exercise.prompt}» Riascoltala e prova un'altra zona.`,
                    cue: obj ? `${obj.lemma}: ${obj.definition}` : undefined,
                    targetLemma: obj?.lemma,
                  })
                }
              }}
              aria-label={`Zona ${i + 1}${spatialDescriptions[zone.id] ? `: ${spatialDescriptions[zone.id]}` : ''}`}
              aria-pressed={placedZone === zone.id}
            >
              <span className={`spatial-preview spatial-preview--${zone.id}`} aria-hidden="true">
                {ref && <img className="spatial-preview__ref" src={primaryImage(ref)} alt="" />}
                {obj && <img className="spatial-preview__obj" src={primaryImage(obj)} alt="" />}
              </span>
              <span className="spatial-zone__label">{i + 1}</span>
            </button>
          ))}
        </div>
        {footer}
      </section>
    )
  }

  if (exercise.kind === 'open-recall') {
    const concept = target ?? (exercise.conceptIds[0] ? requireConcept(exercise.conceptIds[0]) : undefined)
    const showAlternatives = exercise.options?.length && hint >= 4
    return (
      <section className="exercise" aria-labelledby={promptId}>
        {header}
        {phaseBanner}
        <h2 className="exercise__prompt" id={promptId}>
          {exercise.prompt}
        </h2>
        {concept && (
          <div className="recall">
            <Picture src={primaryImage(concept)} alt="Figura dell’attività" size="hero" />
            <div className="recall__cues">
              {Boolean(showAlternatives) && (
                <div className="picture-grid picture-grid--3">
                  {shuffle(exercise.options ?? [], `${exercise.id}:recall`).map((option) => (
                    <Picture
                      key={option.id}
                      src={option.image}
                      alt={option.label ?? ''}
                      label={option.label}
                      showLabel={showLabels}
                      size="sm"
                      onClick={() => {
                        if (option.conceptId === concept.id) {
                          succeed()
                        } else {
                          fail([option.id])
                        }
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
        <div className="exercise__self-assessment">
          <p className="exercise__hint-line">
            Hai trovato la parola? Puoi rispondere parlando, con un gesto o con i simboli. L'adulto o il bambino scelgono:
          </p>
          <Btn variant="primary" size="lg" disabled={Boolean(outcome)} onClick={() => succeed(hint)}>
            Risposta autonoma
          </Btn>
          <Btn variant="secondary" size="lg" disabled={Boolean(outcome)} onClick={() => { setHint((h) => Math.max(2, h)); succeed(Math.max(2, hint)) }}>
            Con un aiuto
          </Btn>
          <Btn variant="ghost" size="lg" disabled={Boolean(outcome)} onClick={() => setOutcome('retry')}>
            Non ancora
          </Btn>
        </div>
        {footer}
      </section>
    )
  }

  // ---------------- open-describe ----------------
  const slotsData = exercise.describe?.length ? exercise.describe : target ? describeSlots(target) : []
  const accepted = (index: number) => slots[index]?.accepted || slotsData[index].correct.includes(slots[index]?.choice ?? '')
  const acceptedCount = slotsData.filter((_, index) => accepted(index)).length
  return (
    <section className="exercise" aria-labelledby={promptId}>
      {header}
      {phaseBanner}
      <h2 className="exercise__prompt" id={promptId}>
        {exercise.prompt}
      </h2>
      <div className="describe">
        {target && (
          <div className="describe__object">
            <Picture src={primaryImage(target)} alt={target.lemma} label={target.lemma} size="hero" showLabel={profile.showText} />
            <SpeakButton
              text={slotsData.map((slot) => slot.question).join(' ')}
              rate={speechRate}
              volume={speechVolume}
              label="Ascolta le domande"
              size="sm"
            />
          </div>
        )}
        <div className="describe__slots">
          {slotsData.map((slot, slotIndex) => {
            const state = slots[slotIndex]
            return (
              <div key={slot.question} className={`describe__slot ${outcome && accepted(slotIndex) ? 'is-accepted' : ''}`}>
                <h3>{slot.question}</h3>
                <p className="describe__help">{slot.options.length ? 'Scegli una risposta.' : slot.help}</p>
                {slot.options.length > 0 ? (
                  <div className="describe__options">
                    {slot.options.map((option) => {
                      const chosen = state?.choice === option.id
                      return (
                        <button
                          key={option.id}
                          type="button"
                          className={`describe__option ${chosen ? 'is-chosen' : ''}`}
                          onClick={() =>
                            setSlots((prev) => ({
                              ...prev,
                              [slotIndex]: { choice: option.id },
                            }))
                          }
                          aria-pressed={chosen}
                        >
                          {option.image && <img src={option.image} alt="" />}
                          <span>{option.label}</span>
                        </button>
                      )
                    })}
                  </div>
                ) : (
                  <p className="describe__open">Risposta libera: verbale, gestuale o con la barra dei simboli.</p>
                )}
                <div className="describe__slot-actions">
                  <Btn
                    variant="ghost"
                    size="sm"
                    onClick={() => setSlots((prev) => ({ ...prev, [slotIndex]: { choice: state?.choice ?? 'adult', accepted: true } }))}
                  >
                    {state?.accepted ? 'Accettata' : 'Accetta la risposta'}
                  </Btn>
                </div>
              </div>
            )
          })}
        </div>
      </div>
      <div className="exercise__actions">
        <Btn
          variant="primary"
          size="lg"
          disabled={Boolean(outcome)}
          onClick={() => {
            const totalSlots = Math.max(1, slotsData.length)
            const ok = acceptedCount / totalSlots >= 0.5
            setOutcome(ok ? 'correct' : 'retry')
            record({ correct: ok, usedHint: true, hintLevel: 2, modality: 'adult-confirmed' })
            if (!ok) setTries((t) => t + 1)
          }}
        >
          Concludi descrizione
        </Btn>
        <Btn variant="ghost" onClick={onSkip}>
          Passa
        </Btn>
      </div>
      {footer}
    </section>
  )
}
