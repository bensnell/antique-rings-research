#!/usr/bin/env tsx

import { readdirSync, existsSync, mkdirSync } from 'fs';
import { resolve, basename, extname, join } from 'path';
import sharp from 'sharp';

/**
 * Build thumbnails from canonical images
 * Thumbnails are generated at build time and included in the deployment
 * They are NOT committed to the repository
 */

const THUMB_SIZE = 300; // pixels on long edge
const CANONICAL_DIR = 'public/images/canonical';
const THUMB_DIR = 'public/images/thumb';

interface ThumbnailResult {
  input: string;
  output: string;
  success: boolean;
  error?: string;
}

async function generateThumbnail(
  inputPath: string,
  outputPath: string
): Promise<ThumbnailResult> {
  try {
    const metadata = await sharp(inputPath).metadata();

    // Calculate resize dimensions maintaining aspect ratio
    const isLandscape = (metadata.width || 0) > (metadata.height || 0);
    const resizeOptions = isLandscape
      ? { width: THUMB_SIZE }
      : { height: THUMB_SIZE };

    // Generate thumbnail
    await sharp(inputPath)
      .resize(resizeOptions)
      .webp({ quality: 80 })
      .toFile(outputPath);

    return {
      input: inputPath,
      output: outputPath,
      success: true,
    };
  } catch (error) {
    return {
      input: inputPath,
      output: outputPath,
      success: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

async function buildThumbnails(): Promise<void> {
  console.log('\n🖼️  Building thumbnails...\n');

  const canonicalPath = resolve(process.cwd(), CANONICAL_DIR);
  const thumbPath = resolve(process.cwd(), THUMB_DIR);

  // Check if canonical directory exists
  if (!existsSync(canonicalPath)) {
    console.error(`❌ Canonical images directory not found: ${canonicalPath}`);
    process.exit(1);
  }

  // Create thumb directory if it doesn't exist
  if (!existsSync(thumbPath)) {
    mkdirSync(thumbPath, { recursive: true });
    console.log(`✅ Created thumbnails directory: ${THUMB_DIR}`);
  }

  // Get all image files from canonical directory
  const files = readdirSync(canonicalPath);
  const imageFiles = files.filter((file) => {
    const ext = extname(file).toLowerCase();
    return ['.jpg', '.jpeg', '.png', '.webp'].includes(ext);
  });

  if (imageFiles.length === 0) {
    console.warn(`⚠️  No images found in ${CANONICAL_DIR}`);
    return;
  }

  console.log(`Found ${imageFiles.length} image(s) to process\n`);

  // Process each image
  const results: ThumbnailResult[] = [];
  for (const file of imageFiles) {
    const inputPath = join(canonicalPath, file);
    const outputFilename = basename(file, extname(file)) + '.webp';
    const outputPath = join(thumbPath, outputFilename);

    process.stdout.write(`Processing ${file}... `);
    const result = await generateThumbnail(inputPath, outputPath);
    results.push(result);

    if (result.success) {
      console.log('✅');
    } else {
      console.log(`❌ ${result.error}`);
    }
  }

  // Summary
  console.log('\n' + '='.repeat(50));
  const successCount = results.filter((r) => r.success).length;
  const failCount = results.filter((r) => !r.success).length;

  console.log(`\n✅ Successfully generated ${successCount} thumbnail(s)`);
  if (failCount > 0) {
    console.log(`❌ Failed to generate ${failCount} thumbnail(s)`);
    process.exit(1);
  }

  console.log(`\n📁 Thumbnails saved to: ${THUMB_DIR}\n`);
}

// Run the script
buildThumbnails().catch((error) => {
  console.error('Unexpected error:', error);
  process.exit(1);
});
