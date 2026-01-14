import { readFileSync, readdirSync } from 'fs';
import { join, resolve } from 'path';
import { parse } from 'yaml';
import { RingSchema, type Ring } from './schema';
import { ZodError } from 'zod';

/**
 * Load all ring YAML files from the data/rings/ directory
 * Validates each file against the RingSchema
 *
 * @param dataDir - Path to the data/rings directory (default: 'data/rings')
 * @returns Array of validated Ring objects
 * @throws Error if any YAML file fails validation with detailed error messages
 */
export function loadRings(dataDir: string = 'data/rings'): Ring[] {
  const rings: Ring[] = [];
  const errors: Array<{ file: string; error: string }> = [];

  // Resolve the absolute path to the data directory
  const ringsPath = resolve(process.cwd(), dataDir);

  try {
    // Read all files in the directory
    const files = readdirSync(ringsPath);

    // Filter for YAML files
    const yamlFiles = files.filter(
      (file) => file.endsWith('.yml') || file.endsWith('.yaml')
    );

    if (yamlFiles.length === 0) {
      console.warn(`No YAML files found in ${ringsPath}`);
      return rings;
    }

    // Process each YAML file
    for (const file of yamlFiles) {
      const filePath = join(ringsPath, file);

      try {
        // Read and parse YAML
        const content = readFileSync(filePath, 'utf-8');
        const data = parse(content);

        // Validate against schema
        const ring = RingSchema.parse(data);
        rings.push(ring);
      } catch (error) {
        let errorMessage: string;

        if (error instanceof ZodError) {
          // Format Zod validation errors nicely
          errorMessage = error.errors
            .map((err) => `  - ${err.path.join('.')}: ${err.message}`)
            .join('\n');
        } else if (error instanceof Error) {
          errorMessage = error.message;
        } else {
          errorMessage = String(error);
        }

        errors.push({ file, error: errorMessage });
      }
    }

    // If there were any errors, throw a combined error
    if (errors.length > 0) {
      const errorMsg = errors
        .map(({ file, error }) => `\n${file}:\n${error}`)
        .join('\n');
      throw new Error(`Failed to load rings:\n${errorMsg}`);
    }

    return rings;
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('Failed to load rings:')) {
      throw error;
    }
    throw new Error(`Failed to read rings directory: ${error}`);
  }
}

/**
 * Load rings and filter by category
 *
 * @param category - The category to filter by ('snake' or 'knot')
 * @param dataDir - Path to the data/rings directory
 * @returns Array of rings filtered by category
 */
export function loadRingsByCategory(
  category: 'snake' | 'knot',
  dataDir: string = 'data/rings'
): Ring[] {
  const allRings = loadRings(dataDir);
  return allRings.filter((ring) => ring.category === category);
}
