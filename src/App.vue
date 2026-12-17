<template>
  <div class="flex h-screen flex-col bg-slate-50 text-slate-900">
    <header class="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-3">
      <span class="text-lg font-semibold tracking-tight">CertFlow</span>
      <LanguageToggle />
    </header>
    <main class="relative grid min-h-0 flex-1 grid-rows-[3fr_2fr] gap-3 p-3">
      <LandingOverlay v-if="!started" @start="started = true" />
      <template v-else>
        <section class="rounded-lg border border-slate-200 bg-white p-3" data-testid="canvas-area">
          <h2 class="text-sm font-semibold text-slate-500">{{ t('area.canvas') }}</h2>
        </section>
        <div class="grid min-h-0 grid-cols-2 gap-3">
          <section class="rounded-lg border border-slate-200 bg-white p-3" data-testid="narration-panel">
            <h2 class="text-sm font-semibold text-slate-500">{{ t('area.narration') }}</h2>
          </section>
          <section class="rounded-lg border border-slate-200 bg-white p-3" data-testid="project-panel">
            <h2 class="text-sm font-semibold text-slate-500">{{ t('area.project') }}</h2>
          </section>
        </div>
      </template>
    </main>
    <PageFooter />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { provideI18n } from './i18n/i18n'
import LandingOverlay from './layout/LandingOverlay.vue'
import LanguageToggle from './layout/LanguageToggle.vue'
import PageFooter from './layout/PageFooter.vue'

const { t } = provideI18n()
const started = ref(false)
</script>
