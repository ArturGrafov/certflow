import { computed, inject, provide, ref, watchEffect, type InjectionKey, type Ref } from 'vue'
import { de, en, type Dictionary, type MessageKey } from './dictionary'

export type Lang = 'de' | 'en'

const dictionaries: Record<Lang, Dictionary> = { de, en }
/** Every language the UI speaks, German first. */
export const langs = Object.keys(dictionaries) as Lang[]

export interface I18n {
  readonly lang: Readonly<Ref<Lang>>
  t(key: MessageKey): string
  /** Switches every visible text and records the choice in the URL's `lang` parameter. */
  setLang(lang: Lang): void
}

const i18nKey: InjectionKey<I18n> = Symbol('I18n')

function isLang(value: string | null): value is Lang {
  return langs.includes(value as Lang)
}

/**
 * Creates the page's language state from the URL's `lang` parameter (German
 * when absent or unknown) and provides it to every component below. Call in App's setup.
 */
export function provideI18n(): I18n {
  const fromUrl = new URL(window.location.href).searchParams.get('lang')
  const lang = ref<Lang>(isLang(fromUrl) ? fromUrl : 'de')
  const dictionary = computed(() => dictionaries[lang.value])
  watchEffect(() => {
    document.documentElement.lang = lang.value
  })

  const i18n: I18n = {
    lang,
    t: (key) => dictionary.value[key],
    setLang(next) {
      lang.value = next
      const url = new URL(window.location.href)
      url.searchParams.set('lang', next)
      window.history.replaceState(window.history.state, '', url)
    },
  }
  provide(i18nKey, i18n)
  return i18n
}

export function useI18n(): I18n {
  const i18n = inject(i18nKey)
  if (!i18n) throw new Error('I18n not provided; call provideI18n in App')
  return i18n
}
