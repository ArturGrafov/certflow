<template>
  <ol class="flex flex-wrap gap-1" data-testid="step-indicator" :aria-label="t('narration.steps')">
    <li v-for="(entry, index) in state.steps" :key="entry.playbackStep.key">
      <button
        type="button"
        class="h-7 w-7 rounded-full border text-xs font-medium"
        :class="styles[entry.status]"
        :data-step="index + 1"
        :data-catalog-stop="entry.playbackStep.kind === 'catalog' ? '' : undefined"
        :data-status="entry.status"
        :aria-current="entry.status === 'current' ? 'step' : undefined"
        :title="stepText(entry.playbackStep).title"
        @click="jumpTo(entry.position)"
      >
        {{ index + 1 }}
      </button>
    </li>
  </ol>
</template>

<script setup lang="ts">
import { useI18n } from '../i18n/i18n'
import type { StepStatus } from '../playback/playback'
import { usePlayback } from '../playback/usePlayback'
import { useStepText } from './stepText'

const { t } = useI18n()
const stepText = useStepText()
const { state, jumpTo } = usePlayback()

const styles: Record<StepStatus, string> = {
  done: 'border-teal-700 bg-teal-700 text-white',
  current: 'border-teal-700 bg-white text-teal-800 ring-2 ring-teal-600',
  upcoming: 'border-slate-300 bg-white text-slate-400 hover:bg-slate-100',
}
</script>
