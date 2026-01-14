/**
 * Era bands calculation for timeline display
 */

export interface Era {
  name: string;
  startYear: number;
  endYear: number;
  color: string;
}

export interface EraBand {
  era: Era;
  startYear: number;
  endYear: number;
  label: string;
}

/**
 * Historical eras relevant to antique rings
 */
export const ERAS: Era[] = [
  {
    name: 'Georgian',
    startYear: 1714,
    endYear: 1837,
    color: 'bg-blue-100',
  },
  {
    name: 'Victorian',
    startYear: 1837,
    endYear: 1901,
    color: 'bg-purple-100',
  },
  {
    name: 'Edwardian',
    startYear: 1901,
    endYear: 1910,
    color: 'bg-green-100',
  },
  {
    name: 'Post-Edwardian',
    startYear: 1910,
    endYear: 1960,
    color: 'bg-yellow-100',
  },
];

/**
 * Calculate which era bands should be displayed based on the min and max years in the dataset
 *
 * @param minYear - The minimum year in the dataset
 * @param maxYear - The maximum year in the dataset
 * @returns Array of era bands to display
 */
export function calculateEraBands(minYear: number, maxYear: number): EraBand[] {
  const bands: EraBand[] = [];

  for (const era of ERAS) {
    // Check if this era overlaps with our data range
    if (era.endYear >= minYear && era.startYear <= maxYear) {
      // Calculate the visible portion of this era
      const visibleStart = Math.max(era.startYear, minYear);
      const visibleEnd = Math.min(era.endYear, maxYear);

      bands.push({
        era,
        startYear: visibleStart,
        endYear: visibleEnd,
        label: era.name,
      });
    }
  }

  return bands;
}

/**
 * Get the era for a specific year
 *
 * @param year - The year to find the era for
 * @returns The era for that year, or null if no matching era
 */
export function getEraForYear(year: number): Era | null {
  for (const era of ERAS) {
    if (year >= era.startYear && year <= era.endYear) {
      return era;
    }
  }
  return null;
}

/**
 * Calculate the position and width of an era band in the timeline
 * Used for rendering era bands at the bottom of the timeline
 *
 * @param band - The era band to calculate position for
 * @param minYear - The minimum year in the dataset
 * @param maxYear - The maximum year in the dataset
 * @param binWidth - The width of each year bin in pixels
 * @param binYears - The number of years per bin (default 5)
 * @returns Object with left position and width in pixels
 */
export function calculateEraBandPosition(
  band: EraBand,
  minYear: number,
  maxYear: number,
  binWidth: number,
  binYears: number = 5
): { left: number; width: number } {
  const totalYears = maxYear - minYear;
  const yearsPerPixel = totalYears / ((totalYears / binYears) * binWidth);

  const startOffset = band.startYear - minYear;
  const bandYears = band.endYear - band.startYear;

  const left = startOffset / yearsPerPixel;
  const width = bandYears / yearsPerPixel;

  return { left, width };
}
