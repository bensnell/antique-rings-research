#!/usr/bin/env tsx

import { existsSync } from 'fs';
import { resolve } from 'path';
import sharp from 'sharp';
import { loadRings } from '../src/lib/loadRings';
import type { Ring } from '../src/lib/schema';

/**
 * Validation script for ring data
 *
 * Checks:
 * 1. All YAML files parse correctly
 * 2. All YAML files validate against schema
 * 3. Referenced canonical images exist
 * 4. Referenced evidence images exist (if specified)
 * 5. Canonical images are ≤1600px on longest edge
 * 6. No duplicate IDs exist
 */

const MAX_IMAGE_SIZE = 1600;
let hasErrors = false;

function logError(message: string): void {
  console.error(`❌ ERROR: ${message}`);
  hasErrors = true;
}

function logWarning(message: string): void {
  console.warn(`⚠️  WARNING: ${message}`);
}

function logSuccess(message: string): void {
  console.log(`✅ ${message}`);
}

async function validateImageFile(
  imagePath: string,
  maxSize?: number
): Promise<boolean> {
  // Images are stored in public/ directory for Astro
  const publicPath = imagePath.startsWith('public/') ? imagePath : `public/${imagePath}`;
  const absolutePath = resolve(process.cwd(), publicPath);

  // Check if file exists
  if (!existsSync(absolutePath)) {
    logError(`Image file not found: ${imagePath}`);
    return false;
  }

  // Check image dimensions if maxSize is specified
  if (maxSize !== undefined) {
    try {
      const metadata = await sharp(absolutePath).metadata();
      const width = metadata.width || 0;
      const height = metadata.height || 0;
      const longEdge = Math.max(width, height);

      if (longEdge > maxSize) {
        logError(
          `Image exceeds maximum size: ${imagePath} (${longEdge}px > ${maxSize}px)`
        );
        return false;
      }
    } catch (error) {
      logError(`Failed to read image metadata: ${imagePath} - ${error}`);
      return false;
    }
  }

  return true;
}

async function validateRings(): Promise<boolean> {
  console.log('\n🔍 Validating ring data...\n');

  let rings: Ring[] = [];

  // Step 1: Load and validate YAML files
  console.log('Step 1: Loading and validating YAML files...');
  try {
    rings = loadRings();
    logSuccess(`Loaded ${rings.length} ring(s)`);
  } catch (error) {
    logError(`Failed to load rings: ${error}`);
    return false;
  }

  // Step 2: Check for duplicate IDs
  console.log('\nStep 2: Checking for duplicate IDs...');
  const ids = rings.map((ring) => ring.id);
  const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);

  if (duplicates.length > 0) {
    logError(`Duplicate IDs found: ${duplicates.join(', ')}`);
  } else {
    logSuccess('No duplicate IDs found');
  }

  // Step 3: Validate canonical images
  console.log('\nStep 3: Validating canonical images...');
  let canonicalImagesValid = true;
  for (const ring of rings) {
    const isValid = await validateImageFile(ring.images.canonical, MAX_IMAGE_SIZE);
    if (!isValid) {
      canonicalImagesValid = false;
    }
  }

  if (canonicalImagesValid) {
    logSuccess(`All ${rings.length} canonical images are valid`);
  }

  // Step 4: Validate evidence images (if present)
  console.log('\nStep 4: Validating evidence images...');
  let evidenceImagesValid = true;
  let evidenceImageCount = 0;

  for (const ring of rings) {
    if (ring.date.evidence?.evidence_image) {
      evidenceImageCount++;
      const isValid = await validateImageFile(ring.date.evidence.evidence_image);
      if (!isValid) {
        evidenceImagesValid = false;
      }
    }
  }

  if (evidenceImageCount === 0) {
    logWarning('No evidence images found');
  } else if (evidenceImagesValid) {
    logSuccess(`All ${evidenceImageCount} evidence images are valid`);
  }

  // Step 5: Check for required evidence fields consistency
  console.log('\nStep 5: Checking evidence field consistency...');
  for (const ring of rings) {
    const evidence = ring.date.evidence;
    if (evidence) {
      const hasHallmark =
        evidence.hallmark_assay_office || evidence.hallmark_date_letter;
      const hasInscription = evidence.inscription;

      if (!hasHallmark && !hasInscription) {
        logWarning(
          `Ring ${ring.id} has evidence object but no hallmark or inscription data`
        );
      }
    }
  }

  logSuccess('Evidence field consistency check complete');

  // Final summary
  console.log('\n' + '='.repeat(50));
  if (hasErrors) {
    console.error('\n❌ Validation FAILED\n');
    return false;
  } else {
    console.log('\n✅ Validation PASSED\n');
    return true;
  }
}

// Run validation
validateRings()
  .then((success) => {
    process.exit(success ? 0 : 1);
  })
  .catch((error) => {
    console.error('Unexpected error during validation:', error);
    process.exit(1);
  });
