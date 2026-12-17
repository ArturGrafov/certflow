<template>
  <div
    class="flex h-full w-full items-center gap-2 rounded-md border px-2 text-xs transition-colors"
    :class="styles[data.status]"
    data-testid="workflow-node"
    data-kind="catalog"
    :data-node-id="id"
    :data-type="data.node.type"
    :data-status="data.status"
  >
    <span aria-hidden="true" class="shrink-0 font-semibold">{{ catalogType(data.node.type).icon }}</span>
    <span class="min-w-0 flex-1 truncate font-medium" data-testid="workflow-node-label">{{ label(data.node) }}</span>
    <button
      type="button"
      class="nodrag shrink-0 rounded px-1 text-sm leading-none text-slate-400 hover:bg-red-50 hover:text-red-700"
      :aria-label="t('canvas.deleteNode')"
      :title="t('canvas.deleteNode')"
      data-testid="catalog-node-delete"
      @click.stop="removeCatalogNode(id)"
    >
      ×
    </button>
    <template v-for="side in sides" :key="side">
      <Handle :id="`source-${side}`" type="source" :position="positions[side]" :connectable="false" class="opacity-0" />
      <Handle :id="`target-${side}`" type="target" :position="positions[side]" :connectable="false" class="opacity-0" />
    </template>
  </div>
</template>

<script setup lang="ts">
import { Handle, Position } from '@vue-flow/core'
import { useCatalogText } from '../catalog/catalogText'
import { catalogType } from '../catalog/nodeCatalog'
import { useI18n } from '../i18n/i18n'
import { usePlayback } from '../playback/usePlayback'
import type { CatalogNodeData, NodeStatus, Side } from './workflow'

defineProps<{ id: string; data: CatalogNodeData }>()

const { t } = useI18n()
const { label } = useCatalogText()
const { removeCatalogNode } = usePlayback()

const sides: Side[] = ['top', 'right', 'bottom', 'left']
const positions: Record<Side, Position> = {
  top: Position.Top,
  right: Position.Right,
  bottom: Position.Bottom,
  left: Position.Left,
}

const styles: Record<NodeStatus, string> = {
  done: 'border-indigo-700 bg-indigo-50 text-indigo-900 shadow-sm',
  active: 'border-indigo-700 bg-white text-indigo-900 shadow-md ring-2 ring-indigo-600',
  upcoming: 'border-dashed border-indigo-300 bg-white text-slate-500 shadow-sm',
}
</script>
