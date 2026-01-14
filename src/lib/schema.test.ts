import { describe, it, expect } from 'vitest';
import { RingSchema, DateSchema, MaterialsSchema, ImagesSchema } from './schema';

describe('RingSchema', () => {
  it('should validate a complete valid ring with known year', () => {
    const validRing = {
      id: 'test-ring-001',
      category: 'snake',
      jewelry_type: 'ring',
      date: {
        year: 1872,
        certainty: 'high',
        evidence: {
          hallmark_assay_office: 'Birmingham',
          hallmark_date_letter: 'Y',
        },
      },
      materials: {
        metals: [{ metal: 'gold', karat: 18 }],
        stones: ['garnet'],
      },
      images: {
        canonical: 'images/canonical/test-ring-001.webp',
        source_url: 'https://example.com/ring',
        credit: 'Test Source',
        license: 'unknown',
      },
    };

    const result = RingSchema.safeParse(validRing);
    expect(result.success).toBe(true);
  });

  it('should validate a ring with year_candidates', () => {
    const validRing = {
      id: 'test-ring-002',
      category: 'knot',
      jewelry_type: 'ring',
      date: {
        year_candidates: [1846, 1872],
        certainty: 'medium',
      },
      materials: {
        metals: [{ metal: 'gold', karat: 15 }],
      },
      images: {
        canonical: 'images/canonical/test-ring-002.webp',
        source_url: 'https://example.com/ring2',
        credit: 'Test Source',
      },
    };

    const result = RingSchema.safeParse(validRing);
    expect(result.success).toBe(true);
  });

  it('should fail if neither year nor year_candidates is provided', () => {
    const invalidRing = {
      id: 'test-ring-003',
      category: 'snake',
      jewelry_type: 'ring',
      date: {
        certainty: 'low',
      },
      materials: {
        metals: [{ metal: 'gold' }],
      },
      images: {
        canonical: 'images/canonical/test-ring-003.webp',
        source_url: 'https://example.com/ring3',
        credit: 'Test Source',
      },
    };

    const result = RingSchema.safeParse(invalidRing);
    expect(result.success).toBe(false);
  });

  it('should fail if required fields are missing', () => {
    const invalidRing = {
      id: 'test-ring-004',
      category: 'snake',
      // missing jewelry_type
      date: {
        year: 1880,
        certainty: 'high',
      },
      materials: {
        metals: [{ metal: 'gold' }],
      },
      // missing images
    };

    const result = RingSchema.safeParse(invalidRing);
    expect(result.success).toBe(false);
  });

  it('should validate inscription evidence', () => {
    const validRing = {
      id: 'test-ring-005',
      category: 'snake',
      jewelry_type: 'ring',
      date: {
        year: 1905,
        certainty: 'high',
        evidence: {
          inscription: 'M.J. 1905',
          evidence_image: 'images/evidence/test-inscription.webp',
        },
      },
      materials: {
        metals: [{ metal: 'gold', karat: 9 }],
      },
      images: {
        canonical: 'images/canonical/test-ring-005.webp',
        source_url: 'https://example.com/ring5',
        credit: 'Test Source',
      },
    };

    const result = RingSchema.safeParse(validRing);
    expect(result.success).toBe(true);
  });

  it('should accept valid category values', () => {
    const snakeRing = { ...createMinimalRing(), category: 'snake' };
    const knotRing = { ...createMinimalRing(), category: 'knot' };

    expect(RingSchema.safeParse(snakeRing).success).toBe(true);
    expect(RingSchema.safeParse(knotRing).success).toBe(true);
  });

  it('should reject invalid category values', () => {
    const invalidRing = { ...createMinimalRing(), category: 'invalid' };
    const result = RingSchema.safeParse(invalidRing);
    expect(result.success).toBe(false);
  });
});

describe('DateSchema', () => {
  it('should accept valid certainty levels', () => {
    const lowCertainty = {
      year: 1880,
      certainty: 'low',
    };
    const mediumCertainty = {
      year: 1880,
      certainty: 'medium',
    };
    const highCertainty = {
      year: 1880,
      certainty: 'high',
    };

    expect(DateSchema.safeParse(lowCertainty).success).toBe(true);
    expect(DateSchema.safeParse(mediumCertainty).success).toBe(true);
    expect(DateSchema.safeParse(highCertainty).success).toBe(true);
  });

  it('should reject invalid certainty levels', () => {
    const invalid = {
      year: 1880,
      certainty: 'very-high',
    };

    expect(DateSchema.safeParse(invalid).success).toBe(false);
  });
});

describe('MaterialsSchema', () => {
  it('should validate materials with stones', () => {
    const materials = {
      metals: [{ metal: 'gold', karat: 18 }],
      stones: ['diamond', 'ruby'],
    };

    const result = MaterialsSchema.safeParse(materials);
    expect(result.success).toBe(true);
  });

  it('should validate materials without stones', () => {
    const materials = {
      metals: [{ metal: 'gold', karat: 15 }],
    };

    const result = MaterialsSchema.safeParse(materials);
    expect(result.success).toBe(true);
  });

  it('should validate metal without karat', () => {
    const materials = {
      metals: [{ metal: 'silver' }],
    };

    const result = MaterialsSchema.safeParse(materials);
    expect(result.success).toBe(true);
  });
});

describe('ImagesSchema', () => {
  it('should validate with default license', () => {
    const images = {
      canonical: 'images/canonical/test.webp',
      source_url: 'https://example.com/test',
      credit: 'Test Credit',
    };

    const result = ImagesSchema.safeParse(images);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.license).toBe('unknown');
    }
  });

  it('should require valid URL for source_url', () => {
    const images = {
      canonical: 'images/canonical/test.webp',
      source_url: 'not-a-url',
      credit: 'Test Credit',
    };

    const result = ImagesSchema.safeParse(images);
    expect(result.success).toBe(false);
  });
});

// Helper function to create minimal valid ring
function createMinimalRing() {
  return {
    id: 'test-ring',
    category: 'snake',
    jewelry_type: 'ring',
    date: {
      year: 1880,
      certainty: 'medium',
    },
    materials: {
      metals: [{ metal: 'gold' }],
    },
    images: {
      canonical: 'images/canonical/test.webp',
      source_url: 'https://example.com/test',
      credit: 'Test',
    },
  };
}
