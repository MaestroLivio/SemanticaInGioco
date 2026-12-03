import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useStore } from '../state/store'
import { Btn, Modal } from './components'
import { CommunicationBar } from './CommunicationBar'
import { UpdateNotice } from './UpdateNotice'
import { routeFromHash, routeToHash, type Navigate, type Route } from './routes'
import { Home } from './screens/Home'

// Le schermate più pesanti arrivano solo quando servono: la home e il primo
// avvio non devono scaricare subito atlante, area adulti, storie e mappe.
const ChildHome = lazy(() => import('./screens/ChildHome').then((m) => ({ default: m.ChildHome })))
const SessionScreen = lazy(() => import('./screens/SessionScreen').then((m) => ({ default: m.SessionScreen })))
const Teacher = lazy(() => import('./screens/Teacher').then((m) => ({ default: m.Teacher })))
const Explore = lazy(() => import('./screens/Explore').then((m) => ({ default: m.Explore })))
const Atlas = lazy(() => import('./screens/Atlas').then((m) => ({ default: m.Atlas })))
const Stories = lazy(() => import('./screens/Stories').then((m) => ({ default: m.Stories })))
const Maps = lazy(() => import('./screens/Maps').then((m) => ({ default: m.Maps })))
const Settings = lazy(() => import('./screens/Settings').then((m) => ({ default: m.Settings })))
const About = lazy(() => import('./screens/About').then((m) => ({ default: m.About })))
import { setSpeechPreferences } from '../state/speech'
import { setUpdatesBusy } from '../state/updates'
import { useI18n } from '../i18n'

export function App() {
  const { activeProfile, global, ready, storageError } = useStore()
  const { t, htmlLang } = useI18n()
  const [route, setRoute] = useState<Route>({ name: 'home' })
  const [sessionRun, setSessionRun] = useState(0)
  const restored = useRef(false)
  const [pinPrompt, setPinPrompt] = useState(false)
  const [pinValue, setPinValue] = useState('')
  const [pinError, setPinError] = useState<string | null>(null)
  const showCaa = route.name === 'session' || route.name === 'stories' || route.name === 'explore'
  const mainRef = useRef<HTMLElement>(null)

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0, behavior: 'instant' })
  }, [route, sessionRun])

  const askForPin = useCallback(() => {
    setPinValue('')
    setPinError(null)
    setPinPrompt(true)
  }, [])

  const navigate = useCallback<Navigate>((next) => {
    if (next.name === 'teacher' && global.adultPin) {
      askForPin()
      return
    }
    if (next.name === 'session') setSessionRun((run) => run + 1)
    setRoute(next)
    // La cronologia segue la schermata: indietro e avanti funzionano come
    // ci si aspetta, e ricaricare riapre la stessa vista.
    const hash = routeToHash(next)
    if (window.location.hash !== hash) window.history.pushState(null, '', hash)
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [askForPin, global.adultPin])

  // Ripristino una sola volta, quando profilo e impostazioni sono pronti.
  useEffect(() => {
    if (!ready || restored.current) return
    restored.current = true
    const parsed = routeFromHash(window.location.hash)
    if (!parsed || parsed.name === 'home') return
    if (parsed.name === 'teacher' && global.adultPin) {
      askForPin()
      return
    }
    if (parsed.name === 'child' && !activeProfile) return
    setRoute(parsed)
  }, [ready, activeProfile, askForPin, global.adultPin])

  // Tasto indietro/avanti del browser.
  useEffect(() => {
    const onPop = () => {
      const parsed = routeFromHash(window.location.hash)
      if (!parsed) {
        setRoute(activeProfile ? { name: 'child' } : { name: 'home' })
        return
      }
      if (parsed.name === 'teacher' && global.adultPin) {
        askForPin()
        return
      }
      if (parsed.name === 'child' && !activeProfile) {
        setRoute({ name: 'home' })
        return
      }
      setRoute(parsed)
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [activeProfile, askForPin, global.adultPin])

  // Un aggiornamento pronto non deve chiudere l'app a metà di una sessione.
  useEffect(() => {
    setUpdatesBusy(route.name === 'session')
  }, [route.name])

  // Preferenze audio del profilo: il motore vocale viene scelto qui una volta
  // sola, invece che in ogni schermata. I campi nuovi hanno un valore di
  // riserva per i profili creati prima di questa versione.
  useEffect(() => {
    if (!activeProfile) return
    setSpeechPreferences({
      engine: activeProfile.ttsEngine ?? 'auto',
      rate: activeProfile.ttsRate,
      slowRate: activeProfile.ttsSlowRate ?? 0.65,
      volume: activeProfile.ttsVolume,
      repeat: activeProfile.ttsRepeat ?? 0,
      pauseBeforeMs: activeProfile.ttsPauseBeforeMs ?? 0,
      pauseAfterMs: activeProfile.ttsPauseAfterMs ?? 0,
      repeatTargetOnly: activeProfile.ttsRepeatTargetOnly ?? false,
      readFeedback: activeProfile.ttsReadFeedback ?? true,
      sounds: activeProfile.decorativeSounds,
    })
  }, [activeProfile])

  // La lingua dell'interfaccia è anche la lingua dichiarata all'HTML: serve a
  // screen reader e correttori, e mantiene coerente l'attributo lang.
  useEffect(() => {
    document.documentElement.lang = htmlLang
  }, [htmlLang])

  // Modalità "solo maiuscole": applicata alla radice del documento così vale anche per
  // i livelli sovrapposti e per i testi fuori dal contenitore principale.
  useEffect(() => {
    document.documentElement.classList.toggle('is-uppercase', Boolean(activeProfile?.uppercase))
    return () => document.documentElement.classList.remove('is-uppercase')
  }, [activeProfile?.uppercase])

  // Le modalità visive vivono anche su <html>: servono ai livelli sovrapposti
  // (modali, barra CAA) e alle decorazioni di sfondo, che stanno fuori da .app.
  useEffect(() => {
    const html = document.documentElement
    html.classList.toggle('is-contrast', Boolean(activeProfile?.highContrast))
    html.classList.toggle('is-reduced-motion', Boolean(activeProfile?.reducedMotion))
    html.classList.toggle('is-essential', activeProfile?.visualMode === 'essenziale')
    html.classList.toggle('is-legible', Boolean(activeProfile?.legibility))
    return () => {
      html.classList.remove('is-contrast', 'is-reduced-motion', 'is-essential', 'is-legible')
    }
  }, [activeProfile?.highContrast, activeProfile?.reducedMotion, activeProfile?.visualMode, activeProfile?.legibility])

  const rootClass = useMemo(() => {
    const classes = ['app']
    if (activeProfile?.highContrast) classes.push('is-contrast')
    if (activeProfile?.reducedMotion) classes.push('is-reduced-motion')
    if (activeProfile?.visualMode === 'essenziale') classes.push('is-essential')
    if (activeProfile?.scanMode) classes.push('is-scan')
    // La sessione usa una cornice compatta con scorrimento per contenuti lunghi.
    if (route.name === 'session') classes.push('is-session')
    if (showCaa) classes.push('has-caa')
    if (route.name === 'session' && activeProfile?.essentialSession) classes.push('is-light-session')
    return classes.join(' ')
  }, [activeProfile, route.name, showCaa])

  if (!ready) {
    return (
      <div className="boot">
        <h1>Semantica in Gioco</h1>
        <p>{t('app.boot')}</p>
      </div>
    )
  }

  const confirmPin = () => {
    if (pinValue === global.adultPin) {
      setPinPrompt(false)
      setRoute({ name: 'teacher' })
      window.history.pushState(null, '', routeToHash({ name: 'teacher' }))
    } else {
      setPinError(t('pin.error'))
    }
  }

  return (
    <div className={rootClass}>
      <a className="skip-link" href="#main" onClick={(event) => {
        event.preventDefault()
        mainRef.current?.focus()
      }}>
        {t('app.skipLink')}
      </a>
      <header className="app-header">
        <button className="brand" type="button" onClick={() => navigate({ name: activeProfile ? 'child' : 'home' })}>
          <span className="brand__mark" aria-hidden="true">
            <svg viewBox="0 0 48 48" width="40" height="40" role="img" aria-label="">
              <rect x="2" y="2" width="44" height="44" rx="12" fill="#f6f2e9" stroke="#25304a" strokeWidth="2" />
              <path d="M24 12v10M24 24l-8 8M24 24l8 8M24 24v10" stroke="#25304a" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="24" cy="12" r="4" fill="#3f7d6e" />
              <circle cx="15" cy="33" r="3.4" fill="#e2a03f" />
              <circle cx="33" cy="33" r="3.4" fill="#5b7fb8" />
            </svg>
          </span>
          <span className="brand__text">
            <strong>Semantica in Gioco</strong>
            <small>{t('app.tagline')}</small>
          </span>
        </button>

        <nav className="app-nav" aria-label={t('app.nav.main')}>
          {activeProfile && (
            <span className="profile-chip" style={{ borderColor: activeProfile.color }}>
              <span className="profile-chip__dot" style={{ background: activeProfile.color }} aria-hidden="true" />
              {activeProfile.nickname}
            </span>
          )}
          {activeProfile && (
            <Btn
              variant="ghost"
              size="sm"
              onClick={() => navigate({ name: 'settings' })}
              ariaLabel={t('app.nav.accessibility')}
            >
              {t('app.nav.accessibility')}
            </Btn>
          )}
          <Btn variant="ghost" size="sm" onClick={() => navigate({ name: 'about' })} ariaLabel={t('app.nav.info')}>
            {t('app.nav.info')}
          </Btn>
          <Btn variant="secondary" size="sm" onClick={() => navigate({ name: 'teacher' })} ariaLabel={t('app.nav.adults')}>
            {t('app.nav.adults')}
          </Btn>
        </nav>
      </header>

      <UpdateNotice />

      {storageError && (
        <div className="alert" role="alert">
          {storageError} {t('app.storage.error')}
        </div>
      )}

      <main id="main" className="app-main" ref={mainRef} tabIndex={-1}>
        <Suspense
          fallback={
            <div className="page page--loading" role="status" aria-live="polite">
              <p className="page--loading__title">{t('app.loading')}</p>
              <div className="skeleton skeleton--line" aria-hidden="true" />
              <div className="skeleton skeleton--block" aria-hidden="true" />
            </div>
          }
        >
          {route.name === 'home' && <Home onNavigate={navigate} />}
          {route.name === 'child' && <ChildHome onNavigate={navigate} />}
          {route.name === 'session' && (
            <SessionScreen
              key={sessionRun}
              request={route.request}
              label={route.label}
              fixed={route.exercises}
              onExit={() => navigate({ name: 'child' })}
              onRestart={() => navigate(route)}
              onNavigate={navigate}
            />
          )}
          {route.name === 'teacher' && <Teacher onNavigate={navigate} />}
          {route.name === 'explore' && <Explore key={route.envId} envId={route.envId} onNavigate={navigate} />}
          {route.name === 'atlas' && <Atlas onNavigate={navigate} />}
          {route.name === 'stories' && <Stories key={route.storyId} storyId={route.storyId} onNavigate={navigate} />}
          {route.name === 'maps' && <Maps key={route.mapId} mapId={route.mapId} onNavigate={navigate} />}
          {route.name === 'settings' && <Settings onNavigate={navigate} />}
          {route.name === 'about' && <About onNavigate={navigate} />}
        </Suspense>
      </main>

      {showCaa && (
        <CommunicationBar
          key={route.name === 'session' ? `session-${sessionRun}` : routeToHash(route)}
          rate={activeProfile?.ttsRate}
          volume={activeProfile?.ttsVolume}
          showLabels={activeProfile ? activeProfile.showText : true}
        />
      )}

      <footer className="app-footer">
        <p>{t('app.footer.disclaimer')}</p>
        <p className="muted">{t('app.footer.privacy')}</p>
      </footer>

      <Modal open={pinPrompt} onClose={() => setPinPrompt(false)} title={t('pin.title')}>
        <p>{t('pin.prompt')}</p>
        <label className="field">
          <span>{t('pin.label')}</span>
          <input
            type="password"
            inputMode="numeric"
            value={pinValue}
            onChange={(e) => setPinValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') confirmPin()
            }}
            autoFocus
          />
        </label>
        {pinError && (
          <p className="error-text" role="alert">
            {pinError}
          </p>
        )}
        <div className="exercise__actions">
          <Btn onClick={confirmPin}>{t('pin.enter')}</Btn>
          <Btn variant="ghost" onClick={() => setPinPrompt(false)}>
            {t('pin.cancel')}
          </Btn>
        </div>
        <p className="muted">{t('pin.note')}</p>
      </Modal>
    </div>
  )
}
