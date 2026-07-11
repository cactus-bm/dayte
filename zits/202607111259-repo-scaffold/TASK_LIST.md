# Task list: Bare project structure, README, and docs site for dayte

## Shared context (read this first — it accompanies every task)

`dayte` is a new open-source datetime library that is **day friendly**: it
treats the calendar day (not the instant/timestamp) as the primary unit of
most business logic. Its design will be heavily based on **EDTF (Extended
Date/Time Format)** and **ISO 8601-2** (the 2019 ISO 8601 extension that
standardises EDTF), which give first-class form to reduced-precision dates
(a year, a month), uncertain/approximate dates, seasons, sets/ranges of
dates, and open-ended intervals.

Repository facts:

- GitHub repo `cactus-bm/dayte`, public, default branch `main`. You are
  working on a feature branch in a git worktree — commit to the current
  branch; never push and never switch branches.
- The repo currently contains only `LICENSE` (MIT, Copyright 2026 Cactus
  Ltd) and the `zits/` issue-pipeline folder. **Do not modify either.**
- Two parallel implementations with matching APIs are planned: Python
  (→ PyPI as `dayte`, version string `0.0.1.dev0`) and TypeScript (→ npm as
  `dayte`, version string `0.0.1-dev.0`). Nothing is released; everything is
  pre-alpha.
- A docs site is served by GitHub Pages at the custom domain `dayte.dev`
  (DNS already configured at the registrar; Pages repo settings are applied
  by the operator at delivery, not by any task).

Binding constraints for every task:

- **No datetime functionality anywhere.** Placeholder modules expose a
  version constant only.
- No CI workflows other than the docs deployment workflow (Task 6).
- No publishing to PyPI/npm and no release automation.
- Do not create files outside the paths your task names.
- TDD: Tasks 3 and 4 have real test frameworks — write the test first,
  witness it fail (red), then make it pass (green), and commit only after
  both states are witnessed. Tasks 1, 2, 5, and 6 produce content/config
  with no test framework; for those, run the task's Verification commands
  and commit once they pass.
- Commit message format: `repo-scaffold: <short description>` (e.g.
  `repo-scaffold: add root .gitignore`).

The full intended repository layout, for orientation (each task creates only
its own slice):

```text
dayte/
├── LICENSE                      # existing — untouched
├── README.md                    # Task 2
├── .gitignore                   # Task 1
├── .github/workflows/deploy-docs.yml   # Task 6
├── docs/
│   ├── index.html               # Task 5
│   └── CNAME                    # Task 5
├── python/                      # Task 3
│   ├── pyproject.toml
│   ├── README.md
│   ├── src/dayte/__init__.py
│   └── tests/test_package.py
└── typescript/                  # Task 4
    ├── package.json
    ├── tsconfig.json
    ├── src/index.ts
    └── tests/package.test.ts
```

## Tasks

### Task 1: Root .gitignore

Create `.gitignore` at the repository root with exactly this content:

```gitignore
# macOS
.DS_Store

# Python
__pycache__/
*.py[cod]
*.egg-info/
.venv/
venv/
build/
dist/
.pytest_cache/
.mypy_cache/
.ruff_cache/

# Node
node_modules/
coverage/
*.tsbuildinfo
# No lockfile is committed at this stage (two devDependencies only —
# nothing meaningful to lock; revisit when dependencies grow)
package-lock.json
```

#### Verification

- `git check-ignore -v python/dist/x typescript/node_modules/x typescript/package-lock.json .DS_Store` reports a matching rule for every path.
- `git status` shows only `.gitignore` as a new file.

### Task 2: README.md

Create `README.md` at the repository root. Write it in fluent, plain
markdown prose (no HTML), with these sections in this order:

1. `# dayte` — followed by a one-line tagline: a day-friendly datetime
   library.
2. `## Why dayte` — a few short paragraphs on the philosophy: most business
   logic thinks in calendar days, not instants; the awkwardness of timezones
   and timestamps in existing datetime libraries is real, and it makes
   day-level work (e.g. "the 3rd of next month", "how many working days
   until X", "the same day next year") harder than it should be. `dayte`
   makes day-level reasoning the ergonomic default.
3. `## Standards-based` — state that `dayte` is heavily based on EDTF
   (Extended Date/Time Format) and ISO 8601-2, the 2019 extension to
   ISO 8601 that standardises EDTF, and briefly explain what those bring:
   reduced-precision dates (a year, a month), uncertain and approximate
   dates, seasons, sets of dates, and open-ended intervals.
4. `## Two languages, one API` — Python and TypeScript implementations with
   matching APIs; they will be published to PyPI and npm respectively, both
   under the name `dayte`. Neither is published yet.
5. `## Repository layout` — a short annotated tree showing `python/`
   (Python implementation → PyPI), `typescript/` (TypeScript implementation
   → npm), `docs/` (source of the documentation site), and `zits/` (issue
   pipeline artifacts — see the development process section). Use a fenced
   code block with the `text` language tag.
6. `## Development process` — describe the `zits/` folder honestly and
   briefly: it is the process used for the development of all software at
   Cactus. Every change is developed as an issue in
   `zits/{timestamp}-{slug}`, which moves through staged, committed
   artifacts: `SPECIFICATION.md` (the problem and requirements),
   `DESIGN_NOTE.md` (the proposed solution and its decisions),
   `TASK_LIST.md` (self-contained, parallelisable implementation tasks),
   and a `STATUS` file tracking implementation, testing, code review, and
   closure. Give a brief overview of the philosophy:
   - Each stage is produced from only the previous stage's artifact, so
     every document must stand alone — decisions live in committed
     documents, not in chat history, and the repository carries its own
     reasoning.
   - Implementation is test-driven, split into tasks that can be executed
     in parallel.
   - Every issue is reviewed before it closes — by a human or a conducting
     agent.
   State plainly that pull requests that do not contain a matching `zits/`
   folder in the house style are likely to be rejected.
7. `## Documentation` — link to `https://dayte.dev`.
8. `## Status` — explicit pre-alpha warning: no functionality exists yet,
   nothing is published, and the API has not been designed.
9. `## License` — MIT, linking to the `LICENSE` file.

#### Verification

- All nine sections present in order; the docs link points to
  `https://dayte.dev`; the EDTF / ISO 8601-2 basis is stated.
- No functionality claims — the README must not imply anything is usable
  or installable yet.

### Task 3: Python placeholder package

Create the `python/` directory containing a real, installable, functionality-free package.

Files to create:

- `python/pyproject.toml`:

```toml
[build-system]
requires = ["hatchling"]
build-backend = "hatchling.build"

[project]
name = "dayte"
version = "0.0.1.dev0"
description = "A day-friendly datetime library based on EDTF and ISO 8601-2 (pre-alpha, unreleased)"
readme = "README.md"
license = "MIT"
requires-python = ">=3.10"
classifiers = [
    "Development Status :: 2 - Pre-Alpha",
    "Programming Language :: Python :: 3",
]

[project.urls]
Homepage = "https://dayte.dev"
Repository = "https://github.com/cactus-bm/dayte"

[tool.hatch.build.targets.wheel]
packages = ["src/dayte"]
```

- `python/README.md` — three or four lines: this is the Python
  implementation of `dayte`, a day-friendly datetime library based on EDTF
  and ISO 8601-2; pre-alpha and unreleased; see the repository root README
  and `https://dayte.dev`.
- `python/src/dayte/__init__.py` — a module docstring describing the
  day-friendly / EDTF intent, then exactly one binding:

```python
__version__ = "0.0.1.dev0"
```

- `python/tests/test_package.py` — pytest tests:
  - `test_import_and_version`: `import dayte` succeeds and
    `dayte.__version__ == "0.0.1.dev0"`.
  - `test_version_matches_pyproject`: read `python/pyproject.toml` relative
    to the test file (`Path(__file__).resolve().parents[1] / "pyproject.toml"`),
    extract the `version = "..."` line with a regex, and assert it equals
    `dayte.__version__`.

#### TDD order

Write `tests/test_package.py` and `pyproject.toml` first, create a venv,
`pip install -e .` — the install fails or the import test fails (red);
then add `src/dayte/__init__.py`, reinstall, and watch both tests pass
(green).

#### Verification

From `python/` (in a scratch venv, e.g. `python3 -m venv .venv` — it is
git-ignored):

```bash
.venv/bin/pip install -e . pytest
.venv/bin/python -m pytest tests/ -v
```

Both tests pass. Do not commit the venv.

### Task 4: TypeScript placeholder package

Create the `typescript/` directory containing a real, buildable, functionality-free package.

Files to create:

- `typescript/package.json`:

```json
{
  "name": "dayte",
  "version": "0.0.1-dev.0",
  "description": "A day-friendly datetime library based on EDTF and ISO 8601-2 (pre-alpha, unreleased)",
  "license": "MIT",
  "type": "module",
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "files": ["dist"],
  "scripts": {
    "build": "tsc",
    "test": "vitest run"
  },
  "repository": {
    "type": "git",
    "url": "git+https://github.com/cactus-bm/dayte.git",
    "directory": "typescript"
  },
  "homepage": "https://dayte.dev",
  "devDependencies": {
    "typescript": "^5.5.0",
    "vitest": "^2.0.0"
  }
}
```

- `typescript/tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ES2022",
    "moduleResolution": "bundler",
    "declaration": true,
    "outDir": "dist",
    "rootDir": "src",
    "strict": true,
    "resolveJsonModule": true,
    "esModuleInterop": true,
    "skipLibCheck": true
  },
  "include": ["src"]
}
```

- `typescript/src/index.ts` — a doc comment describing the day-friendly /
  EDTF intent, then exactly one export:

```typescript
export const VERSION = "0.0.1-dev.0";
```

- `typescript/tests/package.test.ts` — a vitest test importing `VERSION`
  from `../src/index` and the version from `../package.json`, asserting
  they are equal.

Do not commit `node_modules/` or `package-lock.json` (both are git-ignored
by the root `.gitignore`; if that file does not exist yet in your checkout,
still do not stage them).

#### TDD order

Write `package.json`, `tsconfig.json`, and `tests/package.test.ts` first;
`npm install && npm test` fails because `src/index.ts` does not exist (red);
then add `src/index.ts` and watch the test pass (green).

#### Verification

From `typescript/`:

```bash
npm install
npm run build
npm test
```

Build succeeds (emits `dist/index.js` + `dist/index.d.ts`, both
git-ignored) and the test passes.

### Task 5: Docs landing page and CNAME

Create the `docs/` directory:

- `docs/CNAME` — a single line containing exactly `dayte.dev` (no scheme,
  no trailing slash).
- `docs/index.html` — a complete, self-contained landing page:
  - Semantic HTML5 (`<main>`, `<h1>`, `<p>`, `<a>`, `<footer>`), readable
    with CSS disabled.
  - All CSS inline in a single `<style>` block; **no JavaScript, no
    external requests of any kind** (no fonts, no CDNs, no images), so the
    page has zero dependencies to rot.
  - `<title>dayte</title>`, a `lang="en"` html attribute, viewport meta
    tag, and a short meta description.
  - Content (brief but real, not lorem ipsum):
    - The name `dayte` and the tagline: a day-friendly datetime library.
    - Two or three sentences: most business logic thinks in calendar days,
      not instants; existing libraries centre on timestamps and timezones
      and make day-level work awkward; `dayte` is heavily based on EDTF and
      ISO 8601-2 (reduced-precision, uncertain/approximate dates, seasons,
      sets, and intervals).
    - The planned Python (PyPI) and TypeScript (npm) packages, both named
      `dayte`.
    - A clear pre-release notice: nothing is published yet.
    - A link to `https://github.com/cactus-bm/dayte`.
  - Keep it tasteful and minimal — system font stack, one accent colour,
    sensible max-width, works in light and dark (a
    `prefers-color-scheme: dark` media query is enough).

#### Verification

- `python3 -c "import html.parser, pathlib; p = html.parser.HTMLParser(); p.feed(pathlib.Path('docs/index.html').read_text()); print('parsed ok')"` runs without error.
- `grep -c 'http' docs/index.html` — the only external URL present is the
  GitHub repository link.
- `cat docs/CNAME` prints exactly `dayte.dev`.

### Task 6: GitHub Pages deployment workflow

Create `.github/workflows/deploy-docs.yml` with exactly this content:

```yaml
name: Deploy docs

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: false

jobs:
  deploy:
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/configure-pages@v5
      - uses: actions/upload-pages-artifact@v3
        with:
          path: docs
      - id: deployment
        uses: actions/deploy-pages@v4
```

This is the **only** workflow in the repository — do not add test/lint CI.

#### Verification

```bash
python3 -c "import yaml, pathlib; yaml.safe_load(pathlib.Path('.github/workflows/deploy-docs.yml').read_text()); print('yaml ok')"
```

(If PyYAML is unavailable, `ruby -ryaml -e "YAML.load_file('.github/workflows/deploy-docs.yml'); puts 'yaml ok'"` is an acceptable substitute.)

## Parallelism

All six tasks touch pairwise-disjoint file sets and share no build outputs:

- **Batch 1 (fully parallel)**: Tasks 1, 2, 3, 4, 5, 6.

There are no sequential dependencies. The only soft interaction is Task 4's
reliance on the root `.gitignore` (Task 1) to keep `node_modules/`,
`dist/`, and `package-lock.json` out of git — Task 4 is explicitly
instructed not to stage those paths regardless, so the tasks remain safe to
run concurrently.

## Delivery notes (conductor/operator only — not part of any task)

After all tasks are merged to `main`:

1. Apply the one-time GitHub Pages settings (DNS at Hover is already
   configured):

```bash
gh api -X POST repos/cactus-bm/dayte/pages -f build_type=workflow
gh api -X PUT repos/cactus-bm/dayte/pages -f cname=dayte.dev -f build_type=workflow
```

2. Confirm the `Deploy docs` workflow run on `main` succeeds and
   `https://dayte.dev` serves the landing page.
3. Enable "Enforce HTTPS" in Settings → Pages once GitHub has issued the
   certificate (can take up to ~24 h):

```bash
gh api -X PUT repos/cactus-bm/dayte/pages -F https_enforced=true
```
