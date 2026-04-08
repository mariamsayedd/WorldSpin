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

export interface WeaknessRequest {
  weakRegions: Array<{ region: string; accuracy: number }>;
  confusionPairs: Array<[string, string]>;
  totalQuizzes: number;
  recommendedFocus: string[];
}