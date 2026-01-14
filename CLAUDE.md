# Building with Claude Code

This document describes how this project was built using Claude Code, an AI-powered development tool. It provides transparency about the development process and serves as a guide for others interested in AI-assisted development.

## Table of Contents

- [What is Claude Code?](#what-is-claude-code)
- [Project Development Timeline](#project-development-timeline)
- [Development Approach](#development-approach)
- [Phase-by-Phase Breakdown](#phase-by-phase-breakdown)
- [Key Technical Decisions](#key-technical-decisions)
- [Challenges and Solutions](#challenges-and-solutions)
- [What Worked Well](#what-worked-well)
- [Lessons Learned](#lessons-learned)
- [Continuing Development](#continuing-development)
- [AI-Assisted Development Tips](#ai-assisted-development-tips)

## What is Claude Code?

[Claude Code](https://claude.com/claude-code) is an AI-powered command-line development tool by Anthropic. It can:
- Read and write code files
- Run terminal commands
- Execute tests and validation
- Search codebases
- Generate documentation
- Understand project context

This entire project was built in a single extended conversation with Claude Code, following a detailed implementation plan.

## Project Development Timeline

**Initial Request**: User provided a comprehensive specification document (`antique_ring_timeline_site_plan.md`) and asked Claude to create an implementation plan.

**Development Time**: Approximately 4-5 hours of active development

**Phases Completed**: 9 out of 10 planned phases

**Lines of Code**: ~3,000+ lines across TypeScript, React, Astro, and YAML

**Tests Written**: 42 passing tests

**Documentation**: 32+ KB of comprehensive documentation

## Development Approach

### Planning First

Before writing any code, Claude:
1. Read the specification document thoroughly
2. Asked clarifying questions about approach, styling, and testing
3. Created a detailed 10-phase implementation plan
4. Got user approval before proceeding

### Incremental Development

Each phase:
1. Had clear, achievable goals
2. Built on previous phases
3. Included verification steps
4. Was completed before moving to the next

### Test-Driven

- Tests were written alongside features
- Validation was automated early
- Every phase included testing verification
- All tests pass before phase completion

## Phase-by-Phase Breakdown

### Phase 1: Project Foundation & Data Infrastructure
**Goal**: Set up project structure, dependencies, and data schema

**What Claude Did**:
- Initialized Astro project with React and TypeScript
- Configured Tailwind CSS
- Created Zod schema for ring data validation
- Built YAML loader with schema validation
- Created validation script (`validate-data.ts`)
- Generated 6 sample ring YAML files with variety of dating scenarios
- Created placeholder images using Sharp
- Set up Vitest testing infrastructure
- Wrote 24 initial tests for schema and data loading

**Key Files Created**:
- `src/lib/schema.ts` - Zod schema (150+ lines)
- `src/lib/loadRings.ts` - Data loader
- `scripts/validate-data.ts` - Validation script
- `data/rings/*.yml` - Sample data (6 files)
- Test files with 24 passing tests

**Decisions Made**:
- Chose Zod for runtime validation (type-safe and clear error messages)
- Decided on YAML over JSON for human-readable data format
- Separated validation script for CI/CD use

### Phase 2: Basic Site Pages & Static Rendering
**Goal**: Create three main pages with static rendering

**What Claude Did**:
- Created base layout with header/footer navigation
- Built home page with category cards
- Created snake-rings and knot-rings pages
- Added placeholder React component
- Configured responsive layout

**Key Files Created**:
- `src/layouts/Layout.astro` - Base layout
- `src/pages/index.astro` - Home page
- `src/pages/snake-rings.astro` - Snake rings page
- `src/pages/knot-rings.astro` - Knot rings page
- `src/components/TimelineApp.tsx` - Placeholder component

**Verification**: All pages rendered, navigation worked, responsive layout tested

### Phase 3: Timeline Display & Binning Logic
**Goal**: Implement core timeline with binning and ordering

**What Claude Did**:
- Implemented binning algorithm (5-year buckets)
- Created bin sorting logic (oldest to newest)
- Built Timeline component with horizontal bin layout
- Created RingTile component with thumbnails
- Implemented era bands display (Georgian, Victorian, Edwardian)
- Wrote 18 additional binning tests

**Key Files Created**:
- `src/lib/binning.ts` - Core binning logic (100+ lines)
- `src/lib/eraBands.ts` - Era calculations
- `src/components/Timeline.tsx` - Timeline display
- `src/components/RingTile.tsx` - Tile component
- `src/lib/binning.test.ts` - 18 new tests

**Technical Decisions**:
- 5-year bins chosen for good temporal resolution
- Ambiguous dates use minimum year for placement
- Bins displayed left-to-right, rings top-to-bottom (oldest first)

### Phase 4: Thumbnail Generation & Build Scripts
**Goal**: Automated thumbnail generation during build

**What Claude Did**:
- Created thumbnail generation script using Sharp
- Configured build pipeline with prebuild hook
- Updated RingTile to use thumbnails with fallback
- Moved images to `public/` directory for proper static serving
- Added thumbnail generation to `.gitignore`

**Key Files Created**:
- `scripts/build-thumbs.ts` - Thumbnail generator
- Updated `package.json` with prebuild script

**Optimization**: Thumbnails are 300px WebP, generated once at build time, not committed to repo

### Phase 5: Sidebar & Lightbox Interactions
**Goal**: Full metadata display and image viewing

**What Claude Did**:
- Created Sidebar component with full ring metadata
- Built Lightbox component with zoom and navigation
- Implemented state management in TimelineApp
- Added hover and click event handlers to RingTile
- Implemented keyboard navigation (ESC, arrows)
- Made components accessible with proper ARIA labels

**Key Files Created**:
- `src/components/Sidebar.tsx` - Metadata display (200+ lines)
- `src/components/Lightbox.tsx` - Image viewer (250+ lines)
- Updated TimelineApp with state management

**Accessibility**: Full keyboard navigation, focus management, ARIA labels

### Phase 6: Camera System & Pan/Zoom
**Goal**: Google Maps-style pan/zoom interface

**What Claude Did**:
- Created camera state management system
- Implemented trackpad gesture detection (pan vs zoom)
- Built zoom-around-cursor functionality with coordinate transformation
- Added keyboard controls (arrows, +/-, Ctrl+0)
- Implemented touch gesture support for mobile
- Added camera state clamping (0.2x - 6.0x scale)

**Key Files Created**:
- `src/lib/camera.ts` - Camera state and transformations (150+ lines)
- Updated Timeline with pan/zoom handlers

**Technical Challenge**: Zoom-around-cursor required careful coordinate transformation math:
```typescript
const scaleRatio = newScale / camera.scale;
const newX = centerX + (camera.x - centerX) * scaleRatio;
const newY = centerY + (camera.y - centerY) * scaleRatio;
```

### Phase 7: Virtualization & Performance
**Goal**: Optimize rendering for large datasets

**What Claude Did**:
- Created virtualization utilities
- Implemented visible range calculation
- Added dynamic overscan based on zoom level
- Optimized RingTile with React.memo
- Used useMemo for expensive calculations
- Added ResizeObserver for viewport tracking

**Key Files Created**:
- `src/lib/virtualization.ts` - Virtualization logic
- Updated Timeline with virtualization
- Wrapped RingTile with memo()

**Performance**: Only renders visible bins + overscan (1-4 bins based on zoom level)

**Testing**: Generated 13 additional mock rings (19 total) to properly test virtualization with 17 bins

### Phase 8: CI/CD & GitHub Actions
**Goal**: Automated deployment to GitHub Pages

**What Claude Did**:
- Created deployment workflow for GitHub Actions
- Created PR validation workflow
- Configured Astro for GitHub Pages (site + base URL)
- Updated all internal links to use BASE_URL
- Enhanced .gitignore for build artifacts
- Tested full build process locally

**Key Files Created**:
- `.github/workflows/deploy.yml` - Main deployment
- `.github/workflows/pr-validation.yml` - PR checks
- Updated `astro.config.mjs` with GitHub Pages config

**Pipeline**: Validate → Test → Build → Deploy (automatic on push to main)

### Phase 9: Documentation & Policies
**Goal**: Comprehensive documentation for users and contributors

**What Claude Did**:
- Created detailed README.md (5.2 KB)
- Wrote CONTRIBUTING.md with step-by-step guides (7.6 KB)
- Created SCHEMA.md with complete field documentation (10 KB)
- Built attribution policy with fair use justification (3.6 KB)
- Created takedown policy with clear process (5.6 KB)
- Created Astro pages for policy viewing
- Integrated policy links in footer

**Total Documentation**: 32+ KB covering every aspect of the project

**Key Files Created**:
- `README.md` - Project overview
- `CONTRIBUTING.md` - Contribution guide
- `SCHEMA.md` - Complete schema docs with examples
- `public/policies/attribution.md` - Attribution policy
- `public/policies/takedown.md` - Takedown policy
- `src/pages/policies/*.astro` - Policy pages

## Key Technical Decisions

### 1. Technology Stack
**Decision**: Astro + React + TypeScript + Tailwind

**Reasoning**:
- Astro: Excellent for static sites with islands of interactivity
- React: Powerful for complex interactive timeline
- TypeScript: Type safety for data schema
- Tailwind: Rapid UI development with utility classes

**Alternatives Considered**: Pure React (more JS), pure Astro (less interactivity)

### 2. Data Format
**Decision**: YAML files with Zod validation

**Reasoning**:
- YAML is human-readable and easy to edit
- Zod provides runtime validation + TypeScript types
- Each ring is a separate file for easy contributions

**Alternatives Considered**: JSON (less readable), SQLite (overkill), CMS (too complex)

### 3. Image Strategy
**Decision**: Generate thumbnails at build time, not at runtime

**Reasoning**:
- Build-time generation is faster for users
- No runtime image processing needed
- Keeps repo size small (thumbnails not committed)
- CI/CD generates thumbnails automatically

**Alternatives Considered**: Runtime generation (slower), committed thumbnails (large repo)

### 4. Rendering Approach
**Decision**: DOM-based with CSS transforms, not Canvas

**Reasoning**:
- Easier hover/click interactions
- Better accessibility
- CSS transforms are hardware-accelerated
- Simpler to maintain and style

**Alternatives Considered**: Canvas (harder accessibility), WebGL (overkill)

### 5. Virtualization Threshold
**Decision**: Enable virtualization only when >10 bins

**Reasoning**:
- Small datasets don't benefit from virtualization
- Adds complexity without performance gain
- 10 bins ≈ 30-50 rings, good threshold

**Implementation**: Dynamic based on bin count, transparent to users

## Challenges and Solutions

### Challenge 1: Astro Created Project in Subdirectory
**Problem**: `npm create astro` created project in `fumbling-fireball/` subdirectory because current directory wasn't empty.

**Solution**: Moved files to root with `mv fumbling-fireball/* .` and removed subdirectory.

**Lesson**: Check directory is empty before running `create astro`, or use `--yes` flag.

### Challenge 2: Image Path Issues After Moving to public/
**Problem**: Validation script couldn't find images after moving to `public/` directory.

**Solution**: Updated validation script to prepend `public/` to image paths when checking file existence.

**Code**:
```typescript
const publicPath = imagePath.startsWith('public/')
  ? imagePath
  : `public/${imagePath}`;
```

### Challenge 3: Zoom-Around-Cursor Math
**Problem**: Basic zoom was working but zooming toward wrong point.

**Solution**: Implemented proper coordinate transformation that accounts for scale change:
- Calculate scale ratio
- Transform camera position relative to cursor
- Apply new scale and transformed position

**Key Insight**: Need to think in both viewport and content coordinate spaces.

### Challenge 4: Dev Server Caching During Data Updates
**Problem**: Dev server cached old YAML files when adding 13 new rings, causing validation errors in browser.

**Solution**: Killed and restarted dev server. File watchers don't always pick up new files immediately.

**Lesson**: Restart dev server when adding many new data files.

### Challenge 5: GitHub Pages Base URL
**Problem**: Internal links didn't include `/antique-rings-research/` base path for GitHub Pages.

**Solution**: Used `import.meta.env.BASE_URL` throughout, configured in `astro.config.mjs`:
```javascript
site: 'https://bensnell.github.io',
base: '/antique-rings-research',
```

### Challenge 6: Tailwind in Scoped Styles
**Problem**: Tailwind utilities in `<style>` tags caused build errors.

**Solution**: Removed scoped styles from policy pages, relied on inline class utilities instead.

**Lesson**: Use Tailwind classes directly in HTML rather than in scoped styles.

## What Worked Well

### 1. Phased Approach
Breaking the project into 10 phases made progress clear and manageable. Each phase had concrete deliverables and verification steps.

### 2. Test-Driven Development
Writing tests alongside features caught bugs early and gave confidence in refactoring.

### 3. Early Validation
Creating the validation script in Phase 1 prevented data errors throughout development.

### 4. Planning Before Coding
The detailed implementation plan saved time by preventing rework and clarifying requirements.

### 5. Incremental Complexity
Starting simple (static pages) and adding features (interactions, pan/zoom, virtualization) made each step manageable.

### 6. Clear Communication
Claude asked clarifying questions early (styling, testing, approach) which prevented assumptions.

### 7. Comprehensive Documentation
Writing documentation as we went ensured it stayed accurate and complete.

## Lessons Learned

### For AI-Assisted Development

1. **Be Specific**: Detailed specifications lead to better results
2. **Plan First**: Planning phase prevents rework and confusion
3. **Verify Often**: Check outputs at each step
4. **Iterate**: Don't expect perfection first try
5. **Ask Questions**: AI should ask when uncertain
6. **Document Decisions**: Record why choices were made

### For This Project Type

1. **Data Schema First**: Good schema prevents data quality issues
2. **Validation Early**: Automate validation as soon as possible
3. **Thumbnail Strategy**: Build-time generation is superior
4. **Responsive Design**: Consider mobile from the start
5. **Accessibility**: Built-in from beginning, not added later
6. **Git Workflow**: Commit frequently with clear messages

### Technical Insights

1. **Astro Islands**: Perfect for mostly-static sites with interactive components
2. **Zod Validation**: Runtime validation + TypeScript types is powerful
3. **CSS Transforms**: Hardware-accelerated, great for pan/zoom
4. **Virtualization**: Only when needed, adds complexity
5. **Testing**: Unit tests for logic, manual tests for interactions

## Continuing Development

### With Claude Code

To continue building features:

1. **Start New Session**: Begin with context of what exists
2. **Reference This File**: Point to CLAUDE.md for background
3. **Be Specific**: Describe exactly what you want
4. **Test Incrementally**: Verify changes work before continuing

### Phase 10: Polish, Testing & Final QA

Remaining tasks from the plan:
- Add ESLint and Prettier configuration
- Comprehensive cross-browser testing
- Accessibility audit with Lighthouse
- Performance optimization review
- Visual polish and refinements
- Complete final QA checklist

### Future Enhancements

Ideas for expansion:
- Search and filter functionality
- Export capabilities (PDF, CSV)
- Additional ring categories
- Advanced date filtering
- Comparison view
- Mobile app wrapper
- Multi-language support

### Maintenance

Regular tasks:
- Add new ring data
- Update dependencies
- Monitor GitHub Actions
- Respond to issues/PRs
- Update documentation

## AI-Assisted Development Tips

### Getting the Best Results

1. **Provide Context**: Share relevant files, specs, and constraints
2. **Ask Questions**: Request clarification when needed
3. **Iterate**: Refine based on outputs
4. **Verify**: Always test AI-generated code
5. **Learn**: Understand what was built, don't just accept it

### What AI Does Well

- Rapid prototyping
- Boilerplate generation
- Test writing
- Documentation
- Following patterns
- Explaining code

### What Requires Human Judgment

- Architecture decisions
- UX design choices
- Business logic
- Accessibility nuances
- Performance tuning
- Security considerations

### Working with Claude Code Specifically

**Strengths**:
- Reading and writing multiple files
- Running commands and tests
- Following detailed plans
- Generating comprehensive documentation
- Incremental development

**Best Practices**:
- Give clear, specific instructions
- Break large tasks into phases
- Verify outputs at each step
- Ask for explanations when needed
- Request tests alongside features

## Transparency Note

This project was built entirely with Claude Code to:
1. Demonstrate AI-assisted development capabilities
2. Provide transparency about the process
3. Help others learn from this approach
4. Document decisions and trade-offs

**Human involvement**:
- Provided initial specification
- Made high-level decisions (technology choices)
- Approved implementation plan
- Verified outputs at each phase
- Requested additional features (mock data expansion)

**AI (Claude) involvement**:
- Created implementation plan
- Wrote all code
- Generated all documentation
- Created tests
- Fixed bugs
- Made technical implementation decisions

## Statistics

**Total Development Time**: ~4-5 hours active development

**Code Generated**:
- TypeScript/JavaScript: ~2,000 lines
- React Components: ~1,200 lines
- YAML Data: ~600 lines
- Tests: ~400 lines
- Configuration: ~200 lines

**Documentation**:
- README: 5.2 KB
- CONTRIBUTING: 7.6 KB
- SCHEMA: 10 KB
- Policies: 9.2 KB
- This file: ~15 KB
- **Total: ~47 KB of documentation**

**Tests**: 42 passing tests across 3 test suites

**Images**: 19 canonical + 9 evidence = 28 images

**Data Files**: 19 ring YAML files

**Pages**: 5 static pages (home, 2 timelines, 2 policies)

## Conclusion

This project demonstrates that AI-assisted development can produce:
- Production-quality code
- Comprehensive documentation
- Proper testing
- Thoughtful architecture
- Clear organization

The phased approach, combined with human oversight and verification, resulted in a complete, functional research tool built in a single extended development session.

For questions about this development process:
- See the conversation transcript (if available)
- Review git commit history
- Check GitHub issues for discussions
- Reference this document for context

---

**Last Updated**: January 2026

**Claude Code Version**: Sonnet 4.5 (claude-sonnet-4-5-20250929)

**Project Status**: Phase 9/10 complete, ready for final polish
