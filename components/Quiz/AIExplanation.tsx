import type { AIExplanation as AIExplanationType } from '@/lib/ai/types';

type AIExplanationProps = {
  explanation: AIExplanationType;
  onClose: () => void;
};

export function AIExplanation({ explanation, onClose }: AIExplanationProps) {
  return (
    <div className="mt-4 rounded-xl border border-blue-500/30 bg-blue-500/10 p-4 backdrop-blur-sm">
      <div className="mb-3 flex items-start justify-between">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🤖</span>
          <h3 className="font-semibold text-white">Explanation</h3>
        </div>

        <button
          onClick={onClose}
          className="text-xl leading-none text-white/50 hover:text-white"
          aria-label="Close explanation"
        >
          ×
        </button>
      </div>

      <p className="leading-relaxed text-white/90">{explanation.explanation}</p>

      <div className="mt-3 border-t border-white/10 pt-3">
        <p className="text-xs text-white/40">Review note</p>
      </div>
    </div>
  );
}