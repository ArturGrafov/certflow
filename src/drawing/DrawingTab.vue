<template>
  <div class="flex h-full min-h-0 gap-3 text-sm">
    <p v-if="!shown" class="text-slate-500" data-testid="drawing-empty">{{ t('drawing.empty') }}</p>
    <template v-else>
      <div class="min-w-0 flex-1 overflow-auto bg-slate-200 p-3">
        <DrawingSheet :revision="shown.revision" />
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '../i18n/i18n'
import { usePlayback } from '../playback/usePlayback'
import DrawingSheet from './DrawingSheet.vue'

const { t } = useI18n()
const { state } = usePlayback()

const shown = computed(() => state.value.drawings.at(-1))
</script>
