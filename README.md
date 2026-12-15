# Automotive & Intelligent Mobility Engineering Portfolio - v1.0.0

## Release 1.0.0 - locally validated, deployment pending

This version introduces an Astro static-site shell and a typed TypeScript data layer while retaining the tested client-side rendering logic from v0.8. The original catalogue JSON files, SVG diagrams, image-credit metadata, and Python lab results have been carried over. Hash-based navigation is deliberately retained to avoid breaking deep links on GitHub Pages. This is a staged migration, not a fully componentized rewrite of each screen. No company-internal artifacts or test execution history are claimed.

## Open immediately (no installation)

Open `preview/index.html` in Chrome/Edge/Firefox. This is a single-file **offline fallback**, generated from the same source components, CSS, JS and data. It is not the output of `astro build`. The original diagrams and examples are embedded; optional external images still require network access. No local server is needed for this fallback.

To regenerate it with Node.js 22:

```sh
npm run build:offline
```

## Astro local development

Node.js 22.12+ and npm are required. From the repository root:

```sh
npm install
npm run check:data
npm run check:types
npm run dev
```

Open the address printed by Astro, normally `http://localhost:4321/`.

For a production build and local preview:

```sh
npm run build
npm run preview
```

The Astro 5 and TypeScript 5.9 production build, data validation and type checks passed locally. Dependencies are recorded in package-lock.json; use npm ci for reproducible Node installations.

## Source structure

```text
src/
  pages/index.astro             Static entry page
  layouts/BaseLayout.astro      Document metadata and CSS
  components/                  Sidebar, Header, PortfolioShell
  data/catalogues.ts           Typed JSON and raw SVG imports
  data/types.ts                TypeScript contracts
  client/portfolio.js          Preserved interactive renderer / hash routing
  client/format.ts             Typed formatting and escaping helper
  styles/global.css            Original visual language
assets/diagrams/               17 SVG diagrams
catalogue.json                 120 reconstructed engineering designs
thesis-catalogue.json          30 academic designs
visual-catalogue.json         Visual metadata and references
automotive-lab/               Python source, snapshot, optional integration tests
scripts/                      Data validation and offline preview generation
tests/                        Browser regression suite
.github/workflows/            Site validation and optional publication, separate Python lab
preview/index.html            Generated offline fallback
```

## Regression suite

```sh
python -m pip install -r tests/requirements.txt
python -m playwright install chromium
```

Run against the offline preview:

```sh
python tests/regression.py
```

Run against an already-running Astro preview on Windows PowerShell:

```powershell
$env:PORTFOLIO_URL = 'http://127.0.0.1:4321/'
$env:PORTFOLIO_REPORT = 'validation-astro.txt'
python tests/regression.py
```

The local Astro production-preview regression suite completed with 211 successful checks. Use PORTFOLIO_URL and PORTFOLIO_REPORT environment variables to repeat the run.

## GitHub Pages — manual publication after validation

Create a repository such as `mobility-engineering-portfolio` and commit the project files. Set repository **Settings → Pages → Build and deployment → Source: GitHub Actions**. The workflow tests the actual production build, including the repository-specific base path. For a standard project repository, the expected path is `https://<owner>.github.io/<repository>/`; for a user site named `<owner>.github.io`, the base is `/`.

Pushes and pull requests trigger validation only. To publish from `main`, manually run **Validate portfolio and optionally publish** in Actions with `publish` enabled. The deploy job requires the build and browser regression to succeed. The GitHub Actions workflow itself has not yet been executed. No remote repository or live website has been created by this release.

## Evidence boundaries

- 150 design specifications (120 engineering and 30 academic), not historical results. 39 requirement/use-case groups.
- 17 original SVG diagrams, 5 licensed online photo references and 5 link-only references. No new manufacturer images bundled; permissions remain open. See `IMAGE-CREDITS.md`.
- The virtual Python lab recorded 13 passing tests: 10 model tests and 3 integration tests covering CAN/DBC, ISO-TP and UDS. These are synthetic lab results, not historical employer or physical HiL results.
- No real hardware, real HiL, standards conformance, production parking data or measured ML performance is claimed.
- Full Astro component extraction, cross-browser and accessibility audits, and live hosting remain future work.
