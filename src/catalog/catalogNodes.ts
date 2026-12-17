import type { CatalogNodeTypeId } from './nodeCatalog'

/**
 * The Catalog Nodes the presenter has added: presenter state, kept through
 * Back and jumps, cleared by Reset. Pure values; every operation returns a new list.
 */

/** One Catalog Node, attached to one of the Scenario's connections. */
export interface CatalogNode {
  readonly id: string
  readonly type: CatalogNodeTypeId
  /** The Scenario connection it sits on (`Connection.id` of the Workflow without Catalog Nodes). */
  readonly connectionId: string
  /** The presenter's label; absent, the type's name is shown. */
  readonly label?: string
  /** Field values the presenter entered; a field absent here shows its default. */
  readonly values: Readonly<Record<string, string>>
}

/**
 * Where to insert a Catalog Node: on a Scenario connection, at `index` in the
 * chain of Catalog Nodes already on it (0: right after its source).
 */
export interface InsertAt {
  readonly connectionId: string
  readonly index: number
}

/** The Catalog Nodes on a Scenario connection, from its source to its target. */
export function chainOf(nodes: readonly CatalogNode[], connectionId: string): CatalogNode[] {
  return nodes.filter((node) => node.connectionId === connectionId)
}

export function insertCatalogNode(nodes: readonly CatalogNode[], node: CatalogNode, at: InsertAt): CatalogNode[] {
  const placed = { ...node, connectionId: at.connectionId }
  const before = chainOf(nodes, at.connectionId)[at.index]
  if (!before) return [...nodes, placed]
  const index = nodes.indexOf(before)
  return [...nodes.slice(0, index), placed, ...nodes.slice(index)]
}

export function removeCatalogNode(nodes: readonly CatalogNode[], id: string): CatalogNode[] {
  return nodes.filter((node) => node.id !== id)
}

/** What the presenter can change on a Catalog Node. */
export interface CatalogNodeEdit {
  readonly label?: string
  readonly values?: Readonly<Record<string, string>>
}

export function updateCatalogNode(nodes: readonly CatalogNode[], id: string, edit: CatalogNodeEdit): CatalogNode[] {
  return nodes.map((node) =>
    node.id === id
      ? { ...node, ...(edit.label !== undefined && { label: edit.label }), values: { ...node.values, ...edit.values } }
      : node,
  )
}
