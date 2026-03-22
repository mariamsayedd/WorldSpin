import { StatCard } from './StatCard';

type QuizAccuracyCardProps = {
  accuracy: number;
  streak: number;
  lastQuizScore: { correct: number; total: number } | null;
};

function getPerformanceTier(accuracy: number) {
  if (accuracy >= 90) {
    return { label: 'Excellent!', color: 'text-green-400' };
  }
  if (accuracy >= 75) {
    return { label: 'Great!', color: 'text-blue-400' };
  }
  if (accuracy >= 60) {
    return { label: 'Good', color: 'text-yellow-400' };
  }
  return { label: 'Keep Practicing', color: 'text-orange-400' };
}

export function QuizAccuracyCard({ accuracy, streak, lastQuizScore }: QuizAccuracyCardProps) {
  const tier = getPerformanceTier(accuracy);

  return (
    <StatCard icon="🎯" title="Quiz Accuracy">
      <div className="space-y-3">
        <div>
          <p className="text-4xl font-bold text-white">{accuracy > 0 ? `${accuracy}%` : '—'}</p>
          <p className={`mt-1 text-sm font-medium ${tier.color}`}>
            {accuracy > 0 ? tier.label : 'No quizzes yet'}
          </p>
        </div>

        {streak > 0 ? (
          <div className="flex items-center gap-2">
            <span className="text-orange-400" aria-hidden>
              ⚡
            </span>
            <span className="text-sm text-white/80">{streak} streak</span>
          </div>
        ) : null}

        {lastQuizScore ? (
          <p className="text-xs text-white/50">
            Last quiz: {lastQuizScore.correct}/{lastQuizScore.total}
          </p>
        ) : null}
      </div>
    </StatCard>
  );
}
