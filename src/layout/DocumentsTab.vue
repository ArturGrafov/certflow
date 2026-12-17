<template>
  <p v-if="state.documents.length === 0" class="text-sm text-slate-500" data-testid="documents-empty">{{ t('documents.empty') }}</p>
  <ul v-else class="text-sm">
    <li
      v-for="{ document, date: issued } in state.documents"
      :key="document.id"
      class="flex items-baseline gap-3 border-t border-slate-100 py-1"
      data-testid="document"
    >
      <span class="font-medium">{{ text(document.title) }}</span>
      <span class="text-xs text-slate-500">· {{ date(issued) }} · {{ document.reference }}</span>
    </li>
  </ul>
</template>

<script setup lang="ts">
import { useI18n } from '../i18n/i18n'
import { usePlayback } from '../playback/usePlayback'

const { t, text, date } = useI18n()
const { state } = usePlayback()
</script>
