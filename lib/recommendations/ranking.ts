import { MODE_CONFIG } from './modes';
import { applyPreferenceAdjustments } from './feedback-learner';
import { confusabilityScore, pairwiseCountrySimilarity } from './similarity';
import type {
  Candidate,
  RecommendationConfidence,
  RecommendationMode,
  RankedRecommendation,
  RecommendationFactors,
  UserProfile,
} from './types';

function toConfidence(score: number): RecommendationConfidence {
  if (score >= 75) {
    return 'high';
  }

  if (score >= 55) {
    return 'medium';
  }

  return 'low';
}

function average(values: number[]): number {
  if (values.length === 0) {
    return 0;
  }

  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function computeFactors({
  candidate,
  profile,
  mode,
  allCandidates,
}: {
  candidate: Candidate;
  profile: UserProfile;
  mode: RecommendationMode;
  allCandidates: Candidate[];
}): RecommendationFactors {
  const subregionAffinity = profile.subregionPreferences[candidate.country.subregion] ?? 0;
  const regionAffinity = profile.regionPreferences[candidate.country.region] ?? 0;

  const weaknessGap =
    1 -
    (profile.quizAccuracyBySubregion[candidate.country.subregion] ??
      profile.quizAccuracyByRegion[candidate.country.region] ??
      0.5);

  const continuity = candidate.features.continuityToJourney;
  const proximity = continuity;

  const similarityScores = profile.recentJourney
    .map((code) => {
      const match = allCandidates.find((item) => item.country.code === code);
      if (!match) {
        return 0;
      }

      return pairwiseCountrySimilarity(candidate.features, match.features);
    })
    .filter((score) => score > 0);

  const similarity = average(similarityScores);

  const missedCountries = new Set(profile.recentJourney);

  const confusability = average(
    Array.from(missedCountries)
      .map((code) => allCandidates.find((item) => item.country.code === code))
      .filter((item): item is Candidate => Boolean(item))
      .map((item) => confusabilityScore(candidate.features, item.features))
  );

  const moderateDifficulty = 1 - Math.abs(candidate.features.quizDifficulty.overall - 0.5) * 2;
  const novelty = candidate.features.noveltyToUser;
  const underexploredBoost = 1 - (subregionAffinity * 0.7 + regionAffinity * 0.3);
  const accessibility = 1 - candidate.features.quizDifficulty.overall;
  const diversityGain = novelty;
  const familiarity = candidate.features.familiarity;
  const quizStrengthTransfer =
    profile.strongSubregions.includes(candidate.country.subregion) ||
    profile.strongRegions.includes(candidate.country.region)
      ? 1
      : 0.35;
  const lowDifficulty = 1 - candidate.features.quizDifficulty.overall;

  const desiredDifficulty = Math.min(1, profile.estimatedSkillLevel + 0.2);
  const stretchDifficulty = 1 - Math.abs(candidate.features.quizDifficulty.overall - desiredDifficulty);

  if (mode === 'challenge') {
    return {
      continuity,
      novelty,
      weaknessGap,
      stretchDifficulty,
    };
  }

  return {
    continuity,
    proximity,
    subregionAffinity,
    similarity,
    weaknessGap,
    confusability,
    moderateDifficulty,
    novelty,
    underexploredBoost,
    accessibility,
    diversityGain,
    familiarity,
    quizStrengthTransfer,
    lowDifficulty,
    stretchDifficulty,
  };
}

export function rankCandidates({
  mode,
  candidates,
  profile,
}: {
  mode: RecommendationMode;
  candidates: Candidate[];
  profile: UserProfile;
}): RankedRecommendation[] {
  const config = MODE_CONFIG[mode];
  const weights = config.rankingWeights;

  const ranked = candidates.map((candidate) => {
    const factors = computeFactors({
      candidate,
      profile,
      mode,
      allCandidates: candidates,
    });

    let weightedScore = candidate.retrievalScore * 0.2;
    for (const [factorKey, factorWeight] of Object.entries(weights)) {
      weightedScore += (factors[factorKey] ?? 0) * factorWeight;
    }

    let score = Math.max(0, Math.min(100, weightedScore * 100));
    score = applyPreferenceAdjustments({
      score,
      mode,
      countryCode: candidate.country.code,
      subregion: candidate.country.subregion,
    });

    return {
      recommendationId: `${mode}:${candidate.country.code}`,
      mode,
      country: candidate.country,
      score: Math.round(score * 10) / 10,
      confidence: toConfidence(score),
      factors,
      reasons: [],
      rank: 0,
    } satisfies RankedRecommendation;
  });

  return ranked
    .sort((a, b) => b.score - a.score)
    .map((item, index) => ({
      ...item,
      rank: index + 1,
    }));
}
