# CertFlow

A click-through showcase of a certification body digitising how it runs certification projects: from the customer's enquiry, through an AI-assisted check of technical drawings, to the issued certificate. UI terms are shown in German and English; code and docs use the English term.

## The procedure

**Enquiry** (_Anfrage_):
A customer's first contact asking to have a product or protection concept certified. An Enquiry opens a Certification Project.
_Avoid_: request, lead, ticket

**Certification Project** (_Zertifizierungsverfahren_):
The whole procedure for certifying one customer's product or protection concept, from the Enquiry to the Certificate.
_Avoid_: case, job, request, ticket

**Order** (_Auftrag_):
The customer's formal commission to certify their product or protection concept, given after the preliminary meeting inside a running Certification Project.
_Avoid_: request, application, Antrag

**Phase**:
One named stage of a Certification Project, such as the preliminary meeting, test planning or the fire tests. Phases run in a fixed order.
_Avoid_: step, stage, state

**Task**:
One piece of work inside a Phase that someone (the customer, an expert or the certification body) has to complete.
_Avoid_: ticket, issue, to-do

**Test Report** (_Prüfbericht_):
The experts' written result of the tests, which the certification body assesses before deciding on the Certificate.
_Avoid_: protocol, result sheet

**Certificate** (_Zertifikat_):
The certification body's confirmation that the product or protection concept meets its requirements; the successful end of a Certification Project.
_Avoid_: approval, license, seal

## Technical drawings

**Drawing Revision**:
One submitted version of a technical drawing. A rejected drawing is fixed by submitting the next Drawing Revision, never by changing an earlier one.
_Avoid_: upload, file, version

**Drawing Check**:
The AI's examination of one Drawing Revision against the applicable requirements. It only proposes Findings; an expert decides.
_Avoid_: scan, analysis, validation

**Finding**:
One place where a Drawing Revision breaks a stated requirement, citing that requirement. A Finding counts only once an expert confirms it.
_Avoid_: defect, issue, error, flaw

**Follow-up Task**:
A Task for the customer created from one confirmed Finding, closed when the customer has addressed it.
_Avoid_: rework ticket, correction request

## The workflow canvas

**Workflow**:
The visual map of a Certification Project's Phases as connected nodes, which lights up as the project advances.
_Avoid_: pipeline, flowchart, process model

**Process Node**:
A node in the Workflow standing for one Phase. It can be moved but never removed, because the Certification Project depends on it.
_Avoid_: step node, core node

**Catalog Node**:
A node the presenter adds to the Workflow from the Node Catalog, such as sending a mail or waiting for a deadline. It acts only when the project reaches it, and it changes nothing about the Certification Project itself.
_Avoid_: plugin, action, custom node

**Node Catalog**:
The set of ready-made Catalog Nodes available for adding to the Workflow.
_Avoid_: toolbox, palette, library
