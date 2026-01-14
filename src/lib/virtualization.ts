import type { CameraState } from './camera';

/**
 * Virtualization utilities for timeline rendering
 * Only renders visible bins plus overscan for smooth scrolling
 */

export interface VisibleRange {
  startIndex: number;
  endIndex: number;
  totalBins: number;
}

/**
 * Calculate which bins are visible in the viewport
 *
 * @param camera - Current camera state
 * @param containerWidth - Width of the viewport container
 * @param containerHeight - Height of the viewport container
 * @param binWidth - Width of each bin in pixels
 * @param bins - Array of bin keys (bucket start years)
 * @param overscan - Number of bins to render outside viewport (default 2)
 * @returns Range of visible bin indices
 */
export function calculateVisibleRange(
  camera: CameraState,
  containerWidth: number,
  containerHeight: number,
  binWidth: number,
  bins: number[],
  overscan: number = 2
): VisibleRange {
  const totalBins = bins.length;

  if (totalBins === 0) {
    return { startIndex: 0, endIndex: 0, totalBins: 0 };
  }

  // Calculate the viewport in content coordinates
  // We need to account for the camera transform
  const viewportLeft = -camera.x / camera.scale;
  const viewportRight = (-camera.x + containerWidth) / camera.scale;

  // Calculate which bins are visible
  // Each bin is binWidth wide, with 24px gap (6 * 4 from gap-6)
  const binTotalWidth = binWidth + 24; // bin width + gap

  // Find start and end indices
  const startIndex = Math.max(0, Math.floor(viewportLeft / binTotalWidth) - overscan);
  const endIndex = Math.min(
    totalBins - 1,
    Math.ceil(viewportRight / binTotalWidth) + overscan
  );

  return {
    startIndex,
    endIndex: Math.max(startIndex, endIndex), // Ensure end >= start
    totalBins,
  };
}

/**
 * Calculate the absolute position for a bin at a given index
 * Used for positioning bins when virtualized
 *
 * @param index - Index of the bin
 * @param binWidth - Width of each bin in pixels
 * @returns X position in pixels
 */
export function calculateBinPosition(index: number, binWidth: number): number {
  // Account for gap between bins (24px = gap-6)
  const binTotalWidth = binWidth + 24;
  return index * binTotalWidth;
}

/**
 * Check if virtualization should be enabled
 * For small datasets, virtualization adds overhead without benefit
 *
 * @param totalBins - Total number of bins
 * @returns Whether to enable virtualization
 */
export function shouldUseVirtualization(totalBins: number): boolean {
  // Only virtualize if we have more than 10 bins
  // With ~3-5 rings per bin, that's 30-50+ rings
  return totalBins > 10;
}

/**
 * Calculate overscan based on camera scale
 * When zoomed in, we need less overscan
 * When zoomed out, we need more overscan
 *
 * @param scale - Current camera scale
 * @returns Overscan value
 */
export function calculateOverscan(scale: number): number {
  if (scale > 2) return 1; // Zoomed in - less overscan needed
  if (scale > 1) return 2; // Normal zoom
  if (scale > 0.5) return 3; // Zoomed out - more overscan
  return 4; // Very zoomed out - lots of overscan
}
