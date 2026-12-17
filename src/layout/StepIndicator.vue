<template>
  <ol class="flex flex-wrap items-center gap-1" data-testid="step-indicator" :aria-label="t('narration.steps')">
    <li v-for="entry in state.steps" :key="entry.playbackStep.key">
      <button
        type="button"
        class="rounded-full border text-xs font-medium"
        :class="[styles[entry.status], entry.number === undefined ? 'h-6 w-6' : 'h-7 w-7']"
        :data-step="entry.number"
        :data-catalog-stop="entry.playbackStep.kind === 'catalog' ? '' : undefined"
        :data-status="entry.status"
        :aria-current="entry.status === 'current' ? 'step' : undefined"
        :title="stepText(entry.playbackStep).title"
        @click="jumpTo(entry.position)"
      >
        {{ entry.playbackStep.kind === 'catalog' ? catalogType(entry.playbackStep.node.type).icon : entry.number }}
      </button>
    </li>
  </ol>
</template>

<script setup lang="ts">
import { catalogType } from '../catalog/nodeCatalog'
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
