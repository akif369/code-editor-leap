# LEAP

**Lightweight Exam-focused Advanced Programming editor**

> LEAP is a desktop code editor built with **Electron.js** designed specifically for college lab evaluations and exams. It enforces an exam-safe environment (no copy/paste, restricted devtools) and pairs with a mobile progress-tracking app so instructors can monitor students in real-time.

---

## Key goals

* Provide an exam-friendly code editor for timed lab evaluations.
* Prevent cheating vectors like clipboard copy/paste and external text injection.
* Enable instructors to monitor student progress and submissions via a mobile dashboard.
* Be lightweight, offline-capable, and easy to deploy in college labs.

---

## Features

* **No copy / paste**: System clipboard access restricted during exam sessions.
* **Context-menu & selection controls**: Right-click, selection-based copy, and keyboard shortcuts for copy/paste are disabled when in locked (exam) mode.
* **Restricted devtools**: DevTools and external inspection are disabled in exam mode.
* **Offline-first**: Students can code without network access; submissions are cached and synced when allowed.
* **Mobile progress tracking**: Mobile dashboard (separate app) connects to the local or cloud server to show ongoing progress, time remaining, and submission status.
* **Per-lab configuration**: Instructors can configure rules per lab (allowed languages, time limits, autosave interval, plagiarism checks disabled/enabled for post-eval analysis).
* **Session logging**: Keystroke/session logs (configurable and privacy-aware) to help detect suspicious behaviour.
* **Pluggable editor**: Uses Monaco/CodeMirror as the editor core within Electron.

---

## Tech stack

* **Electron.js** — Desktop shell & native integrations
* **Node.js** — Backend within Electron and server components
* **Monaco Editor** (or CodeMirror) — Code editing UI
* **SQLite / LevelDB** — Local data store for offline mode
* **Express / Fastify** — Optional local server to expose progress API
* **Mobile app** — (iOS / Android) — consumes tracking API (separate repo / binary)

---

## Quick start (developer)

> These commands assume Node.js and npm/yarn are installed.

```bash
# install
npm install

# run dev (Electron + renderer)
npm run dev

# package for production (example using electron-builder)
npm run build
```

## Environment & config

Create a `.env` in the project root (example keys):

```
NODE_ENV=production
TRACKING_SERVER_URL=https://tracking.example.edu
LAB_ID=CS101-LAB1
ALLOW_NETWORK=false
```

* `TRACKING_SERVER_URL` — URL the mobile dashboard and instructor console will connect to (can be local network URL for campus deployments).
* `ALLOW_NETWORK` — When `false`, the app operates offline and only enables syncing when exam ends or when permitted.

---

## How exam mode works (implementation notes)

1. Instructor creates a lab session and distributes credentials or a session code.
2. Student opens LEAP, enters session code — app switches to **Exam Mode**.
3. In Exam Mode:

   * Clipboard access is disabled using Electron's `globalShortcut` and `clipboard` APIs and by removing menu accelerators.
   * Context menus are suppressed and `document.execCommand('copy')` / `cut` / `paste` handlers are prevented in the renderer.
   * DevTools opening is blocked (`BrowserWindow` creation options and disabling accelerator keys).
   * External file import is restricted (file open allowed only for permitted file types if configured).
4. The app logs actions to a local encrypted store and streams lightweight progress events to the instructor dashboard when networking is allowed.

> Security note: Disabling clipboard and devtools in Electron increases tamper-resistance but cannot guarantee absolute security on unmanaged machines. For high-stakes exams, run LEAP in a managed lab environment or combined with OS-level kiosk lockdown.

---

## Mobile tracking (overview)

The mobile app / instructor dashboard consumes a small set of APIs from the LEAP tracking server. Minimal suggested endpoints:

* `POST /api/session/:sessionId/progress` — student -> sends periodic progress payloads
* `POST /api/session/:sessionId/submit` — final submission with files + metadata
* `GET /api/session/:sessionId/students` — instructor -> list student statuses
* `GET /api/session/:sessionId/student/:studentId/logs` — instructor -> fetch action logs

**Progress payload example**

```json
{
  "studentId": "s12345",
  "timestamp": "2025-08-11T06:30:00Z",
  "cursorPosition": {"line": 120, "col": 5},
  "file": "main.py",
  "charsTyped": 342,
  "idleSeconds": 12
}
```

---

## Code structure (suggested)

```
/ - root
  /app - electron main process
    main.js
    preload.js
  /renderer - web UI (React/Vue)
    index.jsx
  /editor - Monaco integration
  /services - tracking & sync logic
  /data - local DB & logs
  package.json
```

---

## Privacy & ethics

* Only collect the minimum data required for evaluation (progress timestamps, keystroke metadata, submissions).
* Make logging configurable and obtain consent where required.
* Retain session data only as long as needed and provide export/removal options for institutions and students.

---

## Deployment & lab setup

* For on-campus deployments, provide a local tracking server reachable via the campus LAN.
* Use managed OS kiosks or student VM images to reduce risk of tampering.
* Test for accessibility and allowed assistive technologies per institution policy.

---

## Contribution

Contributions welcome! Please follow `CONTRIBUTING.md` guidelines (code style, tests, security disclosure). Use feature branches and opening PRs against `develop`.

---

## Limitations & future work

* Current copy/paste restrictions are best-effort inside Electron; we'll explore OS-level kiosk integrations for stronger lockdown.
* Add built-in plagiarism detection and code similarity scoring (post-exam analysis).
* Add automatic environment provisioning for reproducible grading.

---

## License

MIT — see `LICENSE` for details.

--

