import { memo } from 'react';
import type { Ring } from '@/lib/schema';
import { formatRingYear } from '@/lib/binning';

interface RingTileProps {
  ring: Ring;
  onHover?: (ring: Ring | null) => void;
  onClick?: (ring: Ring) => void;
}

/**
 * Get thumbnail path from canonical image path
 * Converts images/canonical/foo.jpg -> images/thumb/foo.webp
 */
function getThumbnailPath(canonicalPath: string): string {
  const filename = canonicalPath.split('/').pop() || '';
  const nameWithoutExt = filename.replace(/\.[^.]+$/, '');
  return `images/thumb/${nameWithoutExt}.webp`;
}

/**
 * Individual ring tile component
 * Displays a ring thumbnail with year label
 * Phase 4: Now uses generated thumbnails with fallback to canonical
 * Phase 5: Added lightbox support
 * Phase 7: Optimized with React.memo to prevent unnecessary re-renders
 */
const RingTile = memo(function RingTile({ ring, onHover, onClick }: RingTileProps) {
  const yearLabel = formatRingYear(ring);
  const thumbnailPath = getThumbnailPath(ring.images.canonical);

  return (
    <div
      className="relative group cursor-pointer"
      onMouseEnter={() => onHover?.(ring)}
      onMouseLeave={() => onHover?.(null)}
      onClick={() => onClick?.(ring)}
      onFocus={() => onHover?.(ring)}
      onBlur={() => onHover?.(null)}
      tabIndex={0}
      role="button"
      aria-label={`Ring ${ring.id}, year ${yearLabel}`}
    >
      {/* Ring image */}
      <div className="w-32 h-32 bg-gray-100 rounded-lg overflow-hidden border-2 border-gray-200 group-hover:border-amber-500 transition-colors">
        <img
          src={`/${thumbnailPath}`}
          alt={`Ring ${ring.id}`}
          className="w-full h-full object-cover"
          loading="lazy"
          onError={(e) => {
            // Fallback to canonical if thumbnail doesn't exist
            const target = e.target as HTMLImageElement;
            target.src = `/${ring.images.canonical}`;
          }}
        />
      </div>

      {/* Year label */}
      <div className="absolute bottom-1 left-1 right-1 bg-black/70 text-white text-xs px-2 py-1 rounded text-center font-medium">
        {yearLabel}
      </div>

      {/* Certainty indicator */}
      {ring.date.certainty === 'low' && (
        <div
          className="absolute top-1 right-1 w-3 h-3 rounded-full bg-yellow-400"
          title="Low certainty"
        />
      )}
      {ring.date.certainty === 'medium' && (
        <div
          className="absolute top-1 right-1 w-3 h-3 rounded-full bg-blue-400"
          title="Medium certainty"
        />
      )}
      {ring.date.certainty === 'high' && (
        <div
          className="absolute top-1 right-1 w-3 h-3 rounded-full bg-green-400"
          title="High certainty"
        />
      )}
    </div>
  );
});

export default RingTile;
