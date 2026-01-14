#!/usr/bin/env tsx

import sharp from 'sharp';
import { existsSync, mkdirSync } from 'fs';
import { resolve } from 'path';

/**
 * Generate placeholder images for testing
 */

interface PlaceholderImage {
  path: string;
  width: number;
  height: number;
  color: string;
  text: string;
}

const images: PlaceholderImage[] = [
  // Canonical images
  {
    path: 'images/canonical/victorian-snake-0001.webp',
    width: 400,
    height: 400,
    color: '#8B4513',
    text: 'Snake 0001',
  },
  {
    path: 'images/canonical/victorian-knot-0001.webp',
    width: 450,
    height: 400,
    color: '#DAA520',
    text: 'Knot 0001',
  },
  {
    path: 'images/canonical/edwardian-snake-0001.webp',
    width: 400,
    height: 450,
    color: '#CD853F',
    text: 'Snake Ed',
  },
  {
    path: 'images/canonical/victorian-knot-0002.webp',
    width: 420,
    height: 420,
    color: '#D4AF37',
    text: 'Knot 0002',
  },
  {
    path: 'images/canonical/georgian-snake-0001.webp',
    width: 380,
    height: 400,
    color: '#B8860B',
    text: 'Georgian',
  },
  {
    path: 'images/canonical/victorian-knot-0003.webp',
    width: 400,
    height: 390,
    color: '#FFD700',
    text: 'Knot 0003',
  },

  // Evidence images
  {
    path: 'images/evidence/victorian-snake-0001-hallmark.webp',
    width: 200,
    height: 200,
    color: '#C0C0C0',
    text: 'Hallmark',
  },
  {
    path: 'images/evidence/victorian-knot-0001-hallmark.webp',
    width: 200,
    height: 200,
    color: '#C0C0C0',
    text: 'Hallmark',
  },
  {
    path: 'images/evidence/edwardian-snake-0001-inscription.webp',
    width: 200,
    height: 200,
    color: '#C0C0C0',
    text: 'Inscription',
  },
];

async function createPlaceholder(image: PlaceholderImage): Promise<void> {
  const { path, width, height, color } = image;
  const absolutePath = resolve(process.cwd(), path);
  const directory = absolutePath.substring(0, absolutePath.lastIndexOf('/'));

  // Ensure directory exists
  if (!existsSync(directory)) {
    mkdirSync(directory, { recursive: true });
  }

  // Create simple colored rectangle as placeholder
  const svg = `
    <svg width="${width}" height="${height}">
      <rect width="${width}" height="${height}" fill="${color}"/>
    </svg>
  `;

  await sharp(Buffer.from(svg))
    .webp()
    .toFile(absolutePath);

  console.log(`✅ Created: ${path}`);
}

async function main() {
  console.log('Creating placeholder images...\n');

  for (const image of images) {
    await createPlaceholder(image);
  }

  console.log('\n✅ All placeholder images created successfully!');
}

main().catch((error) => {
  console.error('Failed to create placeholder images:', error);
  process.exit(1);
});
