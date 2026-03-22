import { QuizScorer } from '@/lib/quiz/quiz-scorer';
import type { MasteryUpdate, QuizSession } from '@/app/types/quiz';

type QuizResultsProps = {
  session: QuizSession;
  updatedMastery: MasteryUpdate[];
  onRetake: () => void;
  onViewPassport: () => void;
  onExit: () => void;
};

const typeMeta = {
  flag: { emoji: '🚩', label: 'Flags', color: 'bg-blue-500' },
  capital: { emoji: '🏛️', label: 'Capitals', color: 'bg-emerald-500' },
  region: { emoji: '🌍', label: 'Regions', color: 'bg-amber-500' },
} as const;

function masteryStars(level: MasteryUpdate['newLevel']) {
  if (level === 'mastered') {
    return '★★★★★';
  }

  if (level === 'learning') {
    return '★★★☆☆';
  }

  return '★☆☆☆☆';
}

export default function QuizResults({
  session,
  updatedMastery,
  onRetake,
  onViewPassport,
  onExit,
}: QuizResultsProps) {
  const scorer = new QuizScorer();
  const performance = scorer.getPerformanceMessage(session.percentage);

  return (
    <section className="mx-auto w-full max-w-3xl rounded-2xl border border-white/20 bg-white/10 p-6 text-white backdrop-blur-md sm:p-8">
      <header className="mb-6 text-center">
        <h2 className="mb-2 text-3xl font-bold">Quiz Complete! 🎉</h2>
        <p className={`${performance.color}`}>
          {performance.emoji} {performance.message}
        </p>
      </header>

      <div className="mb-6 border-y border-white/10 py-6 text-center">
        <p className="mb-2 text-white/70">Your Score</p>
        <p className="text-5xl font-bold">
          {session.score}/{session.totalQuestions}
        </p>
        <p className="mt-2 text-xl text-green-400">{session.percentage}%</p>
      </div>

      <div className="mb-6 space-y-3 border-b border-white/10 pb-6">
        <p className="text-sm text-white/70">Performance by Question Type</p>
        {(Object.keys(session.breakdown) as Array<keyof typeof session.breakdown>).map((type) => {
          const item = session.breakdown[type];
          const meta = typeMeta[type];

          return (
            <div key={type} className="flex items-center gap-3">
              <span className="text-xl" aria-hidden>
                {meta.emoji}
              </span>
              <span className="w-20 text-sm text-white/70">{meta.label}</span>
              <span className="w-14 text-sm font-semibold text-white">
                {item.correct}/{item.total}
              </span>
              <span className="w-12 text-sm text-white/50">({item.percentage}%)</span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
                <div
                  className={`h-full ${meta.color} transition-all duration-500`}
                  style={{ width: `${item.percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="mb-6 border-b border-white/10 pb-6">
        <p className="mb-3 text-sm text-white/70">Countries Updated</p>
        <div className="space-y-2">
          {updatedMastery.length === 0 ? (
            <p className="text-sm text-white/60">No mastery updates yet.</p>
          ) : (
            updatedMastery.map((update) => {
              const movedUp =
                (update.previousLevel === 'new' && update.newLevel !== 'new') ||
                (update.previousLevel === 'learning' && update.newLevel === 'mastered');
              const movedDown =
                (update.previousLevel === 'mastered' && update.newLevel !== 'mastered') ||
                (update.previousLevel === 'learning' && update.newLevel === 'new');

              return (
                <div key={update.countryCode} className="flex items-center justify-between text-sm">
                  <span>
                    <span className="mr-2 text-yellow-300">{masteryStars(update.newLevel)}</span>
                    {update.countryName}
                  </span>
                  {update.changed ? (
                    <span className={movedDown ? 'text-red-400' : movedUp ? 'text-green-400' : 'text-white/70'}>
                      {movedDown ? '↓' : movedUp ? '↑' : '•'}
                    </span>
                  ) : (
                    <span className="text-white/50">•</span>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        <button
          onClick={onRetake}
          className="rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold transition-colors hover:bg-white/20"
        >
          Retake Quiz
        </button>
        <button
          onClick={onViewPassport}
          className="rounded-lg border border-blue-400/40 bg-blue-500/20 px-4 py-2 text-sm font-semibold text-blue-100 transition-colors hover:bg-blue-500/30"
        >
          View Passport
        </button>
        <button
          onClick={onExit}
          className="rounded-lg border border-white/20 bg-transparent px-4 py-2 text-sm font-semibold text-white/80 transition-colors hover:text-white"
        >
          Exit
        </button>
      </div>
    </section>
  );
}
