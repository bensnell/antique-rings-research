# Ring Data Schema Documentation

This document provides complete documentation for the YAML schema used for ring data files.

## Table of Contents

- [Overview](#overview)
- [Required Fields](#required-fields)
- [Optional Fields](#optional-fields)
- [Field Descriptions](#field-descriptions)
- [Examples](#examples)
- [Common Patterns](#common-patterns)
- [Validation Rules](#validation-rules)

## Overview

Each ring is defined in a YAML file located in `data/rings/`. The schema uses Zod for runtime validation and TypeScript for type safety.

**File naming**: `{era}-{category}-{number}.yml`

Examples: `victorian-snake-0001.yml`, `edwardian-knot-0002.yml`

## Required Fields

Every ring MUST include these fields:

```yaml
id: string                    # Unique identifier
category: "snake" | "knot"    # Ring category
jewelry_type: string          # Usually "ring"
date:
  certainty: "low" | "medium" | "high"
  year: number OR year_candidates: number[]
materials:
  metals: MetalObject[]       # At least one metal
  stones: string[]            # Array of stone names
images:
  canonical: string           # Path to main image
  source_url: string          # URL where image was found
  credit: string              # Attribution
  license: string             # License info
origin:
  region: string              # Geographic origin
maker:
  marks: string               # Maker's marks (empty string if none)
```

## Optional Fields

```yaml
date:
  notes: string               # Dating explanation
  evidence:
    hallmark_assay_office: string
    hallmark_date_letter: string
    inscription: string
    evidence_image: string
origin:
  city: string               # More specific location
maker:
  name: string               # Maker's name
ring_size: string            # Size designation
notes: string                # General notes
```

## Field Descriptions

### `id` (required)

**Type**: `string`

Unique identifier for the ring. Must be globally unique across all ring files.

**Format**: `{era}-{category}-{number}`

**Examples**:
- `victorian-snake-0001`
- `edwardian-knot-0002`
- `georgian-snake-0003`

### `category` (required)

**Type**: `"snake" | "knot"`

The category of ring. Currently supports two types:
- `snake` - Snake motif rings
- `knot` - Knot motif rings (lover's knots, Celtic knots, etc.)

### `jewelry_type` (required)

**Type**: `string`

Type of jewelry. Currently always `"ring"` but included for potential expansion.

### `date` (required object)

Dating information for the ring.

#### `date.year` (conditionally required)

**Type**: `number`

Known year of manufacture. Use when you have a specific year.

**Example**: `1872`

**Note**: Either `year` OR `year_candidates` must be present.

#### `date.year_candidates` (conditionally required)

**Type**: `number[]`

Array of possible years when exact date is uncertain. The earliest year will be used for timeline placement.

**Example**: `[1846, 1872]`

**Note**: Either `year` OR `year_candidates` must be present.

#### `date.certainty` (required)

**Type**: `"low" | "medium" | "high"`

Confidence level in the dating:
- `high` - Strong evidence (hallmark, inscription, documented provenance)
- `medium` - Good evidence (style consistent with period, some documentation)
- `low` - Attribution based primarily on style, uncertain evidence

#### `date.notes` (optional)

**Type**: `string`

Explanation of how the ring was dated. Describe the evidence and reasoning.

**Example**: `"Dated based on Birmingham hallmark and style characteristics"`

#### `date.evidence` (optional object)

Evidence for dating. Supports hallmarks or inscriptions.

**For hallmarks**:
```yaml
evidence:
  hallmark_assay_office: "Birmingham"
  hallmark_date_letter: "Y"
  evidence_image: images/evidence/ring-id-hallmark.webp
```

**For inscriptions**:
```yaml
evidence:
  inscription: "E.M. 1888"
  evidence_image: images/evidence/ring-id-inscription.webp
```

### `materials` (required object)

Material information for the ring.

#### `materials.metals` (required)

**Type**: `MetalObject[]`

Array of metal objects. At least one metal is required.

**Metal object structure**:
```yaml
- metal: string    # Metal type (e.g., "gold", "silver", "platinum")
  karat: number    # Optional: karat for gold (9, 15, 18, 22, etc.)
```

**Examples**:
```yaml
metals:
  - metal: gold
    karat: 18
  - metal: silver
```

#### `materials.stones` (required)

**Type**: `string[]`

Array of stone names. Can be empty array if no stones.

**Examples**:
```yaml
stones: ["garnet"]
stones: ["diamond", "emerald"]
stones: []
```

### `images` (required object)

Image paths and attribution.

#### `images.canonical` (required)

**Type**: `string`

Path to the main ring image, relative to `public/`.

**Format**: `images/canonical/{filename}.webp`

**Requirements**: Long edge ≤1600px

#### `images.source_url` (required)

**Type**: `string`

URL where the image was found or sourced from.

**Example**: `https://example.com/auction/item123`

#### `images.credit` (required)

**Type**: `string`

Attribution text for the image source.

**Examples**:
- `"Example Auction House"`
- `"Museum Collection"`
- `"Private Collection, used with permission"`

#### `images.license` (required)

**Type**: `string`

License information for the image.

**Common values**:
- `"unknown"` - License unknown
- `"public domain"`
- `"CC BY 4.0"`
- `"fair use"` - For research/educational purposes

### `origin` (required object)

Geographic origin information.

#### `origin.region` (required)

**Type**: `string`

Geographic region where the ring was made.

**Examples**: `"UK"`, `"London"`, `"Birmingham"`, `"Unknown"`

#### `origin.city` (optional)

**Type**: `string`

More specific city if known.

**Example**: `"Birmingham"`

### `maker` (required object)

Maker information.

#### `maker.marks` (required)

**Type**: `string`

Maker's marks found on the ring. Use empty string `""` if no marks.

**Example**: `"JC"` or `""`

#### `maker.name` (optional)

**Type**: `string`

Name of the maker if known.

**Example**: `"John Doe Jewelers"`

### `ring_size` (optional)

**Type**: `string`

Ring size designation.

**Examples**: `"7"`, `"M"`, `"unknown"`

### `notes` (optional)

**Type**: `string`

Additional notes about the ring. Use for interesting details, condition notes, or additional context.

## Examples

### Example 1: Ring with Known Year and Hallmark

```yaml
id: victorian-snake-0001
category: snake
jewelry_type: ring

date:
  year: 1872
  certainty: high
  notes: Dated based on Birmingham hallmark
  evidence:
    hallmark_assay_office: Birmingham
    hallmark_date_letter: "Y"
    evidence_image: images/evidence/victorian-snake-0001-hallmark.webp

materials:
  metals:
    - metal: gold
      karat: 18
  stones: ["garnet"]

images:
  canonical: images/canonical/victorian-snake-0001.webp
  source_url: https://example.com/ring001
  credit: Example Auction House
  license: unknown

origin:
  region: UK

maker:
  marks: ""

ring_size: "M"
notes: Beautiful Victorian snake ring with garnet eyes
```

### Example 2: Ring with Ambiguous Dating

```yaml
id: victorian-knot-0001
category: knot
jewelry_type: ring

date:
  year_candidates: [1846, 1872]
  certainty: medium
  notes: Date letter unclear, could be from either period
  evidence:
    hallmark_assay_office: London
    hallmark_date_letter: "partially worn"
    evidence_image: images/evidence/victorian-knot-0001-hallmark.webp

materials:
  metals:
    - metal: gold
      karat: 15
  stones: ["turquoise"]

images:
  canonical: images/canonical/victorian-knot-0001.webp
  source_url: https://example.com/ring002
  credit: Museum Collection
  license: fair use

origin:
  region: London

maker:
  marks: ""

notes: Lover's knot design with turquoise accents
```

### Example 3: Ring with Inscription

```yaml
id: victorian-snake-0004
category: snake
jewelry_type: ring

date:
  year: 1888
  certainty: high
  notes: Dated based on inscription
  evidence:
    inscription: "E.M. 1888"
    evidence_image: images/evidence/victorian-snake-0004-inscription.webp

materials:
  metals:
    - metal: gold
      karat: 18
    - metal: platinum
  stones: ["diamond"]

images:
  canonical: images/canonical/victorian-snake-0004.webp
  source_url: https://example.com/ring004
  credit: Private Collection
  license: unknown

origin:
  region: London

maker:
  marks: ""

ring_size: "8"
notes: Late Victorian serpent with diamond accents and inscription
```

### Example 4: Simple Ring with Minimal Information

```yaml
id: victorian-snake-0003
category: snake
jewelry_type: ring

date:
  year: 1863
  certainty: low
  notes: Attribution based on style, no definitive evidence

materials:
  metals:
    - metal: gold
      karat: 18
  stones: ["ruby"]

images:
  canonical: images/canonical/victorian-snake-0003.webp
  source_url: https://example.com/ring003
  credit: Online Listing
  license: unknown

origin:
  region: Unknown

maker:
  marks: ""

ring_size: unknown
notes: Simple serpent design with ruby eyes
```

## Common Patterns

### Multiple Metals

When a ring contains multiple metals:

```yaml
materials:
  metals:
    - metal: gold
      karat: 18
    - metal: silver
    - metal: platinum
```

### Multiple Stones

List all stone types used:

```yaml
materials:
  stones: ["diamond", "emerald", "ruby"]
```

### No Stones

Use empty array:

```yaml
materials:
  stones: []
```

### Uncertain Dating

Use `year_candidates` for ambiguous dates:

```yaml
date:
  year_candidates: [1866, 1891]
  certainty: medium
  notes: Hallmark partially worn, could be from either period
```

### Unknown Information

Use appropriate placeholders:
- `region: "Unknown"`
- `ring_size: unknown`
- `marks: ""`

## Validation Rules

The validation script checks:

1. **Required Fields**: All required fields must be present
2. **Type Validation**: Fields must match the correct type
3. **Date Logic**: Either `year` OR `year_candidates` must be present (not both)
4. **Image Files**: Canonical and evidence images must exist
5. **Image Size**: Canonical images must have long edge ≤1600px
6. **Unique IDs**: No duplicate IDs across all ring files
7. **Evidence Consistency**: If evidence fields present, `evidence_image` must exist

Run validation:

```bash
npm run validate
```

## TypeScript Types

The schema is defined in `src/lib/schema.ts` using Zod. TypeScript types are automatically inferred:

```typescript
import type { Ring } from '@/lib/schema';

// Ring type is fully typed with autocomplete
const ring: Ring = { ... };
```

## Need Help?

- See [CONTRIBUTING.md](./CONTRIBUTING.md) for step-by-step contribution guide
- Check existing ring files in `data/rings/` for examples
- Open an issue if you need clarification
