<template>
  <table class="w-full text-left text-sm">
    <thead class="text-xs text-slate-500">
      <tr>
        <th class="py-1 pr-3 font-medium">{{ t('tasks.task') }}</th>
        <th class="py-1 pr-3 font-medium">{{ t('tasks.owner') }}</th>
        <th class="py-1 pr-3 font-medium">{{ t('tasks.phase') }}</th>
        <th class="py-1 font-medium">{{ t('tasks.status') }}</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="{ task, status } in state.tasks" :key="task.id" class="border-t border-slate-100" data-testid="task">
        <td class="py-1 pr-3">
          {{ text(task.title) }}
          <button
            v-if="task.findingId"
            type="button"
            class="block text-left text-xs text-red-700 underline decoration-dotted hover:text-red-900"
            data-testid="task-finding"
            @click="emit('selectFinding', task.findingId)"
          >
            {{ finding(task.findingId) }}
          </button>
        </td>
        <td class="py-1 pr-3 text-slate-600">{{ actor(task.owner) }}</td>
        <td class="py-1 pr-3 text-slate-600">{{ phase(task.phaseId) }}</td>
        <td class="py-1">
          <span class="rounded px-1.5 py-0.5 text-xs" :class="status === 'open' ? 'bg-amber-100 text-amber-900' : 'bg-slate-100 text-slate-500'">
            {{ t(`tasks.${status}`) }}
          </span>
        </td>
      </tr>
    </tbody>
  </table>
</template>

<script setup lang="ts">
import { useI18n } from '../i18n/i18n'
import { usePlayback } from '../playback/usePlayback'
import { useScenarioText } from './scenarioText'

const emit = defineEmits<{ selectFinding: [findingId: string] }>()

const { t, text } = useI18n()
const { state } = usePlayback()
const { actor, finding, phase } = useScenarioText()
</script>
