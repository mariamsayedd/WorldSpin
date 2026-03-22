import { MasteryBreakdown } from './MasteryBreakdown';
import { OverallAccuracy } from './OverallAccuracy';
import { RecentQuizHistory } from './RecentQuizHistory';
import { TypePerformance } from './TypePerformance';
import type { QuizSessionSummary, TypePerformanceData } from '@/app/types/quiz';

type QuizPerformanceProps = {
  overallAccuracy: number;
  totalQuestions: number;
  correctAnswers: number;
  masteredCount: number;
  learningCount: number;
  newCount: number;
  typePerformance: TypePerformanceData;
  recentQuizzes: QuizSessionSummary[];
};

export function QuizPerformance({
  overallAccuracy,
  totalQuestions,
  correctAnswers,
  masteredCount,
  learningCount,
  newCount,
  typePerformance,
  recentQuizzes,
}: QuizPerformanceProps) {
  return (
    <section className="space-y-6" aria-label="Quiz performance analytics">
      <div>
        <h2 className="mb-1 text-2xl font-bold text-white">Quiz Performance</h2>
        <p className="text-sm text-white/60">Track your learning progress</p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <OverallAccuracy
          accuracy={overallAccuracy}
          totalQuestions={totalQuestions}
          correctAnswers={correctAnswers}
        />
        <MasteryBreakdown
          masteredCount={masteredCount}
          learningCount={learningCount}
          newCount={newCount}
        />
      </div>

      <TypePerformance typePerformance={typePerformance} />
      <RecentQuizHistory quizzes={recentQuizzes} />
    </section>
  );
}
