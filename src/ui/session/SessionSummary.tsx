import { useState } from 'react'
import { nextStepRecommendation, sessionDidacticSummary, transferTask } from '../../engine/pedagogy'
import { CONCEPT_BY_ID } from '../../data/lexicon'
import { useStore } from '../../state/store'
import { Btn, SpeakButton, SpeakInline } from '../components'
import { useAnnounce } from '../announcer'
import { Confetti } from '../Confetti'
import type { PlaylistResult } from './types'

/** Riepilogo leggibile di una sessione. */
export function SessionSummaryView({
  result,
  onRestart,
  onHome,
}: {
  result: PlaylistResult
  onRestart: () => void
  onHome: () => void
}) {
  const { stats, activeProfile, addNote } = useStore()
  const [transferChoice, setTransferChoice] = useState<string | null>(null)
  const announce = useAnnounce()
  const toReview = result.concepts
    .map((id) => stats.get(id))
    .filter((s) => s && s.streak === 0)
    .map((s) => CONCEPT_BY_ID.get(s!.conceptId)?.lemma)
    .filter(Boolean)

  const allStats = [...stats.values()]
  const thresholds = {
    sessions: activeProfile?.masterySessions ?? 2,
    kinds: activeProfile?.masteryKinds ?? 3,
    accuracy: activeProfile?.masteryAccuracy ?? 0.75,
    independent: activeProfile?.masteryIndependent ?? 3,
  }
  const sessionStats = result.concepts
    .map((id) => stats.get(id))
    .filter((s): s is NonNullable<typeof s> => Boolean(s))
  const didactic = sessionDidacticSummary(result.concepts, allStats)
  const transfer = transferTask(result.concepts)
  // Il prossimo passo guarda le parole della sessione, non l'intero archivio:
  // è una proposta vicina a ciò che il bambino ha appena fatto.
  const nextStep = nextStepRecommendation(sessionStats.length ? sessionStats : allStats, thresholds)

  return (
    <div className="panel session-summary">
      <Confetti pieces={28} />
      <h2>Bene! Sessione conclusa</h2>
      <p className="session-summary__lead">
        {result.completed} attività svolte, {didactic.total} parole incontrate
        {didactic.fresh > 0 ? ` (${didactic.fresh} nuove)` : ''}. Non è un voto: è il punto da cui ripartire.
      </p>
      <ul className="summary-stats">
        <li>
          <strong>{result.correct}</strong> risposte trovate
        </li>
        <li>
          <strong>{result.aided}</strong> con un aiuto
        </li>
        <li>
          <strong>{result.skipped}</strong> saltate
        </li>
      </ul>

      {toReview.length > 0 && (
        <div className="summary-review">
          <h3>Da riprendere con calma</h3>
          <p>{toReview.join(', ')}</p>
        </div>
      )}

      {result.concepts.length > 0 && (
        <div className="summary-words">
          <h3>Le parole di oggi</h3>
          <p className="muted">Tocca una parola per riascoltarla. Puoi farlo anche domani, senza fretta.</p>
          <ul className="summary-words__list">
            {result.concepts.slice(0, 12).map((id) => {
              const concept = CONCEPT_BY_ID.get(id)
              if (!concept) return null
              return (
                <li key={id} className="summary-word">
                  <span className="summary-word__lemma">{concept.lemma}</span>
                  <SpeakInline
                    text={`${concept.lemma}. ${concept.definition}`}
                    rate={activeProfile?.ttsRate}
                    volume={activeProfile?.ttsVolume}
                    label={`Ascolta ${concept.lemma}`}
                  />
                </li>
              )
            })}
          </ul>
        </div>
      )}

      <div className="summary-transfer">
        <h3>{transfer.title}</h3>
        <p className="muted">
          Il transfer è la parte più importante: la parola serve se serve fuori dallo schermo.
        </p>
        <ol>
          {transfer.tasks.map((task) => (
            <li key={task}>{task}</li>
          ))}
        </ol>
        <SpeakButton
          text={`${transfer.title}. ${transfer.tasks.join(' ')}`}
          rate={activeProfile?.ttsRate}
          volume={activeProfile?.ttsVolume}
          label="Ascolta le attività da fare fuori dallo schermo"
          size="sm"
        />
        {activeProfile && (
          <div className="summary-transfer__check">
            <p className="muted">
              Com'è andata fuori dallo schermo? È un'osservazione per l'adulto, non un punteggio.
            </p>
            <div className="actions-row">
              {[
                { value: 'fatto', label: 'Fatto' },
                { value: 'da-riprovare', label: 'Da riprovare' },
                { value: 'non-fatto', label: 'Non fatto' },
              ].map((option) => (
                <Btn
                  key={option.value}
                  variant={transferChoice === option.value ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => {
                    setTransferChoice(option.value)
                    addNote({
                      profileId: activeProfile.id,
                      text: `Transfer: ${transfer.title}`,
                      kind: 'transfer',
                      transfer: option.value as 'fatto' | 'da-riprovare' | 'non-fatto',
                      conceptIds: result.concepts,
                    })
                    announce('Osservazione registrata: la trovi in Area adulti, Progressi e note.')
                  }}
                >
                  {option.label}
                </Btn>
              ))}
            </div>
            {transferChoice && (
              <p className="muted">
                Osservazione registrata: la trovi in Area adulti › Progressi e note.
              </p>
            )}
          </div>
        )}
      </div>

      {nextStep && (
        <div className="summary-next">
          <h3>Prossimo passo: {nextStep.title}</h3>
          <p>{nextStep.why}</p>
        </div>
      )}

      <div className="exercise__actions">
        <Btn variant="primary" size="lg" onClick={onHome}>
          Torna al menu
        </Btn>
        <Btn variant="secondary" size="lg" onClick={onRestart}>
          Un'altra sessione
        </Btn>
      </div>
    </div>
  )
}

