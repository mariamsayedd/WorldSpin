import type { CountryData } from '@/lib/data';

export type AIQuestionType = 'flag' | 'capital' | 'region';

export interface AIDiagnostics {
  source: 'cache' | 'provider' | 'local-fallback';
  usedModel?: string;
  attemptedModels?: string[];
  switchedModels?: boolean;
  timeoutMs?: number;
  failureReason?:
    | 'timeout'
    | 'rate-limit'
    | 'provider-http-error'
    | 'invalid-response-format'
    | 'empty-content'
    | 'unknown';
  providerStatus?: number | null;
  providerMessage?: string;
}

export interface AIExplanation {
  country: CountryData;
  userAnswer: string;
  correctAnswer: string;
  questionType: AIQuestionType;
  explanation: string;
  generatedAt: string;
  diagnostics?: AIDiagnostics;
}

export interface AIMnemonic {
  country: CountryData;
  questionType: AIQuestionType;
  mnemonic: string;
  category: 'visual' | 'linguistic' | 'cultural' | 'geographic';
  generatedAt: string;
  diagnostics?: AIDiagnostics;
}

export interface ConfusionPattern {
  countries: [string, string];
  questionType: AIQuestionType;
  frequency: number;
  reason?: string;
  suggestion?: string;
}

export interface WeaknessInsights {
  weakRegions: Array<{
    region: string;
    accuracy: number;
    suggestion: string;
  }>;
  confusionPatterns: ConfusionPattern[];
  recommendedFocus: string[];
  overallInsight: string;
  generatedAt: string;
}

export interface ExplanationRequest {
  country: CountryData;
  userAnswer: string;
  correctAnswer: string;
  questionType: AIQuestionType;
}

export interface MnemonicRequest {
  country: CountryData;
  questionType: AIQuestionType;
}

export interface WeaknessRequest {
  weakRegions: Array<{ region: string; accuracy: number }>;
  confusionPairs: Array<[string, string]>;
  totalQuizzes: number;
  recommendedFocus: string[];
}