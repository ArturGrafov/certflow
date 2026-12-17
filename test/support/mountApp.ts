import { mount } from '@vue/test-utils'
import App from '../../src/App.vue'
import { provideDeps, type AppDeps } from '../../src/deps'
import { scriptedDrawingCheck, type DrawingCheck } from '../../src/drawing/drawingCheck'
import type { Lang } from '../../src/i18n/i18n'
import { FakeClock } from './fakeClock'

export interface MountAppOptions {
  clock?: FakeClock
  /** Opens the page with `?lang=<lang>`; omitted, the URL carries no `lang` (German by default). */
  lang?: Lang
  /** Defaults to the scripted Drawing Check on the fake clock. */
  drawingCheck?: DrawingCheck
}

/**
 * S1 seam: mounts the whole CertFlow page with a fake clock, opened at a URL
 * carrying the chosen `lang`. Returns the clock so tests can advance time.
 */
export function mountApp(options: MountAppOptions = {}) {
  const clock = options.clock ?? new FakeClock()
  const url = new URL(window.location.href)
  url.search = options.lang ? `?lang=${options.lang}` : ''
  window.history.replaceState(null, '', url)

  const deps: AppDeps = { clock, drawingCheck: options.drawingCheck ?? scriptedDrawingCheck(clock) }
  const page = mount(App, {
    attachTo: document.body,
    global: { plugins: [[provideDeps, deps]] },
  })

  return { page, clock }
}

/** The `lang` parameter of the page's current URL, or null if it has none. */
export function urlLang(): string | null {
  return new URL(window.location.href).searchParams.get('lang')
}
