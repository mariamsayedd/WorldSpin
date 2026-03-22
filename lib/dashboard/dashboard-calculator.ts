import type { CountryData } from '@/lib/data';
import type { VisitedCountry } from '@/hooks/useVisitedCountries';
import type {
  QuizResult,
  QuizSessionSummary,
  TypePerformanceData,
} from '@/app/types/quiz';

export type MasteryCounts = {
  masteredCount: number;
  learningCount: number;
  newCount: number;
};

export function calculateRecentVisits(visitedCountries: VisitedCountry[], now = new Date()): number {
  const weekAgo = now.getTime() - 7 * 24 * 60 * 60 * 1000;
  return visitedCountries.filter((entry) => entry.visitedAt.getTime() >= weekAgo).length;
}

export function calculateVisitedContinents(
  visitedCountries: VisitedCountry[],
  countriesByCode: Map<string, CountryData>
): string[] {
  const discovered = new Set(
    visitedCountries
      .map((entry) => countriesByCode.get(entry.code)?.region)
      .filter((region): region is string => Boolean(region))
  );

  return Array.from(discovered).sort((a, b) => a.localeCompare(b));
}

export function calculateLastActivity(
  visitedCountries: VisitedCountry[],
  quizResults: QuizResult[]
): Date | null {
  const visitDates = visitedCountries.map((entry) => entry.visitedAt.getTime());
  const quizDates = quizResults.map((entry) => entry.timestamp.getTime());
  const latest = Math.max(0, ...visitDates, ...quizDates);
  return latest > 0 ? new Date(latest) : null;
}

export function calculateTypePerformance(results: QuizResult[]): TypePerformanceData {
  return {
    flag: {
      correct: results.filter((result) => result.questionType === 'flag' && result.correct).length,
      total: results.filter((result) => result.questionType === 'flag').length,
    },
    capital: {
      correct: results.filter((result) => result.questionType === 'capital' && result.correct).length,
      total: results.filter((result) => result.questionType === 'capital').length,
    },
    region: {
      correct: results.filter((result) => result.questionType === 'region' && result.correct).length,
      total: results.filter((result) => result.questionType === 'region').length,
    },
  };
}

export function calculateMasteryCounts(
  visitedCountries: VisitedCountry[],
  getAccuracy: (countryCode: string) => number
): MasteryCounts {
  let masteredCount = 0;
  let learningCount = 0;
  let newCount = 0;

  visitedCountries.forEach((entry) => {
    const accuracy = getAccuracy(entry.code);
    if (accuracy >= 90) {
      masteredCount += 1;
      return;
    }

    if (accuracy > 0) {
      learningCount += 1;
      return;
    }

    newCount += 1;
  });

  return {
    masteredCount,
    learningCount,
    newCount,
  };
}

export function calculateQuizAccuracy(results: QuizResult[]): {
  overallAccuracy: number;
  totalQuestions: number;
  correctAnswers: number;
} {
  const totalQuestions = results.length;
  if (totalQuestions === 0) {
    return {
      overallAccuracy: 0,
      totalQuestions: 0,
      correctAnswers: 0,
    };
  }

  const correctAnswers = results.filter((result) => result.correct).length;
  const overallAccuracy = Math.round((correctAnswers / totalQuestions) * 100);

  return {
    overallAccuracy,
    totalQuestions,
    correctAnswers,
  };
}

export function calculateLastQuizScore(
  sessions: QuizSessionSummary[]
): { correct: number; total: number } | null {
  if (sessions.length === 0) {
    return null;
  }

  const latest = sessions[0];
  return {
    correct: latest.score,
    total: latest.total,
  };
}

export function calculateAnswerStreak(results: QuizResult[]): number {
  let streak = 0;
  for (let index = results.length - 1; index >= 0; index -= 1) {
    if (!results[index].correct) {
      break;
    }
    streak += 1;
  }
  return streak;
}
