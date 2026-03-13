'use client';

import { useEffect } from 'react';
import { fetchCountries } from '@/lib/data';
import InteractiveGlobe from '@/components/InteractiveGlobe';

export default function Home() {
  useEffect(() => {
    const load = async () => {
      try {
        const countries = await fetchCountries();
        console.log('Loaded countries:', countries.slice(0, 10));
      } catch (error) {
        console.error(error);
      }
    };

    load();
  }, []);
  return (
    <main className="w-screen h-screen flex items-center justify-center bg-black overflow-hidden">
      <InteractiveGlobe />
    </main>
  );
}