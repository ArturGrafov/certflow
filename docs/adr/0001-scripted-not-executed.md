# The Certification Project is scripted, not executed

CertFlow plays back one fixed Certification Project, step by step, each time the presenter clicks Next. No workflow engine runs it, and there is no backend. The Workflow canvas presents the script: Process Nodes light up as the script reaches them, and Catalog Nodes the presenter adds only narrate what they would do. The Drawing Check is a loading animation followed by prepared Findings: Drawing Revision A fails with three, and Drawing Revision B passes. The whole page is static and hosted on GitHub Pages. We chose this because CertFlow is shown live over a screen share and opened later by people following a shared link. Both need the same story every time, and they need it to run with nothing to host, no login, no AI cost and nothing that can fail mid-interview.

## Considered Options

- **A real workflow engine executing a declarative process definition**: this would prove more about orchestration, but rejected: the showcase is about the business process, and a live engine adds states the presenter has to steer around.
- **A real AI Drawing Check (vision model on the drawing)**: rejected on cost, needing an API key in a public page, and non-deterministic results in front of an audience.
- **Hosting behind a login (e.g. Cloudflare Access)**: unnecessary once the customer and product are fictional; it would only add friction for people opening the shared link.

## Consequences

- Moving Process Nodes and adding Catalog Nodes never changes the Certification Project's course; only Reset removes added nodes.
- Back, Reset and jumping to any step are cheap, because each state is a step in the script.
- The README and the page footer say plainly what is simulated. The requirements behind the Findings are real and cite their source (the published SSI Flexi Shuttle sprinkler protection concept, VdS 3115 and VdS CEA 4001). The customer, the planner and the product are fictional.
- Replacing the fake Drawing Check with a real one later means implementing its interface, not rewriting the script's consumers.
