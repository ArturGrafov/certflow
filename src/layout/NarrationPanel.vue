<template>
  <section class="flex min-h-0 flex-col gap-3 rounded-lg border border-slate-200 bg-white p-3" data-testid="narration-panel">
    <div class="flex items-baseline justify-between gap-3">
      <h2 class="text-sm font-semibold text-slate-500">{{ t('area.narration') }}</h2>
      <span class="text-xs text-slate-500" data-testid="step-counter" :data-step="state.stepNumber">
        {{ t('narration.step') }} {{ state.stepNumber }} / {{ state.stepCount }}
      </span>
    </div>
    <StepIndicator />
    <div class="min-h-0 flex-1 overflow-auto">
      <h3 class="font-semibold">{{ text(step.title) }}</h3>
      <p class="text-xs text-slate-500" data-testid="step-meta">
        {{ actorLabel }} · {{ date(step.date) }}
      </p>
      <p class="mt-2 text-sm leading-relaxed" data-testid="narration-text">{{ text(step.narration) }}</p>
    </div>
    <div class="flex gap-2">
      <button type="button" :class="secondary" data-testid="back" :disabled="state.stepNumber === 1" @click="back()">
        {{ t('narration.back') }}
      </button>
      <button type="button" class="rounded-md bg-teal-700 px-4 py-1.5 text-sm font-medium text-white hover:bg-teal-800" data-testid="next" @click="next()">
        {{ t('narration.next') }}
      </button>
      <button type="button" :class="[secondary, 'ml-auto']" data-testid="reset" @click="reset()">
        {{ t('narration.reset') }}
      </button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '../i18n/i18n'
import { usePlayback } from '../playback/usePlayback'
import StepIndicator from './StepIndicator.vue'

const { t, text, date } = useI18n()
const { scenario, state, next, back, reset } = usePlayback()

const secondary =
  'rounded-md border border-slate-300 bg-white px-4 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40'

const step = computed(() => state.value.current.step)
const actorLabel = computed(() => {
  const actor = scenario.actors[step.value.actor]
  return actor.organisation ? `${text(actor.role)} (${actor.organisation})` : text(actor.role)
})
</script>
