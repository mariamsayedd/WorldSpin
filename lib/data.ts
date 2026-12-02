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

type CountryRecord = {
  cca3: string;
  name: { common: string };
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

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === 'string';
}

function isNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isCountryRecord(value: unknown): value is CountryRecord {
  if (!isObject(value)) return false;

  const { cca3, name, capital, region, subregion, flags, population, area, latlng } = value;

  return (
    isString(cca3) && /^[A-Z]{3}$/.test(cca3) &&
    isObject(name) && isString(name.common) && name.common.trim().length > 0 &&
    (capital === undefined || (Array.isArray(capital) && capital.every(isString))) &&
    (region === undefined || isString(region)) &&
    (subregion === undefined || isString(subregion)) &&
    (flags === undefined || (
      isObject(flags) &&
      (flags.svg === undefined || isString(flags.svg)) &&
      (flags.png === undefined || isString(flags.png))
    )) &&
    (population === undefined || (isNumber(population) && population >= 0)) &&
    (area === undefined || (isNumber(area) && area >= 0)) &&
    (latlng === undefined || (Array.isArray(latlng) && latlng.every(isNumber)))
  );
}

export async function fetchCountries(): Promise<CountryData[]> {
  let response: Response;
  try {
    response = await fetch('/countries.json');
  } catch (cause) {
    throw new Error('Unable to fetch the local country data (/countries.json).', { cause });
  }

  if (response.status === 404) {
    throw new Error('The local country data file (/countries.json) is missing.');
  }
  if (!response.ok) {
    throw new Error(`Unable to load local country data (/countries.json, HTTP ${response.status}).`);
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch (cause) {
    throw new Error('Invalid local country data (/countries.json): expected valid JSON.', { cause });
  }

  if (!Array.isArray(data) || data.length === 0 || !data.every(isCountryRecord)) {
    throw new Error('Invalid local country data (/countries.json): expected a non-empty list of country records.');
  }
  if (new Set(data.map((country) => country.cca3)).size !== data.length) {
    throw new Error('Invalid local country data (/countries.json): duplicate country codes.');
  }

  return data.map((country) => ({
    code: country.cca3,
    name: country.name.common,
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
