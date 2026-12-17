<template>
  <div
    class="h-full w-full rounded-md border px-3 py-2 text-sm"
    :class="data.frame ? 'border-dashed border-slate-300 bg-slate-50/60' : 'border-slate-300 bg-white shadow-sm'"
    data-testid="workflow-node"
    :data-node-id="id"
  >
    <span class="font-medium" data-testid="workflow-node-label">{{ text(data.name) }}</span>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from '../i18n/i18n'
import type { ProcessNode } from './workflow'

defineProps<{ id: string; data: ProcessNode }>()

const { text } = useI18n()
</script>
