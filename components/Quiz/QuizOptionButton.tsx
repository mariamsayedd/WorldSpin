type QuizOptionButtonProps = {
  label: string;
  text: string;
  selected: boolean;
  disabled: boolean;
  revealState?: 'none' | 'correct' | 'incorrect';
  onClick: () => void;
};

export default function QuizOptionButton({
  label,
  text,
  selected,
  disabled,
  revealState = 'none',
  onClick,
}: QuizOptionButtonProps) {
  const revealStyles =
    revealState === 'correct'
      ? 'border-green-400 bg-green-500/20'
      : revealState === 'incorrect'
        ? 'border-red-400 bg-red-500/20'
        : '';

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`w-full rounded-xl border px-4 py-3 text-left transition-all ${
        revealState === 'none' ? 'border-white/20 bg-white/10 hover:border-blue-500/50 hover:bg-white/15' : revealStyles
      } ${selected ? 'border-blue-500 bg-blue-500/20' : ''} ${disabled ? 'cursor-not-allowed opacity-60' : ''}`}
    >
      <span className="font-semibold text-white/80">{label}) </span>
      <span className="text-white">{text}</span>
    </button>
  );
}
