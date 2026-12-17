<template>
  <div class="absolute inset-0 z-10 flex items-center justify-center bg-slate-900/40 p-6" data-testid="landing">
    <div class="max-w-2xl rounded-lg bg-white p-8 shadow-xl">
      <h1 class="text-3xl font-semibold tracking-tight text-slate-900">CertFlow</h1>
      <p class="mt-1 text-sm font-medium text-teal-700">{{ t('landing.lead') }}</p>
      <p class="mt-4 text-slate-700">{{ t('landing.problem') }}</p>
      <h2 class="mt-6 text-sm font-semibold uppercase tracking-wide text-slate-500">
        {{ t('landing.changesHeading') }}
      </h2>
      <ul class="mt-2 list-disc space-y-1 pl-5 text-slate-800">
        <li>{{ t('landing.change1') }}</li>
        <li>{{ t('landing.change2') }}</li>
        <li>{{ t('landing.change3') }}</li>
      </ul>
      <button
        type="button"
        class="mt-8 rounded-md bg-teal-700 px-5 py-2.5 font-medium text-white hover:bg-teal-800"
        data-testid="start-demo"
        @click="emit('start')"
      >
        {{ t('landing.start') }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from '../i18n/i18n'

const emit = defineEmits<{ start: [] }>()
const { t } = useI18n()
</script>
