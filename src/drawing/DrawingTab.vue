<template>
  <div class="flex h-full min-h-0 gap-3 text-sm">
    <p v-if="!shown" class="text-slate-500" data-testid="drawing-empty">{{ t('drawing.empty') }}</p>
    <template v-else>
      <div class="relative min-h-0 min-w-0 flex-1 bg-slate-200 p-2">
        <DrawingSheet :revision="shown.revision" :findings="sheetFindings" :highlighted="highlighted" />
        <button
          v-if="!checking"
          type="button"
          class="absolute right-3 top-3 rounded-md border border-slate-300 bg-white px-2 py-0.5 text-xs font-medium text-slate-700 shadow-sm hover:bg-slate-100"
          data-testid="drawing-enlarge"
          @click="enlarged = true"
        >
          {{ t('drawing.enlarge') }}
        </button>
        <div
          v-if="checking"
          class="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white/70 backdrop-blur-[1px]"
          data-testid="drawing-check-loading"
        >
          <span class="size-10 animate-spin rounded-full border-4 border-slate-300 border-t-teal-600" aria-hidden="true" />
          <span class="font-medium text-slate-700">{{ t('drawing.checkRunning') }}</span>
        </div>
      </div>
      <aside class="flex w-64 shrink-0 flex-col gap-2 overflow-auto">
        <div v-if="state.drawings.length > 1" class="flex items-center gap-1" data-testid="revision-switch">
          <span class="mr-1 text-xs text-slate-500">{{ t('drawing.revision') }}</span>
          <button
            v-for="{ revision } in state.drawings"
            :key="revision.id"
            type="button"
            class="rounded-md px-2.5 py-0.5 font-medium"
            :class="revision.id === shown.revision.id ? 'bg-slate-800 text-white' : 'border border-slate-300 text-slate-600 hover:bg-slate-100'"
            :aria-pressed="revision.id === shown.revision.id ? 'true' : 'false'"
            :data-revision="revision.id"
            @click="revisionId = revision.id"
          >
            {{ revision.revision }}
          </button>
        </div>
        <p v-if="!checking" class="font-medium" :class="statusClass" data-testid="drawing-check-status">{{ statusText }}</p>
        <ol v-if="!checking" class="flex flex-col gap-2">
          <li
            v-for="{ finding, status } in result?.findings ?? []"
            :key="finding.id"
            class="cursor-pointer rounded-md border p-2"
            :class="finding.id === highlighted ? 'border-slate-800 ring-1 ring-slate-800' : 'border-slate-200'"
            data-testid="finding"
            @click="highlighted = finding.id === highlighted ? null : finding.id"
          >
            <div class="flex items-start gap-2">
              <span class="flex size-5 shrink-0 items-center justify-center rounded-full bg-red-600 text-xs font-bold text-white">
                {{ finding.number }}
              </span>
              <span class="font-medium">{{ text(finding.statement) }}</span>
            </div>
            <dl class="mt-1 grid grid-cols-[auto_1fr] gap-x-2 text-xs text-slate-600">
              <dt>{{ t('finding.measured') }}</dt>
              <dd class="font-medium text-slate-900">{{ text(finding.measured) }}</dd>
              <dt>{{ t('finding.required') }}</dt>
              <dd class="font-medium text-slate-900">{{ text(finding.required) }}</dd>
            </dl>
            <a
              :href="finding.source.url"
              target="_blank"
              rel="noopener noreferrer"
              class="mt-1 block text-xs text-teal-700 underline hover:text-teal-900"
              @click.stop
            >{{ text(finding.source.title) }}</a>
            <span
              class="mt-1 inline-block rounded px-1.5 py-0.5 text-xs"
              :class="status === 'confirmed' ? 'bg-slate-800 text-white' : 'border border-dashed border-slate-400 text-slate-600'"
              data-testid="finding-status"
            >
              {{ t(`finding.${status}`) }}
            </span>
          </li>
        </ol>
      </aside>
      <div
        v-if="enlarged"
        role="dialog"
        aria-modal="true"
        class="fixed inset-0 z-50 flex flex-col gap-3 bg-slate-900/80 p-6"
        data-testid="drawing-enlarged"
      >
        <button
          type="button"
          class="self-end rounded-md bg-white px-3 py-1 text-sm font-medium text-slate-800 hover:bg-slate-100"
          data-testid="drawing-close"
          @click="enlarged = false"
        >
          {{ t('drawing.close') }}
        </button>
        <div class="min-h-0 flex-1">
          <DrawingSheet :revision="shown.revision" :findings="sheetFindings" :highlighted="highlighted" />
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from '../i18n/i18n'
import { usePlayback } from '../playback/usePlayback'
import type { DrawingCheckStatus, FindingStatus } from '../playback/playback'
import type { DrawingCheckRun } from './drawingCheckRun'
import DrawingSheet from './DrawingSheet.vue'

const props = defineProps<{ run: DrawingCheckRun }>()
/** The revision shown; null shows the latest submitted. */
const revisionId = defineModel<string | null>('revisionId', { default: null })
/** The Finding whose marker and list entry stand out. */
const highlighted = defineModel<string | null>('highlighted', { default: null })

const { t, text } = useI18n()
const { state } = usePlayback()

const shown = computed(
  () => state.value.drawings.find((drawing) => drawing.revision.id === revisionId.value) ?? state.value.drawings.at(-1),
)
const checking = computed(() => shown.value !== undefined && props.run.running.value === shown.value.revision.id)

/**
 * The shown revision's Findings and check status: playback's derived state,
 * except on the step where its check runs, where the port's returned result
 * stands in until playback's next step records it.
 */
const result = computed(() => {
  const drawing = shown.value
  if (!drawing) return undefined
  const returned = props.run.returned.value
  if (drawing.check === 'running' && returned?.revisionId === drawing.revision.id) {
    return {
      check: (returned.findings.length > 0 ? 'failed' : 'passed') as DrawingCheckStatus,
      findings: returned.findings.map((finding) => ({ finding, status: 'proposed' as FindingStatus })),
    }
  }
  return { check: drawing.check, findings: drawing.findings }
})

const sheetFindings = computed(() => (checking.value ? [] : (result.value?.findings ?? [])))
const enlarged = ref(false)
const closeOnEscape = (event: KeyboardEvent) => {
  if (event.key === 'Escape') enlarged.value = false
}
onMounted(() => window.addEventListener('keydown', closeOnEscape))
onBeforeUnmount(() => window.removeEventListener('keydown', closeOnEscape))

const statusText = computed(() => {
  const current = result.value
  if (!current) return ''
  if (current.check === 'failed') {
    const confirmed = current.findings.every(({ status }) => status === 'confirmed')
    return `${current.findings.length} ${t(confirmed ? 'drawing.findingsConfirmed' : 'drawing.checkFailed')}`
  }
  return t(`drawing.check.${current.check}`)
})
const statusClass = computed(() => (result.value?.check === 'passed' ? 'text-teal-700' : 'text-slate-700'))
</script>
