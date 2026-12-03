import { useMemo, useState } from 'react'
import { useStore } from '../../state/store'
import { CONCEPT_BY_ID } from '../../data/lexicon'
import { moduleTitle } from '../../data/modules'
import { statusOf, summarize, type ConceptStatus } from '../../engine/adaptive'
import { nextStepRecommendation } from '../../engine/pedagogy'
import {
  buildPeriodReport,
  comparePeriods,
  periodSummaryLines,
  previousRange,
  rangeForDays,
  type ReportAction,
} from '../../engine/report'
import { Btn, Card, EmptyState, Progress, Segmented } from '../components'
import type { Navigate } from '../routes'

const TRANSFER_LABELS: Record<'fatto' | 'da-riprovare' | 'non-fatto', string> = {
  fatto: 'Fatto fuori dallo schermo',
  'da-riprovare': 'Da riprovare',
  'non-fatto': 'Non ancora fatto',
}

const STATUS_LABELS: Record<ConceptStatus, string> = {
  nuovo: 'Nuova',
  'in-apprendimento': 'In apprendimento',
  'in-consolidamento': 'In consolidamento',
  consolidato: 'Consolidata',
  'da-ripassare': 'Da riprendere',
}

function download(filename: string, content: string, type = 'text/csv;charset=utf-8') {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

function toCsv(rows: (string | number)[][]): string {
  return rows
    .map((row) =>
      row
        .map((cell) => {
          const value = String(cell ?? '')
          return /[",;\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value
        })
        .join(';'),
    )
    .join('\n')
}

/**
 * Dashboard dei progressi. Le dimensioni restano separate: comprensione
 * recettiva, competenza espressiva, profondità semantica e autonomia non
 * vengono fuse in un unico punteggio.
 */
export function Dashboard({ onNavigate }: { onNavigate?: Navigate } = {}) {
  const { activeProfile, attempts, stats, sessions, notes } = useStore()
  const [periodDays, setPeriodDays] = useState<7 | 14 | 30 | 0>(14)
  // Un solo istante di riferimento per tutta la schermata: il periodo non
  // cambia mentre l'adulto legge il report.
  const [now] = useState(() => Date.now())

  // Il report è del profilo attivo: i tentativi degli altri profili non
  // entrano né nelle dimensioni né nelle azioni.
  const profileAttempts = useMemo(
    () =>
      activeProfile
        ? attempts.filter(
            (attempt) => (attempt as typeof attempt & { profileId?: string }).profileId === activeProfile.id,
          )
        : [],
    [attempts, activeProfile],
  )
  const profileSessions = useMemo(
    () => (activeProfile ? sessions.filter((session) => session.profileId === activeProfile.id) : []),
    [sessions, activeProfile],
  )
  const range = useMemo(() => rangeForDays(periodDays, now), [periodDays, now])
  const report = useMemo(
    () => buildPeriodReport(profileAttempts, profileSessions, range, [...stats.values()]),
    [profileAttempts, profileSessions, range, stats],
  )
  const comparison = useMemo(
    () => (periodDays > 0 ? comparePeriods(profileAttempts, range, previousRange(range)) : []),
    [profileAttempts, range, periodDays],
  )
  const summaryLines = useMemo(() => periodSummaryLines(report, [...stats.values()]), [report, stats])

  const startAction = (action: ReportAction) => {
    if (!onNavigate || !activeProfile) return
    onNavigate({
      name: 'session',
      label: action.title,
      request: {
        moduleIds: action.moduleIds,
        level: action.level,
        count: activeProfile.sessionLength,
        mode: action.mode,
        targetConceptIds: action.conceptIds,
      },
    })
  }

  const summary = useMemo(() => summarize([...stats.values()]), [stats])
  const nextStep = useMemo(
    () =>
      activeProfile
        ? nextStepRecommendation([...stats.values()], {
            sessions: activeProfile.masterySessions,
            kinds: activeProfile.masteryKinds,
            accuracy: activeProfile.masteryAccuracy,
            independent: 3,
          })
        : null,
    [activeProfile, stats],
  )

  const dimensions = useMemo(() => {
    const receptive = profileAttempts.filter((a) =>
      ['choose-image', 'choose-label', 'multi-select', 'odd-one-out', 'spatial-place', 'ordering', 'categorize', 'pair-match', 'sentence-build'].includes(a.kind),
    )
    const expressive = profileAttempts.filter((a) => a.kind === 'open-recall' || a.kind === 'open-describe')
    const depth = profileAttempts.filter((a) =>
      ['m2', 'm4', 'm5', 'm14', 'm19', 'm6', 'm18'].includes(a.moduleId),
    )
    const ratio = (list: typeof profileAttempts) => (list.length ? list.filter((a) => a.correct).length / list.length : 0)
    const aided = profileAttempts.length ? profileAttempts.filter((a) => a.usedHint).length / profileAttempts.length : 0
    return {
      receptive: ratio(receptive),
      expressive: ratio(expressive),
      depth: ratio(depth),
      autonomy: 1 - aided,
      receptiveCount: receptive.length,
      expressiveCount: expressive.length,
      depthCount: depth.length,
      attempts: profileAttempts.length,
    }
  }, [profileAttempts])

  const byModule = useMemo(() => {
    const map = new Map<string, { total: number; correct: number; aided: number }>()
    for (const a of profileAttempts) {
      const entry = map.get(a.moduleId) ?? { total: 0, correct: 0, aided: 0 }
      entry.total++
      if (a.correct) entry.correct++
      if (a.usedHint) entry.aided++
      map.set(a.moduleId, entry)
    }
    return [...map.entries()].sort((a, b) => b[1].total - a[1].total)
  }, [profileAttempts])

  // Le rilevazioni di transfer restano osservazioni dell'adulto: non entrano
  // nelle statistiche di competenza e non producono punteggi.
  const transferNotes = useMemo(
    () => notes.filter((note) => note.kind === 'transfer' && (!activeProfile || note.profileId === activeProfile.id)),
    [notes, activeProfile],
  )

  if (!activeProfile) {
    return <EmptyState title="Nessun profilo attivo">Seleziona un profilo nella scheda Profili.</EmptyState>
  }

  if (!profileAttempts.length) {
    return (
      <EmptyState title="Nessun dato ancora">
        <p>Avvia una sessione per {activeProfile.nickname}: qui compariranno i progressi, senza punteggi unici.</p>
      </EmptyState>
    )
  }

  const level = activeProfile
  const conceptRows = [...stats.values()].sort((a, b) => b.exposures - a.exposures)

  const exportConcepts = () => {
    const rows: (string | number)[][] = [
      ['concetto', 'stato', 'presentazioni', 'corrette', 'errate', 'autonome', 'con_aiuto', 'sessioni_diverse', 'attivita_diverse'],
      ...conceptRows.map((s) => [
        CONCEPT_BY_ID.get(s.conceptId)?.lemma ?? s.conceptId,
        STATUS_LABELS[statusOf(s)],
        s.exposures,
        s.correct,
        s.incorrect,
        s.independent,
        s.assisted,
        s.sessions.length,
        s.kindsMastered.length,
      ]),
    ]
    download(`progressi-concetti-${activeProfile.nickname}.csv`, toCsv(rows))
  }

  const exportSessions = () => {
    const rows: (string | number)[][] = [
      ['data', 'attivita', 'corrette', 'con_aiuto', 'saltate'],
      ...profileSessions.map((s) => [
        new Date(s.startedAt).toLocaleString('it-IT'),
        s.exercises,
        s.correct,
        s.aided,
        s.skipped,
      ]),
    ]
    download(`sessioni-${activeProfile.nickname}.csv`, toCsv(rows))
  }

  const pct = (v: number) => `${Math.round(v * 100)}%`

  return (
    <div className="dashboard">
      <div className="dashboard__head">
        <div className="dashboard__heading">
          <h2>Progressi di {activeProfile.nickname}</h2>
          <Segmented
            label="Periodo del report"
            value={periodDays}
            onChange={setPeriodDays}
            options={[
              { value: 7, label: '7 giorni' },
              { value: 14, label: '14 giorni' },
              { value: 30, label: '30 giorni' },
              { value: 0, label: 'Tutto' },
            ]}
          />
        </div>
        <div className="actions-row">
          <Btn variant="secondary" size="sm" onClick={exportConcepts}>
            Esporta concetti (CSV)
          </Btn>
          <Btn variant="secondary" size="sm" onClick={exportSessions}>
            Esporta sessioni (CSV)
          </Btn>
          <Btn variant="ghost" size="sm" onClick={() => window.print()}>
            Stampa / PDF
          </Btn>
        </div>
      </div>

      <Card className="operational-report">
        <h3>Report operativo del periodo</h3>
        <p className="muted">
          {report.range.from > 0
            ? `Dal ${new Date(report.range.from).toLocaleDateString('it-IT')} al ${new Date(report.range.to).toLocaleDateString('it-IT')}`
            : 'Dall’inizio del percorso a oggi'}{' '}
          · dati locali, non clinici.
        </p>
        {summaryLines.map((line) => (
          <p key={line}>{line}</p>
        ))}
        <div className="table-scroll" role="region" aria-label="Dimensioni del periodo" tabIndex={0}>
        <table className="data-table">
          <caption className="muted">Dimensioni separate, ciascuna con la propria numerosità.</caption>
          <thead>
            <tr>
              <th scope="col">Dimensione</th>
              <th scope="col">Corrette</th>
              <th scope="col">n</th>
            </tr>
          </thead>
          <tbody>
            {report.dimensions.map((cell) => (
              <tr key={cell.id}>
                <td>{cell.label}</td>
                <td>{cell.total ? `${pct(cell.correct / cell.total)} (${cell.correct}/${cell.total})` : 'nessun dato'}</td>
                <td>{cell.total}</td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
        <h4>Azioni consigliate per il periodo</h4>
        {report.actions.length === 0 ? (
          <p className="muted">Nel periodo scelto non ci sono risposte registrate: il report non inventa azioni.</p>
        ) : (
          <ol className="report-actions">
            {report.actions.map((action) => (
              <li key={action.id}>
                <div>
                  <strong>{action.title}</strong>
                  <p>{action.why}</p>
                  <p className="muted">
                    Moduli: {action.moduleIds.map((id) => moduleTitle(id)).join(', ')} · livello {action.level}
                  </p>
                </div>
                {onNavigate && (
                  <Btn variant="secondary" size="sm" onClick={() => startAction(action)}>
                    Avvia
                  </Btn>
                )}
              </li>
            ))}
          </ol>
        )}
        <p className="muted">
          Le proposte sono didattiche, non prescrizioni: l’adulto può sceglierne una o lavorare su altro.
        </p>
      </Card>

      <Card className="period-comparison">
        <h3>Confronto tra periodi</h3>
        <p className="muted">
          Periodo scelto confrontato con quello precedente della stessa durata. Ogni cella riporta la propria n;
          nessun punteggio complessivo.
        </p>
        {periodDays === 0 ? (
          <p>Scegli 7, 14 o 30 giorni per attivare il confronto: «Tutto» non ha un periodo precedente equivalente.</p>
        ) : (
          <>
            <div className="table-scroll" role="region" aria-label="Confronto tra periodi" tabIndex={0}>
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Dimensione</th>
                  <th scope="col">Periodo scelto</th>
                  <th scope="col">Periodo precedente</th>
                  <th scope="col">Differenza</th>
                </tr>
              </thead>
              <tbody>
                {comparison.map((row) => (
                  <tr key={row.id}>
                    <td>{row.label}</td>
                    <td>
                      {row.current.total ? `${pct(row.current.correct / row.current.total)} (${row.current.correct}/${row.current.total})` : 'nessun dato'}
                    </td>
                    <td>
                      {row.previous.total ? `${pct(row.previous.correct / row.previous.total)} (${row.previous.correct}/${row.previous.total})` : 'nessun dato'}
                    </td>
                    <td>
                      {row.deltaPoints === null ? '—' : `${row.deltaPoints > 0 ? '+' : ''}${row.deltaPoints} punti`}
                      {row.lowSample && <span className="sample-warning"> · n &lt; 5</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
            {comparison.some((row) => row.lowSample) && (
              <p className="muted" role="note">
                Le righe con «n &lt; 5» descrivono pochi episodi: la differenza va letta come indizio, non come tendenza.
              </p>
            )}
          </>
        )}
      </Card>

      <div className="stat-grid">
        <Card className="stat">
          <span className="stat__value">{summary.presentati}</span>
          <span className="stat__label">Concetti presentati</span>
        </Card>
        <Card className="stat">
          <span className="stat__value">{summary.autonomi}</span>
          <span className="stat__label">Riconosciuti autonomamente</span>
        </Card>
        <Card className="stat">
          <span className="stat__value">{summary.conAiuto}</span>
          <span className="stat__label">Riconosciuti con aiuto</span>
        </Card>
        <Card className="stat">
          <span className="stat__value">{summary.inConsolidamento}</span>
          <span className="stat__label">In consolidamento</span>
        </Card>
        <Card className="stat">
          <span className="stat__value">{summary.daRipassare}</span>
          <span className="stat__label">Da riprendere</span>
        </Card>
        <Card className="stat">
          <span className="stat__value">{summary.consolidati}</span>
          <span className="stat__label">Consolidati</span>
        </Card>
      </div>

      <Card className="dimensions">
        <h3>Dimensioni separate</h3>
        <p className="muted">
          Nessun punteggio unico: ogni dimensione descrive un aspetto diverso della competenza. Le soglie di
          consolidamento sono {level.masterySessions} sessioni, {level.masteryKinds} tipi di attività e{' '}
          {pct(level.masteryAccuracy)} di accuratezza.
        </p>
        <div className="dimension-row">
          <span>Comprensione recettiva</span>
          <Progress value={Math.round(dimensions.receptive * dimensions.receptiveCount)} total={Math.max(1, dimensions.receptiveCount)} label="Comprensione recettiva" />
          <span>{pct(dimensions.receptive)}</span>
        </div>
        <div className="dimension-row">
          <span>Competenza espressiva</span>
          <Progress value={Math.round(dimensions.expressive * dimensions.expressiveCount)} total={Math.max(1, dimensions.expressiveCount)} label="Competenza espressiva" />
          <span>{pct(dimensions.expressive)}</span>
        </div>
        <div className="dimension-row">
          <span>Profondità semantica</span>
          <Progress value={Math.round(dimensions.depth * dimensions.depthCount)} total={Math.max(1, dimensions.depthCount)} label="Profondità semantica" />
          <span>{pct(dimensions.depth)}</span>
        </div>
        <div className="dimension-row">
          <span>Autonomia (senza aiuti)</span>
          <Progress value={Math.round(dimensions.autonomy * dimensions.attempts)} total={Math.max(1, dimensions.attempts)} label="Autonomia" />
          <span>{pct(dimensions.autonomy)}</span>
        </div>
        <p className="muted">
          I tempi di risposta non sono mostrati come misura: un bambino lento non viene penalizzato.
        </p>
      </Card>

      {nextStep && (
        <Card className="dashboard-next">
          <h3>Prossimo passo consigliato</h3>
          <p>
            <strong>{nextStep.title}.</strong> {nextStep.why}
          </p>
          <p className="muted">
            È una proposta didattica, non una prescrizione: l'ultima parola resta all'adulto che conosce il bambino.
          </p>
          {onNavigate && (
            <Btn
              variant="primary"
              onClick={() =>
                onNavigate({
                  name: 'session',
                  label: 'Sessione consigliata',
                  request: {
                    moduleIds: nextStep.moduleIds.length ? nextStep.moduleIds : ['m1'],
                    level: nextStep.level,
                    count: activeProfile.sessionLength,
                    mode: nextStep.mode,
                    targetConceptIds: nextStep.conceptIds,
                  },
                })
              }
            >
              Avvia la sessione consigliata
            </Btn>
          )}
        </Card>
      )}

      <Card className="sessions-chart">
        <h3>Ultime sessioni</h3>
        <div className="bars">
          {profileSessions.slice(0, 8).reverse().map((s) => (
            <div key={s.id} className="bar">
              <div className="bar__stack" style={{ height: `${Math.min(100, s.exercises * 8)}%` }}>
                <span className="bar__correct" style={{ height: `${s.exercises ? (s.correct / s.exercises) * 100 : 0}%` }} />
                <span className="bar__aided" style={{ height: `${s.exercises ? (s.aided / s.exercises) * 100 : 0}%` }} />
              </div>
              <span className="bar__label">{new Date(s.startedAt).toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit' })}</span>
            </div>
          ))}
        </div>
        <p className="legend">
          <span className="legend__swatch legend__swatch--ok" /> corrette <span className="legend__swatch legend__swatch--aid" /> con aiuto
        </p>
      </Card>

      <Card>
        <h3>Prestazioni per area</h3>
        <div className="table-scroll" role="region" aria-label="Prestazioni per area" tabIndex={0}>
        <table className="data-table">
          <thead>
            <tr>
              <th scope="col">Modulo</th>
              <th scope="col">Attività</th>
              <th scope="col">Corrette</th>
              <th scope="col">Con aiuto</th>
            </tr>
          </thead>
          <tbody>
            {byModule.map(([moduleId, data]) => (
              <tr key={moduleId}>
                <td>{moduleTitle(moduleId)}</td>
                <td>{data.total}</td>
                <td>{data.correct}</td>
                <td>{data.aided}</td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </Card>

      <Card>
        <h3>Concetti</h3>
        <div className="table-scroll" role="region" aria-label="Progressi per concetto" tabIndex={0}>
        <table className="data-table data-table--concepts">
          <thead>
            <tr>
              <th scope="col">Parola</th>
              <th scope="col">Stato</th>
              <th scope="col">Presentazioni</th>
              <th scope="col">Autonome</th>
              <th scope="col">Con aiuto</th>
              <th scope="col">Contesti</th>
            </tr>
          </thead>
          <tbody>
            {conceptRows.map((s) => (
              <tr key={s.conceptId}>
                <td>{CONCEPT_BY_ID.get(s.conceptId)?.lemma ?? s.conceptId}</td>
                <td>
                  <span className={`status-pill status-pill--${statusOf(s)}`}>{STATUS_LABELS[statusOf(s)]}</span>
                </td>
                <td>{s.exposures}</td>
                <td>{s.independent}</td>
                <td>{s.assisted}</td>
                <td>
                  {s.sessions.length} sessioni · {s.kindsMastered.length} attività
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </Card>

      {transferNotes.length > 0 && (
        <Card>
          <h3>Transfer fuori dallo schermo</h3>
          <p className="muted">
            Osservazioni dell'adulto: dicono se la parola serve nella vita quotidiana, non quanto il bambino vale.
          </p>
          <ul className="plain-list">
            {transferNotes.slice(0, 10).map((note) => (
              <li key={note.id}>
                <strong>{TRANSFER_LABELS[note.transfer ?? 'non-fatto']}</strong> ·{' '}
                {new Date(note.at).toLocaleDateString('it-IT')} · {note.text}
              </li>
            ))}
          </ul>
        </Card>
      )}

      <p className="muted print-note">
        Report generato da Semantica in Gioco il {new Date(now).toLocaleDateString('it-IT')} — periodo:{' '}
        {periodDays === 0 ? 'dall’inizio' : `ultimi ${periodDays} giorni`} — dati locali, non clinici.
      </p>
    </div>
  )
}
