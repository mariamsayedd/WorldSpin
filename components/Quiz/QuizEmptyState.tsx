type QuizEmptyStateProps = {
  onStartExploring: () => void;
};

export default function QuizEmptyState({ onStartExploring }: QuizEmptyStateProps) {
  return (
    <section className="mx-auto w-full max-w-3xl rounded-2xl border border-white/10 bg-white/5 p-12 text-center backdrop-blur-sm">
      <div className="mb-6 text-7xl" aria-hidden>
        🗺️
      </div>
      <h2 className="mb-3 text-2xl font-bold text-white">No Countries Visited Yet</h2>
      <p className="mx-auto mb-8 max-w-md text-white/60">
        Explore the globe and mark countries as visited to unlock the quiz.
      </p>
      <button
        onClick={onStartExploring}
        className="rounded-lg bg-blue-500 px-6 py-3 font-semibold text-white transition-colors hover:bg-blue-600"
      >
        Start Exploring →
      </button>
    </section>
  );
}
