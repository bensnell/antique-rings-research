import sharp from 'sharp';
import { promises as fs } from 'fs';
import path from 'path';

/**
 * Generate all placeholder images for testing
 */

const CANONICAL_DIR = 'public/images/canonical';
const EVIDENCE_DIR = 'public/images/evidence';

interface ImageSpec {
  filename: string;
  color: string;
  label: string;
}

// Canonical images
const canonicalImages: ImageSpec[] = [
  { filename: 'victorian-snake-0001.webp', color: '#8B4513', label: 'Snake 1872' },
  { filename: 'victorian-knot-0001.webp', color: '#4169E1', label: 'Knot 1846' },
  { filename: 'edwardian-snake-0001.webp', color: '#2E8B57', label: 'Snake 1905' },
  { filename: 'victorian-knot-0002.webp', color: '#9370DB', label: 'Knot 1880' },
  { filename: 'georgian-snake-0001.webp', color: '#CD853F', label: 'Snake 1820' },
  { filename: 'victorian-knot-0003.webp', color: '#DC143C', label: 'Knot 1897' },
  // New images
  { filename: 'georgian-snake-0002.webp', color: '#B8860B', label: 'Snake 1808' },
  { filename: 'georgian-knot-0001.webp', color: '#6A5ACD', label: 'Knot 1835' },
  { filename: 'victorian-snake-0002.webp', color: '#FF6347', label: 'Snake 1852' },
  { filename: 'victorian-knot-0004.webp', color: '#4682B4', label: 'Knot 1858' },
  { filename: 'victorian-snake-0003.webp', color: '#D2691E', label: 'Snake 1863' },
  { filename: 'victorian-knot-0005.webp', color: '#9932CC', label: 'Knot 1866' },
  { filename: 'victorian-snake-0004.webp', color: '#556B2F', label: 'Snake 1888' },
  { filename: 'victorian-knot-0006.webp', color: '#8B008B', label: 'Knot 1893' },
  { filename: 'edwardian-knot-0001.webp', color: '#20B2AA', label: 'Knot 1908' },
  { filename: 'edwardian-snake-0002.webp', color: '#3CB371', label: 'Snake 1912' },
  { filename: 'georgian-snake-0003.webp', color: '#A0522D', label: 'Snake 1825' },
  { filename: 'victorian-snake-0005.webp', color: '#CD5C5C', label: 'Snake 1842' },
  { filename: 'victorian-knot-0007.webp', color: '#BA55D3', label: 'Knot 1868' },
];

// Evidence images
const evidenceImages: ImageSpec[] = [
  { filename: 'victorian-snake-0001-hallmark.webp', color: '#696969', label: 'Hallmark' },
  { filename: 'victorian-knot-0001-hallmark.webp', color: '#708090', label: 'Hallmark' },
  { filename: 'edwardian-snake-0001-inscription.webp', color: '#778899', label: 'Inscription' },
  // New evidence images
  { filename: 'georgian-knot-0001-hallmark.webp', color: '#696969', label: 'Hallmark' },
  { filename: 'victorian-knot-0004-hallmark.webp', color: '#708090', label: 'Hallmark' },
  { filename: 'victorian-snake-0004-inscription.webp', color: '#778899', label: 'Inscription' },
  { filename: 'edwardian-knot-0001-hallmark.webp', color: '#696969', label: 'Hallmark' },
  { filename: 'edwardian-snake-0002-hallmark.webp', color: '#708090', label: 'Hallmark' },
  { filename: 'victorian-knot-0007-hallmark.webp', color: '#696969', label: 'Hallmark' },
];

async function createPlaceholderImage(
  filepath: string,
  color: string,
  label: string,
  width: number = 400,
  height: number = 400
): Promise<void> {
  const svg = `
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${width}" height="${height}" fill="${color}"/>
      <text
        x="50%"
        y="50%"
        font-family="Arial, sans-serif"
        font-size="24"
        font-weight="bold"
        fill="white"
        text-anchor="middle"
        dominant-baseline="middle"
      >
        ${label}
      </text>
    </svg>
  `;

  await sharp(Buffer.from(svg))
    .webp({ quality: 80 })
    .toFile(filepath);

  console.log(`Created: ${filepath}`);
}

async function main() {
  // Ensure directories exist
  await fs.mkdir(CANONICAL_DIR, { recursive: true });
  await fs.mkdir(EVIDENCE_DIR, { recursive: true });

  console.log('Generating canonical images...');
  for (const spec of canonicalImages) {
    const filepath = path.join(CANONICAL_DIR, spec.filename);
    await createPlaceholderImage(filepath, spec.color, spec.label);
  }

  console.log('\nGenerating evidence images...');
  for (const spec of evidenceImages) {
    const filepath = path.join(EVIDENCE_DIR, spec.filename);
    await createPlaceholderImage(filepath, spec.color, spec.label, 300, 300);
  }

  console.log('\n✓ All placeholder images created successfully');
}

main().catch((error) => {
  console.error('Error creating placeholder images:', error);
  process.exit(1);
});
