<template>
  <g
    data-testid="workflow-connection"
    :data-connection-id="data.connection.id"
    :data-source="data.connection.source"
    :data-target="data.connection.target"
    :data-taken="data.taken"
  >
    <BaseEdge :id="id" :path="path[0]" :marker-end="markerEnd" :style="style" />
  </g>
</template>

<script setup lang="ts">
import { BaseEdge, getSmoothStepPath, type Position } from '@vue-flow/core'
import { computed } from 'vue'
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

const path = computed(() => getSmoothStepPath({ ...props, borderRadius: 12 }))

const style = computed(() => ({
  stroke: props.data.taken ? (props.data.connection.loop ? '#b45309' : '#0f766e') : '#94a3b8',
  strokeWidth: props.data.taken ? 2.5 : 1.5,
  strokeDasharray: props.data.connection.loop ? '6 4' : undefined,
}))
</script>
