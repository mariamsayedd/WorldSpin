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
    coordinates: unknown; //safe version of any (TypeScript forces you to verify the type first, any turns off TS)
  };
};

type GeoJsonData = {
  type: string;
  features: GeoFeature[]; //array of all country polygons
};

export default function InteractiveGlobe() {
  const globeRef = useRef<any>(null); //reference of globe component instance
  const [countries, setCountries] = useState<GeoFeature[]>([]); //stores country polygons from GeoJSON file
  const [hoveredCountry, setHoveredCountry] = useState<string | null>(null);
  const [selectedCountryCode, setSelectedCountryCode] = useState<string | null>(null); //ISO3 code of selected country, used to look up full country data and highlight on globe
  const [globeSize, setGlobeSize] = useState(700); //change when window resizes for responsive globe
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
        <CountryCard
          country={selectedCountryData}
          onClose={resumeRotation}
          onMarkVisited={() => {}}
          isVisited={false}
        />
      )}
    </div>
  );
}
/*
Flow:
GeoJSON file → draw countries on globe
REST Countries API → fetch country info
User clicks a country → get ISO3 code
ISO3 code → find matching country info
Show CountryCard
fetchCountries: helper function that calls REST Countries API and return clean country obects

React hooks
	•	useState → store changing values
	•	useEffect → run side effects like fetching data
	•	useRef → keep a reference to the globe instance
	•	useMemo → memoize data to avoid unnecessary work (reuse until change happens)

  pdateSize()

It calculates the globe size as the smallest of:
	•	90% of viewport width
	•	80% of viewport height
	•	700 max

So the globe:
	•	doesn’t overflow on small screens
	•	doesn’t become too large on big screens

Event listener

Whenever the browser window resizes, this recalculates the size.

Cleanup

When the component unmounts, the resize listener is removed.

That’s good React practice.
 */
