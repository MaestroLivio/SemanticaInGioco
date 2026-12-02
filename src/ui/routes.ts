import type { SessionRequest } from '../engine/session'
import type { Exercise } from '../engine/exercise'
import type { EnvironmentId } from '../engine/types'

export type Route =
  | { name: 'home' }
  | { name: 'child' }
  | {
      name: 'session'
      request: SessionRequest
      label?: string
      restartable?: boolean
      /** Lezione già costruita (per esempio dalla scheda parola). */
      exercises?: Exercise[]
    }
  | { name: 'teacher' }
  | { name: 'explore'; envId?: EnvironmentId }
  | { name: 'atlas' }
  | { name: 'stories'; storyId?: string }
  | { name: 'maps'; mapId?: string }
  | { name: 'settings' }
  | { name: 'about' }

export type Navigate = (route: Route) => void

/**
 * Rotte con hash: ricaricare mantiene la schermata e il tasto indietro torna
 * alla precedente. La sessione non è serializzabile: il suo hash è solo un
 * marcatore e, dopo una ricarica, non avvia nulla senza un percorso esplicito.
 */
export function routeToHash(route: Route): string {
  switch (route.name) {
    case 'home':
      return '#/'
    case 'child':
      return '#/bambino'
    case 'teacher':
      return '#/adulti'
    case 'explore':
      return route.envId ? `#/esplora?ambiente=${encodeURIComponent(route.envId)}` : '#/esplora'
    case 'atlas':
      return '#/atlante'
    case 'stories':
      return route.storyId ? `#/storie?storia=${encodeURIComponent(route.storyId)}` : '#/storie'
    case 'maps':
      return route.mapId ? `#/mappe?mappa=${encodeURIComponent(route.mapId)}` : '#/mappe'
    case 'settings':
      return '#/impostazioni'
    case 'about':
      return '#/info'
    case 'session':
      return '#/sessione'
  }
}

export function routeFromHash(hash: string): Route | null {
  if (!hash || hash === '#' || hash === '#/') return { name: 'home' }
  const [path, query = ''] = hash.replace(/^#/, '').split('?')
  const params = new URLSearchParams(query)
  switch (path) {
    case '/':
      return { name: 'home' }
    case '/bambino':
      return { name: 'child' }
    case '/adulti':
      return { name: 'teacher' }
    case '/esplora':
      return { name: 'explore', envId: (params.get('ambiente') as EnvironmentId | null) ?? undefined }
    case '/atlante':
      return { name: 'atlas' }
    case '/storie':
      return { name: 'stories', storyId: params.get('storia') ?? undefined }
    case '/mappe':
      return { name: 'maps', mapId: params.get('mappa') ?? undefined }
    case '/impostazioni':
      return { name: 'settings' }
    case '/info':
      return { name: 'about' }
    case '/sessione':
      // Una sessione non si ricostruisce da un URL: si riprende dal record locale.
      return null
    default:
      return null
  }
}
