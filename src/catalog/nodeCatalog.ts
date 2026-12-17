import type { ActorId, Localized } from '../scenario/types'

/**
 * The Node Catalog: every Catalog Node type the presenter can add to the
 * Workflow. Catalog Nodes only narrate what they would do (ADR-0001); none of
 * them sends, waits or runs anything.
 */

export type CatalogNodeTypeId =
  | 'sendMail'
  | 'notifyPortal'
  | 'waitDeadline'
  | 'humanApproval'
  | 'condition'
  | 'createTask'
  | 'generateDocument'
  | 'callWebhook'
  | 'signDocument'
  | 'archiveDms'
  | 'script'

/**
 * A field's default: a text in both languages, or a Scenario actor, whose
 * organisation (or else role) is filled in, so the catalog names no party itself.
 */
export type FieldDefault = Localized | { readonly actor: ActorId }

export interface CatalogField {
  readonly id: string
  readonly label: Localized
  readonly default: FieldDefault
}

export interface CatalogNodeType {
  readonly id: CatalogNodeTypeId
  /** A single symbol, shown on the node, in the catalog and before its narration. */
  readonly icon: string
  readonly name: Localized
  /** One line: what the node would do. */
  readonly description: Localized
  readonly fields: readonly CatalogField[]
  /**
   * What the node narrates when playback reaches it, with `{fieldId}` filled in
   * from its fields. Absent on a node that is passed through silently (script).
   */
  readonly narration?: Localized
}

export const nodeCatalog: readonly CatalogNodeType[] = [
  {
    id: 'sendMail',
    icon: '✉',
    name: { de: 'Mail senden', en: 'Send mail' },
    description: { de: 'Schickt eine E-Mail an einen Beteiligten.', en: 'Sends an email to someone involved.' },
    fields: [
      { id: 'recipient', label: { de: 'Empfänger', en: 'Recipient' }, default: { actor: 'customer' } },
      {
        id: 'subject',
        label: { de: 'Betreff', en: 'Subject' },
        default: { de: 'Statusmeldung zu Ihrem Verfahren', en: 'Status update on your project' },
      },
    ],
    narration: { de: '✉ Mail an {recipient} gesendet: {subject}', en: '✉ Mail sent to {recipient}: {subject}' },
  },
  {
    id: 'notifyPortal',
    icon: '⚑',
    name: { de: 'Kundenportal benachrichtigen', en: 'Notify customer portal' },
    description: { de: 'Zeigt dem Kunden einen neuen Stand im Portal.', en: 'Shows the customer an update in the portal.' },
    fields: [
      {
        id: 'message',
        label: { de: 'Meldung', en: 'Message' },
        default: { de: 'Neuer Stand in Ihrem Verfahren', en: 'New status in your project' },
      },
    ],
    narration: { de: '⚑ Kundenportal benachrichtigt: {message}', en: '⚑ Customer portal notified: {message}' },
  },
  {
    id: 'waitDeadline',
    icon: '⏳',
    name: { de: 'Frist abwarten', en: 'Wait for deadline' },
    description: { de: 'Wartet eine Frist ab oder erinnert daran.', en: 'Waits for a deadline or sends a reminder.' },
    fields: [{ id: 'duration', label: { de: 'Dauer', en: 'Duration' }, default: { de: '14 Tage', en: '14 days' } }],
    narration: { de: '⏳ Frist von {duration} abgewartet', en: '⏳ Waited for a deadline of {duration}' },
  },
  {
    id: 'humanApproval',
    icon: '✔',
    name: { de: 'Freigabe durch Person', en: 'Human approval' },
    description: { de: 'Hält an, bis eine Person freigibt.', en: 'Holds until a person approves.' },
    fields: [{ id: 'approver', label: { de: 'Freigabe durch', en: 'Approver' }, default: { actor: 'certificationBody' } }],
    narration: { de: '✔ Freigabe erteilt durch {approver}', en: '✔ Approved by {approver}' },
  },
  {
    id: 'condition',
    icon: '⑂',
    name: { de: 'Bedingung', en: 'Condition' },
    description: { de: 'Verzweigt je nach Bedingung (wenn/sonst).', en: 'Branches on a condition (if/else).' },
    fields: [
      {
        id: 'condition',
        label: { de: 'Bedingung', en: 'Condition' },
        default: { de: 'Unterlagen vollständig', en: 'Documents complete' },
      },
    ],
    narration: { de: '⑂ Bedingung geprüft: {condition} – erfüllt', en: '⑂ Condition checked: {condition} – met' },
  },
  {
    id: 'createTask',
    icon: '☑',
    name: { de: 'Aufgabe anlegen', en: 'Create task' },
    description: { de: 'Legt eine Aufgabe für einen Beteiligten an.', en: 'Creates a task for someone involved.' },
    fields: [
      { id: 'task', label: { de: 'Aufgabe', en: 'Task' }, default: { de: 'Unterlagen prüfen', en: 'Review the documents' } },
      { id: 'assignee', label: { de: 'Zuständig', en: 'Assignee' }, default: { actor: 'expert' } },
    ],
    narration: { de: '☑ Aufgabe für {assignee} angelegt: {task}', en: '☑ Task created for {assignee}: {task}' },
  },
  {
    id: 'generateDocument',
    icon: '▤',
    name: { de: 'Dokument erzeugen', en: 'Generate document' },
    description: { de: 'Erzeugt ein Dokument aus einer Vorlage.', en: 'Generates a document from a template.' },
    fields: [
      {
        id: 'template',
        label: { de: 'Vorlage', en: 'Template' },
        default: { de: 'Eingangsbestätigung', en: 'Acknowledgement of receipt' },
      },
    ],
    narration: { de: '▤ Dokument aus Vorlage erzeugt: {template}', en: '▤ Document generated from template: {template}' },
  },
  {
    id: 'callWebhook',
    icon: '⇄',
    name: { de: 'Webhook aufrufen', en: 'Call webhook' },
    description: { de: 'Ruft eine Schnittstelle (API) eines anderen Systems auf.', en: 'Calls another system’s webhook or API.' },
    fields: [
      {
        id: 'url',
        label: { de: 'URL', en: 'URL' },
        default: { de: 'https://erp.example/api/verfahren', en: 'https://erp.example/api/verfahren' },
      },
    ],
    narration: { de: '⇄ Webhook aufgerufen: {url}', en: '⇄ Webhook called: {url}' },
  },
  {
    id: 'signDocument',
    icon: '✍',
    name: { de: 'Dokument signieren', en: 'Sign document' },
    description: { de: 'Lässt ein Dokument elektronisch signieren.', en: 'Has a document signed electronically.' },
    fields: [
      { id: 'document', label: { de: 'Dokument', en: 'Document' }, default: { de: 'Auftragsbestätigung', en: 'Order confirmation' } },
      { id: 'signer', label: { de: 'Unterzeichner', en: 'Signer' }, default: { actor: 'certificationBody' } },
    ],
    narration: { de: '✍ {document} signiert von {signer}', en: '✍ {document} signed by {signer}' },
  },
  {
    id: 'archiveDms',
    icon: '▣',
    name: { de: 'Im DMS archivieren', en: 'Archive to DMS' },
    description: { de: 'Legt die Unterlagen im Dokumentenmanagement ab.', en: 'Files the documents in the document management system.' },
    fields: [{ id: 'folder', label: { de: 'Ablage', en: 'Folder' }, default: { de: 'Verfahrensakte', en: 'Project file' } }],
    narration: { de: '▣ Im DMS archiviert: {folder}', en: '▣ Archived to DMS: {folder}' },
  },
  {
    id: 'script',
    icon: '{ }',
    name: { de: 'Skript', en: 'Script' },
    description: { de: 'Platzhalter für eigene Logik; wird hier nicht ausgeführt.', en: 'Placeholder for custom logic; not run here.' },
    fields: [],
  },
]

export function catalogType(id: CatalogNodeTypeId): CatalogNodeType {
  const type = nodeCatalog.find((candidate) => candidate.id === id)
  if (!type) throw new Error(`The Node Catalog has no type '${id}'`)
  return type
}

/** Whether playback passes a node of this type without a stop or narration. */
export function isSilent(id: CatalogNodeTypeId): boolean {
  return catalogType(id).narration === undefined
}

/** Fills `{fieldId}` placeholders of a narration template. */
export function fillTemplate(template: string, values: Readonly<Record<string, string>>): string {
  return template.replace(/\{(\w+)\}/g, (placeholder, id: string) => values[id] ?? placeholder)
}
