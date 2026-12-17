<template>
  <div
    class="h-full w-full rounded-md border px-3 py-2 text-sm transition-colors"
    :class="[data.node.frame ? frameStyles[data.status] : styles[data.status]]"
    data-testid="workflow-node"
    :data-node-id="id"
    :data-status="data.status"
  >
    <span class="font-medium" data-testid="workflow-node-label">{{ text(data.node.name) }}</span>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from '../i18n/i18n'
import type { NodeStatus, ProcessNodeData } from './workflow'

defineProps<{ id: string; data: ProcessNodeData }>()

const { text } = useI18n()

const styles: Record<NodeStatus, string> = {
  done: 'border-teal-700 bg-teal-50 text-teal-900 shadow-sm',
  active: 'border-teal-700 bg-white text-teal-900 shadow-md ring-2 ring-teal-600',
  upcoming: 'border-slate-300 bg-white text-slate-400 shadow-sm',
}

const frameStyles: Record<NodeStatus, string> = {
  done: 'border-dashed border-teal-700 bg-teal-50/40 text-teal-900',
  active: 'border-dashed border-teal-700 bg-teal-50/40 text-teal-900 ring-2 ring-teal-600/40',
  upcoming: 'border-dashed border-slate-300 bg-slate-50/60 text-slate-400',
}
</script>
