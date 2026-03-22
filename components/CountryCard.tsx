import type { CountryData } from '@/lib/data';

type CountryCardProps = {
  country: CountryData;
  onClose: () => void;
  onMarkVisited: (code: string) => void;
  isVisited: boolean;
};

export default function CountryCard({
  country,
  onClose,
  onMarkVisited,
  isVisited,
}: CountryCardProps) {

  return (
    <div className="absolute bottom-6 left-1/2 z-20 min-w-[320px] max-w-[440px] -translate-x-1/2 rounded-2xl border border-white/20 bg-white/10 px-6 py-4 text-white shadow-xl backdrop-blur-md">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-white/50 mb-1">
            Selected Country
          </p>
          <p className="text-xl font-semibold">{country.name}</p>
          <p className="text-sm text-white/70">Capital city: {country.capital}</p>
        </div>

        <button
          onClick={onClose}
          className="text-white/50 hover:text-white text-2xl leading-none transition-colors"
          aria-label="Close"
        >
          ×
        </button>
      </div>

      <div className="mt-4 flex items-center gap-3">
        {country.flag && (
          <img
            src={country.flag}
            alt={`${country.name} flag`}
            className="w-12 h-8 object-cover rounded"
          />
        )}

        <div className="text-sm text-white/80">
          <p><span className="text-white/50">Region:</span> {country.region}</p>
          <p><span className="text-white/50">Subregion:</span> {country.subregion}</p>
          <p><span className="text-white/50">Country code:</span> {country.code}</p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 rounded-lg border border-white/10 bg-white/5 p-3 text-xs text-white/80">
        <div>
          <p className="text-white/50">Population</p>
          <p className="font-medium text-white">{country.population.toLocaleString()}</p>
        </div>
      </div>

      <div className="mt-4 border-t border-white/10 pt-4">
        {!isVisited ? (
          <button
            onClick={() => onMarkVisited(country.code)}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/10 px-4 py-3 font-medium transition-all hover:scale-[1.02] hover:bg-white/20 active:scale-[0.98]"
          >
            <span>✓</span>
            <span>Mark as Visited</span>
          </button>
        ) : (
          <div className="flex w-full items-center justify-center gap-2 rounded-lg border border-green-500/30 bg-green-500/20 px-4 py-3 text-center font-medium">
            <span className="text-green-400">✓</span>
            <span className="text-green-400">Visited!</span>
          </div>
        )}
      </div>
    </div>
  );
}