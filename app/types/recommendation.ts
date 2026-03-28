import type { CountryData } from '@/lib/data';

export type RecommendationConfidence = 'high' | 'medium' | 'low';

export type RecommendationMatchFactors = {
  regionPreference: number;
  quizStrength: number;
  proximity: number;
  difficulty: number;
};

export type CountryRecommendation = {
  country: CountryData;
  score: number;
  reasons: string[];
  confidence: RecommendationConfidence;
  matchFactors: RecommendationMatchFactors;
};