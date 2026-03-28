import type { CountryFeatureVector } from './types';
import { calculateDistanceKm } from './country-features';

const MAX_DISTANCE_KM = 20000;

export function pairwiseCountrySimilarity(a: CountryFeatureVector, b: CountryFeatureVector): number {
  if (a.code === b.code) {
    return 1;
  }

  const subregionMatch = a.subregion === b.subregion ? 1 : 0;
  const regionMatch = a.region === b.region ? 1 : 0;
  const neighborMatch = a.neighbors.includes(b.code) || b.neighbors.includes(a.code) ? 1 : 0;

  const distance = calculateDistanceKm(a.latlng, b.latlng);
  const distanceScore = Math.max(0, 1 - Math.min(distance / MAX_DISTANCE_KM, 1));

  return subregionMatch * 0.4 + regionMatch * 0.2 + neighborMatch * 0.2 + distanceScore * 0.2;
}

export function confusabilityScore(a: CountryFeatureVector, b: CountryFeatureVector): number {
  const similarRegion = a.region === b.region ? 1 : 0;
  const similarSubregion = a.subregion === b.subregion ? 1 : 0;
  const distance = calculateDistanceKm(a.latlng, b.latlng);
  const distanceScore = Math.max(0, 1 - Math.min(distance / 3000, 1));

  return similarRegion * 0.35 + similarSubregion * 0.4 + distanceScore * 0.25;
}
