import { computed, inject, provide, ref, type InjectionKey, type Ref } from 'vue'
import { de, en, type Dictionary, type MessageKey } from './dictionary'

export type Lang = 'de' | 'en'

const dictionaries: Record<Lang, Dictionary> = { de, en }

export interface I18n {
  lang: Ref<Lang>
  t(key: MessageKey): string
}

const i18nKey: InjectionKey<I18n> = Symbol('I18n')

/** Creates the page's language state and provides it to every component below. Call in App's setup. */
export function provideI18n(): I18n {
  const lang = ref<Lang>('de')
  const dictionary = computed(() => dictionaries[lang.value])
  const i18n: I18n = { lang, t: (key) => dictionary.value[key] }
  provide(i18nKey, i18n)
  return i18n
}

export function useI18n(): I18n {
  const i18n = inject(i18nKey)
  if (!i18n) throw new Error('I18n not provided; call provideI18n in App')
  return i18n
}
