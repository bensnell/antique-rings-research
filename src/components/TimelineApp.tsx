import { useState, useEffect } from 'react';
import type { Ring } from '@/lib/schema';
import Timeline from './Timeline';
import Sidebar from './Sidebar';
import Lightbox from './Lightbox';
import {
  type CameraState,
  DEFAULT_CAMERA,
  applyPan,
  applyZoom,
  resetCamera,
} from '@/lib/camera';

interface TimelineAppProps {
  rings: Ring[];
  category: 'snake' | 'knot';
}

/**
 * Main timeline application component
 * Phase 6: Full camera controls with keyboard
 */
export default function TimelineApp({ rings, category }: TimelineAppProps) {
  const [hoveredRing, setHoveredRing] = useState<Ring | null>(null);
  const [selectedRing, setSelectedRing] = useState<Ring | null>(null);
  const [camera, setCamera] = useState<CameraState>(DEFAULT_CAMERA);

  const handleClick = (ring: Ring) => {
    setSelectedRing(ring);
  };

  const handleCloseLightbox = () => {
    setSelectedRing(null);
  };

  const handleNavigateLightbox = (ring: Ring) => {
    setSelectedRing(ring);
  };

  // Keyboard controls for camera
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't handle keyboard when lightbox is open
      if (selectedRing) return;

      const PAN_AMOUNT = 50;
      const ZOOM_AMOUNT = 0.1;

      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault();
          setCamera((cam) => applyPan(cam, PAN_AMOUNT, 0));
          break;
        case 'ArrowRight':
          e.preventDefault();
          setCamera((cam) => applyPan(cam, -PAN_AMOUNT, 0));
          break;
        case 'ArrowUp':
          e.preventDefault();
          setCamera((cam) => applyPan(cam, 0, PAN_AMOUNT));
          break;
        case 'ArrowDown':
          e.preventDefault();
          setCamera((cam) => applyPan(cam, 0, -PAN_AMOUNT));
          break;
        case '+':
        case '=':
          e.preventDefault();
          // Zoom in toward center
          setCamera((cam) => applyZoom(cam, ZOOM_AMOUNT, 300, 300));
          break;
        case '-':
        case '_':
          e.preventDefault();
          // Zoom out from center
          setCamera((cam) => applyZoom(cam, -ZOOM_AMOUNT, 300, 300));
          break;
        case '0':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            setCamera(resetCamera());
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedRing]);

  return (
    <div className="relative">
      {/* Main content area - adjust padding for sidebar on large screens */}
      <div className="lg:pr-80">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                {category === 'snake' ? 'Snake Rings' : 'Knot Rings'} Timeline
              </h2>
              <p className="text-gray-600">
                Found {rings.length} ring{rings.length !== 1 ? 's' : ''} in this
                category.
              </p>
            </div>

            {/* Reset camera button */}
            {(camera.x !== 0 || camera.y !== 0 || camera.scale !== 1) && (
              <button
                onClick={() => setCamera(resetCamera())}
                className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded border border-gray-300"
              >
                Reset View
              </button>
            )}
          </div>

          {/* Timeline */}
          <Timeline
            rings={rings}
            onHover={setHoveredRing}
            onClick={handleClick}
            externalCamera={camera}
            onCameraChange={setCamera}
          />

          {/* Mobile hover info (shows below timeline on small screens) */}
          {hoveredRing && (
            <div className="lg:hidden mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
              <h3 className="font-bold text-lg text-gray-900 mb-2">
                {hoveredRing.id}
              </h3>
              <div className="text-sm text-gray-600 space-y-1">
                <p>
                  <span className="font-medium">Year:</span>{' '}
                  {hoveredRing.date.year ||
                    hoveredRing.date.year_candidates?.join(' / ') ||
                    'Unknown'}
                </p>
                <p>
                  <span className="font-medium">Certainty:</span>{' '}
                  {hoveredRing.date.certainty}
                </p>
                <p className="text-xs text-gray-500 mt-2">
                  Click the ring to see full details
                </p>
              </div>
            </div>
          )}

          <div className="mt-6 text-sm text-gray-500 italic">
            Phase 7 complete: Virtualized rendering with React.memo optimization.
            Timeline only renders visible bins for optimal performance. With current
            dataset, virtualization activates when zoomed out to show 10+ bins.
          </div>
        </div>
      </div>

      {/* Sidebar - fixed on right side (desktop only) */}
      <Sidebar ring={hoveredRing} />

      {/* Lightbox - modal overlay */}
      <Lightbox
        ring={selectedRing}
        allRings={rings}
        onClose={handleCloseLightbox}
        onNavigate={handleNavigateLightbox}
      />
    </div>
  );
}
