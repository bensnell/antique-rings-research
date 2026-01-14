import type { Ring } from './schema';

/**
 * Binning utilities for grouping rings into time buckets
 */

/**
 * Calculate the effective year for a ring
 * - If ring has a known year, use that
 * - If ring has year_candidates, use the minimum (oldest) year
 *
 * @param ring - The ring to calculate effective year for
 * @returns The effective year
 */
export function calculateEffectiveYear(ring: Ring): number {
  if (ring.date.year !== undefined) {
    return ring.date.year;
  }

  if (ring.date.year_candidates && ring.date.year_candidates.length > 0) {
    return Math.min(...ring.date.year_candidates);
  }

  throw new Error(`Ring ${ring.id} has no year or year_candidates`);
}

/**
 * Calculate the bucket start year for a given year
 * Buckets are binYears wide (default 5)
 * For example, with binYears=5:
 *   1872 -> 1870
 *   1846 -> 1845
 *   1820 -> 1820
 *
 * @param year - The year to calculate bucket start for
 * @param binYears - The width of each bucket (default 5)
 * @returns The bucket start year
 */
export function calculateBucketStart(year: number, binYears: number = 5): number {
  return Math.floor(year / binYears) * binYears;
}

/**
 * Group rings into bins based on their effective year
 * Bins are sorted in ascending order (oldest to newest)
 * Within each bin, rings are sorted by effective year ascending (oldest at top)
 *
 * @param rings - The rings to group
 * @param binYears - The width of each bucket (default 5)
 * @returns Map of bucket start year to rings in that bucket
 */
export function groupRingsIntoBins(
  rings: Ring[],
  binYears: number = 5
): Map<number, Ring[]> {
  const bins = new Map<number, Ring[]>();

  // Group rings into bins
  for (const ring of rings) {
    const effectiveYear = calculateEffectiveYear(ring);
    const bucketStart = calculateBucketStart(effectiveYear, binYears);

    if (!bins.has(bucketStart)) {
      bins.set(bucketStart, []);
    }

    bins.get(bucketStart)!.push(ring);
  }

  // Sort rings within each bin by effective year (ascending - oldest at top)
  for (const [bucketStart, ringsInBin] of bins.entries()) {
    ringsInBin.sort((a, b) => {
      const yearA = calculateEffectiveYear(a);
      const yearB = calculateEffectiveYear(b);
      return yearA - yearB;
    });
  }

  // Sort the map by bucket start (ascending)
  const sortedBins = new Map(
    Array.from(bins.entries()).sort((a, b) => a[0] - b[0])
  );

  return sortedBins;
}

/**
 * Get the label for a bucket
 * For example: "1870-1874"
 *
 * @param bucketStart - The start year of the bucket
 * @param binYears - The width of each bucket (default 5)
 * @returns The bucket label
 */
export function getBucketLabel(bucketStart: number, binYears: number = 5): string {
  const bucketEnd = bucketStart + binYears - 1;
  return `${bucketStart}-${bucketEnd}`;
}

/**
 * Format a year for display on a ring tile
 * - Known year: "1872"
 * - Ambiguous year: "1846/1872"
 *
 * @param ring - The ring to format year for
 * @returns The formatted year string
 */
export function formatRingYear(ring: Ring): string {
  if (ring.date.year !== undefined) {
    return ring.date.year.toString();
  }

  if (ring.date.year_candidates && ring.date.year_candidates.length > 0) {
    return ring.date.year_candidates.join('/');
  }

  return 'Unknown';
}
