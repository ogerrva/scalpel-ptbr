import type Store from 'electron-store'
import { getPoeWebsite, setTradeLocale } from '@shared/endpoints'
import type { AppSettings } from '@shared/types'
import { isLocale, locales, overwriteGetLocale } from '@shared/paraglide/runtime.js'
import { invalidateStatMatcherCaches } from './trade/stat-matcher/cache-invalidation'

type Locale = (typeof locales)[number]

/** Current UI locale for the main process. Paraglide's `getLocale()` override
 *  reads this at message-call time, so tray/dialog strings built after a change
 *  pick up the new language. The electron-store `locale` setting is the source
 *  of truth; this is the in-process cache. */
let current: Locale = 'en'

/** Install the Paraglide `getLocale()` override and keep it in sync with the
 *  persisted `locale` setting. `onChange` runs after `current` updates, so
 *  callers can rebuild already-rendered UI (e.g. the tray context menu). */
export function initMainLocale(store: Store<AppSettings>, onChange?: () => void): void {
  const initial = store.get('locale')
  if (typeof initial === 'string' && isLocale(initial)) current = initial
  setTradeLocale(current)
  overwriteGetLocale(() => current)
  store.onDidChange('locale', (value) => {
    if (typeof value !== 'string' || !isLocale(value)) return
    const prevSite = getPoeWebsite(current)
    current = value
    setTradeLocale(current)
    // Reload trade stats when switching between regional trade portals
    // (e.g. www.pathofexile.com <-> br.pathofexile.com).
    if (getPoeWebsite(current) !== prevSite) {
      invalidateStatMatcherCaches()
    }
    onChange?.()
  })
}
