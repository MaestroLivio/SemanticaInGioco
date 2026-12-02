import { useEffect, useMemo, useState } from 'react'
import type { Exercise } from '../engine/exercise'
import { CONCEPT_BY_ID, getConcept } from '../data/lexicon'
import { CATEGORY_BY_ID } from '../data/categories'
import { RELATION_LABELS } from '../engine/types'
import { relationLabel } from '../engine/generator'
import { planSession } from '../engine/pedagogy'
import { useStore } from '../state/store'
import { Btn, Modal } from './components'
import { ExerciseView } from './session/ExerciseView'
import type { PlaylistResult } from './session/types'

export type { PlaylistResult } from './session/types'
export { ExerciseView } from './session/ExerciseView'
export { SessionSummaryView } from './session/SessionSummary'

export function ExercisePlayer({
  exercises,
  startWithModel,
  onComplete,
  onExit,
  onCurrentWord,
  onSuspend,
  startIndex = 0,
  initialResult,
}: {
  exercises: Exercise[]
  /** Mini-lezione da scheda parola: si parte dalla dimostrazione. */
  startWithModel?: boolean
  onComplete: (result: PlaylistResult) => void
  onExit: () => void
  onCurrentWord?: (word?: string) => void
  /** Salva il punto raggiunto prima di mostrare il riepilogo d'uscita. */
  onSuspend?: (result: PlaylistResult, index: number) => void
  startIndex?: number
  initialResult?: PlaylistResult
}) {
  const { activeProfile } = useStore()
  const [index, setIndex] = useState(startIndex)
  const [result, setResult] = useState<PlaylistResult>(
    initialResult ?? { completed: 0, correct: 0, aided: 0, skipped: 0, concepts: [] },
  )
  const [exitAsk, setExitAsk] = useState(false)
  const current = exercises[index]
  // L'impalcatura didattica è calcolata una volta: non cambia mentre il bambino
  // lavora, così la fase non "salta" dopo una risposta.
  const plan = useMemo(() => planSession(exercises, { startWithModel }), [exercises, startWithModel])
  const phase = plan[index]?.phase

  // La barra CAA può pronunciare e inserire nella frase la parola in gioco.
  useEffect(() => {
    const concept = current?.targetConceptId ? CONCEPT_BY_ID.get(current.targetConceptId) : undefined
    onCurrentWord?.(concept?.lemma)
    return () => onCurrentWord?.(undefined)
  }, [current?.id, current?.targetConceptId, onCurrentWord])

  if (!activeProfile) {
    return (
      <div className="panel">
        <p>Seleziona un profilo per iniziare.</p>
        <Btn onClick={onExit}>Torna indietro</Btn>
      </div>
    )
  }

  if (!current) {
    return (
      <div className="panel">
        <h2>Sessione conclusa</h2>
        <p>Hai completato {result.completed} attività.</p>
        <Btn onClick={() => onComplete(result)}>Vedi il riepilogo</Btn>
      </div>
    )
  }

  const next = (patch: Partial<PlaylistResult>) => {
    const merged: PlaylistResult = {
      ...result,
      ...patch,
      completed: result.completed + 1,
      concepts: [...new Set([...result.concepts, ...current.conceptIds])],
    }
    if (index + 1 >= exercises.length) {
      onComplete(merged)
    } else {
      setResult(merged)
      setIndex((i) => i + 1)
    }
  }

  return (
    <>
      <ExerciseView
        key={`${current.id}-${index}`}
        exercise={current}
        profile={activeProfile}
        index={index + 1}
        total={exercises.length}
        onResolved={(r) =>
          next({
            correct: result.correct + (r.correct ? 1 : 0),
            aided: result.aided + (r.usedHint ? 1 : 0),
          })
        }
        onSkip={() => next({ skipped: result.skipped + 1 })}
        onExit={() => setExitAsk(true)}
        phase={phase}
      />
      <Modal open={exitAsk} onClose={() => setExitAsk(false)} title="Vuoi uscire dalla sessione?">
        <p>
          Il lavoro fatto finora non va perso: puoi continuare oppure uscire e vedere il riepilogo. Uscendo, la
          sessione resta disponibile per riprenderla dal punto in cui eri.
        </p>
        <div className="exercise__actions">
          <Btn onClick={() => setExitAsk(false)}>Continua la sessione</Btn>
          <Btn
            variant="secondary"
            onClick={() => {
              setExitAsk(false)
              onSuspend?.(result, index)
              onComplete(result)
            }}
          >
            Esci e salva il riepilogo
          </Btn>
        </div>
        <Btn variant="ghost" size="sm" onClick={onExit}>
          Chiudi senza salvare
        </Btn>
      </Modal>
    </>
  )
}


export function ConceptRelationList({ conceptId }: { conceptId: string }) {
  const concept = getConcept(conceptId)
  if (!concept) return null
  return (
    <ul className="relation-list">
      <li>
        <span className="relation-tag">è un tipo di</span> {CATEGORY_BY_ID.get(concept.category)?.label}
      </li>
      {concept.relations.map((r, i) => (
        <li key={`${r.type}-${r.target}-${i}`}>
          <span className="relation-tag">{RELATION_LABELS[r.type] ?? relationLabel(r.type)}</span>{' '}
          {CONCEPT_BY_ID.get(r.target)?.lemma ?? CATEGORY_BY_ID.get(r.target)?.label ?? r.target}
          {r.note ? <em> — {r.note}</em> : null}
        </li>
      ))}
    </ul>
  )
}
