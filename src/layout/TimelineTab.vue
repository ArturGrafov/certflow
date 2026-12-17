<template>
  <ol class="text-sm">
    <li
      v-for="{ playbackStep, skipped } in state.timeline"
      :key="playbackStep.key"
      class="flex items-baseline gap-3 border-t border-slate-100 py-1"
      :class="skipped ? 'text-slate-400' : ''"
      data-testid="timeline-entry"
    >
      <span data-testid="timeline-step" class="flex flex-1 flex-wrap items-baseline gap-x-3">
        <span class="w-24 shrink-0 tabular-nums text-slate-500">{{ date(playbackStep.step.date) }}</span>
        <span class="font-medium">{{ text(playbackStep.step.title) }}</span>
        <span class="text-xs text-slate-500">{{ actor(playbackStep.step.actor) }}</span>
      </span>
      <span v-if="skipped" class="rounded bg-slate-100 px-1.5 py-0.5 text-xs" data-testid="timeline-skipped">
        {{ t('timeline.skipped') }}
      </span>
    </li>
  </ol>
</template>

<script setup lang="ts">
import { useI18n } from '../i18n/i18n'
import { usePlayback } from '../playback/usePlayback'
import { useScenarioText } from './scenarioText'

const { t, text, date } = useI18n()
const { state } = usePlayback()
const { actor } = useScenarioText()
</script>
