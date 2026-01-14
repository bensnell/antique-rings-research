import { describe, it, expect } from 'vitest';
import { loadRings, loadRingsByCategory } from './loadRings';

describe('loadRings', () => {
  it('should load all rings from data/rings directory', () => {
    const rings = loadRings();

    expect(rings).toBeDefined();
    expect(Array.isArray(rings)).toBe(true);
    expect(rings.length).toBeGreaterThan(0);
  });

  it('should validate all loaded rings', () => {
    const rings = loadRings();

    rings.forEach((ring) => {
      // Check required fields exist
      expect(ring.id).toBeDefined();
      expect(ring.category).toBeDefined();
      expect(ring.jewelry_type).toBeDefined();
      expect(ring.date).toBeDefined();
      expect(ring.materials).toBeDefined();
      expect(ring.images).toBeDefined();

      // Check date has either year or year_candidates
      expect(
        ring.date.year !== undefined || ring.date.year_candidates !== undefined
      ).toBe(true);

      // Check certainty is valid
      expect(['low', 'medium', 'high']).toContain(ring.date.certainty);

      // Check category is valid
      expect(['snake', 'knot']).toContain(ring.category);
    });
  });

  it('should load specific sample rings', () => {
    const rings = loadRings();
    const ids = rings.map((r) => r.id);

    // Check for our sample rings
    expect(ids).toContain('victorian-snake-0001');
    expect(ids).toContain('victorian-knot-0001');
    expect(ids).toContain('edwardian-snake-0001');
  });

  it('should correctly parse rings with hallmark evidence', () => {
    const rings = loadRings();
    const ringWithHallmark = rings.find(
      (r) => r.id === 'victorian-snake-0001'
    );

    expect(ringWithHallmark).toBeDefined();
    expect(ringWithHallmark?.date.evidence?.hallmark_assay_office).toBe(
      'Birmingham'
    );
    expect(ringWithHallmark?.date.evidence?.hallmark_date_letter).toBe('Y');
  });

  it('should correctly parse rings with inscription evidence', () => {
    const rings = loadRings();
    const ringWithInscription = rings.find(
      (r) => r.id === 'edwardian-snake-0001'
    );

    expect(ringWithInscription).toBeDefined();
    expect(ringWithInscription?.date.evidence?.inscription).toBe('M.J. 1905');
  });

  it('should correctly parse rings with year_candidates', () => {
    const rings = loadRings();
    const ringWithCandidates = rings.find(
      (r) => r.id === 'victorian-knot-0001'
    );

    expect(ringWithCandidates).toBeDefined();
    expect(ringWithCandidates?.date.year_candidates).toEqual([1846, 1872]);
    expect(ringWithCandidates?.date.year).toBeUndefined();
  });

  it('should handle rings without evidence', () => {
    const rings = loadRings();
    const ringWithoutEvidence = rings.find(
      (r) => r.id === 'victorian-knot-0002'
    );

    expect(ringWithoutEvidence).toBeDefined();
    expect(ringWithoutEvidence?.date.evidence).toBeUndefined();
  });
});

describe('loadRingsByCategory', () => {
  it('should filter rings by snake category', () => {
    const snakeRings = loadRingsByCategory('snake');

    expect(snakeRings.length).toBeGreaterThan(0);
    snakeRings.forEach((ring) => {
      expect(ring.category).toBe('snake');
    });

    // Check specific snake rings are included
    const ids = snakeRings.map((r) => r.id);
    expect(ids).toContain('victorian-snake-0001');
    expect(ids).toContain('edwardian-snake-0001');
    expect(ids).toContain('georgian-snake-0001');
  });

  it('should filter rings by knot category', () => {
    const knotRings = loadRingsByCategory('knot');

    expect(knotRings.length).toBeGreaterThan(0);
    knotRings.forEach((ring) => {
      expect(ring.category).toBe('knot');
    });

    // Check specific knot rings are included
    const ids = knotRings.map((r) => r.id);
    expect(ids).toContain('victorian-knot-0001');
    expect(ids).toContain('victorian-knot-0002');
    expect(ids).toContain('victorian-knot-0003');
  });

  it('should return different counts for different categories', () => {
    const snakeRings = loadRingsByCategory('snake');
    const knotRings = loadRingsByCategory('knot');
    const allRings = loadRings();

    expect(snakeRings.length + knotRings.length).toBe(allRings.length);
  });
});
