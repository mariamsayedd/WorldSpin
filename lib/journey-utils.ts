import type { CountryData } from './data';
import type { VisitedCountry } from '@/hooks/useVisitedCountries';
import type { JourneyEntry } from '@/app/types/JourneyNode';

/**
 * Transform visited countries to journey entries
 */
export function transformToJourneyEntries(
  visitedCountries: VisitedCountry[],
  countriesByCode: Map<string, CountryData>
): JourneyEntry[] {
  const sorted = [...visitedCountries].sort(
    (a, b) => a.visitedAt.getTime() - b.visitedAt.getTime()
  );

  return sorted.map((visitedCountry, index) => {
    const country = countriesByCode.get(visitedCountry.code);

    return {
      id: `${visitedCountry.code}-${visitedCountry.visitedAt.toISOString()}`,
      countryCode: visitedCountry.code,
      countryName: country?.name ?? visitedCountry.code,
      flagUrl: country?.flag ?? '',
      visitedAt: visitedCountry.visitedAt,
      visitNumber: index + 1,
      isRecent: index === sorted.length - 1,
    };
  });
}

/**
 * Calculate number of unique continents visited
 */
export function calculateContinentCount(
  visitedCountries: VisitedCountry[],
  countriesByCode: Map<string, CountryData>
): number {
  const discoveredRegions = new Set(
    visitedCountries
      .map((country) => countriesByCode.get(country.code)?.region)
      .filter((region): region is string => Boolean(region))
  );

  return discoveredRegions.size;
}

/**
 * Get unique regions from visited countries
 */
export function getUniqueRegions(
  visitedCountries: VisitedCountry[],
  countriesByCode: Map<string, CountryData>
): string[] {
  const regions = new Set(
    visitedCountries
      .map((vc) => countriesByCode.get(vc.code)?.region)
      .filter((region): region is string => Boolean(region))
  );

  return Array.from(regions);
}

/**
 * Create a lookup map of countries by code
 */
export function createCountryLookup(countries: CountryData[]): Map<string, CountryData> {
  return new Map(countries.map((country) => [country.code, country]));
}