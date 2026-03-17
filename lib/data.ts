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

/*
 A Promise in JavaScript is an object that represents a value that will be available later. So instead of returning the value immediately, the function returns a Promise of that value.
 can be pending, fulfilled, rejected. In this case, fetchCountries returns a Promise that will eventually resolve to an array of CountryData objects once the data is fetched and processed.
 The function is marked as async, which means it will return a Promise automatically. Inside the function, we use await to wait for the fetch call to complete and for the response to be converted to JSON. If any of these operations fail, the function will throw an error, which will cause the returned Promise to be rejected.

 */