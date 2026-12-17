<template>
  <section class="flex min-h-0 flex-col gap-2 rounded-lg border border-slate-200 bg-white p-3" data-testid="project-panel">
    <div class="flex items-center gap-4">
      <h2 class="text-sm font-semibold text-slate-500">{{ t('area.project') }}</h2>
      <div role="tablist" class="flex gap-1 text-sm">
        <button
          v-for="option in tabs"
          :key="option"
          type="button"
          role="tab"
          class="rounded-md px-3 py-1 font-medium"
          :class="option === tab ? 'bg-slate-800 text-white' : 'text-slate-600 hover:bg-slate-100'"
          :aria-selected="option === tab ? 'true' : 'false'"
          :data-testid="`tab-${option}`"
          @click="tab = option"
        >
          {{ t(`tab.${option}`) }}
        </button>
      </div>
    </div>
    <div class="min-h-0 flex-1 overflow-auto">
      <TasksTab v-if="tab === 'tasks'" @select-finding="showFinding" />
      <TimelineTab v-else-if="tab === 'timeline'" />
      <DrawingTab
        v-else-if="tab === 'drawing'"
        v-model:revision-id="shownRevisionId"
        v-model:highlighted="highlightedFinding"
        :run="run"
      />
      <DocumentsTab v-else-if="tab === 'documents'" />
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import DrawingTab from '../drawing/DrawingTab.vue'
import { checkedRevision, useDrawingCheckRun } from '../drawing/drawingCheckRun'
import { useI18n } from '../i18n/i18n'
import { usePlayback } from '../playback/usePlayback'
import DocumentsTab from './DocumentsTab.vue'
import TasksTab from './TasksTab.vue'
import TimelineTab from './TimelineTab.vue'

const tabs = ['tasks', 'timeline', 'drawing', 'documents'] as const
type Tab = (typeof tabs)[number]

const { t } = useI18n()
const tab = ref<Tab>('tasks')
const { state } = usePlayback()
const run = useDrawingCheckRun()

// Which revision the Drawing tab shows (null: the latest) and which Finding stands out there.
const shownRevisionId = ref<string | null>(null)
const highlightedFinding = ref<string | null>(null)
watch(
  () => state.value.drawings.length,
  () => {
    shownRevisionId.value = null
    highlightedFinding.value = null
  },
)

/** Shows a Finding's marker, highlighted on the revision it was found in. */
function showFinding(findingId: string) {
  const revision = state.value.drawings.find((drawing) => drawing.revision.findings.some((finding) => finding.id === findingId))
  shownRevisionId.value = revision?.revision.id ?? null
  highlightedFinding.value = findingId
  tab.value = 'drawing'
}

// A running Drawing Check is the visual focus: bring its drawing to the front.
// Keyed on the step, so a recomputed sequence (Catalog Nodes added or removed) does not count as arriving.
watch(
  () => state.value.current.key,
  () => {
    if (checkedRevision(state.value.current)) tab.value = 'drawing'
  },
  { immediate: true },
)
</script>
