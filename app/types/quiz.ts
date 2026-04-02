export type QuizState =
  | 'not-started'
  | 'setup'
  | 'in-progress'
  | 'feedback'
  | 'completed'
  | 'empty';

export type QuizTransition =
  | 'START_QUIZ'
  | 'SELECT_MODE'
  | 'SUBMIT_ANSWER'
  | 'NEXT_QUESTION'
  | 'COMPLETE_QUIZ'
  | 'RETRY_QUIZ'
  | 'EXIT_QUIZ';

export type QuizMode = 'quick' | 'challenge';

export type QuizQuestionType = 'flag' | 'capital' | 'region';

export type MasteryLevel = 'new' | 'learning' | 'review' | 'mastered';

export interface CountryMemory {
  countryCode: string;
  repetitions: number;
  easeFactor: number;
  interval: number;
  lastReviewedAt: Date;
  nextReviewAt: Date;
  masteryLevel: MasteryLevel;
}

export interface QuizQuestion {
  id: string;
  type: QuizQuestionType;
  countryCode: string;
  question: string;
  correctAnswer: string;
  options: string[];
  flagUrl?: string;
  metadata: {
    difficulty: 'easy' | 'medium' | 'hard';
    region: string;
  };
}

export interface QuizResult {
  questionId: string;
  countryCode: string;
  questionType: QuizQuestionType;
  correct: boolean;
  userAnswer: string;
  correctAnswer: string;
  timestamp: Date;
  sessionId?: string;
  mode?: QuizMode;
}

export interface QuizBreakdownItem {
  correct: number;
  total: number;
  percentage: number;
}

export interface QuizBreakdown {
  flag: QuizBreakdownItem;
  capital: QuizBreakdownItem;
  region: QuizBreakdownItem;
}

export interface QuizSession {
  id: string;
  mode: QuizMode;
  startedAt: Date;
  completedAt: Date;
  questions: QuizQuestion[];
  results: QuizResult[];
  score: number;
  totalQuestions: number;
  percentage: number;
  breakdown: QuizBreakdown;
}

export interface MasteryUpdate {
  countryCode: string;
  countryName: string;
  previousLevel: MasteryLevel;
  newLevel: MasteryLevel;
  changed: boolean;
  previousAccuracy: number;
  newAccuracy: number;
}

export interface QuizSessionSummary {
  id: string;
  date: Date;
  mode: QuizMode;
  score: number;
  total: number;
  percentage: number;
}

export interface TypePerformanceData {
  flag: { correct: number; total: number };
  capital: { correct: number; total: number };
  region: { correct: number; total: number };
}
