# DE-Nile

DE-Nile is a piping and instrumentation diagram (P&ID) editor
and read-only viewer for Cal Poly Space Systems' NILE test
stand. Editors can place and connect equipment, configure
telemetry bindings, and save or export diagrams. The viewer
embeds in RiverDash and displays pressure readings and
equipment states from the dashboard's data feed.

- Scrum Master: Valerie Truong
- Product Owner: Stella Daoud
- Software Lead: Emilia Vu

## Live Demo

[Open the hosted demo](https://de-nile.vercel.app/?pipelineDemo=1).
No account is required. Choose **Continue as demo editor** to work
with a sample diagram, or **Continue as demo admin** to open
Users & Roles. Refreshing resets demo changes.

[Open the deployed app](https://de-nile.vercel.app/) to sign in
with a team account.

## Figma Storyboards 
Last Edited September 25th
https://www.figma.com/board/iaPyGWqb6cJUToBCncBMBn/NEW-DE-NILE-Database-Schema?node-id=10433-83&t=YiRadHOKKn3boyrd-1

## Development

Use Node.js 22.12 or later and npm. From the repository root,
install dependencies and build the shared viewer package:

```sh
npm ci
npm ci --prefix packages/express-backend
npm run build --workspace=@de-nile/pid-viewer
```

Copy the backend environment template and set
`SESSION_SECRET` to a new random value. Keep the generated
secret in your untracked local `.env`.

```sh
cp packages/express-backend/.env.example packages/express-backend/.env
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Start the backend in one terminal and the frontend in another:

```sh
npm run dev --prefix packages/express-backend
npm run dev --workspace=de-nile
```

Open **http://localhost:5173**. The frontend forwards API
requests to the backend on port 8000. Leave `MONGODB_URI` and
`SMTP_HOST` blank to use local JSON storage and see
verification codes in the backend terminal. Sign up with an
allowed email address (Cal Poly by default), verify the code,
and use the backend's role script to give your local account
editor access:

```sh
npm run set-role --prefix packages/express-backend -- --email you@calpoly.edu --role editor
```

Use your signup email in that command. The backend guide
covers shared MongoDB, email, and admin accounts.
[Backend setup](packages/express-backend/README.md)

To demo the whole editor workflow without an account or backend,
open `/?pipelineDemo=1` and choose **Continue as demo editor**.
Open the sample, make edits, save, reopen, and export. Choose
**Preview saved diagram** to open the packaged RiverDash viewer
with simulated telemetry, or load the downloaded JSON in that
preview. In **Profile & teams**, switch between Operator,
Editor, and Admin. Choose **Continue as demo admin** at sign-in
to open Users & Roles directly. Demo admins can create teams, manage
sample members, and save practice invites. Refreshing resets
the demo's changes.

## Repository Structure

DE-Nile is an npm workspace repository. The standalone frontend
and the reusable viewer are separate packages so RiverDash can
embed the viewer without importing the standalone application.

```text
DE-Nile/
├── packages/
│   ├── react-frontend/          # Standalone React + TypeScript application
│   │   ├── src/
│   │   │   ├── diagram/         # Startup layout and shared editor node types
│   │   │   ├── App.tsx          # Existing interactive diagram canvas
│   │   │   ├── main.tsx         # Application entry and optional demo routing
│   │   │   ├── ViewerDemo.tsx   # Simulated viewer integration example
│   │   │   ├── demo.css         # Styles scoped to the optional demo
│   │   │   └── assets/          # Frontend image assets
│   │   └── package.json         # Development server and frontend build commands
│   ├── pid-viewer/              # @de-nile/pid-viewer npm package
│   │   ├── src/
│   │   │   ├── diagram.ts      # Configuration schema, types, and validation
│   │   │   ├── telemetry.ts    # Read-only RiverDash adapter and display formatting
│   │   │   ├── PIDViewer.tsx   # Embedded read-only React Flow viewer
│   │   │   ├── symbols.tsx     # Team equipment SVG symbols
│   │   │   ├── example-diagram.json
│   │   │   ├── style.css       # Viewer styles
│   │   │   ├── index.ts        # Public component, adapter, and type exports
│   │   │   └── bundle.ts       # Library build entry, including CSS
│   │   ├── tests/              # Configuration, telemetry, and viewer tests
│   │   ├── scripts/            # Build helpers for packaged assets
│   │   ├── dist/               # Generated JavaScript, declarations, CSS, and example
│   │   ├── package.json        # Package exports, dependencies, and build commands
│   │   └── README.md           # Package usage and RiverDash integration guide
│   └── express-backend/         # Express authentication server
├── docs/
│   └── data-format.md          # Version 1 saved P&ID configuration format
├── scripts/
│   └── check-riverdash.mjs      # Optional check against compiled RiverDash classes
├── package.json                # npm workspaces and repository-level commands
├── package-lock.json           # Locked workspace dependency versions
├── .gitignore                  # Dependency and generated-output exclusions
├── .prettierrc                 # Shared formatting configuration
├── AGENTS.md                   # Instructions for coding agents
├── SPEC.md                     # Requirements, scope, and acceptance criteria
├── project-context.md          # Confirmed decisions and open integration questions
├── contributing.md             # Team contribution guidelines
└── README.md                   # Project overview and development setup
```

This tree highlights the main source and documentation files;
build configuration, reference documents, and other supporting
files are omitted for readability.

### Package Responsibilities

- **`react-frontend`** runs the standalone application. Its
  default view uses the team’s authentication flow and diagram
  canvas. The optional `/?viewerDemo=1` view connects simulated
  telemetry to the original diagram components using the package's
  shared reading types and formatter after sign-in or continuing
  as a viewer.
- **`pid-viewer`** is the package RiverDash imports. It
  validates saved diagrams, renders equipment and connections,
  and reads telemetry through the host-provided data source. It
  does not create a hardware connection or send hardware
  commands. Equipment positions remain fixed during monitoring,
  and the host can supply the team's SVG components through
  `renderSymbol`.
- **`express-backend`** provides account creation, sign-in,
  email verification, password reset, and roles. It has its own
  package and setup instructions in
  [the backend README](packages/express-backend/README.md).
  Start it separately for authentication; the embedded viewer
  continues to read telemetry from RiverDash's shared data
  table.

Treat `dist/` and npm package tarballs as generated output.
Rebuild the viewer package after changing its source files.

## RiverDash integration handoff

The monitoring demo keeps readings separate from the saved diagram and locks
editing. A shared diagram controller is also available for switching between
editing and monitoring; see [shared diagram state](docs/shared-diagram-state.md)
for how to use it. The default application uses the editor and diagram library
from main.

The full team-layout sample and install instructions are in
[the RiverDash handoff guide](docs/riverdash/README.md).
Open `/?viewerDemo=1&packageDemo=1` during development to preview the
actual packaged viewer with that layout and simulated telemetry.

## Testing

### Running the tests

The backend isn't an npm workspace, so it gets its own install:

```sh
npm ci
npm exec --workspace=de-nile -- playwright install chromium
npm ci --prefix packages/express-backend
npm run build
npm test
```

`npm test` runs Vitest unit tests, the Jest sign-in component
test, Playwright browser tests, and backend tests. The Jest
test drives email and password inputs, the password visibility
toggle, sign-in error handling, and guest access.

```sh
npm run test:jest                                 # Sign-in component
npm run test --workspace=de-nile                  # react-frontend
npm run test --workspace=@de-nile/pid-viewer      # pid-viewer
npm test --prefix packages/express-backend        # all backend tests
npm run test:system --prefix packages/express-backend  # system tests only
```
### Part 1: Test-Driven Development

**Tool:** Vitest (+ Supertest for the system test)
**Files:** `packages/pid-viewer/tests/diagram.test.ts`,
`packages/express-backend/test/validateDiagram.test.js`,
`packages/express-backend/test/diagrams.test.js`

**Requirement:** A pipe must connect two different components.
The editor already stopped you from drawing a pipe from a
component to itself but an imported file could still contain
one, and the API would save one and reply `201 Created`.

**Red:** These were written before any code
changed, and all three failed for the right reason:

| Test | Level | Result before the fix |
|---|---|---|
| The shared diagram schema rejects a pipe that connects a component to itself | Unit (`pid-viewer`) | The schema accepted the diagram |
| `diagramProblem` returns "Pipe loop connects tank1 to itself." | Unit (backend validation, new file) | Returned `null` (no problem found) |
| Saving a diagram with a self-loop pipe through `POST /api/diagrams` is refused | System | Got `201` where `400` was expected |

**Green:** One
`source === target` check in the schema
(`pid-viewer/src/diagram.ts`) and one in the backend validation
(`express-backend/src/diagrams/validateDiagram.js`).

**Refactor:**

- The frontend now has one shared `connectsToItself()` helper in
  `@de-nile/pid-viewer`. The editor (`canConnect` in
  `pipes.ts`) and the importer (the schema) both use it, so the
  two rules can't drift apart.
- On the backend, the two checks on a pipe's ends (both
  components exist, and they are different) are grouped into one
  helper, `pipeEndsProblem()`.
All tests stayed green after each refactoring step.

### Part 2: Unit Tests

**Tool:** Vitest
**Files:** `packages/react-frontend/tests/componentStates.test.ts`,
`packages/pid-viewer/tests/telemetry.test.ts`

Unit tests call one function at a time with a known input and check
its result. These four tests cover two functions: `normalizeVisualState`
and `formatReading`.

| Test | Behavior verified |
|---|---|
| Maps valid tank readings to display states | `full`, `half`, and `empty` select the matching tank states |
| Rejects unsupported or missing tank readings | Returns `undefined` instead of choosing a tank state |
| Formats a pressure reading of zero | Displays `0.0 kPa` with the configured precision and unit |
| Handles missing telemetry | Displays `Unavailable`, so missing data is distinguishable from zero |

**Setup:** none beyond the project dependencies. These tests call the
functions directly and need no server, database, account, or hardware.
Run them with `npm run test:unit`.

**Limitations:** these tests check the mapping and formatting logic.
They do not check how the readings look in the browser.

### Part 3: System Tests

**Tool:** Vitest + Supertest
**File:** `packages/express-backend/test/system.test.js`

A system test drives one feature end to end through the real
Express app: HTTP route → session and role check
(`requireRole`) → validation → data store → HTTP response. Each
test checks the response **and** what was actually saved.

| Test | Feature verified |
|---|---|
| An editor saves a diagram and gets it back | Create → stored → listed in the library → reopened with layout, pipes and telemetry bindings intact |
| Saves a new version without overwriting a newer save | Version 2 is saved; a save based on version 1 gets 409 and storage keeps version 2 |
| Refuses an operator's save | 403 "This needs editor permissions." and nothing is stored |
| Refuses requests from someone not signed in | 401 and nothing is stored |
| Operators only open the active diagram | Live diagram opens; a draft gets 403 `NOT_ACTIVE` |
| Rejects a pipe to a missing component | 400 "Pipe line1 connects to a missing component." |
| Rejects a diagram without a name | 400 "Give the diagram a name." |
| A new teammate signs up, verifies and signs in | Account stored unverified with a hashed password → sign-in refused (403) → emailed code verifies → signed in |

**Setup:** none. The tests use a temporary JSON data folder
instead of MongoDB and capture emails instead of sending them,
so no `.env` or database is needed. `test/mongo.test.js` runs
the same stores against a real MongoDB when `TEST_MONGODB_URI`
is set, and is skipped otherwise.

**Limitations:** the system tests stop at the API. They don't
send real email or exercise the React pages.

### Part 4: UI Tests

**Tool:** Playwright (Chromium)
**File:** `packages/react-frontend/e2e/monitoring.spec.ts`

The tests follow this user story: as an operator, I want to see when
readings stop updating and when they recover, without moving the diagram.
Each test opens the monitoring demo and clicks **Continue as viewer**.

| Test | Feature verified |
|---|---|
| Pauses simulated updates | Valve and pressure readings change to `Stale` after five seconds; the valve stops showing OPEN/CLOSED and equipment positions stay fixed |
| Resumes simulated updates | Current valve states and pressure readings return, stale text clears, and equipment positions stay fixed |

**Setup:** install the test browser with
`npm exec --workspace=de-nile -- playwright install chromium`, then run
`npm run test:ui`. Playwright starts its own local server on port 4175.
The tests supply a signed-out session response and use local simulated
readings, so no backend, account, database, or hardware is needed.
The browser clock advances through the timeout without a real five-second wait.

**Limitations:** these tests use desktop Chromium and simulated telemetry.
They do not check real sign-in, live RiverDash data, other browsers, or
smaller screen sizes. See [TESTING.md](TESTING.md) for more setup details
and tests we would add next.

## Access Control (TE6)

### Sign-up and email verification
![Sign-up sequence diagram](docs/te6/signup.png)

### Sign-in
![Sign-in sequence diagram](docs/te6/signin.png)

### Protected request (admin-only route)
![Protected request sequence diagram](docs/te6/protected.png)

## Additional Documentation

- [P&ID data format](docs/data-format.md)
- [Viewer package and RiverDash integration](packages/pid-viewer/README.md)
- [Software Requirements Document](DE-Nile-SRD.docx)
- [Project specification](SPEC.md)
- [Confirmed project context](project-context.md)
- [Contribution guidelines](contributing.md)

Real telemetry tag contracts, host disconnect signaling, and
final CPSS symbol approval remain open. The GDT adapter uses a
provisional five-second update-silence timeout; see the package
README for cached-value handling and configuration. See
`SPEC.md` and `project-context.md` for project constraints.
