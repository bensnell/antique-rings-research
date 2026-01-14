import { describe, it, expect } from 'vitest';
import {
  calculateEffectiveYear,
  calculateBucketStart,
  groupRingsIntoBins,
  getBucketLabel,
  formatRingYear,
} from './binning';
import type { Ring } from './schema';

// Helper function to create a minimal test ring
function createTestRing(
  id: string,
  year?: number,
  yearCandidates?: number[]
): Ring {
  return {
    id,
    category: 'snake',
    jewelry_type: 'ring',
    date: {
      year,
      year_candidates: yearCandidates,
      certainty: 'medium',
    },
    materials: {
      metals: [{ metal: 'gold' }],
    },
    images: {
      canonical: `images/canonical/${id}.webp`,
      source_url: 'https://example.com',
      credit: 'Test',
      license: 'unknown',
    },
  } as Ring;
}

describe('calculateEffectiveYear', () => {
  it('should return the known year when available', () => {
    const ring = createTestRing('test-1', 1872);
    expect(calculateEffectiveYear(ring)).toBe(1872);
  });

  it('should return the minimum of year_candidates when no known year', () => {
    const ring = createTestRing('test-2', undefined, [1846, 1872]);
    expect(calculateEffectiveYear(ring)).toBe(1846);
  });

  it('should handle multiple year_candidates correctly', () => {
    const ring = createTestRing('test-3', undefined, [1900, 1875, 1850]);
    expect(calculateEffectiveYear(ring)).toBe(1850);
  });

  it('should prefer known year over year_candidates', () => {
    const ring = createTestRing('test-4', 1880, [1846, 1872]);
    expect(calculateEffectiveYear(ring)).toBe(1880);
  });
});

describe('calculateBucketStart', () => {
  it('should calculate correct bucket start for 5-year bins', () => {
    expect(calculateBucketStart(1872, 5)).toBe(1870);
    expect(calculateBucketStart(1846, 5)).toBe(1845);
    expect(calculateBucketStart(1820, 5)).toBe(1820);
    expect(calculateBucketStart(1897, 5)).toBe(1895);
  });

  it('should handle bucket boundaries correctly', () => {
    expect(calculateBucketStart(1870, 5)).toBe(1870);
    expect(calculateBucketStart(1874, 5)).toBe(1870);
    expect(calculateBucketStart(1875, 5)).toBe(1875);
  });

  it('should work with different bin sizes', () => {
    expect(calculateBucketStart(1872, 10)).toBe(1870);
    expect(calculateBucketStart(1872, 1)).toBe(1872);
    expect(calculateBucketStart(1872, 25)).toBe(1850);
  });
});

describe('groupRingsIntoBins', () => {
  it('should group rings into correct bins', () => {
    const rings = [
      createTestRing('ring-1', 1872), // -> 1870 bin
      createTestRing('ring-2', 1846), // -> 1845 bin
      createTestRing('ring-3', 1873), // -> 1870 bin
      createTestRing('ring-4', 1820), // -> 1820 bin
    ];

    const bins = groupRingsIntoBins(rings, 5);

    expect(bins.size).toBe(3);
    expect(bins.get(1820)?.length).toBe(1);
    expect(bins.get(1845)?.length).toBe(1);
    expect(bins.get(1870)?.length).toBe(2);
  });

  it('should sort bins in ascending order', () => {
    const rings = [
      createTestRing('ring-1', 1900),
      createTestRing('ring-2', 1820),
      createTestRing('ring-3', 1850),
    ];

    const bins = groupRingsIntoBins(rings, 5);
    const bucketStarts = Array.from(bins.keys());

    expect(bucketStarts).toEqual([1820, 1850, 1900]);
  });

  it('should sort rings within bins by effective year (oldest first)', () => {
    const rings = [
      createTestRing('ring-1', 1873),
      createTestRing('ring-2', 1870),
      createTestRing('ring-3', 1874),
      createTestRing('ring-4', 1871),
    ];

    const bins = groupRingsIntoBins(rings, 5);
    const ringsIn1870Bin = bins.get(1870)!;

    expect(ringsIn1870Bin.map((r) => r.id)).toEqual([
      'ring-2', // 1870
      'ring-4', // 1871
      'ring-1', // 1873
      'ring-3', // 1874
    ]);
  });

  it('should handle rings with year_candidates', () => {
    const rings = [
      createTestRing('ring-1', undefined, [1846, 1872]), // effective: 1846 -> 1845 bin
      createTestRing('ring-2', 1847), // -> 1845 bin
    ];

    const bins = groupRingsIntoBins(rings, 5);
    const ringsIn1845Bin = bins.get(1845)!;

    expect(ringsIn1845Bin.length).toBe(2);
    expect(ringsIn1845Bin[0].id).toBe('ring-1'); // 1846 comes before 1847
    expect(ringsIn1845Bin[1].id).toBe('ring-2');
  });

  it('should work with different bin sizes', () => {
    const rings = [
      createTestRing('ring-1', 1872),
      createTestRing('ring-2', 1846),
    ];

    const bins10 = groupRingsIntoBins(rings, 10);
    expect(bins10.size).toBe(2);
    expect(bins10.get(1870)).toBeDefined();
    expect(bins10.get(1840)).toBeDefined();

    const bins1 = groupRingsIntoBins(rings, 1);
    expect(bins1.size).toBe(2);
    expect(bins1.get(1872)).toBeDefined();
    expect(bins1.get(1846)).toBeDefined();
  });
});

describe('getBucketLabel', () => {
  it('should create correct labels for 5-year bins', () => {
    expect(getBucketLabel(1870, 5)).toBe('1870-1874');
    expect(getBucketLabel(1820, 5)).toBe('1820-1824');
    expect(getBucketLabel(1900, 5)).toBe('1900-1904');
  });

  it('should work with different bin sizes', () => {
    expect(getBucketLabel(1870, 10)).toBe('1870-1879');
    expect(getBucketLabel(1870, 1)).toBe('1870-1870');
    expect(getBucketLabel(1850, 25)).toBe('1850-1874');
  });
});

describe('formatRingYear', () => {
  it('should format known year as single number', () => {
    const ring = createTestRing('test-1', 1872);
    expect(formatRingYear(ring)).toBe('1872');
  });

  it('should format year_candidates with slashes', () => {
    const ring = createTestRing('test-2', undefined, [1846, 1872]);
    expect(formatRingYear(ring)).toBe('1846/1872');
  });

  it('should handle multiple year_candidates', () => {
    const ring = createTestRing('test-3', undefined, [1846, 1872, 1898]);
    expect(formatRingYear(ring)).toBe('1846/1872/1898');
  });

  it('should return "Unknown" when no year data', () => {
    const ring = createTestRing('test-4');
    expect(formatRingYear(ring)).toBe('Unknown');
  });
});
