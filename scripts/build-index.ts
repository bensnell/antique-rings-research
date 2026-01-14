#!/usr/bin/env tsx

import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { resolve } from 'path';
import { loadRingsByCategory } from '../src/lib/loadRings';

/**
 * Build pre-filtered JSON indexes for each category
 * This is optional - allows for faster client-side loading
 * Currently we use server-side data loading in Astro, but this could be useful
 * if we want to make the timeline fully client-side in the future
 */

const OUTPUT_DIR = 'public/data';

async function buildIndexes(): Promise<void> {
  console.log('\n📚 Building data indexes...\n');

  const outputPath = resolve(process.cwd(), OUTPUT_DIR);

  // Create output directory if it doesn't exist
  if (!existsSync(outputPath)) {
    mkdirSync(outputPath, { recursive: true });
    console.log(`✅ Created output directory: ${OUTPUT_DIR}`);
  }

  try {
    // Load and write snake rings
    const snakeRings = loadRingsByCategory('snake');
    const snakeJsonPath = resolve(outputPath, 'snake-rings.json');
    writeFileSync(snakeJsonPath, JSON.stringify(snakeRings, null, 2));
    console.log(`✅ Built snake-rings.json (${snakeRings.length} rings)`);

    // Load and write knot rings
    const knotRings = loadRingsByCategory('knot');
    const knotJsonPath = resolve(outputPath, 'knot-rings.json');
    writeFileSync(knotJsonPath, JSON.stringify(knotRings, null, 2));
    console.log(`✅ Built knot-rings.json (${knotRings.length} rings)`);

    console.log(`\n📁 Indexes saved to: ${OUTPUT_DIR}\n`);
  } catch (error) {
    console.error('❌ Failed to build indexes:', error);
    process.exit(1);
  }
}

// Run the script
buildIndexes().catch((error) => {
  console.error('Unexpected error:', error);
  process.exit(1);
});
