# Antique Ring Timeline Site Plan

## Goal

Build a static website (GitHub Pages) for researching antique rings with a primary **interactive, continuous pan/zoom timeline**. Two main pages share the same UI and infrastructure:

- `/snake-rings/`
- `/knot-rings/`

Primary focus: **gold Victorian rings** (including Georgian + Edwardian; possibly up to mid-20th century), but not a hard filter.

Users can:

- See ring images stacked into time buckets (e.g., 5-year bins)
- Hover to populate a right sidebar with full metadata + evidence image/text
- Click to open a lightbox with zoomable image
- Pan/zoom continuously with trackpad

---

## Stack Recommendation

**Astro + React (islands)**

- Astro builds mostly-static pages; the interactive timeline UI runs as a client-side React “island.”
- Minimizes boilerplate vs full SPA while still enabling advanced interactivity.

---

## Data Model

### Storage approach

- **One YAML file per ring** under `data/rings/`.
- **One unified dataset** with a `category` field (`snake`, `knot`) rather than separate databases.
- Pages filter by `category`.

### Images approach

- You manually add:
  - Canonical display images (max 1600px long edge) in `images/canonical/`
  - Evidence crops (hallmarks, inscriptions, etc.) in `images/evidence/`
- CI/build generates:
  - Timeline thumbnails in `images/thumb/` (NOT committed)

Evidence images are displayed in the right sidebar if present.

---

## Repository Layout

```
/
  astro.config.mjs
  package.json
  src/
    pages/
      index.astro
      snake-rings.astro
      knot-rings.astro
    components/
      TimelineApp.tsx
      Timeline.tsx
      RingTile.tsx
      Sidebar.tsx
      Lightbox.tsx
    lib/
      loadRings.ts
      schema.ts
      binning.ts
      eraBands.ts
      camera.ts
      virtualization.ts
    styles/
  data/
    rings/
      <id>.yml
  images/
    canonical/
      <id>.webp (or .jpg)
    evidence/
      <id>-hallmark.webp
      <id>-inscription.webp
    thumb/
      <id>.webp (generated during build; not committed)
  scripts/
    validate-data.ts
    build-index.ts
    build-thumbs.ts
  public/
    policies/
      takedown.md
      attribution.md
  .github/
    workflows/
      build.yml
```

Notes:

- `images/thumb/` can live in repo layout but is created at build time and included in the deployed output.
- `public/` contains static pages and assets copied as-is to the final site.

---

## YAML Schema (v1)

### Design goals

- One file per ring, easy to add, easy to validate.
- Supports:
  - Known year
  - Ambiguous year candidates (e.g., date letter repeats)
  - **Single evidence record** (hallmark *or* inscription), kept intentionally simple.

### Fields

- `date.evidence.hallmark_assay_office` (optional)
- `date.evidence.hallmark_date_letter` (optional)
- `date.evidence.inscription` (optional)
- `date.evidence.evidence_image` (optional)

Rule of thumb:

- If hallmark-based, fill `hallmark_*` (+ `evidence_image` if available).

- If inscription-based, fill `inscription` (+ `evidence_image` if available).

- If both exist, prefer whichever is actually used to justify the year; keep the other as a general note in `notes`.

- One file per ring, easy to add, easy to validate.

- Supports:

  - Known year
  - Ambiguous year candidates (e.g., date letter repeats)
  - Evidence that may be hallmarks **or inscriptions** (or both)

### Example YAML

```yaml
id: victorian-snake-0001               # required; unique
category: snake                        # required; snake|knot (extensible)
jewelry_type: ring                     # required

date:                                  # required
  year: 1872                           # optional if year_candidates present
  year_candidates: [1846, 1872]         # optional
  certainty: high                       # required; low|medium|high
  notes: ""                             # optional
  evidence:                             # optional but strongly recommended
    hallmark_assay_office: Birmingham   # optional
    hallmark_date_letter: "Y"            # optional
    evidence_image: images/evidence/victorian-snake-0001-evidence.webp  # optional
    inscription: "M.J. 1872"            # optional (used when date is evidenced by inscription)

materials:                              # required (can be minimal)
  metals:
    - metal: gold
      karat: 18
  stones: ["garnet"]

images:                                 # required
  canonical: images/canonical/victorian-snake-0001.webp
  source_url: "https://…"               # required
  credit: "Auction House / Seller"      # required
  license: unknown                      # required (expected default)

origin:
  region: "UK"

maker:
  marks: ""

ring_size: ""
notes: ""
```

### Schema rules

- `id`, `category`, `jewelry_type`, `date.certainty`, and `images.canonical/source_url/credit/license` are required.
- At least one of `date.year` or `date.year_candidates` must exist.
- `date.evidence` is optional and intentionally simple:
  - `hallmark_assay_office` and `hallmark_date_letter` when hallmark-dated
  - `inscription` when the date evidence is an inscription
  - `evidence_image` (single file path) for either hallmark or inscription (or a combined evidence photo)
- Evidence fields are optional but, when present, referenced files must exist.
- Canonical image must exist and be within size constraints.

---

## Build & CI Strategy (No committing thumbs)

### Key principle

Thumbnails are generated **during the build** and included in the deployed output. They do **not** need to be committed back to the repo.

### How this works on GitHub Pages

- GitHub Actions runs a workflow that:
  1. Installs deps
  2. Validates YAML + file existence
  3. Ensures canonical images comply (≤1600px long edge)
  4. Runs `build-thumbs` to create `images/thumb/*` in the build workspace
  5. Runs Astro build to produce `dist/`
  6. Ensures `dist/` includes the generated thumbs
  7. Deploys `dist/` to Pages (artifact-based deploy)

No commit is required because the **deployment uses the build artifact**.

### Recommended GitHub Actions approach

Use the modern Pages flow:

- `actions/configure-pages`
- Build
- `actions/upload-pages-artifact` (from `dist/`)
- `actions/deploy-pages`

### Guardrails

- Fail CI if:
  - Any YAML is invalid
  - Referenced canonical/evidence files don’t exist
  - Any canonical image exceeds 1600px long edge
  - Duplicate `id`s exist

---

## Timeline Rendering Specification

### Binning

- `binYears = 5` (config constant)
- `bucketStart = floor(effectiveYear / binYears) * binYears`

### Effective year

- If `date.year` exists: `effectiveYear = date.year`
- Else: `effectiveYear = min(date.year_candidates)`

### Ordering

- Buckets left→right ascending by `bucketStart`
- Within a bucket: sort ascending by `effectiveYear` so **oldest is at top**, newest at bottom.

### Tile display

- Preserve aspect ratio.
- Show year label on tile:
  - If known: `1872`
  - If ambiguous: `1846/1872` (compact) + full detail in sidebar.

---

## Interaction Specification

### Sidebar (right)

- Updates on **hover** and **keyboard focus**.
- Shows:
  - Canonical image preview
  - All metadata
  - Evidence section:
    - For each `date.evidence.items[]`, show:
      - type label (Hallmark / Inscription)
      - text (if present)
      - evidence image (if present)

### Lightbox

- Opens on tile click.
- Displays canonical image with zoom.
- Shows metadata and evidence (if available).
- Supports next/prev navigation within the current page’s filtered dataset.

### Continuous pan/zoom (trackpad)

- Maintain camera state: `{x, y, scale}`
- Two-finger scroll: pan (x/y)
- Pinch or ctrl+wheel: continuous zoom around cursor
- Clamp scale to reasonable bounds (e.g., 0.2–6.0) but continuous within.

### Performance

- Use virtualization (render only visible bins/tiles + overscan).
- DOM + transforms approach (no canvas) is sufficient for a few hundred items.

### Accessibility controls

- Keyboard pan: arrow keys
- Keyboard zoom: `+` / `-`
- Close lightbox: `Esc`
- Tiles are focusable; sidebar updates on focus.

---

## Era Labels

- Do not store era per ring.
- Derive and display era bands/labels along the bottom axis (computed from year ranges).

---

## Legal / Policy Posture

- Default `license: unknown`.
- Provide:
  - **Attribution policy** (credit + source links)
  - **Takedown policy** (fast removal workflow)
- Canonical images are “study-sized” (≤1600px) to reduce substitution risk vs mirroring high-res originals.

---

## Editor Workflow (Adding a ring)

1. Create `data/rings/<id>.yml`.
2. Add `images/canonical/<id>.*` (ensure ≤1600px long edge).
3. Optionally add evidence images:
   - `images/evidence/<id>-hallmark.webp`
   - `images/evidence/<id>-inscription.webp`
4. Push PR.
5. CI validates and builds; thumbs are generated during build and deployed.

---

## Deliverables for the coding agent

### Core implementation

- Astro project scaffold with two pages (`/snake-rings/`, `/knot-rings/`) filtering one dataset.
- YAML loader + schema validation (e.g., zod) with clear error reporting.
- Build scripts:
  - `build-thumbs.ts` (sharp) — generates `images/thumb/*` during build
  - `validate-data.ts` — schema + file existence + image constraints
  - optional `build-index.ts` — generates filtered JSON bundles for fast client load
- React timeline app with:
  - bins, stacking order, hover sidebar, click lightbox
  - continuous pan/zoom camera with trackpad gestures
  - virtualization + overscan
  - keyboard accessibility controls

### CI/CD

- GitHub Actions workflow for GitHub Pages:
  - install deps, run validation
  - generate thumbs (no commits)
  - build to `dist/`
  - deploy via Pages artifact (configure/upload/deploy)

### Documentation

- `README.md` describing:
  - purpose and scope
  - local dev commands
  - how to add a ring (YAML + canonical image + optional evidence image)
  - how licensing/credit is recorded
- `CONTRIBUTING.md` describing PR workflow, required fields, and image constraints.
- `SCHEMA.md` (or `docs/schema.md`) describing YAML fields + examples.
- `POLICIES.md` (or site pages) describing attribution + takedown process.

### QA and tooling

- A small set of sample rings (3–10) included to verify end-to-end flow.
- Lint/format configuration (eslint/prettier) and basic type-checking.
- Optional: a pre-commit hook or CI step to prevent oversized images and duplicate IDs.

### Future nice-to-have enhancements (explicitly non-MVP)

- Search/filter UI (metal, karat, stones, origin, maker marks).
- Deep-linking to a ring (`/snake-rings/#victorian-snake-0001`) and shareable URLs.

