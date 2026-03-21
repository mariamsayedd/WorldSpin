'use client';

import { useEffect, useState } from 'react';

interface UseGlobeSizeParams {
  maxWidth?: number;
  maxHeight?: number;
  maxSize?: number;
}

/**
 * Hook to calculate responsive globe size
 */
export function useGlobeSize({
  maxWidth = 0.9,
  maxHeight = 0.8,
  maxSize = 700,
}: UseGlobeSizeParams = {}) {
  const [size, setSize] = useState(700);

  useEffect(() => {
    const updateSize = () => {
      const newSize = Math.min(
        window.innerWidth * maxWidth,
        window.innerHeight * maxHeight,
        maxSize
      );
      setSize(newSize);
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    
    return () => window.removeEventListener('resize', updateSize);
  }, [maxWidth, maxHeight, maxSize]);

  return size;
}