import type { Ring } from '@/lib/schema';
import { formatRingYear } from '@/lib/binning';

interface SidebarProps {
  ring: Ring | null;
}

/**
 * Sidebar component - displays full metadata for the hovered ring
 * Fixed position on the right side of the screen
 * Phase 5: Full sidebar with evidence display
 */
export default function Sidebar({ ring }: SidebarProps) {
  if (!ring) {
    return (
      <div className="hidden lg:block fixed right-0 top-20 bottom-0 w-80 bg-white border-l border-gray-200 p-6 overflow-y-auto">
        <div className="text-gray-400 text-center mt-12">
          <p className="text-lg mb-2">Hover over a ring</p>
          <p className="text-sm">to see details here</p>
        </div>
      </div>
    );
  }

  const yearLabel = formatRingYear(ring);
  const evidence = ring.date.evidence;

  return (
    <div className="hidden lg:block fixed right-0 top-20 bottom-0 w-80 bg-white border-l border-gray-200 p-6 overflow-y-auto">
      {/* Ring image preview */}
      <div className="mb-4">
        <img
          src={`/${ring.images.canonical}`}
          alt={ring.id}
          className="w-full rounded-lg shadow-md"
        />
      </div>

      {/* Ring ID */}
      <h3 className="text-xl font-bold text-gray-900 mb-4">{ring.id}</h3>

      {/* Date information */}
      <div className="mb-4">
        <h4 className="text-sm font-semibold text-gray-700 mb-2">Date</h4>
        <div className="text-sm text-gray-600 space-y-1">
          <p>
            <span className="font-medium">Year:</span> {yearLabel}
          </p>
          <p>
            <span className="font-medium">Certainty:</span>{' '}
            <span
              className={`inline-flex items-center gap-1 ${
                ring.date.certainty === 'high'
                  ? 'text-green-700'
                  : ring.date.certainty === 'medium'
                  ? 'text-blue-700'
                  : 'text-yellow-700'
              }`}
            >
              {ring.date.certainty === 'high' && '●'}
              {ring.date.certainty === 'medium' && '●'}
              {ring.date.certainty === 'low' && '●'}
              {' ' + ring.date.certainty}
            </span>
          </p>
          {ring.date.notes && (
            <p className="text-xs text-gray-500 italic mt-1">
              {ring.date.notes}
            </p>
          )}
        </div>
      </div>

      {/* Evidence section */}
      {evidence && (
        <div className="mb-4 pb-4 border-b border-gray-200">
          <h4 className="text-sm font-semibold text-gray-700 mb-2">
            Dating Evidence
          </h4>
          <div className="text-sm text-gray-600 space-y-2">
            {/* Hallmark evidence */}
            {(evidence.hallmark_assay_office || evidence.hallmark_date_letter) && (
              <div className="bg-gray-50 p-2 rounded">
                <p className="font-medium text-gray-700 mb-1">Hallmark</p>
                {evidence.hallmark_assay_office && (
                  <p className="text-xs">
                    Office: {evidence.hallmark_assay_office}
                  </p>
                )}
                {evidence.hallmark_date_letter && (
                  <p className="text-xs">
                    Letter: {evidence.hallmark_date_letter}
                  </p>
                )}
              </div>
            )}

            {/* Inscription evidence */}
            {evidence.inscription && (
              <div className="bg-gray-50 p-2 rounded">
                <p className="font-medium text-gray-700 mb-1">Inscription</p>
                <p className="text-xs">{evidence.inscription}</p>
              </div>
            )}

            {/* Evidence image */}
            {evidence.evidence_image && (
              <div className="mt-2">
                <img
                  src={`/${evidence.evidence_image}`}
                  alt="Dating evidence"
                  className="w-full rounded border border-gray-300"
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Materials */}
      <div className="mb-4">
        <h4 className="text-sm font-semibold text-gray-700 mb-2">Materials</h4>
        <div className="text-sm text-gray-600 space-y-1">
          <p>
            <span className="font-medium">Metals:</span>{' '}
            {ring.materials.metals
              .map((m) => (m.karat ? `${m.karat}K ${m.metal}` : m.metal))
              .join(', ')}
          </p>
          {ring.materials.stones && ring.materials.stones.length > 0 && (
            <p>
              <span className="font-medium">Stones:</span>{' '}
              {ring.materials.stones.join(', ')}
            </p>
          )}
        </div>
      </div>

      {/* Origin */}
      {ring.origin?.region && (
        <div className="mb-4">
          <h4 className="text-sm font-semibold text-gray-700 mb-2">Origin</h4>
          <p className="text-sm text-gray-600">{ring.origin.region}</p>
        </div>
      )}

      {/* Maker */}
      {ring.maker?.marks && (
        <div className="mb-4">
          <h4 className="text-sm font-semibold text-gray-700 mb-2">Maker</h4>
          <p className="text-sm text-gray-600">{ring.maker.marks}</p>
        </div>
      )}

      {/* Ring size */}
      {ring.ring_size && (
        <div className="mb-4">
          <h4 className="text-sm font-semibold text-gray-700 mb-2">
            Ring Size
          </h4>
          <p className="text-sm text-gray-600">{ring.ring_size}</p>
        </div>
      )}

      {/* Source information */}
      <div className="mb-4 pb-4 border-b border-gray-200">
        <h4 className="text-sm font-semibold text-gray-700 mb-2">Source</h4>
        <div className="text-sm text-gray-600 space-y-1">
          <p>
            <span className="font-medium">Credit:</span> {ring.images.credit}
          </p>
          <p>
            <span className="font-medium">License:</span> {ring.images.license}
          </p>
          <a
            href={ring.images.source_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-amber-600 hover:text-amber-700 text-xs underline"
          >
            View source →
          </a>
        </div>
      </div>

      {/* Notes */}
      {ring.notes && (
        <div className="mb-4">
          <h4 className="text-sm font-semibold text-gray-700 mb-2">Notes</h4>
          <p className="text-sm text-gray-600">{ring.notes}</p>
        </div>
      )}
    </div>
  );
}
