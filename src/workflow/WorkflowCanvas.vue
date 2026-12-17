<template>
  <VueFlow class="h-full w-full" :nodes="nodes" fit-view-on-init>
    <template #node-process="{ id, data }">
      <ProcessNodeView :id="id" :data="data" />
    </template>
  </VueFlow>
</template>

<script setup lang="ts">
import { VueFlow, type Node } from '@vue-flow/core'
import '@vue-flow/core/dist/style.css'
import { computed } from 'vue'
import { usePlayback } from '../playback/usePlayback'
import ProcessNodeView from './ProcessNodeView.vue'
import { buildWorkflow, initialLayout, nodeStatuses, type ProcessNodeData } from './workflow'

const { scenario, state } = usePlayback()
const workflow = buildWorkflow(scenario)
const layout = initialLayout(scenario)

const statuses = computed(() => nodeStatuses(workflow, state.value))

const nodes = computed<Node<ProcessNodeData>[]>(() =>
  workflow.nodes.map((node) => ({
    id: node.id,
    type: node.kind,
    position: { ...layout[node.id]! },
    parentNode: node.parentId,
    data: { node, status: statuses.value[node.id]! },
    style: node.frame ? { width: `${node.frame.width}px`, height: `${node.frame.height}px` } : { width: '170px' },
  })),
)
</script>
