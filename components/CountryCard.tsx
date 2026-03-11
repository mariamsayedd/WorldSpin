type CountryCardProps = {
  countryName: string;
  onClose: () => void;
};

export default function CountryCard({ countryName, onClose }: CountryCardProps) {
  return (
    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl px-6 py-4 text-white shadow-xl flex items-center gap-4 min-w-[220px]">
      <div className="flex-1">
        <p className="text-xs uppercase tracking-widest text-white/50 mb-1">
          Selected Country
        </p>
        <p className="text-xl font-semibold">{countryName}</p>
      </div>

      <button
        onClick={onClose}
        className="text-white/50 hover:text-white text-2xl leading-none transition-colors"
        aria-label="Close"
      >
        ×
      </button>
    </div>
  );
}