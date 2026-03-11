'use client';

import dynamic from 'next/dynamic';
import { useEffect, useMemo, useRef, useState } from 'react';
import CountryCard from './CountryCard';

const Globe = dynamic(() => import('react-globe.gl'), {
  ssr: false,
});

type GeoFeature = {
  type: string;
  properties: {
    name?: string;
    ISO_A2?: string;
    ISO_A3?: string;
  };
  geometry: {
    type: string;
    coordinates: unknown;
  };
};

type GeoJsonData = {
  type: string;
  features: GeoFeature[];
};

export default function InteractiveGlobe() {
  const globeRef = useRef<any>(null);
  const [countries, setCountries] = useState<GeoFeature[]>([]);
  const [hoveredCountry, setHoveredCountry] = useState<string | null>(null);
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);
  const [globeSize, setGlobeSize] = useState(700);

  useEffect(() => {
    const loadCountries = async () => {
      try {
        const res = await fetch('/data/countries.geojson');
        const data: GeoJsonData = await res.json();
        setCountries(data.features);
      } catch (error) {
        console.error('Failed to load countries.geojson:', error);
      }
    };

    loadCountries();
  }, []);

  useEffect(() => {
    const updateSize = () => {
      const size = Math.min(window.innerWidth * 0.9, window.innerHeight * 0.8, 700);
      setGlobeSize(size);
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // Runs once when the globe is fully initialized.
  // This is the correct place for controls setup because with dynamic imports
  // globeRef.current is still null when useEffect([]) fires on mount.
  const handleGlobeReady = () => {
    if (!globeRef.current) return;
    globeRef.current.pointOfView({ altitude: 2.2 }, 0);
    const controls = globeRef.current.controls();
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.4;
  };

  const polygonsData = useMemo(() => countries, [countries]);

  return (
    <div className="relative" style={{ width: globeSize, height: globeSize }}>
      <Globe
        width={globeSize}
        height={globeSize}
        ref={globeRef}
        globeImageUrl="/assets/earth.jpg"
        backgroundColor="rgba(0,0,0,0)"
        polygonsData={polygonsData}
        polygonAltitude={(d: object) => {
          const country = d as GeoFeature;
          return country.properties?.name === selectedCountry ? 0.03 : 0.01;
        }}
        polygonCapColor={(d: object) => {
          const country = d as GeoFeature;
          const name = country.properties?.name;

          if (name === selectedCountry) return 'rgba(59, 130, 246, 0.85)';
          if (name === hoveredCountry) return 'rgba(34, 197, 94, 0.75)';
          return 'rgba(255, 255, 255, 0.08)';
        }}
        polygonSideColor={() => 'rgba(255, 255, 255, 0.05)'}
        polygonStrokeColor={() => 'rgba(255, 255, 255, 0.35)'}
        polygonLabel={(d: object) => {
          const country = d as GeoFeature;
          return country.properties?.name || 'Unknown';
        }}
        onGlobeReady={handleGlobeReady}
        onPolygonHover={(d: object | null) => {
          const country = d as GeoFeature | null;
          setHoveredCountry(country?.properties?.name || null);
        }}
        onPolygonClick={(d: object) => {
          const country = d as GeoFeature;
          setSelectedCountry(country.properties?.name || null);
          if (globeRef.current) {
            globeRef.current.controls().autoRotate = false;
          }
        }}
        // Clicking empty space on the globe resumes rotation and deselects the country.
        onGlobeClick={() => {
          setSelectedCountry(null);
          if (globeRef.current) {
            globeRef.current.controls().autoRotate = true;
          }
        }}
      />

      {/* Country card — slides in when a country is selected */}
      {selectedCountry && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl px-6 py-4 text-white shadow-xl flex items-center gap-4 min-w-[220px]">
            <div className="flex-1">
            <p className="text-xs uppercase tracking-widest text-white/50 mb-1">Selected Country</p>
            <p className="text-xl font-semibold">{selectedCountry}</p>
            </div>
            <button
            onClick={() => {
                setSelectedCountry(null);
                if (globeRef.current) {
                globeRef.current.controls().autoRotate = true;
                }
            }}
            className="text-white/50 hover:text-white text-2xl leading-none transition-colors"
            aria-label="Close"
            >
            ×
            </button>
        </div>
        )}
    </div>
  );
}