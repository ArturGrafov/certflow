<template>
  <VueFlow class="h-full w-full" :nodes="nodes" :edges="edges" fit-view-on-init @node-drag-stop="onDragStop">
    <template #node-process="{ id, data }">
      <ProcessNodeView :id="id" :data="data" />
    </template>
    <template #edge-connection="edge">
      <ConnectionView v-bind="edge" />
    </template>
    <Background :gap="20" pattern-color="#cbd5e1" />
    <CanvasControls />
  </VueFlow>
</template>

<script setup lang="ts">
import { Background } from '@vue-flow/background'
import { MarkerType, VueFlow, type Edge, type Node, type NodeDragEvent } from '@vue-flow/core'
import '@vue-flow/core/dist/style.css'
import { computed } from 'vue'
import { usePlayback } from '../playback/usePlayback'
import CanvasControls from './CanvasControls.vue'
import ConnectionView from './ConnectionView.vue'
import ProcessNodeView from './ProcessNodeView.vue'
import {
  buildWorkflow,
  connectionSides,
  nodeStatuses,
  processNodeSize,
  takenConnections,
  type ConnectionData,
  type ProcessNodeData,
} from './workflow'

const { scenario, state, layout, moveNode } = usePlayback()
const workflow = buildWorkflow(scenario)

const statuses = computed(() => nodeStatuses(workflow, state.value))
const taken = computed(() => takenConnections(workflow, state.value))

const nodes = computed<Node<ProcessNodeData>[]>(() =>
  workflow.nodes.map((node) => {
    const size = node.frame ?? processNodeSize
    return {
      id: node.id,
      type: node.kind,
      position: { ...layout.value[node.id]! },
      parentNode: node.parentId,
      // A Process Node can be moved but never removed: the Certification Project depends on it.
      deletable: false,
      data: { node, status: statuses.value[node.id]! },
      style: { width: `${size.width}px`, height: `${size.height}px` },
    }
  }),
)

const edges = computed<Edge<ConnectionData>[]>(() =>
  workflow.connections.map((connection) => {
    const sides = connectionSides(workflow, layout.value, connection)
    return {
      id: connection.id,
      type: 'connection',
      source: connection.source,
      target: connection.target,
      sourceHandle: `source-${sides.source}`,
      targetHandle: `target-${sides.target}`,
      markerEnd: MarkerType.ArrowClosed,
      // Above the frame of the subflow's Phase, which would otherwise cover the connections inside it.
      zIndex: 1,
      deletable: false,
      data: { connection, taken: taken.value.has(connection.id) },
    }
  }),
)

function onDragStop({ nodes: dragged }: NodeDragEvent) {
  for (const node of dragged) moveNode(node.id, node.position)
}
</script>
