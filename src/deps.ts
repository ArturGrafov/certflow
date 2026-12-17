import { inject, type App, type InjectionKey } from 'vue'
import type { Clock } from './clock'
import type { DrawingCheck } from './drawing/drawingCheck'

/** The outside world the app talks to, injected so tests can swap in fakes. */
export interface AppDeps {
  clock: Clock
  drawingCheck: DrawingCheck
}

const depsKey: InjectionKey<AppDeps> = Symbol('AppDeps')

/** Vue plugin: `app.use(provideDeps, deps)`. */
export function provideDeps(app: App, deps: AppDeps): void {
  app.provide(depsKey, deps)
}

export function useDeps(): AppDeps {
  const deps = inject(depsKey)
  if (!deps) throw new Error('AppDeps not provided; install provideDeps on the app')
  return deps
}
