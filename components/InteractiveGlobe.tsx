'use client';

import CountryCard from '@/components/CountryCard';
import { CountryData, fetchCountries } from '@/lib/data';
import dynamic from 'next/dynamic';
import { useEffect, useMemo, useRef, useState } from 'react';

const Globe = dynamic(() => import('react-globe.gl'), {
  ssr: false,
});

// The GeoJSON feature id field holds the ISO3 code (e.g. "AFG", "USA").
// Only `name` lives in properties — ISO codes are NOT in properties for this dataset.
type GeoFeature = {
  id?: string; // ISO3 code — used for matching against CountryData.code
  type: string;
  properties: {
    name?: string;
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
  const [selectedCountryCode, setSelectedCountryCode] = useState<string | null>(null);
  const [globeSize, setGlobeSize] = useState(700);
  const [countryData, setCountryData] = useState<CountryData[]>([]);

  // Load country polygons from local GeoJSON file.
  useEffect(() => {
    const loadGeoJson = async () => {
      try {
        const res = await fetch('/data/countries.geojson');
        const data: GeoJsonData = await res.json();
        setCountries(data.features);
      } catch (error) {
        console.error('Failed to load countries.geojson:', error);
      }
    };
    loadGeoJson();
  }, []);

  // Fetch rich country metadata (name, capital, flag, region, etc.) from the REST Countries API.
  useEffect(() => {
    fetchCountries()
      .then(setCountryData)
      .catch((err) => console.error('Failed to fetch country data:', err));
  }, []);

  // Keep the globe canvas sized to 90% of viewport width / 80% of height, max 700px.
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
  // With dynamic imports, globeRef.current is null during the first useEffect([]),
  // so controls must be configured here via the onGlobeReady callback.
  const handleGlobeReady = () => {
    if (!globeRef.current) return;
    globeRef.current.pointOfView({ altitude: 2.2 }, 0);
    const controls = globeRef.current.controls();
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.4;
  };

  const resumeRotation = () => {
    setSelectedCountryCode(null);
    if (globeRef.current) {
      globeRef.current.controls().autoRotate = true;
    }
  };

  // Look up the full country data for the selected ISO3 code to pass to the card.
  const selectedCountryData = countryData.find((c) => c.code === selectedCountryCode) ?? null;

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
        // Raise the selected country above the surface for a pop-out effect.
        polygonAltitude={(d: object) => {
          const country = d as GeoFeature;
          return country.id === selectedCountryCode ? 0.03 : 0.01;
        }}
        // Blue = selected, green = hovered, translucent white = default.
        polygonCapColor={(d: object) => {
          const country = d as GeoFeature;
          if (country.id === selectedCountryCode) return 'rgba(59, 130, 246, 0.85)';
          if (country.properties?.name === hoveredCountry) return 'rgba(34, 197, 94, 0.75)';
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
          // feature.id holds the ISO3 code (e.g. "USA"), which matches CountryData.code.
          setSelectedCountryCode(country.id ?? null);
          if (globeRef.current) {
            globeRef.current.controls().autoRotate = false;
          }
        }}
        // Clicking empty space on the globe deselects and resumes rotation.
        onGlobeClick={resumeRotation}
      />

      {/* CountryCard appears when a country is selected and its data has loaded. */}
      {selectedCountryData && (
        <CountryCard country={selectedCountryData} onClose={resumeRotation} />
      )}
    </div>
  );
}