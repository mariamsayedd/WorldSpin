import type { CountryData } from '@/lib/data';
import type {
  Candidate,
  CountryFeatureVector,
  RecommendationMode,
  UserProfile,
} from './types';

type CandidateGenerationContext = {
  mode: RecommendationMode;
  profile: UserProfile;
  allCountries: CountryData[];
  featuresByCode: Map<string, CountryFeatureVector>;
  poolSize: number;
};

function pushCandidate(
  list: Candidate[],
  country: CountryData,
  feature: CountryFeatureVector,
  retrievalReason: string,
  retrievalScore: number
) {
  list.push({
    country,
    features: feature,
    retrievalReason,
    retrievalScore: Math.max(0, Math.min(1, retrievalScore)),
  });
}

export function generateCandidates({
  mode,
  profile,
  allCountries,
  featuresByCode,
  poolSize,
}: CandidateGenerationContext): Candidate[] {
  const visitedSet = new Set(profile.visitedCodes);
  const recentSet = new Set(profile.recentJourney);
  const weakRegions = new Set(profile.weakRegions);
  const weakSubregions = new Set(profile.weakSubregions);

  const candidates: Candidate[] = [];

  for (const country of allCountries) {
    if (visitedSet.has(country.code)) {
      continue;
    }

    const feature = featuresByCode.get(country.code);
    if (!feature) {
      continue;
    }

    const subregionPreference = profile.subregionPreferences[country.subregion] ?? 0;
    const regionPreference = profile.regionPreferences[country.region] ?? 0;
    const novelty = feature.noveltyToUser;

    switch (mode) {
      case 'continue_journey': {
        const sameSubregion = profile.currentSubregion === country.subregion ? 1 : 0;
        const linkedToRecent = profile.recentJourney.some((code) =>
          feature.neighbors.includes(code)
        )
          ? 1
          : 0;

        const retrieval = sameSubregion * 0.45 + linkedToRecent * 0.35 + feature.continuityToJourney * 0.2;
        if (retrieval > 0.2) {
          pushCandidate(candidates, country, feature, 'path_continuity', retrieval);
        }
        break;
      }

      case 'strengthen_weakness': {
        const weakBoost = weakSubregions.has(country.subregion)
          ? 1
          : weakRegions.has(country.region)
            ? 0.7
            : 0;

        const retrieval = weakBoost * 0.65 + feature.quizDifficulty.overall * 0.35;
        if (retrieval > 0.2) {
          pushCandidate(candidates, country, feature, 'weak_zone_reinforcement', retrieval);
        }
        break;
      }

      case 'expand_horizons': {
        const underexplored = 1 - (subregionPreference * 0.7 + regionPreference * 0.3);
        const retrieval = underexplored * 0.7 + novelty * 0.3;
        if (retrieval > 0.2) {
          pushCandidate(candidates, country, feature, 'underexplored_discovery', retrieval);
        }
        break;
      }

      case 'easy_win': {
        const strengthTransfer = profile.strongSubregions.includes(country.subregion)
          ? 1
          : profile.strongRegions.includes(country.region)
            ? 0.7
            : 0.3;

        const retrieval = strengthTransfer * 0.5 + (1 - feature.quizDifficulty.overall) * 0.5;
        if (retrieval > 0.2) {
          pushCandidate(candidates, country, feature, 'confidence_builder', retrieval);
        }
        break;
      }

      case 'challenge': {
        const stretch = feature.quizDifficulty.overall;
        const noveltyChallenge = novelty;
        const retrieval = stretch * 0.6 + noveltyChallenge * 0.4;
        if (retrieval > 0.25) {
          pushCandidate(candidates, country, feature, 'skill_stretch', retrieval);
        }
        break;
      }

      default:
        break;
    }
  }

  if (candidates.length === 0) {
    const fallback = allCountries
      .filter((country) => !visitedSet.has(country.code))
      .map((country) => {
        const feature = featuresByCode.get(country.code);
        if (!feature) {
          return null;
        }

        return {
          country,
          features: feature,
          retrievalReason: 'fallback_pool',
          retrievalScore: 0.3 + feature.continuityToJourney * 0.4 + (1 - feature.quizDifficulty.overall) * 0.3,
        } as Candidate;
      })
      .filter((item): item is Candidate => Boolean(item));

    return fallback.sort((a, b) => b.retrievalScore - a.retrievalScore).slice(0, poolSize);
  }

  const deduped = new Map<string, Candidate>();
  for (const candidate of candidates) {
    const existing = deduped.get(candidate.country.code);
    if (!existing || candidate.retrievalScore > existing.retrievalScore) {
      deduped.set(candidate.country.code, candidate);
    }
  }

  return Array.from(deduped.values())
    .sort((a, b) => b.retrievalScore - a.retrievalScore)
    .slice(0, poolSize)
    .map((candidate) => {
      if (recentSet.has(candidate.country.code)) {
        return { ...candidate, retrievalScore: Math.max(0, candidate.retrievalScore - 0.2) };
      }

      return candidate;
    });
}
