import type { QuizBreakdown, QuizResult } from '@/app/types/quiz';

export class QuizScorer {
  calculateScore(results: QuizResult[]): { score: number; total: number; percentage: number } {
    const score = results.filter((result) => result.correct).length;
    const total = results.length;
    const percentage = total > 0 ? Math.round((score / total) * 100) : 0;

    return { score, total, percentage };
  }

  calculateBreakdown(results: QuizResult[]): QuizBreakdown {
    const types = ['flag', 'capital', 'region'] as const;

    const breakdown = types.reduce((accumulator, type) => {
      const typeResults = results.filter((result) => result.questionType === type);
      const correct = typeResults.filter((result) => result.correct).length;
      const total = typeResults.length;

      accumulator[type] = {
        correct,
        total,
        percentage: total > 0 ? Math.round((correct / total) * 100) : 0,
      };

      return accumulator;
    }, {} as QuizBreakdown);

    return breakdown;
  }

  getPerformanceMessage(percentage: number): {
    message: string;
    emoji: string;
    color: string;
  } {
    if (percentage === 100) {
      return {
        message: "Perfect! You're a geography master!",
        emoji: '🏆',
        color: 'text-yellow-400',
      };
    }

    if (percentage >= 80) {
      return {
        message: 'Excellent work! Keep it up!',
        emoji: '🎉',
        color: 'text-green-400',
      };
    }

    if (percentage >= 60) {
      return {
        message: 'Good job! Practice makes perfect!',
        emoji: '✨',
        color: 'text-blue-400',
      };
    }

    if (percentage >= 40) {
      return {
        message: "Keep practicing! You're improving!",
        emoji: '💪',
        color: 'text-orange-400',
      };
    }

    return {
      message: "Don't give up! Try again!",
      emoji: '🌱',
      color: 'text-gray-400',
    };
  }
}

export function calculateScore(results: QuizResult[]) {
  const scorer = new QuizScorer();
  return scorer.calculateScore(results);
}

export function calculateBreakdown(results: QuizResult[]) {
  const scorer = new QuizScorer();
  return scorer.calculateBreakdown(results);
}
