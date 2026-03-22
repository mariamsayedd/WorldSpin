import type { QuizSessionSummary } from '@/app/types/quiz';

type RecentQuizHistoryProps = {
  quizzes: QuizSessionSummary[];
};

function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function scoreColor(percentage: number): string {
  if (percentage >= 90) {
    return 'text-green-400';
  }
  if (percentage >= 75) {
    return 'text-blue-400';
  }
  if (percentage >= 60) {
    return 'text-yellow-400';
  }
  return 'text-orange-400';
}

function progressColor(percentage: number): string {
  if (percentage >= 90) {
    return 'bg-green-500';
  }
  if (percentage >= 75) {
    return 'bg-blue-500';
  }
  if (percentage >= 60) {
    return 'bg-yellow-500';
  }
  return 'bg-orange-500';
}

export function RecentQuizHistory({ quizzes }: RecentQuizHistoryProps) {
  const recentQuizzes = quizzes.slice(0, 5);

  return (
    <article className="rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
      <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white/60">Recent Quiz History</h3>

      {recentQuizzes.length === 0 ? (
        <p className="py-8 text-center text-sm text-white/50">No quizzes taken yet. Start a quiz to build your history.</p>
      ) : (
        <div className="space-y-3">
          {recentQuizzes.map((quiz) => (
            <div key={quiz.id} className="rounded-lg border border-white/10 p-3 transition-colors hover:bg-white/5">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs text-white/50">{formatDate(quiz.date)}</span>
                <span className="text-xs text-white/70">
                  {quiz.mode === 'challenge' ? '🏆 Challenge' : '🎯 Quick'}
                </span>
              </div>

              <div className="mb-2 flex items-center justify-between">
                <span className="font-semibold text-white">
                  {quiz.score}/{quiz.total}
                </span>
                <span className={`text-sm font-medium ${scoreColor(quiz.percentage)}`}>
                  {quiz.percentage}%
                </span>
              </div>

              <div className="h-1 overflow-hidden rounded-full bg-white/10">
                <div
                  className={`h-full transition-all duration-500 ${progressColor(quiz.percentage)}`}
                  style={{ width: `${quiz.percentage}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </article>
  );
}
