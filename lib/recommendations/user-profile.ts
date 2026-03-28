import type { CountryData } from '@/lib/data';
import type { QuizQuestionType, QuizResult } from '@/app/types/quiz';
import type { UserProfile, VisitedRecord } from './types';

function normalizeCounts(counts: Map<string, number>): Record<string, number> {
  const total = Array.from(counts.values()).reduce((sum, value) => sum + value, 0);
  if (total === 0) {
    return {};
  }

  const normalized: Record<string, number> = {};
  for (const [key, value] of counts.entries()) {
    normalized[key] = value / total;
  }

  return normalized;
}

function computeAccuracy(total: number, correct: number): number {
  if (total === 0) {
    return 0;
  }

  return correct / total;
}

function averageLatLng(points: Array<[number, number]>): [number, number] | null {
  if (points.length === 0) {
    return null;
  }

  const [sumLat, sumLng] = points.reduce(
    (accumulator, point) => [accumulator[0] + point[0], accumulator[1] + point[1]],
    [0, 0]
  );

  return [sumLat / points.length, sumLng / points.length];
}

function inferExplorerType({
  totalVisited,
  subregionPreferences,
  strongSubregions,
}: {
  totalVisited: number;
  subregionPreferences: Record<string, number>;
  strongSubregions: string[];
}): UserProfile['explorerType'] {
  const highestSubregionShare = Math.max(0, ...Object.values(subregionPreferences));

  if (totalVisited >= 55) {
    return 'completionist';
  }

  if (highestSubregionShare >= 0.42 || strongSubregions.length >= 2) {
    return 'focused';
  }

  return 'wanderer';
}

export function buildUserProfile({
  visitedHistory,
  visitedCodes,
  quizResults,
  allCountries,
}: {
  visitedHistory: VisitedRecord[];
  visitedCodes: string[];
  quizResults: QuizResult[];
  allCountries: CountryData[];
}): UserProfile {
  const countriesByCode = new Map(allCountries.map((country) => [country.code, country]));

  const regionCounts = new Map<string, number>();
  const subregionCounts = new Map<string, number>();

  for (const code of visitedCodes) {
    const country = countriesByCode.get(code);
    if (!country) {
      continue;
    }

    regionCounts.set(country.region, (regionCounts.get(country.region) ?? 0) + 1);
    subregionCounts.set(country.subregion, (subregionCounts.get(country.subregion) ?? 0) + 1);
  }

  const regionQuizTotals = new Map<string, { total: number; correct: number }>();
  const subregionQuizTotals = new Map<string, { total: number; correct: number }>();
  const typeQuizTotals: Record<QuizQuestionType, { total: number; correct: number }> = {
    flag: { total: 0, correct: 0 },
    capital: { total: 0, correct: 0 },
    region: { total: 0, correct: 0 },
  };

  for (const result of quizResults) {
    const country = countriesByCode.get(result.countryCode);
    if (!country) {
      continue;
    }

    const byRegion = regionQuizTotals.get(country.region) ?? { total: 0, correct: 0 };
    byRegion.total += 1;
    byRegion.correct += result.correct ? 1 : 0;
    regionQuizTotals.set(country.region, byRegion);

    const bySubregion = subregionQuizTotals.get(country.subregion) ?? { total: 0, correct: 0 };
    bySubregion.total += 1;
    bySubregion.correct += result.correct ? 1 : 0;
    subregionQuizTotals.set(country.subregion, bySubregion);

    typeQuizTotals[result.questionType].total += 1;
    typeQuizTotals[result.questionType].correct += result.correct ? 1 : 0;
  }

  const quizAccuracyByRegion: Record<string, number> = {};
  const weakRegions: string[] = [];
  const strongRegions: string[] = [];
  for (const [region, totals] of regionQuizTotals.entries()) {
    const accuracy = computeAccuracy(totals.total, totals.correct);
    quizAccuracyByRegion[region] = accuracy;

    if (totals.total >= 3 && accuracy <= 0.55) {
      weakRegions.push(region);
    }
    if (totals.total >= 3 && accuracy >= 0.8) {
      strongRegions.push(region);
    }
  }

  const quizAccuracyBySubregion: Record<string, number> = {};
  const weakSubregions: string[] = [];
  const strongSubregions: string[] = [];
  for (const [subregion, totals] of subregionQuizTotals.entries()) {
    const accuracy = computeAccuracy(totals.total, totals.correct);
    quizAccuracyBySubregion[subregion] = accuracy;

    if (totals.total >= 2 && accuracy <= 0.55) {
      weakSubregions.push(subregion);
    }
    if (totals.total >= 2 && accuracy >= 0.8) {
      strongSubregions.push(subregion);
    }
  }

  const quizAccuracyByType: Record<QuizQuestionType, number> = {
    flag: computeAccuracy(typeQuizTotals.flag.total, typeQuizTotals.flag.correct),
    capital: computeAccuracy(typeQuizTotals.capital.total, typeQuizTotals.capital.correct),
    region: computeAccuracy(typeQuizTotals.region.total, typeQuizTotals.region.correct),
  };

  const orderedHistory = [...visitedHistory].sort(
    (a, b) => b.visitedAt.getTime() - a.visitedAt.getTime()
  );
  const recentJourney = orderedHistory.slice(0, 8).map((entry) => entry.code);
  const recentCountries = recentJourney
    .map((code) => countriesByCode.get(code))
    .filter((country): country is CountryData => Boolean(country));

  const currentSubregion = recentCountries[0]?.subregion ?? null;
  const currentPathCentroid = averageLatLng(
    recentCountries
      .map((country) => country.latlng)
      .filter((latlng) => Number.isFinite(latlng[0]) && Number.isFinite(latlng[1]))
  );

  const visitedIslands = visitedCodes.reduce((count, code) => {
    const subregion = countriesByCode.get(code)?.subregion.toLowerCase() ?? '';
    return /(caribbean|micronesia|melanesia|polynesia|island)/.test(subregion) ? count + 1 : count;
  }, 0);

  const neighboringJumps = orderedHistory.slice(0, 8).reduce((count, current, index, arr) => {
    if (index === arr.length - 1) {
      return count;
    }

    const currentCountry = countriesByCode.get(current.code);
    const nextCountry = countriesByCode.get(arr[index + 1].code);

    if (!currentCountry || !nextCountry) {
      return count;
    }

    const latDelta = Math.abs(currentCountry.latlng[0] - nextCountry.latlng[0]);
    const lngDelta = Math.abs(currentCountry.latlng[1] - nextCountry.latlng[1]);

    return latDelta + lngDelta < 12 ? count + 1 : count;
  }, 0);

  const estimatedSkillLevel = computeAccuracy(
    quizResults.length,
    quizResults.filter((result) => result.correct).length
  );

  const regionPreferences = normalizeCounts(regionCounts);
  const subregionPreferences = normalizeCounts(subregionCounts);

  return {
    visitedCodes,
    totalVisited: visitedCodes.length,
    regionPreferences,
    subregionPreferences,
    quizAccuracyByRegion,
    quizAccuracyBySubregion,
    quizAccuracyByType,
    weakRegions,
    strongRegions,
    weakSubregions,
    strongSubregions,
    recentJourney,
    currentSubregion,
    currentPathCentroid,
    inferredPreferences: {
      islandAffinity: visitedCodes.length > 0 ? visitedIslands / visitedCodes.length : 0,
      neighboringAffinity: orderedHistory.length > 1 ? neighboringJumps / (orderedHistory.length - 1) : 0,
    },
    estimatedSkillLevel,
    explorerType: inferExplorerType({
      totalVisited: visitedCodes.length,
      subregionPreferences,
      strongSubregions,
    }),
  };
}
