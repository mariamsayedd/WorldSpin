import type { CountryData } from '@/lib/data';
import type { QuizQuestionType, QuizResult } from '@/app/types/quiz';

export type RecommendationMode =
  | 'continue_journey'
  | 'strengthen_weakness'
  | 'expand_horizons'
  | 'easy_win'
  | 'challenge';

export type RecommendationConfidence = 'high' | 'medium' | 'low';

export type ExplorerType = 'completionist' | 'wanderer' | 'focused';

export type VisitedRecord = {
  code: string;
  visitedAt: Date;
};

export type UserProfile = {
  visitedCodes: string[];
  totalVisited: number;
  regionPreferences: Record<string, number>;
  subregionPreferences: Record<string, number>;
  quizAccuracyByRegion: Record<string, number>;
  quizAccuracyBySubregion: Record<string, number>;
  quizAccuracyByType: Record<QuizQuestionType, number>;
  weakRegions: string[];
  strongRegions: string[];
  weakSubregions: string[];
  strongSubregions: string[];
  recentJourney: string[];
  currentSubregion: string | null;
  currentPathCentroid: [number, number] | null;
  inferredPreferences: {
    islandAffinity: number;
    neighboringAffinity: number;
  };
  estimatedSkillLevel: number;
  explorerType: ExplorerType;
};

export type CountryFeatureVector = {
  code: string;
  region: string;
  subregion: string;
  latlng: [number, number];
  neighbors: string[];
  isIsland: boolean | null;
  isCoastal: boolean | null;
  isLandlocked: boolean | null;
  quizDifficulty: {
    flag: number;
    capital: number;
    region: number;
    overall: number;
  };
  noveltyToUser: number;
  continuityToJourney: number;
  familiarity: number;
};

export type Candidate = {
  country: CountryData;
  features: CountryFeatureVector;
  retrievalReason: string;
  retrievalScore: number;
};

export type RecommendationFactors = Record<string, number>;

export type RankedRecommendation = {
  recommendationId: string;
  mode: RecommendationMode;
  country: CountryData;
  score: number;
  confidence: RecommendationConfidence;
  factors: RecommendationFactors;
  reasons: string[];
  rank: number;
};

export type RecommendationEventType =
  | 'impression'
  | 'click'
  | 'visit'
  | 'dismiss'
  | 'quiz_after';

export type RecommendationEvent = {
  eventType: RecommendationEventType;
  recommendationId: string;
  countryCode: string;
  mode: RecommendationMode;
  timestamp: Date;
  position: number;
  score: number;
  sessionId?: string;
};

export type RecommendationRequest = {
  visitedHistory: VisitedRecord[];
  visitedCodes: string[];
  quizResults: QuizResult[];
  allCountries: CountryData[];
  modes?: RecommendationMode[];
  perModeCount?: number;
};

export type RecommendationBundle = {
  profile: UserProfile;
  byMode: Record<RecommendationMode, RankedRecommendation[]>;
};
