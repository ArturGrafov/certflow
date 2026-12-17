/**
 * UI text, German first. `en` must carry exactly the keys of `de`: a missing
 * or extra key fails typecheck. Story text lives in the Scenario, not here.
 */
export const de = {
  'landing.lead': 'Ein Zertifizierungsverfahren, digital und Schritt für Schritt durchgespielt.',
  'landing.problem':
    'Zertifizierungsverfahren für Brandschutzprodukte und Schutzkonzepte laufen noch weitgehend über E-Mail, PDFs und manuelle Prüfungen. Niemand sieht auf einen Blick, wo ein Verfahren steht und wer auf wen wartet. Ein Mangel in den Zeichnungen, der erst nach der Buchung der Brandversuche auffällt, kostet beide Seiten Wochen.',
  'landing.changesHeading': 'Was CertFlow ändert',
  'landing.change1': 'Das ganze Verfahren als sichtbarer Workflow, von der Anfrage bis zum Zertifikat.',
  'landing.change2':
    'Eine KI-gestützte Zeichnungsprüfung schlägt Befunde früh vor; ein Sachverständiger entscheidet.',
  'landing.change3': 'Jeder Schritt mit Akteur und Datum nachvollziehbar, Nachforderungen gehen direkt an den Kunden.',
  'landing.start': 'Demo starten',
  'area.canvas': 'Workflow',
  'canvas.zoomIn': 'Vergrößern',
  'canvas.zoomOut': 'Verkleinern',
  'canvas.fit': 'An Bildschirm anpassen',
  'area.narration': 'Was gerade passiert ist',
  'area.project': 'Projekt',
  'lang.label': 'Sprache',
  'narration.step': 'Schritt',
  'narration.next': 'Weiter',
  'narration.back': 'Zurück',
  'narration.reset': 'Neustart',
  'narration.steps': 'Schritte',
  'tab.tasks': 'Aufgaben',
  'tab.timeline': 'Zeitleiste',
  'tasks.task': 'Aufgabe',
  'tasks.owner': 'Zuständig',
  'tasks.phase': 'Phase',
  'tasks.status': 'Status',
  'tasks.open': 'offen',
  'tasks.done': 'erledigt',
  'tasks.finding': 'Befund',
  'timeline.skipped': 'übersprungen',
  'footer.disclaimer':
    'Inoffizielle Demo, kein echtes System und keine echten Vorgänge. Kunde, Planer und Produkt sind fiktiv.',
  'footer.sourceIntro': 'Die Anforderungen stammen aus dem veröffentlichten',
  'footer.sourceTitle': 'SSI Flexi Shuttle Sprinklerschutzkonzept (VdS 3115, VdS CEA 4001)',
  'lang.de': 'DE',
  'lang.en': 'EN',
} as const

export type MessageKey = keyof typeof de
export type Dictionary = { readonly [K in MessageKey]: string }

export const en: Dictionary = {
  'landing.lead': 'A certification procedure, digitised and played through step by step.',
  'landing.problem':
    'Certification procedures for fire-protection products and protection concepts still run largely on email, PDFs and manual reviews. Nobody can see at a glance where a procedure stands and who is waiting for whom. A flaw in the drawings found only after the fire tests are booked costs both sides weeks.',
  'landing.changesHeading': 'What CertFlow changes',
  'landing.change1': 'The whole procedure as a visible Workflow, from the Enquiry to the Certificate.',
  'landing.change2': 'An AI-assisted Drawing Check proposes Findings early; an expert decides.',
  'landing.change3': 'Every step traceable with its actor and date, and follow-ups go straight to the customer.',
  'landing.start': 'Start demo',
  'area.canvas': 'Workflow',
  'canvas.zoomIn': 'Zoom in',
  'canvas.zoomOut': 'Zoom out',
  'canvas.fit': 'Fit to screen',
  'area.narration': 'What just happened',
  'area.project': 'Project',
  'lang.label': 'Language',
  'narration.step': 'Step',
  'narration.next': 'Next',
  'narration.back': 'Back',
  'narration.reset': 'Reset',
  'narration.steps': 'Steps',
  'tab.tasks': 'Tasks',
  'tab.timeline': 'Timeline',
  'tasks.task': 'Task',
  'tasks.owner': 'Owner',
  'tasks.phase': 'Phase',
  'tasks.status': 'Status',
  'tasks.open': 'open',
  'tasks.done': 'done',
  'tasks.finding': 'Finding',
  'timeline.skipped': 'skipped',
  'footer.disclaimer':
    'Unofficial demo, not a real system and no real records. The customer, planner and product are fictional.',
  'footer.sourceIntro': 'The requirements come from the published',
  'footer.sourceTitle': 'SSI Flexi Shuttle sprinkler protection concept (VdS 3115, VdS CEA 4001)',
  'lang.de': 'DE',
  'lang.en': 'EN',
}
