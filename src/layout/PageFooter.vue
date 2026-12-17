<template>
  <footer class="border-t border-slate-200 bg-white px-6 py-2 text-xs text-slate-500">
    {{ t('footer.disclaimer') }}
    {{ t('footer.sourceIntro') }}
    <a :href="sources.sprinklerConcept" target="_blank" rel="noopener" class="underline hover:text-slate-700">
      {{ t('footer.sourceTitle') }}</a
    >.
  </footer>
</template>

<script setup lang="ts">
import { useI18n } from '../i18n/i18n'
import { sources } from '../sources/sources'

const { t } = useI18n()
</script>
