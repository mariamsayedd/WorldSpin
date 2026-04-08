import type { QuizSessionQuestionType } from '@/lib/quiz/session-types';

export type QuizReviewSource = 'ai' | 'fallback';

export interface QuizReviewItem {
  reviewKey: string;
  differenceNote: string;
  memoryHook: string;
}

export interface QuizReviewInsight {
  summary: string;
  items: QuizReviewItem[];
  source: QuizReviewSource;
  generatedAt: string;
  qualityScore?: number;
  validationErrors?: string[];
  validationWarnings?: string[];
}

export interface QuizReviewWrongAnswerInput {
  reviewKey: string;
  countryCode: string;
  countryName: string;
  questionType: QuizSessionQuestionType;
  userAnswer: string;
  correctAnswer: string;
}

export interface QuizReviewInput {
  sessionId: string;
  mode: 'quick' | 'challenge' | 'review';
  correctCount: number;
  totalCount: number;
  accuracy: number;
  wrongAnswers: QuizReviewWrongAnswerInput[];
}

export interface QuizReviewAIOutput {
  summary: string;
  items: QuizReviewItem[];
}

export interface QuizReviewValidationResult {
  isValid: boolean;
  qualityScore: number;
  errors: string[];
  warnings: string[];
  output?: QuizReviewAIOutput;
}
