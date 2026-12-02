import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Attempt, ConceptStats } from '../engine/adaptive'
import { applyAttempt, emptyStats } from '../engine/adaptive'
import type { ReviewItem } from '../engine/srs'
import type { Exercise } from '../engine/exercise'
import { createProfile, DEFAULT_GLOBAL, withProfileDefaults, type ChildProfile, type GlobalSettings } from './profile'
import * as db from './db'

export interface ObservationNote {
  id: string
  profileId: string
  at: number
  text: string
  moduleId?: string
  conceptIds?: string[]
  /** Distingue una nota libera da una rilevazione di transfer. */
  kind?: 'nota' | 'transfer'
  /** Esito del compito di transfer, presente solo se kind === 'transfer'. */
  transfer?: 'fatto' | 'da-riprovare' | 'non-fatto'
}

export interface CustomConceptRecord {
  id: string
  profileId: string
  lemma: string
  category: string
  definition: string
  /** Immagine come data URL (foto dell'ambiente reale). */
  image: string
  audioId?: string
  features: string[]
  createdAt: number
}

export interface CustomExerciseRecord {
  id: string
  profileId: string
  exercise: Exercise
  createdAt: number
}

export interface RecordingRecord {
  id: string
  label: string
  blob: Blob
  createdAt: number
  /** Profilo a cui appartiene la registrazione (le voci precedenti possono non averlo). */
  profileId?: string
}

export interface SessionSummary {
  id: string
  profileId: string
  startedAt: number
  endedAt: number
  moduleIds: string[]
  exercises: number
  correct: number
  aided: number
  skipped: number
}

export interface MissionRecord {
  id: string
  profileId: string
  environmentId: string
  missionId: string
  completedAt: number
}

export interface ClassGroup {
  id: string
  name: string
  profileIds: string[]
  pathId?: string
  createdAt: number
}

interface StoreValue {
  ready: boolean
  storageError: string | null
  profiles: ChildProfile[]
  activeProfile: ChildProfile | null
  activeProfileId: string | null
  attempts: Attempt[]
  /** Tutti i tentativi, di ogni profilo: serve ai gruppi classe. */
  allAttempts: Attempt[]
  notes: ObservationNote[]
  customConcepts: CustomConceptRecord[]
  customExercises: CustomExerciseRecord[]
  sessions: SessionSummary[]
  recordings: RecordingRecord[]
  missions: MissionRecord[]
  groups: ClassGroup[]
  global: GlobalSettings
  stats: Map<string, ConceptStats>
  selectProfile: (id: string | null) => void
  addProfile: (nickname: string) => ChildProfile
  updateProfile: (profile: ChildProfile) => void
  deleteProfile: (id: string) => void
  recordAttempt: (attempt: Attempt) => void
  addNote: (note: Omit<ObservationNote, 'id' | 'at'>) => void
  deleteNote: (id: string) => void
  addCustomConcept: (record: Omit<CustomConceptRecord, 'id' | 'createdAt'>) => void
  deleteCustomConcept: (id: string) => void
  addCustomExercise: (record: Omit<CustomExerciseRecord, 'id' | 'createdAt'>) => void
  deleteCustomExercise: (id: string) => void
  addRecording: (label: string, blob: Blob) => RecordingRecord
  deleteRecording: (id: string) => void
  saveSession: (session: SessionSummary) => void
  completeMission: (environmentId: string, missionId: string) => void
  undoMission: (environmentId: string, missionId: string) => void
  addGroup: (name: string, profileIds: string[], pathId?: string) => ClassGroup
  updateGroup: (group: ClassGroup) => void
  deleteGroup: (id: string) => void
  updateGlobal: (patch: Partial<GlobalSettings>) => void
  exportData: () => Promise<string>
  importData: (json: string) => Promise<{ imported: number; skipped: string[] }>
  wipeData: () => Promise<void>
}

const StoreContext = createContext<StoreValue | null>(null)

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false)
  const [storageError, setStorageError] = useState<string | null>(null)
  const [profiles, setProfiles] = useState<ChildProfile[]>([])
  const [activeProfileId, setActiveProfileId] = useState<string | null>(null)
  const [attempts, setAttempts] = useState<Attempt[]>([])
  const [notes, setNotes] = useState<ObservationNote[]>([])
  const [customConcepts, setCustomConcepts] = useState<CustomConceptRecord[]>([])
  const [customExercises, setCustomExercises] = useState<CustomExerciseRecord[]>([])
  const [sessions, setSessions] = useState<SessionSummary[]>([])
  const [recordings, setRecordings] = useState<RecordingRecord[]>([])
  const [missions, setMissions] = useState<MissionRecord[]>([])
  const [groups, setGroups] = useState<ClassGroup[]>([])
  const [global, setGlobal] = useState<GlobalSettings>(DEFAULT_GLOBAL)

  useEffect(() => {
    // Nessun guardia di reingresso: in StrictMode l'effetto viene montato,
    // smontato e rimontato; la seconda esecuzione deve poter completare il
    // caricamento e impostare `ready`, altrimenti l'app resta sul boot.
    let cancelled = false
    ;(async () => {
      try {
        const [
          loadedProfiles,
          loadedAttempts,
          loadedNotes,
          loadedCustom,
          loadedCustomExercises,
          loadedSessions,
          loadedRecordings,
          loadedMissions,
          loadedGroups,
          meta,
        ] = await Promise.all([
          db.getAll<ChildProfile>('profiles'),
          db.getAll<Attempt>('attempts'),
          db.getAll<ObservationNote>('notes'),
          db.getAll<CustomConceptRecord>('customConcepts'),
          db.getAll<CustomExerciseRecord>('customExercises'),
          db.getAll<SessionSummary>('sessions'),
          db.getAll<RecordingRecord>('recordings'),
          db.getAll<MissionRecord>('missions'),
          db.getAll<ClassGroup>('groups'),
          db.getAll<{ key: string; value: unknown }>('meta'),
        ])
        if (cancelled) return
        const savedGlobal = meta.find((m) => m.key === 'global')?.value as GlobalSettings | undefined
        const nextGlobal = { ...DEFAULT_GLOBAL, ...(savedGlobal ?? {}) }
        setGlobal(nextGlobal)
        // I profili salvati da versioni precedenti non hanno i campi audio
        // nuovi: vengono completati in memoria, senza riscrivere il database.
        setProfiles(
          loadedProfiles.map((profile) => withProfileDefaults(profile)).sort((a, b) => a.createdAt - b.createdAt),
        )
        setAttempts(loadedAttempts)
        setNotes(loadedNotes)
        setCustomConcepts(loadedCustom)
        setCustomExercises(loadedCustomExercises)
        setSessions(loadedSessions)
        setRecordings(loadedRecordings)
        setMissions(loadedMissions)
        setGroups(loadedGroups)
        if (nextGlobal.lastProfileId && loadedProfiles.some((p) => p.id === nextGlobal.lastProfileId)) {
          setActiveProfileId(nextGlobal.lastProfileId)
        }
      } catch (error) {
        if (cancelled) return
        setStorageError(
          error instanceof Error
            ? `Archiviazione locale non disponibile: ${error.message}`
            : 'Archiviazione locale non disponibile.',
        )
      } finally {
        if (!cancelled) setReady(true)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const activeProfile = useMemo(
    () => profiles.find((p) => p.id === activeProfileId) ?? null,
    [profiles, activeProfileId],
  )

  const profileAttempts = useMemo(
    () => (activeProfile ? attempts.filter((a) => (a as Attempt & { profileId?: string }).profileId === activeProfile.id) : []),
    [attempts, activeProfile],
  )

  const stats = useMemo(() => {
    const map = new Map<string, ConceptStats>()
    for (const attempt of profileAttempts) {
      for (const conceptId of attempt.conceptIds) {
        const current = map.get(conceptId) ?? emptyStats(conceptId)
        const isTarget = attempt.targetConceptId === conceptId
        map.set(
          conceptId,
          isTarget
            ? applyAttempt(current, attempt)
            : { ...current, exposures: current.exposures, lastSeen: Math.max(current.lastSeen, attempt.at) },
        )
      }
    }
    return map
  }, [profileAttempts])

  const selectProfile = useCallback(
    (id: string | null) => {
      setActiveProfileId(id)
      const next = { ...global, lastProfileId: id }
      setGlobal(next)
      void db.put('meta', { key: 'global', value: next })
    },
    [global],
  )

  const addProfile = useCallback((nickname: string) => {
    const profile = createProfile(nickname, profiles.length)
    setProfiles((prev) => [...prev, profile])
    void db.put('profiles', profile)
    setActiveProfileId(profile.id)
    setGlobal((prev) => {
      const next = { ...prev, lastProfileId: profile.id }
      void db.put('meta', { key: 'global', value: next })
      return next
    })
    return profile
  }, [profiles.length])

  const updateProfile = useCallback((profile: ChildProfile) => {
    const next = { ...profile, updatedAt: Date.now() }
    setProfiles((prev) => prev.map((p) => (p.id === next.id ? next : p)))
    void db.put('profiles', next)
  }, [])

  const deleteProfile = useCallback(
    (id: string) => {
      setProfiles((prev) => prev.filter((p) => p.id !== id))
      setAttempts((prev) => prev.filter((a) => (a as Attempt & { profileId?: string }).profileId !== id))
      setNotes((prev) => prev.filter((n) => n.profileId !== id))
      setCustomConcepts((prev) => prev.filter((c) => c.profileId !== id))
      setCustomExercises((prev) => prev.filter((c) => c.profileId !== id))
      setSessions((prev) => prev.filter((s) => s.profileId !== id))
      setRecordings((prev) => prev.filter((r) => r.profileId !== id))
      setMissions((prev) => prev.filter((m) => m.profileId !== id))
      setGroups((prev) => prev.map((g) => ({ ...g, profileIds: g.profileIds.filter((pid) => pid !== id) })))
      // Una sola transazione elimina anche note, contenuti, sessioni e
      // registrazioni: nessun dato orfano deve restare nel database.
      void db.deleteProfileData(id)
      if (activeProfileId === id) setActiveProfileId(null)
    },
    [activeProfileId],
  )

  const recordAttempt = useCallback(
    (attempt: Attempt) => {
      const withProfile = { ...attempt } as Attempt & { profileId?: string }
      if (activeProfile) withProfile.profileId = activeProfile.id
      setAttempts((prev) => [...prev, withProfile])
      void db.put('attempts', withProfile)
    },
    [activeProfile],
  )

  const addNote = useCallback(
    (note: Omit<ObservationNote, 'id' | 'at'>) => {
      const record: ObservationNote = { ...note, id: uid('note'), at: Date.now() }
      setNotes((prev) => [record, ...prev])
      void db.put('notes', record)
    },
    [],
  )

  const deleteNote = useCallback((id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id))
    void db.remove('notes', id)
  }, [])

  const addCustomConcept = useCallback((record: Omit<CustomConceptRecord, 'id' | 'createdAt'>) => {
    const full: CustomConceptRecord = { ...record, id: uid('custom'), createdAt: Date.now() }
    setCustomConcepts((prev) => [...prev, full])
    void db.put('customConcepts', full)
  }, [])

  const deleteCustomConcept = useCallback((id: string) => {
    setCustomConcepts((prev) => prev.filter((c) => c.id !== id))
    void db.remove('customConcepts', id)
  }, [])

  const addCustomExercise = useCallback((record: Omit<CustomExerciseRecord, 'id' | 'createdAt'>) => {
    const full: CustomExerciseRecord = { ...record, id: uid('exercise'), createdAt: Date.now() }
    setCustomExercises((prev) => [...prev, full])
    void db.put('customExercises', full)
  }, [])

  const deleteCustomExercise = useCallback((id: string) => {
    setCustomExercises((prev) => prev.filter((record) => record.id !== id))
    void db.remove('customExercises', id)
  }, [])

  const addRecording = useCallback((label: string, blob: Blob) => {
    const record: RecordingRecord = {
      id: uid('rec'),
      label,
      blob,
      createdAt: Date.now(),
      ...(activeProfile ? { profileId: activeProfile.id } : {}),
    }
    setRecordings((prev) => [record, ...prev])
    void db.put('recordings', record)
    return record
  }, [activeProfile])

  const deleteRecording = useCallback((id: string) => {
    setRecordings((prev) => prev.filter((r) => r.id !== id))
    void db.remove('recordings', id)
  }, [])

  const saveSession = useCallback((session: SessionSummary) => {
    setSessions((prev) => [session, ...prev])
    void db.put('sessions', session)
  }, [])

  const completeMission = useCallback(
    (environmentId: string, missionId: string) => {
      if (!activeProfile) return
      const record: MissionRecord = {
        id: `${activeProfile.id}-${environmentId}-${missionId}`,
        profileId: activeProfile.id,
        environmentId,
        missionId,
        completedAt: Date.now(),
      }
      setMissions((prev) => [...prev.filter((m) => m.id !== record.id), record])
      void db.put('missions', record)
    },
    [activeProfile],
  )

  const undoMission = useCallback(
    (environmentId: string, missionId: string) => {
      if (!activeProfile) return
      const id = `${activeProfile.id}-${environmentId}-${missionId}`
      setMissions((prev) => prev.filter((m) => m.id !== id))
      void db.remove('missions', id)
    },
    [activeProfile],
  )

  const addGroup = useCallback((name: string, profileIds: string[], pathId?: string) => {
    const group: ClassGroup = { id: uid('group'), name, profileIds, pathId, createdAt: Date.now() }
    setGroups((prev) => [...prev, group])
    void db.put('groups', group)
    return group
  }, [])

  const updateGroup = useCallback((group: ClassGroup) => {
    setGroups((prev) => prev.map((g) => (g.id === group.id ? group : g)))
    void db.put('groups', group)
  }, [])

  const deleteGroup = useCallback((id: string) => {
    setGroups((prev) => prev.filter((g) => g.id !== id))
    void db.remove('groups', id)
  }, [])

  const updateGlobal = useCallback((patch: Partial<GlobalSettings>) => {
    setGlobal((prev) => {
      const next = { ...prev, ...patch }
      void db.put('meta', { key: 'global', value: next })
      return next
    })
  }, [])

  const exportData = useCallback(() => db.exportDatabase(), [])

  const importData = useCallback(async (json: string) => {
    const result = await db.importDatabase(json)
    const [
      loadedProfiles,
      loadedAttempts,
      loadedNotes,
      loadedCustom,
      loadedCustomExercises,
      loadedSessions,
      loadedRecordings,
      loadedMissions,
      loadedGroups,
      meta,
    ] = await Promise.all([
      db.getAll<ChildProfile>('profiles'),
      db.getAll<Attempt>('attempts'),
      db.getAll<ObservationNote>('notes'),
      db.getAll<CustomConceptRecord>('customConcepts'),
      db.getAll<CustomExerciseRecord>('customExercises'),
      db.getAll<SessionSummary>('sessions'),
      db.getAll<RecordingRecord>('recordings'),
      db.getAll<MissionRecord>('missions'),
      db.getAll<ClassGroup>('groups'),
      db.getAll<{ key: string; value: unknown }>('meta'),
    ])
    setProfiles(loadedProfiles.map((profile) => withProfileDefaults(profile)).sort((a, b) => a.createdAt - b.createdAt))
    setAttempts(loadedAttempts)
    setNotes(loadedNotes)
    setCustomConcepts(loadedCustom)
    setCustomExercises(loadedCustomExercises)
    setSessions(loadedSessions)
    setRecordings(loadedRecordings)
    setMissions(loadedMissions)
    setGroups(loadedGroups)
    const savedGlobal = meta.find((entry) => entry.key === 'global')?.value as GlobalSettings | undefined
    const nextGlobal = { ...DEFAULT_GLOBAL, ...(savedGlobal ?? {}) }
    setGlobal(nextGlobal)
    if (nextGlobal.lastProfileId && loadedProfiles.some((profile) => profile.id === nextGlobal.lastProfileId)) {
      setActiveProfileId(nextGlobal.lastProfileId)
    }
    return result
  }, [])

  const wipeData = useCallback(async () => {
    await db.deleteAllData()
    setProfiles([])
    setAttempts([])
    setNotes([])
    setCustomConcepts([])
    setCustomExercises([])
    setSessions([])
    setRecordings([])
    setMissions([])
    setGroups([])
    setActiveProfileId(null)
    setGlobal(DEFAULT_GLOBAL)
  }, [])

  const value: StoreValue = {
    ready,
    storageError,
    profiles,
    activeProfile,
    activeProfileId,
    attempts: profileAttempts,
    allAttempts: attempts,
    notes: activeProfile ? notes.filter((n) => n.profileId === activeProfile.id) : [],
    customConcepts: activeProfile ? customConcepts.filter((c) => c.profileId === activeProfile.id) : [],
    customExercises: activeProfile ? customExercises.filter((c) => c.profileId === activeProfile.id) : [],
    sessions: activeProfile ? sessions.filter((s) => s.profileId === activeProfile.id) : [],
    // Le registrazioni precedenti non hanno profileId: restano visibili come
    // libreria condivisa, mentre quelle nuove sono legate al profilo attivo.
    recordings: activeProfile
      ? recordings.filter((r) => !r.profileId || r.profileId === activeProfile.id)
      : recordings,
    missions: activeProfile ? missions.filter((m) => m.profileId === activeProfile.id) : [],
    groups,
    global,
    stats,
    selectProfile,
    addProfile,
    updateProfile,
    deleteProfile,
    recordAttempt,
    addNote,
    deleteNote,
    addCustomConcept,
    deleteCustomConcept,
    addCustomExercise,
    deleteCustomExercise,
    addRecording,
    deleteRecording,
    saveSession,
    completeMission,
    undoMission,
    addGroup,
    updateGroup,
    deleteGroup,
    updateGlobal,
    exportData,
    importData,
    wipeData,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore deve essere usato dentro StoreProvider')
  return ctx
}

/** Costruisce gli elementi di ripasso distribuito dai tentativi del profilo. */
export function reviewItemsFromStats(stats: Map<string, ConceptStats>, intervals: number[]): ReviewItem[] {
  const items: ReviewItem[] = []
  const day = 86_400_000
  for (const s of stats.values()) {
    if (!s.exposures) continue
    const index = Math.min(Math.max(0, s.streak - 1), intervals.length - 1)
    const lastResult: ReviewItem['lastResult'] = s.streak === 0 ? 'errore' : s.assisted > 0 ? 'con-aiuto' : 'corretto'
    items.push({
      conceptId: s.conceptId,
      dueAt: (s.lastSeen || Date.now()) + intervals[index] * day,
      intervalIndex: index,
      lastResult,
    })
  }
  return items
}
