<template>
  <aside
    class="flex w-64 flex-col gap-3 overflow-auto rounded-lg border border-slate-200 bg-white p-3 shadow-lg"
    :aria-label="t('nodePanel.title')"
    data-testid="node-panel"
    :data-node-id="node.id"
    @keydown.escape="emit('close')"
  >
    <div class="flex items-center justify-between">
      <h3 class="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
        <span aria-hidden="true" class="text-indigo-700">{{ type.icon }}</span>
        {{ text(type.name) }}
      </h3>
      <button type="button" class="rounded px-1.5 text-sm text-slate-500 hover:bg-slate-100" :aria-label="t('nodePanel.close')" data-testid="node-panel-close" @click="emit('close')">
        ×
      </button>
    </div>
    <label class="flex flex-col gap-1 text-xs" data-testid="node-panel-input">
      <span class="font-medium text-slate-600" data-testid="node-panel-input-label">{{ t('nodePanel.label') }}</span>
      <input
        class="rounded border border-slate-300 px-2 py-1 text-sm text-slate-900"
        :value="label(node)"
        @input="updateCatalogNode(node.id, { label: valueOf($event) })"
      />
    </label>
    <label v-for="field in type.fields" :key="field.id" class="flex flex-col gap-1 text-xs" data-testid="node-panel-input" :data-field-id="field.id">
      <span class="font-medium text-slate-600" data-testid="node-panel-input-label">{{ text(field.label) }}</span>
      <input
        class="rounded border border-slate-300 px-2 py-1 text-sm text-slate-900"
        :value="fieldValue(node, field)"
        @input="updateCatalogNode(node.id, { values: { [field.id]: valueOf($event) } })"
      />
    </label>
    <p class="text-xs text-slate-500">{{ t('nodePanel.simulated') }}</p>
  </aside>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '../i18n/i18n'
import { usePlayback } from '../playback/usePlayback'
import type { CatalogNode } from './catalogNodes'
import { useCatalogText } from './catalogText'
import { catalogType } from './nodeCatalog'

const props = defineProps<{ node: CatalogNode }>()
const emit = defineEmits<{ close: [] }>()

const { t, text } = useI18n()
const { label, fieldValue } = useCatalogText()
const { updateCatalogNode } = usePlayback()
const type = computed(() => catalogType(props.node.type))

const valueOf = (event: Event) => (event.target as HTMLInputElement).value
</script>
