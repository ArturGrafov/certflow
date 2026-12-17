import { describe, expect, it } from 'vitest'
import { en, type Dictionary } from '../src/i18n/dictionary'

// Guarded by `pnpm typecheck`, which covers test/: the @ts-expect-error lines
// fail typecheck the day a dictionary with a missing key is accepted.
describe('UI dictionary', () => {
  it('rejects a language that lacks a key', () => {
    const withoutStart: Omit<Dictionary, 'landing.start'> = en
    // @ts-expect-error a dictionary missing 'landing.start' is not a Dictionary
    const broken: Dictionary = withoutStart
    expect(broken).toBe(en)
  })

  it('rejects a language with a key German does not have', () => {
    // @ts-expect-error 'landing.extra' is not a key of the German dictionary
    const extra: Dictionary = { ...en, 'landing.extra': 'Extra' }
    expect(extra).toBeDefined()
  })
})
