'use client';

import type { CountryData } from '@/lib/data';
import dynamic from 'next/dynamic';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GeoFeature } from '@/hooks/useGeoJson';
import { useGlobeControls } from '@/hooks/useGlobeControls';
import { useGlobeSize } from '@/hooks/useGlobeSize';

const GlobeRenderer = dynamic(() => import('react-globe.gl'), {
  ssr: false,
});

interface GlobeProps {
  countries: CountryData[];
  geoFeatures: GeoFeature[];
  visitedCountries: string[];
  onSelectCountry: (country: CountryData | null) => void;
}

interface VisitedMarker {
  id: string;
  countryName: string;
  lat: number;
  lng: number;
}

/**
 * Pure presentation component for 3D globe visualization
 * Receives all data as props, no data fetching
 */
export default function Globe({
  countries,
  geoFeatures,
  visitedCountries,
  onSelectCountry,
}: GlobeProps) {
  const globeRef = useRef<any>(null);
  const [hoveredCountry, setHoveredCountry] = useState<string | null>(null);
  const [selectedCountryCode, setSelectedCountryCode] = useState<string | null>(null);
  const visitedSet = useMemo(() => new Set(visitedCountries), [visitedCountries]);

  // Use custom hooks for concerns
  const globeSize = useGlobeSize({ maxWidth: 0.9, maxHeight: 0.8, maxSize: 700 });
  const { initializeControls, resumeRotation } = useGlobeControls({
    globeRef,
    selectedCountryCode,
  });

  // Find selected country data
  const selectedCountry = useMemo(
    () => countries.find((country) => country.code === selectedCountryCode) ?? null,
    [countries, selectedCountryCode]
  );

  // Notify parent after render when the selected country changes.
  useEffect(() => {
    onSelectCountry(selectedCountry);
  }, [selectedCountry, onSelectCountry]);

  // Memoize polygon data
  const polygonsData = useMemo(() => geoFeatures, [geoFeatures]);

  const visitedMarkers = useMemo<VisitedMarker[]>(() => {
    return visitedCountries
      .map((code) => countries.find((country) => country.code === code))
      .filter((country): country is CountryData => Boolean(country))
      .filter(
        (country) =>
          Array.isArray(country.latlng) &&
          country.latlng.length >= 2 &&
          Number.isFinite(country.latlng[0]) &&
          Number.isFinite(country.latlng[1])
      )
      .map((country) => ({
        id: country.code,
        countryName: country.name,
        lat: country.latlng[0],
        lng: country.latlng[1],
      }));
  }, [countries, visitedCountries]);

  // Handle country selection
  const handleCountryClick = (d: object) => {
    const country = d as GeoFeature;
    setSelectedCountryCode(country.id ?? null);
    
    if (globeRef.current) {
      globeRef.current.controls().autoRotate = false;
    }
  };

  // Handle globe click (deselect)
  const handleGlobeClick = () => {
    setSelectedCountryCode(null);
    resumeRotation();
  };

  // Handle hover
  const handlePolygonHover = (d: object | null) => {
    const country = d as GeoFeature | null;
    setHoveredCountry(country?.properties?.name || null);
  };

  // Polygon styling functions
  const getPolygonAltitude = (d: object) => {
    const country = d as GeoFeature;
    if (country.id === selectedCountryCode) return 0.03;
    if (country.id && visitedSet.has(country.id)) return 0.014;
    return 0.01;
  };

  const getPolygonCapColor = (d: object) => {
    const country = d as GeoFeature;

    if (country.id === selectedCountryCode) return 'rgba(59, 130, 246, 0.9)';
    if (country.properties?.name === hoveredCountry) return 'rgba(34, 197, 94, 0.8)';
    if (country.id && visitedSet.has(country.id)) return 'rgba(16, 185, 129, 0.2)';

    return 'rgba(148, 163, 184, 0.16)';
  };

  const getPolygonSideColor = (d: object) => {
    const country = d as GeoFeature;
    if (country.id && visitedSet.has(country.id)) return 'rgba(16, 185, 129, 0.14)';
    return 'rgba(148, 163, 184, 0.07)';
  };

  const getPolygonStrokeColor = (d: object) => {
    const country = d as GeoFeature;
    if (country.id && visitedSet.has(country.id)) return 'rgba(16, 185, 129, 0.4)';
    return 'rgba(255, 255, 255, 0.35)';
  };

  const getPolygonLabel = (d: object) => {
    const country = d as GeoFeature;
    return country.properties?.name || 'Unknown';
  };

  return (
    <div className="relative" style={{ width: globeSize, height: globeSize }}>
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          transform: 'scale(1.12)',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(59,130,246,0.22) 0%, rgba(59,130,246,0.08) 40%, rgba(59,130,246,0) 72%)',
          filter: 'blur(14px)',
        }}
      />

      <GlobeRenderer
        width={globeSize}
        height={globeSize}
        ref={globeRef}
        globeImageUrl="/assets/earth.jpg"
        backgroundColor="rgba(0,0,0,0)"
        polygonsData={polygonsData}
        polygonAltitude={getPolygonAltitude}
        polygonCapColor={getPolygonCapColor}
        polygonSideColor={getPolygonSideColor}
        polygonStrokeColor={getPolygonStrokeColor}
        polygonLabel={getPolygonLabel}
        pointsData={visitedMarkers}
        pointLat="lat"
        pointLng="lng"
        pointColor={() => '#34D399'}
        pointAltitude={0.012}
        pointRadius={0.35}
        pointResolution={10}
        pointLabel={(d: object) => {
          const marker = d as VisitedMarker;
          return `${marker.countryName} visited`;
        }}
        onGlobeReady={initializeControls}
        onPolygonHover={handlePolygonHover}
        onPolygonClick={handleCountryClick}
        onGlobeClick={handleGlobeClick}
      />
    </div>
  );
}