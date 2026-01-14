import { useState, useRef, useCallback, useMemo, useEffect, type WheelEvent, type TouchEvent } from 'react';
import type { Ring } from '@/lib/schema';
import { groupRingsIntoBins, getBucketLabel, calculateEffectiveYear } from '@/lib/binning';
import { calculateEraBands } from '@/lib/eraBands';
import RingTile from './RingTile';
import {
  type CameraState,
  DEFAULT_CAMERA,
  applyPan,
  applyZoom,
  applyZoomByFactor,
} from '@/lib/camera';
import {
  calculateVisibleRange,
  calculateBinPosition,
  shouldUseVirtualization,
  calculateOverscan,
} from '@/lib/virtualization';

interface TimelineProps {
  rings: Ring[];
  onHover?: (ring: Ring | null) => void;
  onClick?: (ring: Ring) => void;
  externalCamera?: CameraState;
  onCameraChange?: (camera: CameraState) => void;
}

const BIN_WIDTH = 180;
const BIN_GAP = 24; // gap-6 in Tailwind = 24px

/**
 * Timeline component - displays rings in horizontal bins with pan/zoom
 * Phase 7: Virtualized rendering for optimal performance with large datasets
 */
export default function Timeline({
  rings,
  onHover,
  onClick,
  externalCamera,
  onCameraChange,
}: TimelineProps) {
  const [internalCamera, setInternalCamera] = useState<CameraState>(DEFAULT_CAMERA);
  const [containerSize, setContainerSize] = useState({ width: 600, height: 600 });
  const containerRef = useRef<HTMLDivElement>(null);
  const touchStartRef = useRef<{ x: number; y: number; dist: number } | null>(null);

  // Use external camera if provided, otherwise use internal state
  const camera = externalCamera || internalCamera;
  const updateCamera = useCallback(
    (newCamera: CameraState) => {
      if (onCameraChange) {
        onCameraChange(newCamera);
      } else {
        setInternalCamera(newCamera);
      }
    },
    [onCameraChange]
  );

  // Group rings into bins (memoized for performance)
  const bins = useMemo(() => groupRingsIntoBins(rings, 5), [rings]);
  const binsArray = useMemo(() => Array.from(bins.entries()), [bins]);

  // Calculate min/max years for era bands (memoized)
  const { minYear, maxYear, eraBands } = useMemo(() => {
    const years = rings.map(calculateEffectiveYear);
    const min = Math.min(...years);
    const max = Math.max(...years);
    return {
      minYear: min,
      maxYear: max,
      eraBands: calculateEraBands(min, max),
    };
  }, [rings]);

  // Track container dimensions for virtualization
  useEffect(() => {
    if (!containerRef.current) return;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        setContainerSize({ width, height });
      }
    });

    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  // Calculate visible range for virtualization
  const visibleRange = useMemo(() => {
    const binKeys = binsArray.map(([key]) => key);
    const overscan = calculateOverscan(camera.scale);
    return calculateVisibleRange(
      camera,
      containerSize.width,
      containerSize.height,
      BIN_WIDTH,
      binKeys,
      overscan
    );
  }, [camera, containerSize, binsArray]);

  // Determine if we should use virtualization
  const useVirtualization = shouldUseVirtualization(binsArray.length);

  // Get visible bins
  const visibleBins = useMemo(() => {
    if (!useVirtualization) {
      return binsArray;
    }
    return binsArray.slice(visibleRange.startIndex, visibleRange.endIndex + 1);
  }, [binsArray, visibleRange, useVirtualization]);

  // Handle wheel events (trackpad scroll and zoom)
  const handleWheel = useCallback(
    (e: WheelEvent<HTMLDivElement>) => {
      e.preventDefault();

      // Check if this is a pinch gesture (ctrl+wheel) or zoom gesture
      const isPinch = e.ctrlKey || Math.abs(e.deltaY) > 50;

      if (isPinch) {
        // Zoom
        const rect = containerRef.current?.getBoundingClientRect();
        if (!rect) return;

        const centerX = e.clientX - rect.left;
        const centerY = e.clientY - rect.top;
        const deltaScale = e.deltaY > 0 ? -0.1 : 0.1;

        const newCamera = applyZoom(camera, deltaScale, centerX, centerY);
        updateCamera(newCamera);
      } else {
        // Pan
        const newCamera = applyPan(camera, -e.deltaX, -e.deltaY);
        updateCamera(newCamera);
      }
    },
    [camera, updateCamera]
  );

  // Handle touch events for mobile pan/zoom
  const handleTouchStart = useCallback((e: TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      const touch1 = e.touches[0];
      const touch2 = e.touches[1];
      const dx = touch2.clientX - touch1.clientX;
      const dy = touch2.clientY - touch1.clientY;
      const dist = Math.sqrt(dx * dx + dy * dy);

      touchStartRef.current = {
        x: (touch1.clientX + touch2.clientX) / 2,
        y: (touch1.clientY + touch2.clientY) / 2,
        dist,
      };
    } else if (e.touches.length === 1) {
      touchStartRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
        dist: 0,
      };
    }
  }, []);

  const handleTouchMove = useCallback(
    (e: TouchEvent<HTMLDivElement>) => {
      if (!touchStartRef.current) return;

      if (e.touches.length === 2) {
        e.preventDefault();

        const touch1 = e.touches[0];
        const touch2 = e.touches[1];
        const dx = touch2.clientX - touch1.clientX;
        const dy = touch2.clientY - touch1.clientY;
        const dist = Math.sqrt(dx * dx + dy * dy);

        const centerX = (touch1.clientX + touch2.clientX) / 2;
        const centerY = (touch1.clientY + touch2.clientY) / 2;
        const scaleFactor = dist / touchStartRef.current.dist;

        const rect = containerRef.current?.getBoundingClientRect();
        if (!rect) return;

        const relativeCenterX = centerX - rect.left;
        const relativeCenterY = centerY - rect.top;

        const newCamera = applyZoomByFactor(
          camera,
          scaleFactor,
          relativeCenterX,
          relativeCenterY
        );
        updateCamera(newCamera);

        touchStartRef.current = {
          x: centerX,
          y: centerY,
          dist,
        };
      } else if (e.touches.length === 1) {
        const dx = e.touches[0].clientX - touchStartRef.current.x;
        const dy = e.touches[0].clientY - touchStartRef.current.y;

        const newCamera = applyPan(camera, dx, dy);
        updateCamera(newCamera);

        touchStartRef.current = {
          x: e.touches[0].clientX,
          y: e.touches[0].clientY,
          dist: 0,
        };
      }
    },
    [camera, updateCamera]
  );

  const handleTouchEnd = useCallback(() => {
    touchStartRef.current = null;
  }, []);

  if (rings.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">No rings to display</div>
    );
  }

  return (
    <div className="relative">
      {/* Timeline container with pan/zoom */}
      <div
        ref={containerRef}
        className="overflow-hidden relative bg-gray-100 rounded-lg"
        style={{ height: '600px' }}
        onWheel={handleWheel}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Transformed content */}
        <div
          className="absolute top-0 left-0"
          style={{
            transform: `translate(${camera.x}px, ${camera.y}px) scale(${camera.scale})`,
            transformOrigin: '0 0',
            transition: 'none',
          }}
        >
          <div className="relative" style={{ minHeight: '100%' }}>
            {visibleBins.map(([bucketStart, ringsInBin], relativeIndex) => {
              // Calculate absolute index for positioning
              const absoluteIndex = useVirtualization
                ? visibleRange.startIndex + relativeIndex
                : relativeIndex;

              // Calculate position
              const leftPosition = calculateBinPosition(absoluteIndex, BIN_WIDTH);

              return (
                <div
                  key={bucketStart}
                  className="absolute top-0 border-2 border-gray-300 rounded-lg p-4 bg-white"
                  style={{
                    left: `${leftPosition}px`,
                    width: `${BIN_WIDTH}px`,
                  }}
                >
                  {/* Bucket label */}
                  <div className="text-center font-bold text-sm text-gray-700 mb-3 pb-2 border-b border-gray-200">
                    {getBucketLabel(bucketStart, 5)}
                  </div>

                  {/* Rings in this bucket (vertical stack, oldest at top) */}
                  <div className="flex flex-col gap-3">
                    {ringsInBin.map((ring) => (
                      <RingTile
                        key={ring.id}
                        ring={ring}
                        onHover={onHover}
                        onClick={onClick}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Zoom indicator */}
        <div className="absolute top-2 right-2 bg-black/70 text-white text-xs px-3 py-1 rounded pointer-events-none flex items-center gap-2">
          <span>{Math.round(camera.scale * 100)}%</span>
          {useVirtualization && (
            <span className="text-green-300">
              {visibleBins.length}/{binsArray.length} bins
            </span>
          )}
        </div>
      </div>

      {/* Instructions */}
      <div className="mt-2 text-xs text-gray-500 text-center">
        Two-finger scroll or drag to pan • Pinch or Ctrl+wheel to zoom • Arrow
        keys and +/- to control
        {useVirtualization && (
          <span className="ml-2 text-green-600 font-medium">
            ⚡ Virtualized rendering active
          </span>
        )}
      </div>

      {/* Era bands at bottom */}
      <div className="mt-4 relative h-12 bg-gray-50 rounded-lg overflow-hidden">
        <div className="absolute inset-0 flex">
          {eraBands.map((band, index) => {
            const totalYears = maxYear - minYear;
            const bandYears = band.endYear - band.startYear;
            const widthPercent = (bandYears / totalYears) * 100;
            const leftPercent = ((band.startYear - minYear) / totalYears) * 100;

            return (
              <div
                key={index}
                className={`absolute h-full flex items-center justify-center ${band.era.color} border-r border-gray-300`}
                style={{
                  left: `${leftPercent}%`,
                  width: `${widthPercent}%`,
                }}
              >
                <span className="text-xs font-semibold text-gray-700">
                  {band.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="mt-4 flex items-center justify-center gap-4 text-xs text-gray-600">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-green-400" />
          <span>High certainty</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-blue-400" />
          <span>Medium certainty</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-yellow-400" />
          <span>Low certainty</span>
        </div>
      </div>
    </div>
  );
}
