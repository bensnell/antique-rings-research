import { useEffect, useState } from 'react';
import type { Ring } from '@/lib/schema';
import { formatRingYear } from '@/lib/binning';

interface LightboxProps {
  ring: Ring | null;
  allRings: Ring[];
  onClose: () => void;
  onNavigate: (ring: Ring) => void;
}

/**
 * Lightbox component - displays full-size ring image with zoom
 * Phase 5: Basic lightbox with navigation
 * Phase 6: Will add advanced zoom controls
 */
export default function Lightbox({
  ring,
  allRings,
  onClose,
  onNavigate,
}: LightboxProps) {
  const [isZoomed, setIsZoomed] = useState(false);

  // Find current ring index for navigation
  const currentIndex = ring ? allRings.findIndex((r) => r.id === ring.id) : -1;
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex < allRings.length - 1;

  // Handle keyboard navigation
  useEffect(() => {
    if (!ring) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft' && hasPrev) {
        onNavigate(allRings[currentIndex - 1]);
        setIsZoomed(false);
      } else if (e.key === 'ArrowRight' && hasNext) {
        onNavigate(allRings[currentIndex + 1]);
        setIsZoomed(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [ring, currentIndex, hasPrev, hasNext, allRings, onClose, onNavigate]);

  // Prevent body scroll when lightbox is open
  useEffect(() => {
    if (ring) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [ring]);

  if (!ring) return null;

  const yearLabel = formatRingYear(ring);
  const evidence = ring.date.evidence;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
      onClick={onClose}
    >
      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 text-white hover:text-gray-300 text-3xl font-light w-10 h-10 flex items-center justify-center"
        aria-label="Close lightbox"
      >
        ×
      </button>

      {/* Navigation buttons */}
      {hasPrev && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onNavigate(allRings[currentIndex - 1]);
            setIsZoomed(false);
          }}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-white hover:text-gray-300 text-4xl font-light w-12 h-12 flex items-center justify-center"
          aria-label="Previous ring"
        >
          ‹
        </button>
      )}
      {hasNext && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onNavigate(allRings[currentIndex + 1]);
            setIsZoomed(false);
          }}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-white hover:text-gray-300 text-4xl font-light w-12 h-12 flex items-center justify-center"
          aria-label="Next ring"
        >
          ›
        </button>
      )}

      {/* Content container */}
      <div
        className="max-w-6xl w-full max-h-full overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Image section */}
          <div className="flex-1 flex items-center justify-center">
            <div className="relative">
              <img
                src={`/${ring.images.canonical}`}
                alt={ring.id}
                className={`max-w-full max-h-[70vh] object-contain cursor-zoom-in transition-transform ${
                  isZoomed ? 'scale-150 cursor-zoom-out' : ''
                }`}
                onClick={() => setIsZoomed(!isZoomed)}
              />
              <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                Click to {isZoomed ? 'zoom out' : 'zoom in'}
              </div>
            </div>
          </div>

          {/* Metadata section */}
          <div className="lg:w-80 bg-white rounded-lg p-6 max-h-[70vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-gray-900 mb-4">{ring.id}</h3>

            {/* Date information */}
            <div className="mb-4">
              <h4 className="text-sm font-semibold text-gray-700 mb-2">
                Date
              </h4>
              <div className="text-sm text-gray-600 space-y-1">
                <p>
                  <span className="font-medium">Year:</span> {yearLabel}
                </p>
                <p>
                  <span className="font-medium">Certainty:</span>{' '}
                  {ring.date.certainty}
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
                  {(evidence.hallmark_assay_office ||
                    evidence.hallmark_date_letter) && (
                    <div className="bg-gray-50 p-2 rounded">
                      <p className="font-medium text-gray-700 mb-1">
                        Hallmark
                      </p>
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
                      <p className="font-medium text-gray-700 mb-1">
                        Inscription
                      </p>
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
              <h4 className="text-sm font-semibold text-gray-700 mb-2">
                Materials
              </h4>
              <div className="text-sm text-gray-600 space-y-1">
                <p>
                  <span className="font-medium">Metals:</span>{' '}
                  {ring.materials.metals
                    .map((m) =>
                      m.karat ? `${m.karat}K ${m.metal}` : m.metal
                    )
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

            {/* Source */}
            <div className="text-sm text-gray-600">
              <p className="mb-1">
                <span className="font-medium">Credit:</span>{' '}
                {ring.images.credit}
              </p>
              <a
                href={ring.images.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-amber-600 hover:text-amber-700 underline"
              >
                View source →
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
