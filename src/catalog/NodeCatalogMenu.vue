<template>
  <div
    class="w-72 rounded-lg border border-slate-200 bg-white p-2 shadow-lg"
    role="dialog"
    :aria-label="t('catalog.title')"
    data-testid="catalog-menu"
    @keydown.escape="emit('close')"
  >
    <div class="flex items-center justify-between px-1 pb-1">
      <h3 class="text-xs font-semibold uppercase tracking-wide text-slate-500">{{ t('catalog.title') }}</h3>
      <button type="button" class="rounded px-1.5 text-sm text-slate-500 hover:bg-slate-100" :aria-label="t('catalog.close')" data-testid="catalog-close" @click="emit('close')">
        ×
      </button>
    </div>
    <ul class="max-h-72 overflow-auto">
      <li v-for="type in nodeCatalog" :key="type.id">
        <button
          type="button"
          class="flex w-full items-start gap-2 rounded-md px-2 py-1.5 text-left hover:bg-slate-100"
          data-testid="catalog-type"
          :data-type="type.id"
          @click="emit('choose', type.id)"
        >
          <span class="w-6 shrink-0 text-center font-semibold text-indigo-700" data-testid="catalog-type-icon">{{ type.icon }}</span>
          <span class="min-w-0">
            <span class="block text-sm font-medium" data-testid="catalog-type-name">{{ text(type.name) }}</span>
            <span class="block text-xs text-slate-500" data-testid="catalog-type-description">{{ text(type.description) }}</span>
          </span>
        </button>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from '../i18n/i18n'
import { nodeCatalog, type CatalogNodeTypeId } from './nodeCatalog'

const emit = defineEmits<{ choose: [type: CatalogNodeTypeId]; close: [] }>()

const { t, text } = useI18n()
</script>
