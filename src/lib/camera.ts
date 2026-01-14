/**
 * Camera state management for pan/zoom timeline
 */

export interface CameraState {
  x: number; // X translation in pixels
  y: number; // Y translation in pixels
  scale: number; // Zoom scale (1.0 = 100%)
}

export const DEFAULT_CAMERA: CameraState = {
  x: 0,
  y: 0,
  scale: 1,
};

export const MIN_SCALE = 0.2;
export const MAX_SCALE = 6.0;

/**
 * Clamp scale to valid bounds
 */
export function clampScale(scale: number, min = MIN_SCALE, max = MAX_SCALE): number {
  return Math.max(min, Math.min(max, scale));
}

/**
 * Apply pan to camera
 * Simply adds the deltas to current position
 */
export function applyPan(camera: CameraState, dx: number, dy: number): CameraState {
  return {
    ...camera,
    x: camera.x + dx,
    y: camera.y + dy,
  };
}

/**
 * Apply zoom to camera, zooming around a specific point
 * This ensures the point under the cursor stays in the same place
 *
 * @param camera - Current camera state
 * @param deltaScale - Change in scale (e.g., 0.1 for zoom in, -0.1 for zoom out)
 * @param centerX - X coordinate of zoom center (in viewport coordinates)
 * @param centerY - Y coordinate of zoom center (in viewport coordinates)
 */
export function applyZoom(
  camera: CameraState,
  deltaScale: number,
  centerX: number,
  centerY: number
): CameraState {
  const newScale = clampScale(camera.scale + deltaScale);

  // If scale didn't actually change (hit bounds), return camera unchanged
  if (newScale === camera.scale) {
    return camera;
  }

  // Calculate the ratio of scale change
  const scaleRatio = newScale / camera.scale;

  // Adjust position to zoom around the center point
  // The formula: new_pos = center + (old_pos - center) * scale_ratio
  const newX = centerX + (camera.x - centerX) * scaleRatio;
  const newY = centerY + (camera.y - centerY) * scaleRatio;

  return {
    x: newX,
    y: newY,
    scale: newScale,
  };
}

/**
 * Apply zoom by factor (e.g., 1.1 for 10% zoom in, 0.9 for 10% zoom out)
 * Used for pinch gestures
 */
export function applyZoomByFactor(
  camera: CameraState,
  scaleFactor: number,
  centerX: number,
  centerY: number
): CameraState {
  const newScale = clampScale(camera.scale * scaleFactor);

  if (newScale === camera.scale) {
    return camera;
  }

  const scaleRatio = newScale / camera.scale;
  const newX = centerX + (camera.x - centerX) * scaleRatio;
  const newY = centerY + (camera.y - centerY) * scaleRatio;

  return {
    x: newX,
    y: newY,
    scale: newScale,
  };
}

/**
 * Reset camera to default state
 */
export function resetCamera(): CameraState {
  return { ...DEFAULT_CAMERA };
}

/**
 * Check if camera has been moved from default
 */
export function isCameraModified(camera: CameraState): boolean {
  return (
    camera.x !== DEFAULT_CAMERA.x ||
    camera.y !== DEFAULT_CAMERA.y ||
    camera.scale !== DEFAULT_CAMERA.scale
  );
}

/**
 * Smoothly interpolate between two camera states
 * Useful for animations
 */
export function lerpCamera(
  from: CameraState,
  to: CameraState,
  t: number // 0 to 1
): CameraState {
  return {
    x: from.x + (to.x - from.x) * t,
    y: from.y + (to.y - from.y) * t,
    scale: from.scale + (to.scale - from.scale) * t,
  };
}
