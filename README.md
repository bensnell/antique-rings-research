# Antique Rings Research - Interactive Timeline

An interactive pan-and-zoom timeline for exploring antique Victorian, Georgian, and Edwardian rings. This project focuses on gold snake rings and knot rings, featuring detailed metadata, evidence images, and an intuitive browsing experience.

## 🌟 Features

- **Interactive Pan/Zoom Timeline**: Google Maps-style navigation with smooth trackpad gestures
- **5-Year Binning**: Rings grouped chronologically into 5-year periods
- **Historical Era Bands**: Visual indicators for Georgian, Victorian, and Edwardian eras
- **Hover Sidebar**: Full metadata display when hovering over rings
- **Click Lightbox**: Large image view with navigation between rings
- **Dating Evidence**: Display hallmark and inscription evidence with images
- **Keyboard Navigation**: Full keyboard and screen reader support
- **Touch Gestures**: Pinch-to-zoom and pan support for mobile devices
- **Virtualized Rendering**: Optimized performance for large datasets
- **Automatic Thumbnails**: Generated at build time for fast loading

## 🚀 Live Demo

Visit the deployed site: [https://bensnell.github.io/antique-rings-research/](https://bensnell.github.io/antique-rings-research/)

## 📋 Current Dataset

- **19 rings** spanning 1808-1912
- **17 five-year bins** across Georgian, Victorian, and Edwardian periods
- **Snake rings**: 10 examples
- **Knot rings**: 9 examples

## 🛠️ Technology Stack

- **[Astro](https://astro.build/)** - Static site generator
- **[React](https://react.dev/)** - Interactive components
- **[TypeScript](https://www.typescriptlang.org/)** - Type safety
- **[Tailwind CSS](https://tailwindcss.com/)** - Styling
- **[Zod](https://zod.dev/)** - Schema validation
- **[Sharp](https://sharp.pixelplumbing.com/)** - Image processing
- **[Vitest](https://vitest.dev/)** - Testing
- **GitHub Actions** - CI/CD and deployment

## 💻 Local Development

### Prerequisites

- Node.js 20 or higher
- npm

### Installation

```bash
# Clone the repository
git clone https://github.com/bensnell/antique-rings-research.git
cd antique-rings-research

# Install dependencies
npm install

# Start development server
npm run dev
```

Visit `http://localhost:4321/` to see the site.

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm test` - Run test suite
- `npm run validate` - Validate ring data
- `npm run build:thumbs` - Generate thumbnails

## 📝 Adding a New Ring

See [CONTRIBUTING.md](./CONTRIBUTING.md) for detailed guidelines on adding rings to the dataset.

Quick steps:

1. Create a YAML file in `data/rings/` following the schema
2. Add canonical image to `public/images/canonical/` (≤1600px)
3. Optionally add evidence images to `public/images/evidence/`
4. Run `npm run validate` to check your data
5. Submit a pull request

See [SCHEMA.md](./SCHEMA.md) for complete YAML schema documentation.

## 🏗️ Build Process

The build process includes:

1. **Validation** - All YAML files validated against schema
2. **Thumbnail Generation** - 300px thumbnails created from canonical images
3. **Testing** - 42 unit/integration tests
4. **Static Build** - Astro generates static HTML/CSS/JS
5. **Deployment** - Automatic deployment to GitHub Pages on push to main

## 📐 Project Structure

```
antique-rings-research/
├── data/rings/              # Ring YAML data files
├── public/images/
│   ├── canonical/           # Full-size ring images (committed)
│   ├── evidence/            # Hallmark/inscription images (committed)
│   └── thumb/               # Generated thumbnails (not committed)
├── src/
│   ├── components/          # React components
│   ├── lib/                 # Utilities and logic
│   ├── pages/               # Astro pages
│   ├── layouts/             # Astro layouts
│   └── styles/              # Global styles
├── scripts/                 # Build scripts
└── .github/workflows/       # CI/CD workflows
```

## 🧪 Testing

All data loading, binning, and schema validation is tested:

```bash
npm test
```

Currently 42 tests covering:
- Schema validation
- Ring data loading
- Binning logic and sorting
- Edge cases and error handling

## 📜 Policies

- **[Attribution Policy](./public/policies/attribution.md)** - How we credit sources
- **[Takedown Policy](./public/policies/takedown.md)** - Content removal process

## 🤝 Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines on:

- Adding new ring data
- Reporting issues
- Code style and testing
- Pull request process

## 📄 License

This project is for research and educational purposes. Individual ring images may have different licenses - see the `license` field in each ring's YAML file for details.

## 🙏 Acknowledgments

- All ring images are credited in their respective YAML files
- Built with modern web technologies for optimal performance and accessibility
- Designed for researchers, collectors, and enthusiasts of antique jewelry

## 📧 Contact

For questions, issues, or takedown requests, please open an issue on GitHub.

---

**Built with** ❤️ **and** [Claude Code](https://claude.com/claude-code)
