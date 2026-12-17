# Coding standards

Judgement calls the reviewer enforces. Anything mechanical belongs in ESLint, tsc or CI instead. Vocabulary comes from `GLOSSARY.md`.

## The Scenario is the only place the story lives

Narration, Phases, Tasks, Findings, drawings' Finding coordinates, documents and dates are Scenario data. A component that hard-codes a sentence of the story, a Finding or a step number is the wrong change: a second scenario must be a data change.

## Views derive, playback decides

The project state at a position is the fold of the playback sequence up to it. Views read that derived state and call playback's operations; they never keep their own copy of project progress. A feature that needs a view to remember what happened is a missing effect in the Scenario.

## Every visible string exists in both languages

German first, English alongside, in the Scenario, the Node Catalog or the UI dictionary. No literal user-facing text in templates.

## Findings cite their source

Every Finding names its requirement, the measured and required value, and the published source. A Finding without a real source does not ship; the fictional parts are the customer, planner, product and dates, never the requirements.

## Lifecycles are tested past their end

Next on the last step, Back on the first, a loop crossed twice, a Catalog Node added behind the current step, Reset after edits: test the first event after every boundary.

## Simulation stays honest

Anything simulated (the Drawing Check, Catalog Node effects, illustrative figures) is labelled as such where a visitor sees it or in the README's "Real vs simulated". Never imply a mail was really sent or a model really ran.
