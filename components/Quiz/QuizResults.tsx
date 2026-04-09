import { QuizScorer } from '@/lib/quiz/quiz-scorer';
import type { MasteryUpdate, QuizSession } from '@/app/types/quiz';
import type { QuizReviewInsight } from '@/lib/quiz/session-types';

type WrongAnswerDetail = {
  reviewKey: string;
  countryCode: string;
  countryName: string;
  questionType: 'flag' | 'capital' | 'region';
  userAnswer: string;
  correctAnswer: string;
  correctFlagUrl?: string;
  wrongFlagUrl?: string;
};

type QuizResultsProps = {
  session: QuizSession;
  updatedMastery: MasteryUpdate[];
  wrongAnswerDetails: WrongAnswerDetail[];
  review?: QuizReviewInsight | null;
  isReviewLoading?: boolean;
  reviewError?: string | null;
  onGenerateReview: () => void;
  onRetake: () => void;
  onExit: () => void;
};

const typeMeta = {
  flag: { emoji: '🚩', label: 'Flags', color: 'bg-blue-500' },
  capital: { emoji: '🏛️', label: 'Capitals', color: 'bg-emerald-500' },
  region: { emoji: '🌍', label: 'Regions', color: 'bg-amber-500' },
} as const;

const masteryRank = {
  new: 0,
  learning: 1,
  review: 2,
  mastered: 3,
} as const;

function masteryStars(level: MasteryUpdate['newLevel']) {
  if (level === 'mastered') {
    return '★★★★★';
  }

  if (level === 'review') {
    return '★★★★☆';
  }

  if (level === 'learning') {
    return '★★★☆☆';
  }

  return '★☆☆☆☆';
}

export default function QuizResults({
  session,
  updatedMastery,
  wrongAnswerDetails,
  review,
  isReviewLoading,
  reviewError,
  onGenerateReview,
  onRetake,
  onExit,
}: QuizResultsProps) {
  const scorer = new QuizScorer();
  const performance = scorer.getPerformanceMessage(session.percentage);
  const reviewItemsByKey = new Map(review?.items.map((item) => [item.reviewKey, item]) ?? []);

  return (
    <section className="mx-auto w-full max-w-3xl rounded-2xl border border-white/20 bg-white/10 p-6 text-white backdrop-blur-md sm:p-8">
      <header className="mb-6 text-center">
        <h2 className="mb-2 text-3xl font-bold">Quiz Review</h2>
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
              const previousRank = masteryRank[update.previousLevel];
              const newRank = masteryRank[update.newLevel];
              const movedUp = newRank > previousRank;
              const movedDown = newRank < previousRank;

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

      <div className="mb-6 space-y-4 border-b border-white/10 pb-6">
        <p className="text-sm text-white/70">Review</p>

        {isReviewLoading ? (
          <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-sm text-white/70">
            Building your review...
          </div>
        ) : null}

        {!isReviewLoading && reviewError ? (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-100">
            Review unavailable: {reviewError}
          </div>
        ) : null}

        {!review && !isReviewLoading ? (
          <button
            onClick={onGenerateReview}
            className="rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-4 py-2 text-sm font-semibold text-emerald-100 transition-colors hover:bg-emerald-500/25"
          >
            Generate AI Review
          </button>
        ) : null}

        {review ? (
          <div className="space-y-3">
            <section className="rounded-xl border border-white/10 bg-white/5 p-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-white">Main takeaway</h3>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                    review.source === 'ai'
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-amber-500/20 text-amber-300'
                  }`}
                >
                  {review.source === 'ai' ? 'AI summary' : 'Fallback summary'}
                </span>
              </div>
              <p className="text-sm leading-relaxed text-white/85">
                {review.summary.trim() || 'No summary returned. Please retake this quiz review once.'}
              </p>
            </section>

            {wrongAnswerDetails.map((item) => {
              const reviewItem = reviewItemsByKey.get(item.reviewKey);

              return (
                <section key={item.reviewKey} className="rounded-xl border border-white/10 bg-white/5 p-4">
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <h4 className="text-sm font-semibold text-white">{item.countryName}</h4>
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs text-white/70">
                      {item.questionType}
                    </span>
                  </div>

                  <p className="text-xs text-white/60">Your answer: {item.userAnswer}</p>
                  <p className="mb-3 text-xs text-white/60">Correct answer: {item.correctAnswer}</p>

                  {(item.questionType === 'flag' || item.questionType === 'capital') &&
                  (item.correctFlagUrl || item.wrongFlagUrl) ? (
                    <div className="mb-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <p className="mb-1 text-xs text-red-200">Selected</p>
                        {item.wrongFlagUrl ? (
                          <img
                            src={item.wrongFlagUrl}
                            alt={`${item.userAnswer} flag`}
                            className="h-[84px] w-full rounded-md bg-black/20 object-contain p-1"
                          />
                        ) : (
                          <p className="text-xs text-white/50">No flag available.</p>
                        )}
                      </div>
                      <div>
                        <p className="mb-1 text-xs text-emerald-200">Correct</p>
                        {item.correctFlagUrl ? (
                          <img
                            src={item.correctFlagUrl}
                            alt={`${item.countryName} flag`}
                            className="h-[84px] w-full rounded-md bg-black/20 object-contain p-1"
                          />
                        ) : (
                          <p className="text-xs text-white/50">No flag available.</p>
                        )}
                      </div>
                    </div>
                  ) : null}

                  <div className="space-y-2 text-sm text-white/85">
                    <p>{reviewItem?.differenceNote || 'Review the difference between your answer and the correct fact.'}</p>
                    <p>{reviewItem?.memoryHook || 'Use one short memory cue and test yourself again on this item.'}</p>
                  </div>
                </section>
              );
            })}
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        <button
          onClick={onRetake}
          className="rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold transition-colors hover:bg-white/20"
        >
          Retake Quiz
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
