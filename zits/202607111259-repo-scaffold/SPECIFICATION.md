# Specification: Bare project structure, README, and docs site for dayte

## Background

`dayte` is a brand-new open-source datetime library whose guiding idea is to be
**day friendly**: it treats the calendar day — rather than the instant or the
timestamp — as the natural unit that most business logic actually works in.
Existing datetime libraries make day-level work (e.g. "the 3rd of next month",
"how many working days until X", "the same day next year") awkward, because
they centre everything on instants, timezones, and sub-second precision.
`dayte` aims to make day-level reasoning the ergonomic default.

The library's design will be heavily based on **EDTF (Extended Date/Time
Format)** and **ISO 8601-2** (the 2019 extension to ISO 8601 that standardises
EDTF's features), which provide first-class representations for the kinds of
day-friendly values `dayte` cares about: dates at reduced precision (a year, a
month), uncertain or approximate dates, seasons, sets and ranges of dates, and
open-ended intervals.

The library will ship in two parallel implementations with matching APIs:

- A **Python** package, eventually published to **PyPI** under the name `dayte`.
- A **TypeScript** package, eventually published to **npm** under the name `dayte`.

The repository is `cactus-bm/dayte` on GitHub. It is public and MIT licensed
(the `LICENSE` file already exists — Copyright 2026 Cactus Ltd). At the time of
this issue the repository contains only that `LICENSE` file.

The project will have a public documentation website served by **GitHub Pages**
at the custom domain **`dayte.dev`** (DNS is managed at the Hover registrar by
the project owner).

## Problem

The repository has no structure at all. Before any library code can be written,
contributors need:

- An agreed repository layout that cleanly houses two sibling language
  implementations (Python and TypeScript) that will each be packaged and
  published to their respective registries later.
- A README that explains what `dayte` is, its day-friendly philosophy, the
  dual-language plan, and how the repository is organised.
- A documentation site, published via GitHub Pages and reachable at
  `https://dayte.dev`, with an initial landing page so the domain is live from
  day one.

## Requirements

### R1 — Repository structure

- The repository must have a clear top-level layout with a dedicated home for
  each language implementation (Python and TypeScript), such that each can
  later carry its own packaging metadata, source tree, and tests without
  interfering with the other.
- Each language home must contain enough placeholder scaffolding (package
  metadata, an empty-but-importable package, a placeholder test) that the
  layout's intent is unambiguous to a new contributor, while deliberately
  containing **no library functionality** yet.
- The eventual publish targets (PyPI and npm, both under the name `dayte`)
  must be reflected in the placeholder package metadata, marked clearly as
  unreleased / pre-alpha.
- Standard repository hygiene files must exist where appropriate (ignore
  rules suited to Python, Node, and macOS development).

### R2 — README

- A top-level `README.md` must:
  - Introduce `dayte` and its day-friendly philosophy in a few short
    paragraphs.
  - State that the library will be heavily based on EDTF (Extended Date/Time
    Format) and ISO 8601-2, and briefly explain what those standards bring
    (reduced-precision, uncertain/approximate dates, seasons, sets, and
    intervals).
  - State that Python and TypeScript versions with matching APIs are planned,
    and that they will be published to PyPI and npm respectively.
  - Describe the repository layout.
  - Describe the `zits/` development process used for all software at
    Cactus: a brief overview of its philosophy, and a plain statement that
    pull requests not containing a matching `zits/` folder in the house
    style are likely to be rejected. When describing review, acknowledge
    that review before close is performed by a human or a conducting agent.
  - Link to the documentation site at `https://dayte.dev`.
  - Note the MIT license.
  - Make clear the project is at a pre-release stage.

### R3 — Documentation site on GitHub Pages at dayte.dev

- The repository must contain a documentation site that GitHub Pages can
  serve, with an initial landing page introducing `dayte` (it may be brief,
  but must not be an empty placeholder page).
- The site must be configured for the custom domain `dayte.dev` (including
  whatever in-repo configuration GitHub Pages requires for a custom domain).
- Publishing must be automated: pushing the default branch must result in the
  site being (re)deployed without manual steps beyond one-time repository
  settings.
- The DNS records for `dayte.dev` are already configured at Hover, and the
  one-time GitHub repository settings (enabling Pages, custom domain,
  enforcing HTTPS) are applied directly as part of delivering this issue —
  neither needs to be documented in the repository.

## Out of scope

- Any datetime functionality, API design, or library code.
- Actually publishing to PyPI or npm, and any release automation.
- CI for tests/linting (beyond the docs deployment automation required by R3).
- Registering or configuring the `dayte.dev` domain itself — only the in-repo
  configuration and the documentation of the required DNS records.

## Acceptance criteria

- A new contributor cloning the repository can tell, from the layout and
  README alone, what `dayte` is, where each language implementation lives,
  and where the docs site is served from.
- After the one-time repository settings and DNS records are applied, the
  site deploys automatically on push to the default branch and is reachable
  at `https://dayte.dev`.
- The repository contains no functional library code.
