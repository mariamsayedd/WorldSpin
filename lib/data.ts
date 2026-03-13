export type CountryData = {
  code: string;
  name: string;
  capital: string;
  region: string;
  subregion: string;
  flag: string;
  population: number;
  area: number;
  latlng: [number, number];
};

type RestCountry = {
  cca3?: string;
  name?: {
    common?: string;
  };
  capital?: string[];
  region?: string;
  subregion?: string;
  flags?: {
    svg?: string;
    png?: string;
  };
  population?: number;
  area?: number;
  latlng?: number[];
};

export async function fetchCountries(): Promise<CountryData[]> {
  const res = await fetch(
    'https://restcountries.com/v3.1/all?fields=cca3,name,capital,region,subregion,flags,population,area,latlng'
  );

  if (!res.ok) {
    throw new Error('Failed to fetch countries');
  }

  const data: RestCountry[] = await res.json();

  return data.map((country) => ({
    code: country.cca3 ?? '',
    name: country.name?.common ?? 'Unknown',
    capital: country.capital?.[0] ?? 'N/A',
    region: country.region ?? 'N/A',
    subregion: country.subregion ?? 'N/A',
    flag: country.flags?.svg ?? country.flags?.png ?? '',
    population: country.population ?? 0,
    area: country.area ?? 0,
    latlng:
      country.latlng && country.latlng.length >= 2
        ? [country.latlng[0], country.latlng[1]]
        : [0, 0],
  }));
}