'use client';

import { useEffect, useRef } from 'react';

interface GlobeControls {
  enableZoom: boolean;
  enablePan: boolean;
  enableDamping: boolean;
  dampingFactor: number;
  rotateSpeed: number;
  zoomSpeed: number;
  autoRotate: boolean;
  autoRotateSpeed: number;
  addEventListener: (event: string, handler: () => void) => void;
  removeEventListener: (event: string, handler: () => void) => void;
}

interface UseGlobeControlsParams {
  globeRef: React.MutableRefObject<any>;
  selectedCountryCode: string | null;
}

/**
 * Hook to manage globe controls and auto-rotation
 */
export function useGlobeControls({ globeRef, selectedCountryCode }: UseGlobeControlsParams) {
  const selectedCountryCodeRef = useRef<string | null>(null);
  const controlsCleanupRef = useRef<(() => void) | null>(null);

  // Keep ref in sync
  useEffect(() => {
    selectedCountryCodeRef.current = selectedCountryCode;
  }, [selectedCountryCode]);

  // Initialize controls
  const initializeControls = () => {
    if (!globeRef.current) return;

    // Set initial view
    globeRef.current.pointOfView({ altitude: 2.2 }, 0);

    const controls = globeRef.current.controls() as GlobeControls;

    // Configure controls
    controls.enableZoom = true;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.rotateSpeed = 0.55;
    controls.zoomSpeed = 0.8;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.35;

    // Clean up previous listeners
    controlsCleanupRef.current?.();

    // Auto-rotation handlers
    const onStart = () => {
      controls.autoRotate = false;
    };

    const onEnd = () => {
      if (!selectedCountryCodeRef.current) {
        controls.autoRotate = true;
      }
    };

    controls.addEventListener('start', onStart);
    controls.addEventListener('end', onEnd);

    // Store cleanup function
    controlsCleanupRef.current = () => {
      controls.removeEventListener('start', onStart);
      controls.removeEventListener('end', onEnd);
    };
  };

  // Resume auto-rotation
  const resumeRotation = () => {
    if (globeRef.current) {
      globeRef.current.controls().autoRotate = true;
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      controlsCleanupRef.current?.();
    };
  }, []);

  return {
    initializeControls,
    resumeRotation,
  };
}