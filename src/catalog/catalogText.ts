import { useI18n } from '../i18n/i18n'
import { usePlayback } from '../playback/usePlayback'
import type { CatalogNode } from './catalogNodes'
import { catalogType, fillTemplate, type CatalogField } from './nodeCatalog'

/** A Catalog Node's label, field values and narration in the current language. */
export function useCatalogText() {
  const { text } = useI18n()
  const { scenario } = usePlayback()

  /** The value the presenter entered, or else the field's default in the current language. */
  function fieldValue(node: CatalogNode, field: CatalogField): string {
    const entered = node.values[field.id]
    if (entered !== undefined) return entered
    if ('actor' in field.default) {
      const actor = scenario.actors[field.default.actor]
      return actor.organisation ?? text(actor.role)
    }
    return text(field.default)
  }

  return {
    fieldValue,
    /** The presenter's label, or else the type's name. */
    label(node: CatalogNode): string {
      return node.label ?? text(catalogType(node.type).name)
    },
    /** What the node narrates when playback reaches it; empty for a silent node. */
    narration(node: CatalogNode): string {
      const type = catalogType(node.type)
      if (!type.narration) return ''
      return fillTemplate(text(type.narration), Object.fromEntries(type.fields.map((field) => [field.id, fieldValue(node, field)])))
    },
  }
}
