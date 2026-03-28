import type { RecommendationMode } from './types';

export type RankingWeights = {
  continuity?: number;
  proximity?: number;
  subregionAffinity?: number;
  similarity?: number;
  weaknessGap?: number;
  confusability?: number;
  moderateDifficulty?: number;
  novelty?: number;
  underexploredBoost?: number;
  accessibility?: number;
  diversityGain?: number;
  familiarity?: number;
  quizStrengthTransfer?: number;
  lowDifficulty?: number;
  stretchDifficulty?: number;
};

export type ModeConfig = {
  mode: RecommendationMode;
  title: string;
  description: string;
  candidatePoolSize: number;
  outputSize: number;
  diversificationLambda: number;
  rankingWeights: RankingWeights;
};

export const MODE_CONFIG: Record<RecommendationMode, ModeConfig> = {
  continue_journey: {
    mode: 'continue_journey',
    title: 'Continue Journey',
    description: 'Next logical countries near your current path',
    candidatePoolSize: 60,
    outputSize: 5,
    diversificationLambda: 0.25,
    rankingWeights: {
      continuity: 0.35,
      proximity: 0.25,
      subregionAffinity: 0.2,
      similarity: 0.2,
    },
  },
  strengthen_weakness: {
    mode: 'strengthen_weakness',
    title: 'Strengthen Weaknesses',
    description: 'Reinforce regions and subregions where quiz scores are lower',
    candidatePoolSize: 80,
    outputSize: 5,
    diversificationLambda: 0.3,
    rankingWeights: {
      weaknessGap: 0.4,
      confusability: 0.2,
      moderateDifficulty: 0.25,
      continuity: 0.15,
    },
  },
  expand_horizons: {
    mode: 'expand_horizons',
    title: 'Expand Horizons',
    description: 'Explore subregions you have barely touched',
    candidatePoolSize: 80,
    outputSize: 5,
    diversificationLambda: 0.45,
    rankingWeights: {
      novelty: 0.4,
      underexploredBoost: 0.3,
      accessibility: 0.15,
      diversityGain: 0.15,
    },
  },
  easy_win: {
    mode: 'easy_win',
    title: 'Easy Wins',
    description: 'Build momentum with familiar and approachable picks',
    candidatePoolSize: 50,
    outputSize: 5,
    diversificationLambda: 0.2,
    rankingWeights: {
      familiarity: 0.35,
      quizStrengthTransfer: 0.3,
      continuity: 0.2,
      lowDifficulty: 0.15,
    },
  },
  challenge: {
    mode: 'challenge',
    title: 'Challenge',
    description: 'Stretch your skills with more difficult countries',
    candidatePoolSize: 70,
    outputSize: 5,
    diversificationLambda: 0.35,
    rankingWeights: {
      stretchDifficulty: 0.35,
      novelty: 0.25,
      weaknessGap: 0.2,
      continuity: 0.2,
    },
  },
};

export const EARLY_STATE_MODES: RecommendationMode[] = [
  'continue_journey',
  'easy_win',
  'expand_horizons',
];

export const ADVANCED_MODES: RecommendationMode[] = [
  'continue_journey',
  'strengthen_weakness',
  'expand_horizons',
  'easy_win',
  'challenge',
];
