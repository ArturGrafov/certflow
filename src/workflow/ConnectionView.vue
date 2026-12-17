<template>
  <g
    data-testid="workflow-connection"
    :data-connection-id="data.connection.id"
    :data-source="data.connection.source"
    :data-target="data.connection.target"
    :data-taken="data.taken"
    @dragover="onDragOver"
    @drop="onDrop"
  >
    <BaseEdge :id="id" :path="path[0]" :marker-end="markerEnd" :style="style" />
  </g>
  <EdgeLabelRenderer>
    <button
      type="button"
      class="nodrag nopan absolute flex h-5 w-5 items-center justify-center rounded-full border border-slate-300 bg-white text-xs leading-none text-slate-500 shadow-sm hover:border-teal-700 hover:text-teal-800"
      :style="{ transform: `translate(-50%, -50%) translate(${path[1]}px, ${path[2]}px)`, pointerEvents: 'all' }"
      data-testid="connection-add"
      :data-connection-id="data.connection.id"
      :aria-label="t('canvas.addNode')"
      :title="t('canvas.addNode')"
      @click="emit('add', data.connection.insertAt, $event)"
      @dragover="onDragOver"
      @drop="onDrop"
    >
      +
    </button>
  </EdgeLabelRenderer>
</template>

<script setup lang="ts">
import { BaseEdge, EdgeLabelRenderer, getSmoothStepPath, type Position } from '@vue-flow/core'
import { computed } from 'vue'
import type { InsertAt } from '../catalog/catalogNodes'
import { useI18n } from '../i18n/i18n'
import type { ConnectionData } from './workflow'

const props = defineProps<{
  id: string
  sourceX: number
  sourceY: number
  targetX: number
  targetY: number
  sourcePosition: Position
  targetPosition: Position
  markerEnd?: string
  data: ConnectionData
}>()

const emit = defineEmits<{ add: [at: InsertAt, event: MouseEvent]; drop: [at: InsertAt] }>()

// A Catalog Node type dragged from the catalog drawer can be dropped on the connection or its "+".
function onDragOver(event: DragEvent) {
  if (!props.data.dropTarget) return
  event.preventDefault()
  if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy'
}

function onDrop(event: DragEvent) {
  if (!props.data.dropTarget) return
  event.preventDefault()
  emit('drop', props.data.connection.insertAt)
}

const { t } = useI18n()

const path = computed(() => getSmoothStepPath({ ...props, borderRadius: 12 }))

const style = computed(() => ({
  stroke: props.data.taken ? (props.data.connection.loop ? '#b45309' : '#0f766e') : '#94a3b8',
  strokeWidth: props.data.taken ? 2.5 : 1.5,
  strokeDasharray: props.data.connection.loop ? '6 4' : undefined,
}))
</script>
