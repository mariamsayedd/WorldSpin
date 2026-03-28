type SurpriseMeButtonProps = {
  disabled?: boolean;
  onClick: () => void;
};

export default function SurpriseMeButton({ disabled, onClick }: SurpriseMeButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="inline-flex w-full items-center justify-center rounded-xl border border-orange-400/40 bg-orange-500/15 px-3 py-2 text-sm font-semibold text-orange-200 transition-colors hover:bg-orange-500/25 disabled:cursor-not-allowed disabled:opacity-50"
    >
      Surprise Me
    </button>
  );
}
