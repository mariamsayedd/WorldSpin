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
  lat: number;
  lng: number;
  code: string;
  name: string;
}

/**
 * Pure presentation component for 3D globe visualization
 * Enhanced with atmospheric glow and elegant location pins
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

  // Custom hooks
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

  // Notify parent after render when the selected country changes
  useEffect(() => {
    onSelectCountry(selectedCountry);
  }, [selectedCountry, onSelectCountry]);

  // Memoize polygon data
  const polygonsData = useMemo(() => geoFeatures, [geoFeatures]);

  // Create visited markers from visited countries
  const visitedMarkers = useMemo<VisitedMarker[]>(() => {
    return visitedCountries
      .map((code) => {
        const country = countries.find((c) => c.code === code);
        if (!country || !country.latlng || country.latlng[0] === 0) return null;

        return {
          lat: country.latlng[0],
          lng: country.latlng[1],
          code: country.code,
          name: country.name,
        };
      })
      .filter((marker): marker is VisitedMarker => marker !== null);
  }, [visitedCountries, countries]);

  const buildPinElement = () => {
    const pin = document.createElement('div');
    pin.style.width = '18px';
    pin.style.height = '18px';
    pin.style.background = '#10b981';
    pin.style.border = '2px solid rgba(255,255,255,0.92)';
    pin.style.borderRadius = '50% 50% 50% 0';
    pin.style.transform = 'translate(-50%, -100%) rotate(-45deg)';
    pin.style.boxShadow = '0 0 0 4px rgba(16, 185, 129, 0.18), 0 8px 14px rgba(0,0,0,0.35)';
    pin.style.pointerEvents = 'none';

    const centerDot = document.createElement('div');
    centerDot.style.position = 'absolute';
    centerDot.style.width = '6px';
    centerDot.style.height = '6px';
    centerDot.style.background = '#ecfeff';
    centerDot.style.borderRadius = '9999px';
    centerDot.style.left = '50%';
    centerDot.style.top = '50%';
    centerDot.style.transform = 'translate(-50%, -50%)';
    pin.appendChild(centerDot);

    return pin;
  };

  // Event handlers
  const handleCountryClick = (d: object) => {
    const country = d as GeoFeature;
    setSelectedCountryCode(country.id ?? null);

    if (globeRef.current) {
      globeRef.current.controls().autoRotate = false;
    }
  };

  const handleGlobeClick = () => {
    setSelectedCountryCode(null);
    resumeRotation();
  };

  const handlePolygonHover = (d: object | null) => {
    const country = d as GeoFeature | null;
    setHoveredCountry(country?.properties?.name || null);
  };

  // Polygon styling - Subtle colors to let markers shine
  const getPolygonAltitude = (d: object) => {
    const country = d as GeoFeature;
    if (country.id === selectedCountryCode) return 0.03;
    if (country.id && visitedCountries.includes(country.id)) return 0.012; // Reduced
    return 0.01;
  };

  const getPolygonCapColor = (d: object) => {
    const country = d as GeoFeature;

    // Selected: Blue
    if (country.id === selectedCountryCode) return 'rgba(59, 130, 246, 0.9)';
    
    // Hovered: Green
    if (country.properties?.name === hoveredCountry) return 'rgba(34, 197, 94, 0.8)';
    
    // Visited: Subtle hint (markers do the heavy lifting)
    if (country.id && visitedCountries.includes(country.id))
      return 'rgba(16, 185, 129, 0.25)'; // Much more subtle

    // Default: Neutral
    return 'rgba(148, 163, 184, 0.16)';
  };

  const getPolygonSideColor = (d: object) => {
    const country = d as GeoFeature;
    if (country.id && visitedCountries.includes(country.id))
      return 'rgba(16, 185, 129, 0.15)'; // Subtle
    return 'rgba(148, 163, 184, 0.07)';
  };

  const getPolygonStrokeColor = (d: object) => {
    const country = d as GeoFeature;
    if (country.id && visitedCountries.includes(country.id))
      return 'rgba(16, 185, 129, 0.4)'; // Subtle border
    return 'rgba(255, 255, 255, 0.35)';
  };

  const getPolygonLabel = (d: object) => {
    const country = d as GeoFeature;
    return country.properties?.name || 'Unknown';
  };

  return (
    <div className="relative" style={{ width: globeSize, height: globeSize }}>
      {/* Atmospheric Glow - Behind Globe */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(circle at center, 
            rgba(59, 130, 246, 0.15) 0%, 
            rgba(59, 130, 246, 0.08) 30%, 
            rgba(59, 130, 246, 0.03) 50%,
            transparent 70%)`,
          filter: 'blur(40px)',
          transform: 'scale(1.1)',
        }}
      />

      {/* Secondary Glow Layer - Softer */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(circle at center, 
            rgba(96, 165, 250, 0.12) 0%, 
            rgba(96, 165, 250, 0.04) 40%,
            transparent 60%)`,
          filter: 'blur(60px)',
        }}
      />

      {/* Globe Renderer */}
      <GlobeRenderer
        width={globeSize}
        height={globeSize}
        ref={globeRef}
        globeImageUrl="/assets/earth.jpg"
        backgroundColor="rgba(0,0,0,0)"
        
        // Polygons (Countries)
        polygonsData={polygonsData}
        polygonAltitude={getPolygonAltitude}
        polygonCapColor={getPolygonCapColor}
        polygonSideColor={getPolygonSideColor}
        polygonStrokeColor={getPolygonStrokeColor}
        polygonLabel={getPolygonLabel}
        
        // Visited Markers (Large location pins)
        htmlElementsData={visitedMarkers}
        htmlLat="lat"
        htmlLng="lng"
        htmlAltitude={0.028}
        htmlElement={() => buildPinElement()}
        
        // Events
        onGlobeReady={initializeControls}
        onPolygonHover={handlePolygonHover}
        onPolygonClick={handleCountryClick}
        onGlobeClick={handleGlobeClick}
      />

      {/* Rim Light Effect - Subtle Edge Glow */}
      <div
        className="absolute inset-0 pointer-events-none rounded-full"
        style={{
          boxShadow: `
            inset 0 0 60px rgba(59, 130, 246, 0.1),
            inset 0 0 100px rgba(96, 165, 250, 0.05),
            0 0 40px rgba(59, 130, 246, 0.15)
          `,
        }}
      />
    </div>
  );
}