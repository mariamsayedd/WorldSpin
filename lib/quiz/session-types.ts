import type { CountryData } from '@/lib/data';

export type QuizSessionMode = 'quick' | 'challenge' | 'review';
export type QuizSessionQuestionType = 'flag' | 'capital' | 'region';

export type QuizSessionTypeBreakdownItem = {
  correct: number;
  total: number;
  percentage: number;
};

export type QuizSessionTypeBreakdown = {
  flag: QuizSessionTypeBreakdownItem;
  capital: QuizSessionTypeBreakdownItem;
  region: QuizSessionTypeBreakdownItem;
};

export type QuizSessionQuestion = {
  id: string;
  countryCode: string;
  countryName: string;
  questionType: QuizSessionQuestionType;
  prompt: string;
  correctAnswer: string;
  options: string[];
  flagUrl?: string;
  region: string;
};

export type QuizSessionAnswer = {
  questionId: string;
  userAnswer: string;
  isCorrect: boolean;
  answeredAt: string;
  responseTimeMs?: number;
};

export type QuizSessionSummary = {
  correctCount: number;
  totalCount: number;
  accuracy: number;
  breakdown: QuizSessionTypeBreakdown;
};

export type QuizReviewInsight = {
  summary: string;
  items: Array<{
    reviewKey: string;
    differenceNote: string;
    memoryHook: string;
  }>;
  source: 'ai' | 'fallback';
  generatedAt: string;
  qualityScore?: number;
  validationErrors?: string[];
  validationWarnings?: string[];
};

export type QuizSession = {
  id: string;
  mode: QuizSessionMode;
  createdAt: string;
  expiresAt?: string;
  currentQuestionIndex: number;
  completed: boolean;
  questions: QuizSessionQuestion[];
  answers: QuizSessionAnswer[];
  summary?: QuizSessionSummary;
  review?: QuizReviewInsight;
};

export type CreateQuizSessionInput = {
  mode: QuizSessionMode;
  allCountries: CountryData[];
  visitedCountries: string[];
};

export type CreateQuizSessionOutput = {
  session: QuizSession;
};

export type AnswerSubmissionInput = {
  questionId: string;
  userAnswer: string;
  responseTimeMs?: number;
};

export type FeedbackResult = {
  questionId: string;
  isCorrect: boolean;
  userAnswer: string;
  correctAnswer: string;
};

export type AnswerSubmissionResult = {
  session: QuizSession;
  answer: QuizSessionAnswer;
  feedback: FeedbackResult;
};
