# Design note: Bare project structure, README, and docs site for dayte

## Context (self-contained — the task-list agent sees only this file)

`dayte` is a new open-source datetime library that is **day friendly**: it
treats the calendar day (not the instant/timestamp) as the primary unit of
most business logic.
Its design will be heavily based on **EDTF (Extended Date/Time Format)** and
**ISO 8601-2** (the 2019 ISO 8601 extension that standardises EDTF), which
give first-class form to reduced-precision dates (a year, a month),
uncertain/approximate dates, seasons, sets/ranges of dates, and open-ended
intervals.

Facts about the repository:

- GitHub repo `cactus-bm/dayte`, public, default branch `main`.
- Currently contains **only** a `LICENSE` file (MIT, Copyright 2026 Cactus
  Ltd). There is no README, no source, no CI, no CLAUDE.md.
- Two parallel implementations with matching APIs are planned: Python
  (→ PyPI as `dayte`) and TypeScript (→ npm as `dayte`). Neither is released;
  everything is pre-alpha.
- A docs site will be served by GitHub Pages at the custom domain
  **`dayte.dev`**; DNS is managed at the Hover registrar by the project
  owner (James).

This issue delivers only the scaffold: repository layout with placeholder
packages, the README, and the auto-deploying docs site. **No datetime
functionality, no API design, no publishing automation, no test/lint CI**
(the only workflow allowed is the docs deployment one).

## Proposed solution

### Repository layout

```text
dayte/
├── LICENSE                      # already present — do not touch
├── README.md                    # new
├── .gitignore                   # new — Python + Node + macOS rules
├── .github/
│   └── workflows/
│       └── deploy-docs.yml      # new — GitHub Pages deployment
├── docs/
│   ├── index.html               # new — landing page (static, no build step)
│   └── CNAME                    # new — contains `dayte.dev`
├── python/
│   ├── pyproject.toml           # new — placeholder packaging for PyPI
│   ├── src/
│   │   └── dayte/
│   │       └── __init__.py      # new — version only, no functionality
│   └── tests/
│       └── test_package.py      # new — placeholder import/version test
└── typescript/
    ├── package.json             # new — placeholder packaging for npm
    ├── tsconfig.json            # new
    ├── src/
    │   └── index.ts             # new — version only, no functionality
    └── tests/
        └── package.test.ts      # new — placeholder import/version test
```

Decision: plain top-level `python/` and `typescript/` directories rather than
a monorepo tool (nx/turbo/pants). Each ecosystem stays fully idiomatic and
independently packageable, and nothing couples the two builds. This mirrors
how other dual-language libraries organise themselves and adds zero tooling
overhead now.

### Python placeholder package (`python/`)

- `pyproject.toml` using the modern PEP 621 metadata table with the
  **hatchling** build backend (lightweight, src-layout friendly, no
  setup.py). Key fields:
  - `name = "dayte"`, `version = "0.0.1.dev0"` (explicitly a dev release so
    it cannot be mistaken for a usable version).
  - `description`, `readme`, `license = "MIT"`, `requires-python = ">=3.10"`.
  - Classifier `Development Status :: 2 - Pre-Alpha`.
  - Project URLs pointing at `https://dayte.dev` and the GitHub repo.
- `src/dayte/__init__.py` defines only `__version__ = "0.0.1.dev0"` and a
  module docstring describing the day-friendly / EDTF intent.
- `tests/test_package.py` is a pytest test asserting `import dayte` works and
  `dayte.__version__` matches the pyproject version string. This is the
  "placeholder test" required by the spec — it proves the layout is a real
  installable package without adding functionality.
- Use a `src/` layout (not flat) so the package cannot be imported by
  accident from the repo root — the standard modern guard.

### TypeScript placeholder package (`typescript/`)

- `package.json`:
  - `name: "dayte"`, `version: "0.0.1-dev.0"` (npm's analogue of the Python
    dev version), `license: "MIT"`.
  - `description` mentioning day-friendly + EDTF/ISO 8601-2 basis.
  - `main`/`types` pointing into `dist/`, a `build` script running `tsc`,
    and a `test` script running **vitest**.
  - devDependencies: `typescript` and `vitest` only. No runtime
    dependencies — the library intends to stay dependency-free.
  - `repository`/`homepage` fields pointing at the GitHub repo and
    `https://dayte.dev`.
- `tsconfig.json`: strict mode, `src` → `dist`, ES2022 target, declaration
  output — minimal but real, so `npm run build` works from day one.
- `src/index.ts` exports only `export const VERSION = "0.0.1-dev.0"` with a
  doc comment describing the intent.
- `tests/package.test.ts` is a vitest test asserting `VERSION` equals the
  package.json version. Same rationale as the Python placeholder test.
- Commit no lockfile yet: with only two devDependencies there is nothing
  meaningful to lock, and a lockfile committed now instantly goes stale.

### README (`README.md`)

Sections, in order:

1. Title + one-line tagline ("a day-friendly datetime library").
2. **Why dayte** — a few short paragraphs on the day-friendly philosophy:
   most business logic thinks in calendar days, not instants; the awkwardness
   of timezones and timestamps in existing libraries is real, and they make
   day-level work harder than it should be.
3. **Standards-based** — state that the library is heavily based on EDTF
   (Extended Date/Time Format) and ISO 8601-2, and briefly explain what
   those bring: reduced-precision dates, uncertain/approximate dates,
   seasons, sets of dates, and (open-ended) intervals.
4. **Two languages, one API** — the Python and TypeScript plan and eventual
   PyPI/npm publication under the name `dayte`.
5. **Repository layout** — short annotated tree matching the layout above,
   including `zits/`.
6. **Development process** — the `zits/` issue pipeline used for all
   software development at Cactus: staged, committed artifacts
   (specification → design note → task list → implementation), a brief
   overview of the philosophy (self-contained stage artifacts, decisions in
   committed documents, test-driven parallel tasks, and review before close
   by a human or a conducting agent), and a plain statement that pull
   requests without a matching `zits/` folder in the house style are likely
   to be rejected.
7. **Documentation** — link to `https://dayte.dev`.
8. **Status** — explicit pre-release / pre-alpha warning: nothing is
   published yet and APIs do not exist yet.
9. **License** — MIT, link to `LICENSE`.

### Docs site (GitHub Pages at dayte.dev)

Decision: a **hand-written static `docs/index.html`** (self-contained, inline
CSS, no JavaScript, no build step) deployed by a **GitHub Actions workflow**
using the official Pages actions. Rationale:

- The spec needs a live, non-empty landing page — not a doc system. A static
  page has zero dependencies to rot; a generator (MkDocs/VitePress/Jekyll)
  can be introduced later by changing only the workflow's build step.
- Actions-based deployment (`actions/upload-pages-artifact` +
  `actions/deploy-pages`) is GitHub's current recommended mechanism and
  keeps `main` as the single branch (no `gh-pages` branch to maintain).

Workflow `.github/workflows/deploy-docs.yml`:

- Trigger: `push` to `main` (plus `workflow_dispatch` for manual redeploys).
- Permissions: `pages: write`, `id-token: write`, `contents: read`.
- Steps: checkout → `actions/configure-pages@v5` →
  `actions/upload-pages-artifact@v3` with `path: docs` →
  `actions/deploy-pages@v4`, in a `github-pages` environment.

Landing page content (brief but real, per spec): the `dayte` name and
tagline, two or three sentences on the day-friendly philosophy and the
EDTF / ISO 8601-2 foundation, a pre-release notice, and a link to the GitHub
repository. Must also render acceptably with CSS disabled (semantic HTML).

Custom domain plumbing:

- `docs/CNAME` containing exactly `dayte.dev` (harmless under Actions
  deployment and makes the intended domain visible in-repo).
- No deployment documentation file is needed: DNS for `dayte.dev` is already
  configured at Hover, and the one-time GitHub Pages settings (Source =
  "GitHub Actions", custom domain `dayte.dev`, "Enforce HTTPS" once the
  certificate is issued) are applied directly as part of delivering this
  issue — via the GitHub UI or `gh api` — rather than recorded in-repo.

### Hygiene files

- Single top-level `.gitignore` covering Python (`__pycache__/`, `*.egg-info/`,
  `.venv/`, `dist/`, `build/`, `.pytest_cache/`), Node (`node_modules/`,
  `dist/`, `coverage/`), and macOS (`.DS_Store`). One file at the root is
  enough at this size; per-directory ignores can come later if the roots
  diverge.

## Constraints and non-goals (binding on later stages)

- Do not modify `LICENSE`.
- No datetime functionality anywhere — placeholder modules expose a version
  constant only.
- No CI beyond `deploy-docs.yml` (no test/lint workflows in this issue).
- No publishing automation and no publish attempt to PyPI/npm.
- The Python and TypeScript version strings must stay in lock-step with
  their packaging metadata (the placeholder tests enforce exactly this).
- Verification commands that must pass at the end:
  - `python -m pytest` from `python/` (after `pip install -e .`).
  - `npm install && npm run build && npm test` from `typescript/`.
  - The docs workflow YAML parses and the site deploys on push to `main`
    once Pages is enabled.
- Delivery includes applying the one-time Pages settings (Source = "GitHub
  Actions", custom domain `dayte.dev`, enforce HTTPS when available) —
  Hover DNS is already configured, so no DNS work or documentation remains.
