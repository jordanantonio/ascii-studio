import { useCallback, useState } from 'react';
import { clamp } from '../engine/luminance';

export interface ViewportState {
  zoom: number;
  panX: number;
  panY: number;
  splitEnabled: boolean;
  splitPosition: number; // 0 to 100 percent
}

const MIN_ZOOM = 0.25;
const MAX_ZOOM = 4.0;

export function useViewport() {
  const [viewport, setViewport] = useState<ViewportState>({
    zoom: 1,
    panX: 0,
    panY: 0,
    splitEnabled: false,
    splitPosition: 50,
  });

  const zoomIn = useCallback(() => {
    setViewport((prev) => ({
      ...prev,
      zoom: clamp(Math.round((prev.zoom + 0.15) * 100) / 100, MIN_ZOOM, MAX_ZOOM),
    }));
  }, []);

  const zoomOut = useCallback(() => {
    setViewport((prev) => ({
      ...prev,
      zoom: clamp(Math.round((prev.zoom - 0.15) * 100) / 100, MIN_ZOOM, MAX_ZOOM),
    }));
  }, []);

  const setZoom = useCallback((zoom: number) => {
    setViewport((prev) => ({
      ...prev,
      zoom: clamp(zoom, MIN_ZOOM, MAX_ZOOM),
    }));
  }, []);

  const panBy = useCallback((dx: number, dy: number) => {
    setViewport((prev) => ({
      ...prev,
      panX: prev.panX + dx,
      panY: prev.panY + dy,
    }));
  }, []);

  const resetViewport = useCallback(() => {
    setViewport((prev) => ({
      ...prev,
      zoom: 1,
      panX: 0,
      panY: 0,
    }));
  }, []);

  const toggleSplit = useCallback(() => {
    setViewport((prev) => ({
      ...prev,
      splitEnabled: !prev.splitEnabled,
    }));
  }, []);

  const setSplitPosition = useCallback((percent: number) => {
    setViewport((prev) => ({
      ...prev,
      splitPosition: clamp(percent, 0, 100),
    }));
  }, []);

  return {
    viewport,
    zoomIn,
    zoomOut,
    setZoom,
    panBy,
    resetViewport,
    toggleSplit,
    setSplitPosition,
  };
}
