import type { AIMnemonic as AIMnemonicType } from '@/lib/ai/types';

type AIMnemonicProps = {
  mnemonic: AIMnemonicType;
  onClose?: () => void;
};

const mnemonicStyles = {
  visual: {
    container: 'border-purple-500/30 bg-purple-500/10',
    badge: 'bg-purple-500/20 text-purple-400',
    emoji: '👁️',
  },
  linguistic: {
    container: 'border-blue-500/30 bg-blue-500/10',
    badge: 'bg-blue-500/20 text-blue-400',
    emoji: '📝',
  },
  cultural: {
    container: 'border-pink-500/30 bg-pink-500/10',
    badge: 'bg-pink-500/20 text-pink-400',
    emoji: '🎭',
  },
  geographic: {
    container: 'border-green-500/30 bg-green-500/10',
    badge: 'bg-green-500/20 text-green-400',
    emoji: '🗺️',
  },
} as const;

export function AIMnemonic({ mnemonic, onClose }: AIMnemonicProps) {
  const style = mnemonicStyles[mnemonic.category];

  return (
    <div className={`rounded-xl border p-4 backdrop-blur-sm ${style.container}`}>
      <div className="mb-3 flex items-start justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl">{style.emoji}</span>
          <h4 className="text-sm font-semibold text-white">Memory Tip</h4>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className="text-lg leading-none text-white/50 hover:text-white"
            aria-label="Close mnemonic"
          >
            ×
          </button>
        )}
      </div>

      <p className="italic leading-relaxed text-white/90">"{mnemonic.mnemonic}"</p>

      <div className="mt-3 flex items-center gap-2">
        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${style.badge}`}>
          {mnemonic.category}
        </span>
        <span className="text-xs text-white/40">Saved for review</span>
      </div>
    </div>
  );
}