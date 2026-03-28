import type { CountryData } from '@/lib/data';
import type { QuizResult } from '@/app/types/quiz';
import type { CountryFeatureVector, UserProfile } from './types';

const MAX_DISTANCE_KM = 20000;
const NEIGHBOR_DISTANCE_KM = 725;

function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

function haversineDistance(from: [number, number], to: [number, number]): number {
  const earthRadiusKm = 6371;
  const latDelta = toRadians(to[0] - from[0]);
  const lonDelta = toRadians(to[1] - from[1]);

  const a =
    Math.sin(latDelta / 2) * Math.sin(latDelta / 2) +
    Math.cos(toRadians(from[0])) *
      Math.cos(toRadians(to[0])) *
      Math.sin(lonDelta / 2) *
      Math.sin(lonDelta / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadiusKm * c;
}

function inferIsland(subregion: string, region: string): boolean {
  const normalizedSubregion = subregion.toLowerCase();
  return (
    region === 'Oceania' ||
    /(caribbean|micronesia|melanesia|polynesia|island)/.test(normalizedSubregion)
  );
}

function buildNeighborIndex(allCountries: CountryData[]): Map<string, string[]> {
  const neighbors = new Map<string, string[]>();

  for (const origin of allCountries) {
    const closeCountries: string[] = [];

    for (const candidate of allCountries) {
      if (origin.code === candidate.code) {
        continue;
      }

      const distance = haversineDistance(origin.latlng, candidate.latlng);
      if (distance <= NEIGHBOR_DISTANCE_KM) {
        closeCountries.push(candidate.code);
      }
    }

    neighbors.set(origin.code, closeCountries);
  }

  return neighbors;
}

function createCountryQuizDifficultyMap(
  quizResults: QuizResult[]
): Map<string, { flag: number; capital: number; region: number; overall: number }> {
  const totals = new Map<
    string,
    {
      flag: { total: number; correct: number };
      capital: { total: number; correct: number };
      region: { total: number; correct: number };
    }
  >();

  for (const result of quizResults) {
    const countryTotals = totals.get(result.countryCode) ?? {
      flag: { total: 0, correct: 0 },
      capital: { total: 0, correct: 0 },
      region: { total: 0, correct: 0 },
    };

    countryTotals[result.questionType].total += 1;
    countryTotals[result.questionType].correct += result.correct ? 1 : 0;
    totals.set(result.countryCode, countryTotals);
  }

  const difficultyByCountry = new Map<string, { flag: number; capital: number; region: number; overall: number }>();

  for (const [code, countryTotals] of totals.entries()) {
    const byType = {
      flag:
        countryTotals.flag.total > 0
          ? 1 - countryTotals.flag.correct / countryTotals.flag.total
          : 0.5,
      capital:
        countryTotals.capital.total > 0
          ? 1 - countryTotals.capital.correct / countryTotals.capital.total
          : 0.5,
      region:
        countryTotals.region.total > 0
          ? 1 - countryTotals.region.correct / countryTotals.region.total
          : 0.5,
    };

    difficultyByCountry.set(code, {
      ...byType,
      overall: (byType.flag + byType.capital + byType.region) / 3,
    });
  }

  return difficultyByCountry;
}

export function buildCountryFeatures({
  allCountries,
  profile,
  quizResults,
}: {
  allCountries: CountryData[];
  profile: UserProfile;
  quizResults: QuizResult[];
}): Map<string, CountryFeatureVector> {
  const byCode = new Map(allCountries.map((country) => [country.code, country]));
  const neighborsByCode = buildNeighborIndex(allCountries);
  const quizDifficultyByCountry = createCountryQuizDifficultyMap(quizResults);
  const visitedSet = new Set(profile.visitedCodes);

  const features = new Map<string, CountryFeatureVector>();

  for (const country of allCountries) {
    const neighbors = neighborsByCode.get(country.code) ?? [];
    const distanceToPath = profile.currentPathCentroid
      ? haversineDistance(country.latlng, profile.currentPathCentroid)
      : MAX_DISTANCE_KM / 2;

    const subregionPreference = profile.subregionPreferences[country.subregion] ?? 0;
    const regionPreference = profile.regionPreferences[country.region] ?? 0;
    const noveltyToUser = Math.max(0, 1 - (subregionPreference * 0.7 + regionPreference * 0.3));

    const continuityToJourney = Math.max(0, 1 - Math.min(distanceToPath / MAX_DISTANCE_KM, 1));

    const difficultyFromCountry = quizDifficultyByCountry.get(country.code);
    const difficultyFallback = 1 - (profile.quizAccuracyBySubregion[country.subregion] ?? 0.5);

    const quizDifficulty =
      difficultyFromCountry ?? {
        flag: difficultyFallback,
        capital: difficultyFallback,
        region: difficultyFallback,
        overall: difficultyFallback,
      };

    const isIsland = inferIsland(country.subregion, country.region);
    const isCoastal = isIsland ? true : neighbors.length <= 2 ? true : null;
    const isLandlocked = isIsland ? false : neighbors.length >= 5 ? true : null;

    const familiarity = Math.min(
      1,
      Math.max(
        0,
        (visitedSet.has(country.code) ? 1 : 0) * 0.7 +
          (1 - quizDifficulty.overall) * 0.2 +
          (1 - noveltyToUser) * 0.1
      )
    );

    features.set(country.code, {
      code: country.code,
      region: country.region,
      subregion: country.subregion,
      latlng: country.latlng,
      neighbors,
      isIsland,
      isCoastal,
      isLandlocked,
      quizDifficulty,
      noveltyToUser,
      continuityToJourney,
      familiarity,
    });

    byCode.set(country.code, country);
  }

  return features;
}

export function calculateDistanceKm(from: [number, number], to: [number, number]): number {
  return haversineDistance(from, to);
}
