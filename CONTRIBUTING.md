# Contributing to Antique Rings Research

Thank you for your interest in contributing! This project welcomes contributions of new ring data, bug reports, and improvements.

## 📋 Table of Contents

- [Adding a New Ring](#adding-a-new-ring)
- [YAML Schema Requirements](#yaml-schema-requirements)
- [Image Requirements](#image-requirements)
- [Validation](#validation)
- [Pull Request Process](#pull-request-process)
- [Reporting Issues](#reporting-issues)
- [Code Contributions](#code-contributions)

## Adding a New Ring

### Step 1: Create YAML File

Create a new YAML file in `data/rings/` with a unique ID following the naming pattern:

```
{era}-{category}-{number}.yml
```

Examples:
- `victorian-snake-0008.yml`
- `edwardian-knot-0002.yml`
- `georgian-snake-0004.yml`

### Step 2: Fill Out Required Fields

See [SCHEMA.md](./SCHEMA.md) for complete documentation. Minimum required fields:

```yaml
id: victorian-snake-0008
category: snake  # or 'knot'
jewelry_type: ring

date:
  year: 1875  # OR year_candidates: [1875, 1900]
  certainty: medium  # low, medium, or high
  notes: Based on style and materials

materials:
  metals:
    - metal: gold
      karat: 18
  stones: ["garnet"]

images:
  canonical: images/canonical/victorian-snake-0008.webp
  source_url: https://example.com/source
  credit: Auction House Name
  license: unknown

origin:
  region: UK

maker:
  marks: ""

notes: Brief description of the ring
```

### Step 3: Add Images

**Canonical Image** (Required):
- Place in `public/images/canonical/`
- Format: WebP or JPEG
- Size: Long edge ≤1600px
- File name must match the path in YAML

**Evidence Images** (Optional):
- Place in `public/images/evidence/`
- Use for hallmark or inscription photos
- Same format and size requirements

### Step 4: Validate Your Data

Run validation before submitting:

```bash
npm run validate
```

This checks:
- YAML syntax and schema compliance
- Required fields present
- Image files exist
- Image sizes within limits
- No duplicate IDs

### Step 5: Test Locally

Start the dev server and verify your ring appears correctly:

```bash
npm run dev
```

Visit the appropriate category page and check:
- Ring appears in correct time bin
- Hover shows complete metadata
- Click opens lightbox with image
- Evidence displays if provided

### Step 6: Submit Pull Request

1. Fork the repository
2. Create a feature branch: `git checkout -b add-victorian-snake-0008`
3. Commit your changes: `git commit -m "Add Victorian snake ring from 1875"`
4. Push to your fork: `git push origin add-victorian-snake-0008`
5. Open a Pull Request

## YAML Schema Requirements

### Required Fields

Every ring MUST have:
- `id` - Unique identifier
- `category` - Either "snake" or "knot"
- `jewelry_type` - Usually "ring"
- `date.certainty` - Level of confidence (low/medium/high)
- `date.year` OR `date.year_candidates` - Dating information
- `materials.metals` - Array of metal objects
- `materials.stones` - Array of stone names
- `images.canonical` - Path to main image
- `images.source_url` - URL where image was found
- `images.credit` - Attribution text
- `images.license` - License information
- `origin.region` - Geographic origin
- `maker.marks` - Maker's marks (empty string if none)

### Optional Fields

- `date.notes` - Explanation of dating
- `date.evidence` - Hallmark or inscription details
  - For hallmarks: `hallmark_assay_office`, `hallmark_date_letter`, `evidence_image`
  - For inscriptions: `inscription`, `evidence_image`
- `materials.stones` - Can be empty array if no stones
- `origin.city` - More specific location
- `maker.name` - Maker's name if known
- `ring_size` - Size designation
- `notes` - Additional information

See [SCHEMA.md](./SCHEMA.md) for complete field documentation and examples.

## Image Requirements

### Canonical Images

- **Location**: `public/images/canonical/`
- **Format**: WebP (preferred) or JPEG
- **Size**: Long edge must be ≤1600px
- **Content**: Clear photo of the ring
- **Naming**: Match the filename in YAML exactly

### Evidence Images

- **Location**: `public/images/evidence/`
- **Format**: WebP (preferred) or JPEG
- **Size**: Reasonable size (typically 300-600px)
- **Content**: Close-up of hallmark or inscription
- **Naming**: Typically `{ring-id}-hallmark.webp` or `{ring-id}-inscription.webp`

### Image Guidelines

- Use high-quality, well-lit photos
- Avoid copyrighted professional photography without permission
- Ensure images show the ring clearly
- Evidence images should be legible enough to verify claims
- Always provide proper attribution in the YAML file

## Validation

The validation script checks:

1. **YAML Syntax** - File must be valid YAML
2. **Schema Compliance** - All required fields present and correct types
3. **Image Files** - Canonical and evidence images exist
4. **Image Size** - Canonical images ≤1600px long edge
5. **Duplicate IDs** - No two rings share the same ID
6. **Evidence Consistency** - If evidence fields are present, evidence_image must exist

Run validation:

```bash
npm run validate
```

## Pull Request Process

1. **Fork and Branch**
   - Fork the repository to your account
   - Create a descriptive branch name

2. **Make Changes**
   - Add YAML file and images
   - Run `npm run validate`
   - Test locally with `npm run dev`

3. **Commit**
   - Write clear commit messages
   - One ring per commit is ideal
   - Include ring ID in commit message

4. **Submit PR**
   - Provide a description of the ring
   - Mention source and dating rationale
   - Add any relevant research notes

5. **CI Checks**
   - GitHub Actions will run validation
   - All tests must pass
   - Fix any issues reported by CI

6. **Review**
   - Maintainers will review your contribution
   - May request changes or additional information
   - Once approved, your PR will be merged

## Reporting Issues

### Bug Reports

Open an issue with:
- Clear description of the problem
- Steps to reproduce
- Expected vs. actual behavior
- Browser and OS information
- Screenshots if applicable

### Data Issues

If you find errors in existing ring data:
- Note the ring ID
- Describe the error
- Provide corrected information if possible
- Cite sources for corrections

### Feature Requests

For new features or enhancements:
- Describe the feature clearly
- Explain the use case
- Consider implementation complexity
- Be open to discussion

## Code Contributions

### Development Setup

```bash
# Install dependencies
npm install

# Run tests
npm test

# Start dev server
npm run dev

# Build for production
npm run build
```

### Code Style

- TypeScript for type safety
- Follow existing patterns in the codebase
- Write tests for new functionality
- Keep components focused and single-purpose

### Testing

- Write tests for new features
- Ensure all existing tests pass
- Test on multiple browsers
- Consider accessibility

### Areas for Contribution

- Performance improvements
- Accessibility enhancements
- Additional ring categories
- Export functionality
- Search/filter features
- Mobile experience improvements

## Attribution Requirements

All ring data must include:
- `source_url` - Where the image was found
- `credit` - Who deserves attribution
- `license` - Image license (use "unknown" if uncertain)

Acceptable sources:
- Museum collections (with permission)
- Auction house listings
- Personal collections (with owner permission)
- Public domain images
- Creative Commons licensed images

**Never include**:
- Copyrighted images without permission
- Images from sellers without consent
- Personal photos of others without permission

## Questions?

If you have questions about contributing:
- Open an issue for clarification
- Check existing issues and PRs
- Review the [SCHEMA.md](./SCHEMA.md) documentation

Thank you for contributing to antique rings research!
