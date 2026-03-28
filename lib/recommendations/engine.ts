import { MODE_CONFIG } from './modes';
import { buildUserProfile } from './user-profile';
import { buildCountryFeatures } from './country-features';
import { generateCandidates } from './candidate-generation';
import { rankCandidates } from './ranking';
import { rerankWithDiversity } from './diversification';
import { buildModeAwareReasons } from './explanations';
import type {
  RecommendationBundle,
  RecommendationMode,
  RecommendationRequest,
  RankedRecommendation,
} from './types';

export function generateRecommendationBundle(request: RecommendationRequest): RecommendationBundle {
  const profile = buildUserProfile({
    visitedHistory: request.visitedHistory,
    visitedCodes: request.visitedCodes,
    quizResults: request.quizResults,
    allCountries: request.allCountries,
  });

  const featuresByCode = buildCountryFeatures({
    allCountries: request.allCountries,
    profile,
    quizResults: request.quizResults,
  });

  const selectedModes: RecommendationMode[] = request.modes ?? [
    'continue_journey',
    'strengthen_weakness',
    'expand_horizons',
    'easy_win',
    'challenge',
  ];

  const byMode = selectedModes.reduce((accumulator, mode) => {
    const config = MODE_CONFIG[mode];
    const candidates = generateCandidates({
      mode,
      profile,
      allCountries: request.allCountries,
      featuresByCode,
      poolSize: config.candidatePoolSize,
    });

    const ranked = rankCandidates({
      mode,
      candidates,
      profile,
    });

    const reranked = rerankWithDiversity({
      ranked,
      candidates,
      topK: request.perModeCount ?? config.outputSize,
      lambda: config.diversificationLambda,
    }).map((item, index) => ({
      ...item,
      reasons: buildModeAwareReasons(item),
      rank: index + 1,
    }));

    accumulator[mode] = reranked;
    return accumulator;
  }, {} as RecommendationBundle['byMode']);

  return {
    profile,
    byMode,
  };
}

export function pickSurpriseRecommendation({
  recommendations,
}: {
  recommendations: RankedRecommendation[];
}): RankedRecommendation | null {
  if (recommendations.length === 0) {
    return null;
  }

  const temperature = 0.75;
  const weights = recommendations.map((item) => Math.exp((item.score / 100) / temperature));
  const sum = weights.reduce((accumulator, value) => accumulator + value, 0);

  const random = Math.random() * sum;
  let running = 0;

  for (let index = 0; index < recommendations.length; index += 1) {
    running += weights[index];
    if (random <= running) {
      return recommendations[index];
    }
  }

  return recommendations[recommendations.length - 1];
}
