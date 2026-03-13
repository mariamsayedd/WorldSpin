import type { CountryData } from '@/lib/data';

type CountryCardProps = {
  country: CountryData;
  onClose: () => void;
};

export default function CountryCard({ country, onClose }: CountryCardProps) {
  return (
    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl px-6 py-4 text-white shadow-xl min-w-[280px]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-white/50 mb-1">
            Selected Country
          </p>
          <p className="text-xl font-semibold">{country.name}</p>
          <p className="text-sm text-white/70">{country.capital}</p>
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
        </div>
      </div>
    </div>
  );
}