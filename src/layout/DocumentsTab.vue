<template>
  <p v-if="state.documents.length === 0" class="text-sm text-slate-500" data-testid="documents-empty">{{ t('documents.empty') }}</p>
  <div v-else class="flex flex-col gap-3">
    <ul class="text-sm">
      <li
        v-for="{ document, date: issued } in state.documents"
        :key="document.id"
        class="flex items-baseline gap-3 border-t border-slate-100 py-1"
        data-testid="document"
      >
        <span class="font-medium">{{ text(document.title) }}</span>
        <span class="text-xs text-slate-500">· {{ date(issued) }} · {{ document.reference }}</span>
        <button
          type="button"
          class="ml-auto rounded-md px-2 py-0.5 text-xs font-medium text-teal-700 hover:bg-teal-50"
          :aria-pressed="document.id === shown?.document.id ? 'true' : 'false'"
          data-testid="document-open"
          :data-document="document.id"
          @click="openId = document.id"
        >
          {{ t('documents.open') }}
        </button>
      </li>
    </ul>
    <article v-if="shown" class="relative rounded border border-slate-300 bg-white p-5 shadow-sm" data-testid="document-preview">
      <div class="flex items-start justify-between gap-3">
        <span class="rounded bg-amber-50 px-1.5 py-0.5 text-xs text-amber-800">{{ t('documents.illustrative') }}</span>
        <button type="button" class="text-xs text-slate-500 hover:text-slate-800" data-testid="document-close" @click="openId = null">
          {{ t('documents.close') }}
        </button>
      </div>
      <h3 class="mt-3 text-lg font-semibold tracking-tight">{{ text(shown.document.title) }}</h3>
      <dl class="mt-3 grid grid-cols-[max-content_1fr] gap-x-4 gap-y-1 text-sm">
        <template v-for="row in rows" :key="row.label">
          <dt class="text-slate-500">{{ row.label }}</dt>
          <dd>{{ row.value }}</dd>
        </template>
      </dl>
      <p v-for="(paragraph, index) in shown.document.body" :key="index" class="mt-3 text-sm leading-relaxed">{{ text(paragraph) }}</p>
    </article>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from '../i18n/i18n'
import { usePlayback } from '../playback/usePlayback'
import { useScenarioText } from './scenarioText'

const { t, text, date } = useI18n()
const { scenario, state } = usePlayback()
const { actor } = useScenarioText()

const openId = ref<string | null>(null)
/** The previewed document, while it is still produced at the current step. */
const shown = computed(() => state.value.documents.find(({ document }) => document.id === openId.value))

const rows = computed(() => {
  if (!shown.value) return []
  const { document, date: issued } = shown.value
  return [
    { label: t('documents.reference'), value: document.reference },
    { label: t('documents.date'), value: date(issued) },
    { label: t('documents.issuedBy'), value: actor(document.issuedBy) },
    { label: t('documents.addressee'), value: actor(document.addressee) },
    { label: t('documents.product'), value: scenario.product },
    ...(document.basis ? [{ label: t('documents.basis'), value: text(document.basis) }] : []),
    ...(document.validityYears ? [{ label: t('documents.validity'), value: `${document.validityYears} ${t('documents.years')}` }] : []),
  ]
})
</script>
