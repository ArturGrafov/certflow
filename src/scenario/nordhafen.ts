import { sources } from '../sources/sources'
import type { Citation, Scenario } from './types'

const sprinklerConcept: Citation = {
  title: {
    de: 'SSI Flexi Shuttle Sprinklerschutzkonzept (VdS 3115, VdS CEA 4001)',
    en: 'SSI Flexi Shuttle sprinkler protection concept (VdS 3115, VdS CEA 4001)',
  },
  url: sources.sprinklerConcept,
}

const drawingTitle = {
  de: 'Regalsprinklerung Doppelregal, Ansicht und Draufsicht',
  en: 'In-rack sprinklers, double rack, elevation and plan',
}

/** Compliant in both revisions: the values the SSI Flexi Shuttle concept asks for. */
const drawingNotes = [
  { label: { de: 'Sprinkler', en: 'Sprinklers' }, value: { de: 'K80, RTI < 50, 68 °C', en: 'K80, RTI < 50, 68 °C' } },
  { label: { de: 'Anlagenart', en: 'System' }, value: { de: 'Nassanlage', en: 'Wet system' } },
  { label: { de: 'Betriebszeit', en: 'Operating time' }, value: { de: '60 min', en: '60 min' } },
  { label: { de: 'Quergasse', en: 'Cross aisle' }, value: { de: '150 mm', en: '150 mm' } },
  { label: { de: 'Längsgasse', en: 'Longitudinal aisle' }, value: { de: '100 mm', en: '100 mm' } },
]

/**
 * The Certification Project CertFlow plays back: the fictional Nordhafen
 * Intralogistik GmbH certifies the in-rack sprinkler protection concept of its
 * fictional FlexStore Shuttle, drawn by the fictional planner Brandt & Partner
 * Ingenieure. Dates are illustrative. The requirements are real (see Findings).
 */
export const nordhafen: Scenario = {
  actors: {
    customer: { role: { de: 'Kunde', en: 'Customer' }, organisation: 'Nordhafen Intralogistik GmbH' },
    planner: { role: { de: 'Planer', en: 'Planner' }, organisation: 'Brandt & Partner Ingenieure' },
    expert: { role: { de: 'Sachverständiger', en: 'Expert' } },
    certificationBody: { role: { de: 'Zertifizierungsstelle', en: 'Certification body' } },
    certflow: { role: { de: 'CertFlow', en: 'CertFlow' } },
  },
  product: 'FlexStore Shuttle',

  phases: [
    { id: 'enquiry', name: { de: 'Anfrage', en: 'Enquiry' }, position: { x: 0, y: 90 } },
    { id: 'preliminaryMeeting', name: { de: 'Vorgespräch', en: 'Preliminary meeting' }, position: { x: 200, y: 90 } },
    { id: 'order', name: { de: 'Auftrag', en: 'Order' }, position: { x: 400, y: 90 } },
    { id: 'testPlanning', name: { de: 'Prüfplanung', en: 'Test planning' }, position: { x: 600, y: 0 } },
    { id: 'certificationPlan', name: { de: 'Zertifizierungsplan und Angebot', en: 'Certification plan and offer' }, position: { x: 1180, y: 90 } },
    { id: 'fireTests', name: { de: 'Brand- und Löschversuche', en: 'Fire and extinguishing tests' }, position: { x: 1380, y: 90 } },
    { id: 'testReport', name: { de: 'Prüfbericht', en: 'Test Report' }, position: { x: 1580, y: 90 } },
    { id: 'assessment', name: { de: 'Bewertung', en: 'Assessment' }, position: { x: 1780, y: 90 } },
    { id: 'certificate', name: { de: 'Zertifikat', en: 'Certificate' }, position: { x: 1980, y: 90 } },
  ],

  subflow: {
    phaseId: 'testPlanning',
    nodes: [
      { id: 'submitDrawing', name: { de: 'Zeichnung einreichen', en: 'Submit drawing' }, position: { x: 30, y: 50 } },
      { id: 'drawingCheck', name: { de: 'Zeichnungsprüfung', en: 'Drawing Check' }, position: { x: 320, y: 50 } },
      { id: 'expertReview', name: { de: 'Prüfung durch Sachverständigen', en: 'Expert review' }, position: { x: 320, y: 170 } },
      { id: 'followUp', name: { de: 'Nachforderungen', en: 'Follow-up Tasks' }, position: { x: 30, y: 170 } },
    ],
    loopEdge: { id: 'loop', from: 'followUp', to: 'submitDrawing' },
    exitFrom: 'expertReview',
    size: { width: 520, height: 260 },
  },

  steps: [
    {
      id: 'enquiry',
      phaseId: 'enquiry',
      actor: 'customer',
      date: '2026-02-02',
      title: { de: 'Anfrage eingegangen', en: 'Enquiry received' },
      narration: {
        de: 'Die Nordhafen Intralogistik GmbH fragt die Zertifizierung des Sprinklerschutzkonzepts für ihr FlexStore Shuttle an. CertFlow legt dafür ein Zertifizierungsverfahren an und gibt der Zertifizierungsstelle die erste Aufgabe.',
        en: 'Nordhafen Intralogistik GmbH enquires about certifying the sprinkler protection concept of its FlexStore Shuttle. CertFlow opens a Certification Project for it and gives the certification body its first Task.',
      },
      effects: [
        { kind: 'openTask', taskId: 'reviewEnquiry' },
      ],
    },
    {
      id: 'preliminaryMeeting',
      phaseId: 'preliminaryMeeting',
      actor: 'certificationBody',
      date: '2026-02-10',
      title: { de: 'Vorgespräch geführt', en: 'Preliminary meeting held' },
      narration: {
        de: 'Die Zertifizierungsstelle führt das Vorgespräch mit Nordhafen Intralogistik und dem Planungsbüro Brandt & Partner Ingenieure. Gemeinsam legen sie Einsatzgrenzen und Bemessungsparameter fest: Regalebenen höchstens 2,0 m übereinander, Nassanlage, 60 Minuten Wirkzeit.',
        en: 'The certification body holds the preliminary meeting with Nordhafen Intralogistik and the planner Brandt & Partner Ingenieure. Together they agree the limits of use and the sizing parameters: rack levels at most 2.0 m apart, a wet system, 60 minutes operating time.',
      },
      effects: [
        { kind: 'closeTask', taskId: 'reviewEnquiry' },
        { kind: 'openTask', taskId: 'placeOrder' },
      ],
    },
    {
      id: 'order',
      phaseId: 'order',
      actor: 'customer',
      date: '2026-02-17',
      title: { de: 'Auftrag erteilt', en: 'Order received' },
      narration: {
        de: 'Nordhafen Intralogistik erteilt den Auftrag zur Zertifizierung. Die Zertifizierungsstelle bestätigt ihn, und CertFlow legt die Auftragsbestätigung bei den Dokumenten ab.',
        en: 'Nordhafen Intralogistik places the Order for certification. The certification body confirms it, and CertFlow files the order confirmation under Documents.',
      },
      effects: [
        { kind: 'closeTask', taskId: 'placeOrder' },
        { kind: 'openTask', taskId: 'submitDocumentation' },
        { kind: 'produceDocument', documentId: 'orderConfirmation' },
      ],
    },
    {
      id: 'submitRevisionA',
      phaseId: 'testPlanning',
      subflowNodeId: 'submitDrawing',
      actor: 'customer',
      date: '2026-03-02',
      title: { de: 'Technische Unterlagen eingereicht', en: 'Technical documentation submitted' },
      narration: {
        de: 'Der Kunde reicht die technischen Unterlagen ein, darunter die Zeichnung des Planers in Revision A. Die Prüfplanung beginnt: Bevor ein Brandversuch gebucht wird, muss die Zeichnung der Richtlinie entsprechen.',
        en: "The customer submits the technical documentation, including the planner's drawing as Drawing Revision A. Test planning begins: before any fire test is booked, the drawing must meet the guideline.",
      },
      effects: [
        { kind: 'closeTask', taskId: 'submitDocumentation' },
        { kind: 'openTask', taskId: 'reviewDocumentation' },
        { kind: 'submitDrawing', revisionId: 'A' },
      ],
    },
    {
      id: 'checkRevisionA',
      phaseId: 'testPlanning',
      subflowNodeId: 'drawingCheck',
      actor: 'certflow',
      date: '2026-03-02',
      title: { de: 'Zeichnungsprüfung läuft', en: 'Drawing Check runs' },
      narration: {
        de: 'CertFlow startet die KI-gestützte Zeichnungsprüfung für Revision A (simuliert). Sie gleicht Sprinklerabstände, Strangleitungen und Gassenbreiten mit den Anforderungen des SSI-Flexi-Shuttle-Sprinklerschutzkonzepts ab.',
        en: 'CertFlow runs the AI-assisted Drawing Check on Drawing Revision A (simulated). It compares sprinkler spacing, branch lines and aisle widths with the requirements of the SSI Flexi Shuttle sprinkler protection concept.',
      },
      effects: [
        { kind: 'startDrawingCheck', revisionId: 'A' },
      ],
    },
    {
      id: 'findingsProposed',
      phaseId: 'testPlanning',
      subflowNodeId: 'drawingCheck',
      actor: 'certflow',
      date: '2026-03-02',
      title: { de: '3 Befunde vorgeschlagen', en: '3 Findings proposed' },
      narration: {
        de: 'Die Zeichnungsprüfung schlägt drei Befunde vor: zu große Sprinklerabstände, keine doppelten Sprinkler an Stützen und Quergassen und nur zwei statt drei Strangleitungen im Doppelregal. Es sind Vorschläge; entscheiden wird ein Sachverständiger.',
        en: 'The Drawing Check proposes three Findings: sprinklers too far apart, no doubled sprinklers at uprights and cross aisles, and two branch lines instead of three in the double rack. They are proposals; an expert decides.',
      },
      effects: [
        { kind: 'finishDrawingCheck', revisionId: 'A' },
      ],
    },
    {
      id: 'findingsConfirmed',
      phaseId: 'testPlanning',
      subflowNodeId: 'expertReview',
      actor: 'expert',
      date: '2026-03-04',
      title: { de: 'Befunde bestätigt', en: 'Findings confirmed' },
      narration: {
        de: 'Der Sachverständige prüft die drei vorgeschlagenen Befunde an der Zeichnung und bestätigt alle drei. Erst jetzt zählen sie als Befunde des Verfahrens.',
        en: 'The expert reviews the three proposed Findings on the drawing and confirms all three. Only now do they count as Findings of the project.',
      },
      effects: [
        { kind: 'confirmFindings', revisionId: 'A' },
      ],
    },
    {
      id: 'followUpsCreated',
      phaseId: 'testPlanning',
      subflowNodeId: 'followUp',
      actor: 'certflow',
      date: '2026-03-04',
      title: { de: '3 Nachforderungen erstellt', en: '3 Follow-up Tasks created' },
      narration: {
        de: 'CertFlow erstellt für jeden bestätigten Befund eine Nachforderung an den Kunden. Nordhafen Intralogistik sieht sofort, was zu ändern ist und gegen welche Anforderung die Zeichnung verstößt.',
        en: 'CertFlow creates one Follow-up Task for the customer per confirmed Finding. Nordhafen Intralogistik sees at once what to change and which requirement the drawing breaks.',
      },
      effects: [
        { kind: 'openTask', taskId: 'followUpSpacing' },
        { kind: 'openTask', taskId: 'followUpDoubled' },
        { kind: 'openTask', taskId: 'followUpBranchLines' },
      ],
    },
    {
      id: 'submitRevisionB',
      phaseId: 'testPlanning',
      subflowNodeId: 'submitDrawing',
      actor: 'customer',
      date: '2026-03-18',
      title: { de: 'Revision B eingereicht', en: 'Drawing Revision B submitted' },
      narration: {
        de: 'Brandt & Partner Ingenieure überarbeiten die Zeichnung, und der Kunde schließt die drei Nachforderungen mit Revision B ab. Das Verfahren nimmt die Schleife zurück zur Einreichung.',
        en: 'Brandt & Partner Ingenieure rework the drawing, and the customer closes the three Follow-up Tasks with Drawing Revision B. The project goes round the loop back to submission.',
      },
      effects: [
        { kind: 'takeLoopEdge' },
        { kind: 'closeTask', taskId: 'followUpSpacing' },
        { kind: 'closeTask', taskId: 'followUpDoubled' },
        { kind: 'closeTask', taskId: 'followUpBranchLines' },
        { kind: 'submitDrawing', revisionId: 'B' },
      ],
    },
    {
      id: 'checkRevisionB',
      phaseId: 'testPlanning',
      subflowNodeId: 'drawingCheck',
      actor: 'certflow',
      date: '2026-03-18',
      title: { de: 'Zeichnungsprüfung bestanden', en: 'Drawing Check passed' },
      narration: {
        de: 'CertFlow prüft Revision B erneut (simuliert). Sprinkler im Abstand von 1,50 m, doppelt an Stützen und Quergassen, drei Strangleitungen: keine Befunde, die Prüfung ist bestanden.',
        en: 'CertFlow checks Drawing Revision B again (simulated). Sprinklers 1.50 m apart, doubled at uprights and cross aisles, three branch lines: no Findings, the check passes.',
      },
      effects: [
        { kind: 'startDrawingCheck', revisionId: 'B' },
        { kind: 'finishDrawingCheck', revisionId: 'B' },
      ],
    },
    {
      id: 'documentationSignedOff',
      phaseId: 'testPlanning',
      subflowNodeId: 'expertReview',
      actor: 'expert',
      date: '2026-03-23',
      title: { de: 'Unterlagen freigegeben', en: 'Documentation signed off' },
      narration: {
        de: 'Der Sachverständige gibt die technischen Unterlagen frei. Die Zeichnungsschleife hat drei Wochen gedauert, und kein Mangel bleibt bis zu den Brandversuchen liegen.',
        en: 'The expert signs off the technical documentation. The drawing loop took three weeks, and no flaw is left waiting for the fire tests.',
      },
      effects: [
        { kind: 'closeTask', taskId: 'reviewDocumentation' },
        { kind: 'openTask', taskId: 'sendPlanAndOffer' },
      ],
    },
    {
      id: 'planAndOfferSent',
      phaseId: 'certificationPlan',
      actor: 'certificationBody',
      date: '2026-03-30',
      title: { de: 'Zertifizierungsplan und Angebot versandt', en: 'Certification plan and offer sent' },
      narration: {
        de: 'Die Zertifizierungsstelle erstellt den Zertifizierungsplan mit Prüfumfang und Terminen. Sie schickt ihn zusammen mit dem Angebot an Nordhafen Intralogistik.',
        en: 'The certification body draws up the certification plan with the test scope and dates. It sends the plan with the offer to Nordhafen Intralogistik.',
      },
      effects: [
        { kind: 'closeTask', taskId: 'sendPlanAndOffer' },
        { kind: 'openTask', taskId: 'acceptOffer' },
        { kind: 'produceDocument', documentId: 'planAndOffer' },
      ],
    },
    {
      id: 'offerAccepted',
      phaseId: 'certificationPlan',
      actor: 'customer',
      date: '2026-04-08',
      title: { de: 'Angebot angenommen', en: 'Offer accepted' },
      narration: {
        de: 'Nordhafen Intralogistik nimmt das Angebot an. Die Zertifizierungsstelle bucht die Brand- und Löschversuche.',
        en: 'Nordhafen Intralogistik accepts the offer. The certification body books the fire and extinguishing tests.',
      },
      effects: [
        { kind: 'closeTask', taskId: 'acceptOffer' },
        { kind: 'openTask', taskId: 'runFireTests' },
      ],
    },
    {
      id: 'fireTestsPassed',
      phaseId: 'fireTests',
      actor: 'expert',
      date: '2026-05-05',
      title: { de: 'Brand- und Löschversuche bestanden', en: 'Fire and extinguishing tests passed' },
      narration: {
        de: 'Die Sachverständigen führen die Brand- und Löschversuche an einem Versuchsaufbau des FlexStore Shuttle durch. Die Sprinkleranlage beherrscht den Brand innerhalb der Kriterien; die Versuche sind bestanden.',
        en: 'The experts run the fire and extinguishing tests on a FlexStore Shuttle test rig. The sprinkler system controls the fire within the criteria; the tests are passed.',
      },
      effects: [
        { kind: 'closeTask', taskId: 'runFireTests' },
        { kind: 'openTask', taskId: 'writeTestReport' },
      ],
    },
    {
      id: 'testReportWritten',
      phaseId: 'testReport',
      actor: 'expert',
      date: '2026-05-15',
      title: { de: 'Prüfbericht geschrieben', en: 'Test Report written' },
      narration: {
        de: 'Die Sachverständigen fassen Unterlagenprüfung und Versuche im Prüfbericht zusammen. CertFlow legt ihn bei den Dokumenten ab und übergibt ihn der Zertifizierungsstelle.',
        en: 'The experts write up the documentation review and the tests in the Test Report. CertFlow files it under Documents and hands it to the certification body.',
      },
      effects: [
        { kind: 'closeTask', taskId: 'writeTestReport' },
        { kind: 'openTask', taskId: 'assessTestReport' },
        { kind: 'produceDocument', documentId: 'testReport' },
      ],
    },
    {
      id: 'assessed',
      phaseId: 'assessment',
      actor: 'certificationBody',
      date: '2026-05-26',
      title: { de: 'Bewertung abgeschlossen', en: 'Assessment completed' },
      narration: {
        de: 'Die Zertifizierungsstelle bewertet den Prüfbericht gegen die Richtlinie. Sie entscheidet, dass das Schutzkonzept die Anforderungen erfüllt.',
        en: 'The certification body assesses the Test Report against the guideline. It decides that the protection concept meets the requirements.',
      },
      effects: [
        { kind: 'closeTask', taskId: 'assessTestReport' },
        { kind: 'openTask', taskId: 'issueCertificate' },
      ],
    },
    {
      id: 'certificateIssued',
      phaseId: 'certificate',
      actor: 'certificationBody',
      date: '2026-06-02',
      title: { de: 'Zertifikat erteilt', en: 'Certificate issued' },
      narration: {
        de: 'Die Zertifizierungsstelle erteilt das Zertifikat für das Sprinklerschutzkonzept des FlexStore Shuttle, gültig für vier Jahre. Das Verfahren ist abgeschlossen, und jeder Schritt ist mit Akteur und Datum nachvollziehbar.',
        en: 'The certification body issues the Certificate for the FlexStore Shuttle sprinkler protection concept, valid for four years. The project is complete, and every step is traceable to its actor and date.',
      },
      effects: [
        { kind: 'closeTask', taskId: 'issueCertificate' },
        { kind: 'produceDocument', documentId: 'certificate' },
      ],
    },
  ],
  tasks: [
    {
      id: 'reviewEnquiry',
      title: { de: 'Anfrage prüfen und Vorgespräch vereinbaren', en: 'Review the Enquiry and arrange the preliminary meeting' },
      owner: 'certificationBody',
      phaseId: 'enquiry',
    },
    { id: 'placeOrder', title: { de: 'Auftrag erteilen', en: 'Place the Order' }, owner: 'customer', phaseId: 'order' },
    {
      id: 'submitDocumentation',
      title: { de: 'Technische Unterlagen einreichen', en: 'Submit the technical documentation' },
      owner: 'customer',
      phaseId: 'testPlanning',
    },
    {
      id: 'reviewDocumentation',
      title: { de: 'Technische Unterlagen prüfen', en: 'Review the technical documentation' },
      owner: 'expert',
      phaseId: 'testPlanning',
    },
    {
      id: 'followUpSpacing',
      title: { de: 'Abstand der Regalsprinkler auf höchstens 1,50 m verringern', en: 'Reduce the in-rack sprinkler spacing to at most 1.50 m' },
      owner: 'customer',
      phaseId: 'testPlanning',
      findingId: 'spacing',
    },
    {
      id: 'followUpDoubled',
      title: { de: 'Sprinkler an Regalstützen und Quergassen verdoppeln', en: 'Double the sprinklers at uprights and cross aisles' },
      owner: 'customer',
      phaseId: 'testPlanning',
      findingId: 'doubled',
    },
    {
      id: 'followUpBranchLines',
      title: { de: 'Doppelregal mit drei Strangleitungen ausführen', en: 'Fit the double rack with three branch lines' },
      owner: 'customer',
      phaseId: 'testPlanning',
      findingId: 'branchLines',
    },
    {
      id: 'sendPlanAndOffer',
      title: { de: 'Zertifizierungsplan und Angebot erstellen', en: 'Draw up the certification plan and offer' },
      owner: 'certificationBody',
      phaseId: 'certificationPlan',
    },
    { id: 'acceptOffer', title: { de: 'Angebot annehmen', en: 'Accept the offer' }, owner: 'customer', phaseId: 'certificationPlan' },
    {
      id: 'runFireTests',
      title: { de: 'Brand- und Löschversuche durchführen', en: 'Run the fire and extinguishing tests' },
      owner: 'expert',
      phaseId: 'fireTests',
    },
    { id: 'writeTestReport', title: { de: 'Prüfbericht schreiben', en: 'Write the Test Report' }, owner: 'expert', phaseId: 'testReport' },
    {
      id: 'assessTestReport',
      title: { de: 'Prüfbericht bewerten', en: 'Assess the Test Report' },
      owner: 'certificationBody',
      phaseId: 'assessment',
    },
    {
      id: 'issueCertificate',
      title: { de: 'Zertifikat erteilen', en: 'Issue the Certificate' },
      owner: 'certificationBody',
      phaseId: 'certificate',
    },
  ],

  drawingRevisions: [
    {
      id: 'A',
      revision: 'A',
      drawingNumber: 'BPI-FS-2026-014',
      scale: '1:50',
      format: 'A3',
      title: drawingTitle,
      date: '2026-02-26',
      design: { sprinklerSpacingM: 1.8, doubledAtUprights: false, branchLines: 2, levelSpacingM: 2.0 },
      notes: drawingNotes,
      findings: [
        {
          id: 'spacing',
          number: 1,
          ruleId: 'in-rack-sprinkler-spacing',
          statement: { de: 'Abstand der Regalsprinkler zu groß', en: 'In-rack sprinkler spacing too large' },
          measured: { de: '1,80 m', en: '1.80 m' },
          required: { de: 'max. 1,50 m', en: 'max. 1.50 m' },
          source: sprinklerConcept,
          at: { x: 86, y: 34 },
        },
        {
          id: 'doubled',
          number: 2,
          ruleId: 'doubled-sprinklers-at-uprights',
          statement: {
            de: 'Keine doppelten Sprinkler an Regalstützen und Quergassen',
            en: 'No doubled sprinklers at uprights and cross aisles',
          },
          measured: { de: 'einfach', en: 'single' },
          required: { de: 'doppelt', en: 'doubled' },
          source: sprinklerConcept,
          at: { x: 100, y: 64 },
        },
        {
          id: 'branchLines',
          number: 3,
          ruleId: 'branch-lines-per-double-rack',
          statement: { de: 'Zu wenige Strangleitungen im Doppelregal', en: 'Too few branch lines in the double rack' },
          measured: { de: '2 Strangleitungen', en: '2 branch lines' },
          required: { de: '3 Strangleitungen', en: '3 branch lines' },
          source: sprinklerConcept,
          at: { x: 230, y: 226 },
        },
      ],
    },
    {
      id: 'B',
      revision: 'B',
      drawingNumber: 'BPI-FS-2026-014',
      scale: '1:50',
      format: 'A3',
      title: drawingTitle,
      date: '2026-03-16',
      design: { sprinklerSpacingM: 1.5, doubledAtUprights: true, branchLines: 3, levelSpacingM: 2.0 },
      notes: drawingNotes,
      findings: [],
    },
  ],

  documents: [
    {
      id: 'orderConfirmation',
      kind: 'orderConfirmation',
      title: { de: 'Auftragsbestätigung', en: 'Order confirmation' },
      issuedBy: 'certificationBody',
      addressee: 'customer',
      body: [
        {
          de: 'Wir bestätigen Ihren Auftrag zur Zertifizierung des Sprinklerschutzkonzepts für das Shuttle-Lager FlexStore Shuttle.',
          en: 'We confirm your Order to certify the sprinkler protection concept for the FlexStore Shuttle storage system.',
        },
        {
          de: 'Als Nächstes reichen Sie die technischen Unterlagen ein, einschließlich der Zeichnungen Ihres Planers Brandt & Partner Ingenieure. Danach erstellen wir den Zertifizierungsplan.',
          en: 'Next, please submit the technical documentation, including the drawings by your planner Brandt & Partner Ingenieure. We will then draw up the certification plan.',
        },
      ],
      reference: 'ZV-2026-0412',
    },
    {
      id: 'planAndOffer',
      kind: 'planAndOffer',
      title: { de: 'Zertifizierungsplan und Angebot', en: 'Certification plan and offer' },
      issuedBy: 'certificationBody',
      addressee: 'customer',
      body: [
        {
          de: 'Prüfumfang: Unterlagenprüfung (abgeschlossen am 23.03.2026), Brand- und Löschversuche an einem Versuchsaufbau, Prüfbericht, Bewertung und Zertifikat.',
          en: 'Scope: documentation review (completed on 23 Mar 2026), fire and extinguishing tests on a test rig, Test Report, assessment and Certificate.',
        },
        {
          de: 'Geplanter Versuchstermin: Mai 2026. Mit der Annahme dieses Angebots buchen wir die Versuche.',
          en: 'Planned test date: May 2026. On acceptance of this offer we book the tests.',
        },
      ],
      reference: 'ZV-2026-0412-ZP',
    },
    {
      id: 'testReport',
      kind: 'testReport',
      title: { de: 'Prüfbericht', en: 'Test Report' },
      issuedBy: 'expert',
      addressee: 'certificationBody',
      body: [
        {
          de: 'Unterlagenprüfung: Zeichnung Revision B erfüllt die Anforderungen (Sprinklerabstand 1,50 m, doppelt an Stützen und Quergassen, drei Strangleitungen). Die drei Befunde zu Revision A sind behoben.',
          en: 'Documentation review: Drawing Revision B meets the requirements (sprinkler spacing 1.50 m, doubled at uprights and cross aisles, three branch lines). The three Findings on Revision A are resolved.',
        },
        {
          de: 'Brand- und Löschversuche: Die Sprinkleranlage hat den Brand innerhalb der Kriterien beherrscht. Ergebnis: bestanden.',
          en: 'Fire and extinguishing tests: the sprinkler system controlled the fire within the criteria. Result: passed.',
        },
      ],
      reference: 'PB-2026-0412',
      basis: sprinklerConcept.title,
    },
    {
      id: 'certificate',
      kind: 'certificate',
      title: { de: 'Zertifikat', en: 'Certificate' },
      issuedBy: 'certificationBody',
      addressee: 'customer',
      body: [
        {
          de: 'Hiermit wird bestätigt, dass das Sprinklerschutzkonzept des FlexStore Shuttle die Anforderungen der genannten Grundlage erfüllt.',
          en: 'This certifies that the sprinkler protection concept of the FlexStore Shuttle meets the requirements of the stated basis.',
        },
      ],
      reference: 'Z-2026-0412',
      basis: sprinklerConcept.title,
      validityYears: 4,
    },
  ],
}
