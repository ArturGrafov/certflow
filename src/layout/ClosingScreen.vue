<template>
  <section class="flex min-h-0 flex-col gap-4 overflow-auto rounded-lg border border-slate-200 bg-white p-6" data-testid="closing-screen">
    <h2 class="text-2xl font-semibold tracking-tight">{{ t('closing.title') }}</h2>
    <div>
      <dl class="grid grid-cols-4 gap-3">
        <div
          v-for="figure in figureList"
          :key="figure.id"
          class="rounded-lg border border-slate-200 bg-slate-50 p-4"
          data-testid="figure"
          :data-figure="figure.id"
        >
          <dd class="text-3xl font-semibold tabular-nums text-teal-800" data-testid="figure-value">{{ figure.value }}</dd>
          <dt class="mt-1 text-sm text-slate-600">{{ t(`closing.figure.${figure.id}`) }}</dt>
        </div>
      </dl>
      <p class="mt-2 text-xs text-amber-800" data-testid="figures-illustrative">{{ t('closing.illustrative') }}</p>
    </div>
    <div class="flex gap-2">
      <button type="button" class="rounded-md bg-teal-700 px-4 py-1.5 text-sm font-medium text-white hover:bg-teal-800" data-testid="back-to-app" @click="returnFromEnd()">
        {{ t('closing.backToApp') }}
      </button>
      <button
        type="button"
        class="rounded-md border border-slate-300 bg-white px-4 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
        data-testid="restart-demo"
        @click="reset()"
      >
        {{ t('closing.restart') }}
      </button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '../i18n/i18n'
import { usePlayback } from '../playback/usePlayback'
import { closingFigures, type ClosingFigures } from './closingFigures'

const { t } = useI18n()
const { state, returnFromEnd, reset } = usePlayback()

const figureList = computed(() => {
  const figures = closingFigures(state.value)
  return (Object.keys(figures) as (keyof ClosingFigures)[]).map((id) => ({ id, value: figures[id] }))
})
</script>
