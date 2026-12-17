<template>
  <Panel position="bottom-left" class="flex overflow-hidden rounded-md border border-slate-300 bg-white shadow-sm">
    <button
      v-for="control in controls"
      :key="control.key"
      type="button"
      class="h-8 w-8 border-r border-slate-200 text-sm text-slate-700 last:border-r-0 hover:bg-slate-100"
      :aria-label="t(control.key)"
      :title="t(control.key)"
      @click="control.action()"
    >
      <span aria-hidden="true">{{ control.icon }}</span>
    </button>
  </Panel>
</template>

<script setup lang="ts">
import { Panel, useVueFlow } from '@vue-flow/core'
import { useI18n } from '../i18n/i18n'
import type { MessageKey } from '../i18n/dictionary'

const { t } = useI18n()
const { zoomIn, zoomOut, fitView } = useVueFlow()

const controls: { key: MessageKey; icon: string; action: () => unknown }[] = [
  { key: 'canvas.zoomIn', icon: '+', action: () => zoomIn() },
  { key: 'canvas.zoomOut', icon: '−', action: () => zoomOut() },
  { key: 'canvas.fit', icon: '⤢', action: () => fitView() },
]
</script>
