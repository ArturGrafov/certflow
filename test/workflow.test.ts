import { describe, expect, it } from 'vitest'
import { mountApp } from './support/mountApp'
import { back, jumpTo, next, reset, settle, startDemo, workflowConnections, workflowNodes } from './support/story'

type Page = ReturnType<typeof mountApp>['page']

async function nodeStatus(page: Page): Promise<Record<string, string>> {
  await settle()
  return Object.fromEntries(workflowNodes(page).map((node) => [node.id, node.status]))
}

const upcoming = (ids: string[]) => Object.fromEntries(ids.map((id) => [id, 'upcoming']))
const afterTestPlanning = ['certificationPlan', 'fireTests', 'testReport', 'assessment', 'certificate']


describe('Workflow canvas', () => {
  it('shows a Process Node per Phase, with test planning expanded into its subflow', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await settle()

    expect(workflowNodes(page).map((node) => node.label)).toEqual([
      'Anfrage',
      'Vorgespräch',
      'Auftrag',
      'Prüfplanung',
      'Zeichnung einreichen',
      'Zeichnungsprüfung',
      'Prüfung durch Sachverständigen',
      'Nachforderungen',
      'Zertifizierungsplan und Angebot',
      'Brand- und Löschversuche',
      'Prüfbericht',
      'Bewertung',
      'Zertifikat',
    ])
  })

  it('labels the nodes in English too', async () => {
    const { page } = mountApp({ lang: 'en' })
    await startDemo(page)
    await settle()

    const labels = workflowNodes(page).map((node) => node.label)
    expect(labels).toContain('Enquiry')
    expect(labels).toContain('Drawing Check')
    expect(labels).toContain('Certificate')
  })

  it('marks the active node, the finished ones done and the later ones upcoming as the presenter clicks Next', async () => {
    const { page } = mountApp()
    await startDemo(page)
    expect(await nodeStatus(page)).toEqual({
      enquiry: 'active',
      ...upcoming(['preliminaryMeeting', 'order', 'testPlanning', 'submitDrawing', 'drawingCheck', 'expertReview', 'followUp']),
      ...upcoming(afterTestPlanning),
    })

    await next(page, 4)

    expect(await nodeStatus(page)).toEqual({
      enquiry: 'done',
      preliminaryMeeting: 'done',
      order: 'done',
      testPlanning: 'active',
      submitDrawing: 'done',
      drawingCheck: 'active',
      ...upcoming(['expertReview', 'followUp']),
      ...upcoming(afterTestPlanning),
    })
  })

  it('follows Back, a jump and Reset', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await next(page, 4)

    await back(page)
    expect(await nodeStatus(page)).toMatchObject({ testPlanning: 'active', submitDrawing: 'active', drawingCheck: 'upcoming' })

    await jumpTo(page, 12)
    expect(await nodeStatus(page)).toMatchObject({
      order: 'done',
      testPlanning: 'done',
      submitDrawing: 'done',
      drawingCheck: 'done',
      expertReview: 'done',
      followUp: 'done',
      certificationPlan: 'active',
      fireTests: 'upcoming',
    })

    await reset(page)
    expect(await nodeStatus(page)).toMatchObject({ enquiry: 'active', order: 'upcoming', testPlanning: 'upcoming', certificationPlan: 'upcoming' })
  })

  it('shows the second round of the loop with the rest of the subflow done', async () => {
    const { page } = mountApp()
    await startDemo(page)

    await jumpTo(page, 9)

    expect(await nodeStatus(page)).toMatchObject({
      testPlanning: 'active',
      submitDrawing: 'active',
      drawingCheck: 'done',
      expertReview: 'done',
      followUp: 'done',
      certificationPlan: 'upcoming',
    })
  })

  it('connects the nodes in order, with a loop edge from the Follow-up Tasks back to submitting a drawing', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await settle()

    expect(workflowConnections(page).map((connection) => connection.between).sort()).toEqual(
      [
        'enquiry→preliminaryMeeting',
        'preliminaryMeeting→order',
        'order→submitDrawing',
        'submitDrawing→drawingCheck',
        'drawingCheck→expertReview',
        'expertReview→followUp',
        'followUp→submitDrawing',
        'expertReview→certificationPlan',
        'certificationPlan→fireTests',
        'fireTests→testReport',
        'testReport→assessment',
        'assessment→certificate',
      ].sort(),
    )
  })

  it('marks the loop edge taken from step 9 on, and only then', async () => {
    const { page } = mountApp()
    await startDemo(page)
    const loopTaken = async () => {
      await settle()
      return workflowConnections(page).find((connection) => connection.id === 'loop')?.taken
    }

    await jumpTo(page, 8)
    expect(await loopTaken()).toBe(false)

    await next(page)
    expect(await loopTaken()).toBe(true)

    await next(page, 8)
    expect(await loopTaken()).toBe(true)

    await jumpTo(page, 8)
    expect(await loopTaken()).toBe(false)
  })

  it('offers no way to delete a Process Node, not even by keyboard', async () => {
    const { page } = mountApp()
    await startDemo(page)
    await settle()
    const node = page.get('[data-testid="workflow-node"][data-node-id="order"]')
    expect(node.find('button').exists()).toBe(false)

    await node.trigger('click')
    for (const key of ['Backspace', 'Delete']) {
      // As a real keyboard sends it: Vue Flow matches on `code`.
      await node.trigger('keydown', { key, code: key })
      await node.trigger('keyup', { key, code: key })
    }

    expect(workflowNodes(page)).toHaveLength(13)
    expect(workflowNodes(page).map((n) => n.id)).toContain('order')
  })
})
