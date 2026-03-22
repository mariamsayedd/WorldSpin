type OverallAccuracyProps = {
  accuracy: number;
  totalQuestions: number;
  correctAnswers: number;
};

export function OverallAccuracy({ accuracy, totalQuestions, correctAnswers }: OverallAccuracyProps) {
  return (
    <article className="rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
      <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white/60">Overall Accuracy</h3>

      <div className="space-y-4">
        <div>
          <p className="text-5xl font-bold text-white">{accuracy}%</p>
          <p className="mt-1 text-sm text-white/60">
            {correctAnswers}/{totalQuestions} correct
          </p>
        </div>

        <div className="h-3 overflow-hidden rounded-full bg-white/10">
          <div
            className={`h-full transition-all duration-500 ${
              accuracy >= 90
                ? 'bg-green-500'
                : accuracy >= 75
                  ? 'bg-blue-500'
                  : accuracy >= 60
                    ? 'bg-yellow-500'
                    : 'bg-orange-500'
            }`}
            style={{ width: `${accuracy}%` }}
          />
        </div>
      </div>
    </article>
  );
}
