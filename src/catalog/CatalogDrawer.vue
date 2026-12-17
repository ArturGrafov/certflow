<template>
  <aside
    class="flex max-h-full w-64 flex-col rounded-lg border border-slate-200 bg-white p-2 shadow-lg"
    :aria-label="t('catalog.drawer')"
    data-testid="catalog-drawer"
  >
    <p class="px-1 pb-1 text-xs text-slate-500">{{ t('catalog.drawerHint') }}</p>
    <ul class="min-h-0 overflow-auto">
      <li
        v-for="type in nodeCatalog"
        :key="type.id"
        class="flex cursor-grab items-start gap-2 rounded-md px-2 py-1.5 hover:bg-slate-100 active:cursor-grabbing"
        draggable="true"
        data-testid="drawer-type"
        :data-type="type.id"
        :title="text(type.description)"
        @dragstart="onDragStart(type.id, $event)"
        @dragend="emit('dragEnd')"
      >
        <span class="w-6 shrink-0 text-center font-semibold text-indigo-700" data-testid="catalog-type-icon">{{ type.icon }}</span>
        <span class="text-sm font-medium" data-testid="catalog-type-name">{{ text(type.name) }}</span>
      </li>
    </ul>
  </aside>
</template>

<script setup lang="ts">
import { useI18n } from '../i18n/i18n'
import { nodeCatalog, type CatalogNodeTypeId } from './nodeCatalog'

const emit = defineEmits<{ dragStart: [type: CatalogNodeTypeId]; dragEnd: [] }>()

const { t, text } = useI18n()

function onDragStart(type: CatalogNodeTypeId, event: DragEvent) {
  // Browsers only start a drag that carries data; the type itself travels through the canvas.
  event.dataTransfer?.setData('text/plain', type)
  if (event.dataTransfer) event.dataTransfer.effectAllowed = 'copy'
  emit('dragStart', type)
}
</script>
