<template>
  <div role="group" :aria-label="t('lang.label')" class="flex overflow-hidden rounded-md border border-slate-300 text-sm">
    <button
      v-for="option in langs"
      :key="option"
      type="button"
      class="px-3 py-1 font-medium"
      :class="option === lang ? 'bg-slate-800 text-white' : 'bg-white text-slate-600 hover:bg-slate-100'"
      :aria-pressed="option === lang ? 'true' : 'false'"
      :data-testid="`lang-${option}`"
      @click="setLang(option)"
    >
      {{ t(`lang.${option}`) }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { langs, useI18n } from '../i18n/i18n'

const { lang, t, setLang } = useI18n()
</script>
