import { QUIZ_MODES } from '@/lib/quiz/question-generator';
import type { QuizMode } from '@/app/types/quiz';

type QuizSetupProps = {
  visitedCount: number;
  onStartQuiz: (mode: QuizMode) => void;
  onCancel: () => void;
};

const minimumCountries: Record<QuizMode, number> = {
  quick: 5,
  challenge: 10,
};

export default function QuizSetup({ visitedCount, onStartQuiz, onCancel }: QuizSetupProps) {
  return (
    <section className="mx-auto w-full max-w-4xl rounded-2xl border border-white/20 bg-white/10 p-8 text-white backdrop-blur-md sm:p-10">
      <header className="mb-8 text-center">
        <h2 className="mb-3 text-3xl font-bold">Ready to Test Your Knowledge?</h2>
        <p className="text-white/70">
          You&apos;ve visited {visitedCount} countries. Time to see how well you know them.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        {(Object.keys(QUIZ_MODES) as QuizMode[]).map((mode) => {
          const config = QUIZ_MODES[mode];
          const required = minimumCountries[mode];
          const isDisabled = visitedCount < required;

          return (
            <button
              key={mode}
              onClick={() => onStartQuiz(mode)}
              disabled={isDisabled}
              title={isDisabled ? `Visit at least ${required} countries to unlock` : undefined}
              className="group rounded-xl border-2 border-white/20 bg-white/10 p-6 text-left transition-all hover:scale-[1.02] hover:border-blue-500/50 hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
            >
              <div className="mb-3 text-4xl" aria-hidden>
                {config.icon}
              </div>
              <h3 className="mb-2 text-xl font-bold">{config.title}</h3>
              <p className="text-sm text-white/70">{config.questionCount} questions</p>
              <p className="text-sm text-white/70">Mixed: Flags, Capitals, Regions</p>
              <p className="mb-5 text-sm text-white/70">{config.estimatedTime}</p>
              <span className="inline-flex rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold group-hover:bg-blue-500/20">
                {mode === 'quick' ? 'Start Quick Quiz' : 'Start Challenge'}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-8 text-center">
        <button onClick={onCancel} className="text-sm text-white/70 transition-colors hover:text-white">
          ← Back to Navigation
        </button>
      </div>
    </section>
  );
}
