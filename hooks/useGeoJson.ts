'use client';

import { useEffect, useState } from 'react';

export interface GeoFeature {
  id?: string;
  type: string;
  properties: {
    name?: string;
  };
  geometry: {
    type: string;
    coordinates: unknown;
  };
}

interface GeoJsonData {
  type: string;
  features: GeoFeature[];
}

interface UseGeoJsonReturn {
  features: GeoFeature[];
  isLoading: boolean;
  error: Error | null;
}

/**
 * Hook to load GeoJSON data for globe visualization
 */
export function useGeoJson(url: string = '/data/countries.geojson'): UseGeoJsonReturn {
  const [features, setFeatures] = useState<GeoFeature[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let cancelled = false;

    const loadGeoJson = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const res = await fetch(url);
        
        if (!res.ok) {
          throw new Error(`Failed to load GeoJSON: ${res.statusText}`);
        }

        const data: GeoJsonData = await res.json();

        if (!cancelled) {
          // The geometry uses a legacy identifier for Kosovo. Keep the
          // upstream metadata code used by quizzes and saved progress.
          setFeatures(data.features.map((feature) =>
            feature.id === 'CS-KM' ? { ...feature, id: 'UNK' } : feature
          ));
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err : new Error('Failed to load GeoJSON'));
          console.error('Failed to load countries.geojson:', err);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    loadGeoJson();

    return () => {
      cancelled = true;
    };
  }, [url]);

  return { features, isLoading, error };
}