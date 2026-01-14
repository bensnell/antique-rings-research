import { z } from 'zod';

/**
 * Zod schema for ring YAML files
 *
 * Based on the specification in antique_ring_timeline_site_plan.md
 */

// Evidence schema - supports hallmarks OR inscriptions
const EvidenceSchema = z.object({
  hallmark_assay_office: z.string().optional(),
  hallmark_date_letter: z.string().optional(),
  inscription: z.string().optional(),
  evidence_image: z.string().optional(),
});

// Date schema
const DateSchema = z.object({
  year: z.number().int().positive().optional(),
  year_candidates: z.array(z.number().int().positive()).optional(),
  certainty: z.enum(['low', 'medium', 'high']),
  notes: z.string().optional().default(''),
  evidence: EvidenceSchema.optional(),
}).refine(
  (data) => data.year !== undefined || (data.year_candidates !== undefined && data.year_candidates.length > 0),
  {
    message: 'Either year or year_candidates must be provided',
  }
);

// Metal schema
const MetalSchema = z.object({
  metal: z.string(),
  karat: z.number().optional(),
});

// Materials schema
const MaterialsSchema = z.object({
  metals: z.array(MetalSchema),
  stones: z.array(z.string()).optional().default([]),
});

// Images schema
const ImagesSchema = z.object({
  canonical: z.string(), // path to canonical image
  source_url: z.string().url(),
  credit: z.string(),
  license: z.string().default('unknown'),
});

// Origin schema
const OriginSchema = z.object({
  region: z.string().optional().default(''),
});

// Maker schema
const MakerSchema = z.object({
  marks: z.string().optional().default(''),
});

// Main ring schema
export const RingSchema = z.object({
  id: z.string(),
  category: z.enum(['snake', 'knot']), // extensible to other categories
  jewelry_type: z.string(), // typically "ring"
  date: DateSchema,
  materials: MaterialsSchema,
  images: ImagesSchema,
  origin: OriginSchema.optional().default({ region: '' }),
  maker: MakerSchema.optional().default({ marks: '' }),
  ring_size: z.string().optional().default(''),
  notes: z.string().optional().default(''),
});

// Export TypeScript type inferred from schema
export type Ring = z.infer<typeof RingSchema>;

// Export individual schemas for testing
export { DateSchema, MaterialsSchema, ImagesSchema, EvidenceSchema };
