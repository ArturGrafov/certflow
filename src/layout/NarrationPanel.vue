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
      <h3 class="font-semibold">{{ step.title }}</h3>
      <p class="text-xs text-slate-500" data-testid="step-meta">
        {{ step.actor }} · {{ step.date }}
        <span v-if="step.simulated" class="ml-1 rounded bg-indigo-50 px-1.5 py-0.5 text-indigo-800" data-testid="step-simulated">
          {{ t('narration.simulated') }}
        </span>
      </p>
      <p class="mt-2 text-sm leading-relaxed" data-testid="narration-text">{{ step.narration }}</p>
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
import { useStepText } from './stepText'

const { t } = useI18n()
const { state, next, back, reset } = usePlayback()
const stepText = useStepText()

const secondary =
  'rounded-md border border-slate-300 bg-white px-4 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40'

const step = computed(() => stepText(state.value.current))
</script>
