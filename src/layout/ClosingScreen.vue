<template>
  <section class="flex min-h-0 flex-col gap-4 overflow-auto rounded-lg border border-slate-200 bg-white p-6" data-testid="closing-screen">
    <h2 class="text-2xl font-semibold tracking-tight">{{ t('closing.title') }}</h2>
    <div class="flex gap-2">
      <button type="button" class="rounded-md bg-teal-700 px-4 py-1.5 text-sm font-medium text-white hover:bg-teal-800" data-testid="back-to-app" @click="returnFromEnd()">
        {{ t('closing.backToApp') }}
      </button>
      <button
        type="button"
        class="rounded-md border border-slate-300 bg-white px-4 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
        data-testid="restart-demo"
        @click="reset()"
      >
        {{ t('closing.restart') }}
      </button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { useI18n } from '../i18n/i18n'
import { usePlayback } from '../playback/usePlayback'

const { t } = useI18n()
const { returnFromEnd, reset } = usePlayback()
</script>
