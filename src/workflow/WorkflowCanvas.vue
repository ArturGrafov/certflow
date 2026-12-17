<template>
  <div ref="frame" class="relative h-full w-full">
    <VueFlow
      class="h-full w-full"
      :nodes="nodes"
      :edges="edges"
      fit-view-on-init
      @node-drag-stop="onDragStop"
      @nodes-change="onNodesChange"
      @node-click="onNodeClick"
      @pane-click="selectedId = null"
    >
      <template #node-process="{ id, data }">
        <ProcessNodeView :id="id" :data="data" />
      </template>
      <template #node-catalog="{ id, data }">
        <CatalogNodeView :id="id" :data="data" />
      </template>
      <template #edge-connection="edge">
        <ConnectionView v-bind="edge" @add="openCatalog" @drop="dropDragged" />
      </template>
      <Background :gap="20" pattern-color="#cbd5e1" />
      <CanvasControls />
    </VueFlow>
    <NodeCatalogMenu
      v-if="pending"
      class="absolute z-10"
      :style="{ left: `${pending.left}px`, top: `${pending.top}px` }"
      @choose="insert"
      @close="pending = null"
    />
    <!-- The catalog drawer sits on the left of the canvas; the right is kept for the Catalog Node side panel. -->
    <div class="pointer-events-none absolute top-2 bottom-14 left-2 z-10 flex flex-col items-start gap-2">
      <button
        type="button"
        class="pointer-events-auto rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700 shadow-sm hover:bg-slate-100"
        :aria-expanded="drawerOpen"
        data-testid="catalog-drawer-toggle"
        @click="drawerOpen = !drawerOpen"
      >
        {{ drawerOpen ? '×' : '+' }} {{ t('catalog.drawer') }}
      </button>
      <CatalogDrawer v-if="drawerOpen" class="pointer-events-auto min-h-0" @drag-start="draggedType = $event" @drag-end="draggedType = null" />
    </div>
    <CatalogNodePanel v-if="selected" class="absolute bottom-2 right-2 top-2 z-10" :node="selected" @close="selectedId = null" />
  </div>
</template>

<script setup lang="ts">
import { Background } from '@vue-flow/background'
import { MarkerType, VueFlow, type Edge, type Node, type NodeChange, type NodeDragEvent, type NodeMouseEvent } from '@vue-flow/core'
import '@vue-flow/core/dist/style.css'
import { computed, ref, shallowRef } from 'vue'
import CatalogNodePanel from '../catalog/CatalogNodePanel.vue'
import type { InsertAt } from '../catalog/catalogNodes'
import type { CatalogNodeTypeId } from '../catalog/nodeCatalog'
import CatalogDrawer from '../catalog/CatalogDrawer.vue'
import NodeCatalogMenu from '../catalog/NodeCatalogMenu.vue'
import { useI18n } from '../i18n/i18n'
import { usePlayback } from '../playback/usePlayback'
import CanvasControls from './CanvasControls.vue'
import CatalogNodeView from './CatalogNodeView.vue'
import ConnectionView from './ConnectionView.vue'
import ProcessNodeView from './ProcessNodeView.vue'
import {
  buildWorkflow,
  connectionSides,
  nodeSize,
  nodeStatuses,
  takenConnections,
  type CatalogNodeData,
  type ConnectionData,
  type ProcessNodeData,
} from './workflow'

const { scenario, state, layout, moveNode, catalogNodes, addCatalogNode, removeCatalogNode } = usePlayback()
const workflow = computed(() => buildWorkflow(scenario, catalogNodes.value))

const statuses = computed(() => nodeStatuses(workflow.value, state.value))
const taken = computed(() => takenConnections(workflow.value, state.value))

const nodes = computed<Node<ProcessNodeData | CatalogNodeData>[]>(() =>
  workflow.value.nodes.map((node) => {
    const size = nodeSize(node)
    return {
      id: node.id,
      type: node.kind,
      position: { ...layout.value[node.id]! },
      parentNode: node.parentId,
      // A Process Node can be moved but never removed: the Certification Project depends on it.
      deletable: node.kind === 'catalog',
      data: node.kind === 'catalog' ? { node: node.node, status: statuses.value[node.id]! } : { node, status: statuses.value[node.id]! },
      style: { width: `${size.width}px`, height: `${size.height}px` },
    }
  }),
)

const edges = computed<Edge<ConnectionData>[]>(() =>
  workflow.value.connections.map((connection) => {
    const sides = connectionSides(workflow.value, layout.value, connection)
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
      data: { connection, taken: taken.value.has(connection.id), dropTarget: draggedType.value !== null },
    }
  }),
)

function onDragStop({ nodes: dragged }: NodeDragEvent) {
  for (const node of dragged) moveNode(node.id, node.position)
}

// Vue Flow's delete key (Backspace) on a selected Catalog Node.
function onNodesChange(changes: NodeChange[]) {
  for (const change of changes) if (change.type === 'remove') removeCatalogNode(change.id)
}

// The Node Catalog opened from a connection's "+", placed next to it.
const frame = ref<HTMLElement | null>(null)
const pending = shallowRef<{ at: InsertAt; left: number; top: number } | null>(null)

function openCatalog(at: InsertAt, event: MouseEvent) {
  const bounds = frame.value?.getBoundingClientRect()
  pending.value = { at, left: event.clientX - (bounds?.left ?? 0), top: event.clientY - (bounds?.top ?? 0) }
}

// The catalog drawer, an alternative to "+": drag a type onto a connection.
const { t } = useI18n()
const drawerOpen = ref(false)
const draggedType = ref<CatalogNodeTypeId | null>(null)

function dropDragged(at: InsertAt) {
  if (!draggedType.value) return
  addCatalogNode(draggedType.value, at)
  draggedType.value = null
}

// The selected Catalog Node, edited in the side panel; gone with the node (delete, Reset).
const selectedId = ref<string | null>(null)
const selected = computed(() => catalogNodes.value.find((node) => node.id === selectedId.value))

function onNodeClick({ node }: NodeMouseEvent) {
  selectedId.value = node.type === 'catalog' ? node.id : null
}

function insert(type: CatalogNodeTypeId) {
  if (!pending.value) return
  addCatalogNode(type, pending.value.at)
  pending.value = null
}
</script>
