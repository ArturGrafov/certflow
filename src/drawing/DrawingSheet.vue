<template>
  <!-- Grayscale only: red belongs to Finding markers, which are drawn last. -->
  <svg
    viewBox="0 0 420 297"
    class="h-full w-full drop-shadow-md"
    font-family="ui-sans-serif, system-ui, sans-serif"
    role="img"
    :aria-label="`${scenario.product} ${revision.drawingNumber} ${t('drawing.revision')} ${revision.revision}`"
    data-testid="drawing-sheet"
  >
    <rect x="0" y="0" width="420" height="297" fill="#ffffff" />
    <rect x="10" y="10" width="400" height="277" fill="#ffffff" stroke="#222222" stroke-width="0.8" />

    <!-- Elevation: storage levels, uprights and in-rack sprinklers on their branch lines. -->
    <text x="30" y="24" font-size="5" font-weight="600" fill="#222222">{{ t('drawing.elevation') }}, {{ t('drawing.scaleCaption') }} {{ revision.scale }}</text>
    <g stroke="#222222" fill="none">
      <line :x1="rackX0 - 8" :y1="floorY" :x2="rackX1 + 8" :y2="floorY" stroke-width="0.8" />
      <line v-for="y in beamYs" :key="`beam-${y}`" :x1="rackX0" :y1="y" :x2="rackX1" :y2="y" stroke-width="0.6" />
      <template v-for="x in uprightXs" :key="`upright-${x}`">
        <line :x1="x" :y1="topY" :x2="x" :y2="floorY" stroke-width="1" />
      </template>
    </g>
    <g v-for="y in sprinklerLineYs" :key="`line-${y}`">
      <line :x1="rackX0" :y1="y" :x2="rackX1" :y2="y" stroke="#555555" stroke-width="0.5" />
      <g v-for="x in sprinklerXs" :key="`sprinkler-${y}-${x}`">
        <line :x1="x" :y1="y" :x2="x" :y2="y + 2" stroke="#222222" stroke-width="0.5" />
        <circle :cx="x" :cy="y + 3" r="1" fill="#222222" />
      </g>
    </g>
    <!-- Dimensions: sprinkler spacing and level spacing. -->
    <g stroke="#555555" stroke-width="0.3" fill="none">
      <line :x1="rackX0" :y1="spacingDimY" :x2="rackX0 + spacingMm" :y2="spacingDimY" />
      <line :x1="rackX0" :y1="spacingDimY - 2" :x2="rackX0" :y2="spacingDimY + 2" />
      <line :x1="rackX0 + spacingMm" :y1="spacingDimY - 2" :x2="rackX0 + spacingMm" :y2="spacingDimY + 2" />
      <line :x1="levelDimX" :y1="floorY" :x2="levelDimX" :y2="topY" />
      <line v-for="y in [floorY, ...beamYs]" :key="`tick-${y}`" :x1="levelDimX - 2" :y1="y" :x2="levelDimX + 2" :y2="y" />
    </g>
    <text :x="rackX0 + spacingMm / 2" :y="spacingDimY - 1.5" font-size="3.5" text-anchor="middle" fill="#222222">
      {{ metres(design.sprinklerSpacingM, 2) }}
    </text>
    <text
      v-for="(y, index) in [floorY, ...beamYs.slice(0, -1)]"
      :key="`level-${y}`"
      :x="levelDimX + 3"
      :y="y - levelMm / 2 + 1.2"
      font-size="3.5"
      fill="#222222"
      :data-level="index"
    >
      {{ metres(design.levelSpacingM, 1) }}
    </text>

    <!-- Plan: the double rack's two rows, the longitudinal aisle between them, a cross aisle, and its branch lines. -->
    <text x="30" y="188" font-size="5" font-weight="600" fill="#222222">{{ t('drawing.plan') }}, {{ t('drawing.scaleCaption') }} {{ revision.scale }}</text>
    <g fill="#f2f2f2" stroke="#222222" stroke-width="0.6">
      <template v-for="[x0, x1] in sections" :key="`section-${x0}`">
        <rect :x="x0" :y="planRow1Y" :width="x1 - x0" :height="rowDepth" />
        <rect :x="x0" :y="planRow2Y" :width="x1 - x0" :height="rowDepth" />
      </template>
    </g>
    <g v-for="(y, index) in branchLineYs" :key="`branch-${y}`">
      <line :x1="rackX0 - 6" :y1="y" :x2="rackX1" :y2="y" stroke="#555555" stroke-width="0.6" stroke-dasharray="3 1" />
      <circle v-for="x in sprinklerXs" :key="`plan-sprinkler-${y}-${x}`" :cx="x" :cy="y" r="0.9" fill="#222222" />
      <text :x="rackX0 - 8" :y="y + 1.2" font-size="3" text-anchor="end" fill="#555555">{{ t('drawing.branchLine') }} {{ index + 1 }}</text>
    </g>

    <!-- Design notes: the values the views do not dimension, then the ones they do. -->
    <g data-testid="drawing-notes">
      <rect x="260" y="22" width="140" :height="12 + noteRows.length * 7" fill="#ffffff" stroke="#222222" stroke-width="0.6" />
      <text x="263" y="29" font-size="4" font-weight="600" fill="#222222">{{ t('drawing.notes') }}</text>
      <g v-for="(row, index) in noteRows" :key="row.label" font-size="3.2">
        <text x="263" :y="37 + index * 7" fill="#555555">{{ row.label }}</text>
        <text x="397" :y="37 + index * 7" text-anchor="end" fill="#222222">{{ row.value }}</text>
      </g>
    </g>

    <!-- Title block. -->
    <g data-testid="drawing-title-block">
      <rect x="260" y="222" width="140" height="58" fill="#ffffff" stroke="#222222" stroke-width="0.6" />
      <g stroke="#888888" stroke-width="0.3">
        <line x1="260" y1="234" x2="400" y2="234" />
        <line x1="260" y1="246" x2="400" y2="246" />
        <line x1="260" y1="258" x2="400" y2="258" />
        <line x1="260" y1="270" x2="400" y2="270" />
        <line x1="330" y1="222" x2="330" y2="234" />
        <line x1="330" y1="258" x2="330" y2="280" />
        <line x1="365" y1="258" x2="365" y2="270" />
      </g>
      <g font-size="2.4" fill="#555555">
        <text x="262" y="226">{{ t('drawing.customer') }}</text>
        <text x="332" y="226">{{ t('drawing.planner') }}</text>
        <text x="262" y="238">{{ t('drawing.product') }}</text>
        <text x="262" y="250">{{ t('drawing.content') }}</text>
        <text x="262" y="262">{{ t('drawing.number') }}</text>
        <text x="332" y="262">{{ t('drawing.revision') }}</text>
        <text x="367" y="262">{{ t('drawing.date') }}</text>
        <text x="262" y="274">{{ t('drawing.scale') }}</text>
        <text x="332" y="274">{{ t('drawing.format') }}</text>
      </g>
      <g font-size="3.4" fill="#222222">
        <text x="262" y="231.5">{{ scenario.actors.customer.organisation }}</text>
        <text x="332" y="231.5">{{ scenario.actors.planner.organisation }}</text>
        <text x="262" y="243.5" font-weight="600">{{ scenario.product }}</text>
        <text x="262" y="255.5">{{ text(revision.title) }}</text>
        <text x="262" y="267.5">{{ revision.drawingNumber }}</text>
        <text x="332" y="267.5" font-weight="600" data-testid="drawing-revision">{{ revision.revision }}</text>
        <text x="367" y="267.5">{{ date(revision.date) }}</text>
        <text x="262" y="278.5">{{ revision.scale }}</text>
        <text x="332" y="278.5">{{ revision.format }}</text>
      </g>
    </g>

    <!-- Finding markers: the only colour on the sheet. -->
    <g
      v-for="{ finding } in findings"
      :key="finding.id"
      data-testid="finding-marker"
      :data-finding="finding.id"
      :data-highlighted="finding.id === highlighted ? 'true' : 'false'"
    >
      <circle :cx="finding.at.x" :cy="finding.at.y" r="5" fill="#dc2626" fill-opacity="0.9" />
      <circle
        v-if="finding.id === highlighted"
        :cx="finding.at.x"
        :cy="finding.at.y"
        r="8"
        fill="none"
        stroke="#dc2626"
        stroke-width="1.2"
      />
      <text :x="finding.at.x" :y="finding.at.y + 2" font-size="5.5" font-weight="700" text-anchor="middle" fill="#ffffff">
        {{ finding.number }}
      </text>
    </g>
  </svg>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '../i18n/i18n'
import { usePlayback } from '../playback/usePlayback'
import type { FindingStatus } from '../playback/playback'
import type { DrawingRevision, Finding } from '../scenario/types'

const props = defineProps<{
  revision: DrawingRevision
  findings: readonly { readonly finding: Finding; readonly status: FindingStatus }[]
  /** The Finding whose marker stands out, if any. */
  highlighted?: string | null
}>()

const { t, text, date, lang } = useI18n()
const { scenario } = usePlayback()

// Layout of the sheet, in mm on A3 at 1:50 (20 mm per metre). The design values come from the Scenario.
const mmPerMetre = 20
const rackX0 = 40
const rackX1 = 220
const uprightPitchMm = 60
const crossAisleX = 100
const floorY = 160
const rowDepth = 24
const planRow1Y = 200
const flueMm = 4
const planRow2Y = planRow1Y + rowDepth + flueMm
const spacingDimY = 35
const levelDimX = 230

const design = computed(() => props.revision.design)
const levelMm = computed(() => design.value.levelSpacingM * mmPerMetre)
const beamYs = computed(() => [1, 2, 3].map((level) => floorY - level * levelMm.value))
const topY = computed(() => floorY - 3 * levelMm.value)
const sprinklerLineYs = computed(() => beamYs.value.slice(0, 2).map((y) => y - 6))
const uprightXs = computed(() => {
  const xs: number[] = []
  for (let x = rackX0; x <= rackX1; x += uprightPitchMm) xs.push(...(x === crossAisleX ? [x - 2, x + 2] : [x]))
  return xs
})
const spacingMm = computed(() => design.value.sprinklerSpacingM * mmPerMetre)
const sprinklerXs = computed(() => {
  const xs: number[] = []
  for (let x = rackX0; x <= rackX1 + 0.01; x += spacingMm.value) {
    const atUpright = Math.abs((x - rackX0) % uprightPitchMm) < 0.01
    xs.push(...(design.value.doubledAtUprights && atUpright ? [x - 2.5, x + 2.5] : [x]))
  }
  return xs
})
const sections = [
  [rackX0, crossAisleX - 2],
  [crossAisleX + 2, rackX1],
] as const
// Two branch lines run in the rack rows; a third, when drawn, runs in the longitudinal aisle between them.
const branchLineYs = computed(() => {
  const row1 = planRow1Y + rowDepth / 2
  const row2 = planRow2Y + rowDepth / 2
  const aisle = planRow1Y + rowDepth + flueMm / 2
  return design.value.branchLines >= 3 ? [row1, aisle, row2] : [row1, row2]
})

const noteRows = computed(() => [
  ...props.revision.notes.map((note) => ({ label: text(note.label), value: text(note.value) })),
  { label: t('drawing.levelSpacing'), value: metres(design.value.levelSpacingM, 1) },
  { label: t('drawing.sprinklerSpacing'), value: metres(design.value.sprinklerSpacingM, 2) },
  { label: t('drawing.doubledAtUprights'), value: t(design.value.doubledAtUprights ? 'drawing.yes' : 'drawing.no') },
  { label: t('drawing.branchLines'), value: String(design.value.branchLines) },
])

function metres(value: number, digits: number): string {
  const formatted = value.toFixed(digits)
  return `${lang.value === 'de' ? formatted.replace('.', ',') : formatted} m`
}
</script>
