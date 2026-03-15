'use client';

import type { CountryData } from '@/lib/data';
import { fetchCountries } from '@/lib/data';
import dynamic from 'next/dynamic';
import { useEffect, useMemo, useRef, useState } from 'react';

const GlobeRenderer = dynamic(() => import('react-globe.gl'), {
  ssr: false,
});

type GeoFeature = {
  id?: string;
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

type GlobeProps = {
  onSelectCountry: (country: CountryData | null) => void;
  visitedCountries: string[];
};

export default function Globe({ onSelectCountry, visitedCountries }: GlobeProps) {
  const globeRef = useRef<any>(null);
  const controlsCleanupRef = useRef<(() => void) | null>(null);
  const selectedCountryCodeRef = useRef<string | null>(null);
  const [countries, setCountries] = useState<GeoFeature[]>([]);
  const [countryData, setCountryData] = useState<CountryData[]>([]);
  const [hoveredCountry, setHoveredCountry] = useState<string | null>(null);
  const [selectedCountryCode, setSelectedCountryCode] = useState<string | null>(null);
  const [globeSize, setGlobeSize] = useState(700);

  useEffect(() => {
    selectedCountryCodeRef.current = selectedCountryCode;
  }, [selectedCountryCode]);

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

  useEffect(() => {
    fetchCountries()
      .then(setCountryData)
      .catch((err) => console.error('Failed to fetch country data:', err));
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

  const handleGlobeReady = () => {
    if (!globeRef.current) return;
    globeRef.current.pointOfView({ altitude: 2.2 }, 0);

    const controls = globeRef.current.controls();
    controls.enableZoom = true;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.rotateSpeed = 0.55;
    controls.zoomSpeed = 0.8;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.35;

    controlsCleanupRef.current?.();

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

    controlsCleanupRef.current = () => {
      controls.removeEventListener('start', onStart);
      controls.removeEventListener('end', onEnd);
    };
  };

  useEffect(() => {
    return () => {
      controlsCleanupRef.current?.();
    };
  }, []);

  const selectedCountryData =
    countryData.find((country) => country.code === selectedCountryCode) ?? null;

  useEffect(() => {
    onSelectCountry(selectedCountryData);
  }, [selectedCountryData, onSelectCountry]);

  const resumeRotation = () => {
    setSelectedCountryCode(null);
    if (globeRef.current) {
      globeRef.current.controls().autoRotate = true;
    }
  };

  const polygonsData = useMemo(() => countries, [countries]);

  return (
    <div className="relative" style={{ width: globeSize, height: globeSize }}>
      <GlobeRenderer
        width={globeSize}
        height={globeSize}
        ref={globeRef}
        globeImageUrl="/assets/earth.jpg"
        backgroundColor="rgba(0,0,0,0)"
        polygonsData={polygonsData}
        polygonAltitude={(d: object) => {
          const country = d as GeoFeature;
          if (country.id === selectedCountryCode) return 0.03;
          if (country.id && visitedCountries.includes(country.id)) return 0.018;
          return 0.01;
        }}
        polygonCapColor={(d: object) => {
          const country = d as GeoFeature;

          if (country.id === selectedCountryCode) return 'rgba(59, 130, 246, 0.9)';
          if (country.properties?.name === hoveredCountry) return 'rgba(34, 197, 94, 0.8)';
          if (country.id && visitedCountries.includes(country.id)) return 'rgba(250, 204, 21, 0.75)';

          return 'rgba(148, 163, 184, 0.16)';
        }}
        polygonSideColor={(d: object) => {
          const country = d as GeoFeature;
          if (country.id && visitedCountries.includes(country.id)) return 'rgba(250, 204, 21, 0.28)';
          return 'rgba(148, 163, 184, 0.07)';
        }}
        polygonStrokeColor={(d: object) => {
          const country = d as GeoFeature;
          if (country.id && visitedCountries.includes(country.id)) return 'rgba(250, 204, 21, 0.65)';
          return 'rgba(255, 255, 255, 0.35)';
        }}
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
          setSelectedCountryCode(country.id ?? null);
          if (globeRef.current) {
            globeRef.current.controls().autoRotate = false;
          }
        }}
        onGlobeClick={resumeRotation}
      />
    </div>
  );
}