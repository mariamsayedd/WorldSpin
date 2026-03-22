type MasteryBreakdownProps = {
  masteredCount: number;
  learningCount: number;
  newCount: number;
};

export function MasteryBreakdown({
  masteredCount,
  learningCount,
  newCount,
}: MasteryBreakdownProps) {
  return (
    <article className="rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
      <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white/60">Mastery Level</h3>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-green-400">⭐⭐⭐⭐⭐</span>
            <span className="text-sm text-white/80">Mastered</span>
          </div>
          <span className="text-lg font-bold text-white">{masteredCount}</span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-yellow-400">⭐⭐⭐</span>
            <span className="text-sm text-white/80">Learning</span>
          </div>
          <span className="text-lg font-bold text-white">{learningCount}</span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-gray-400">⭐</span>
            <span className="text-sm text-white/80">New</span>
          </div>
          <span className="text-lg font-bold text-white">{newCount}</span>
        </div>
      </div>
    </article>
  );
}
