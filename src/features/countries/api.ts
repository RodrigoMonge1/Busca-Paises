import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { Country } from "./types";

const FIELDS_LIST =
  "name,cca2,flags,region,subregion,capital,population,languages";

const FIELDS_DETAIL =
  "name,cca2,cca3,flags,region,subregion,capital,population,languages,borders,currencies,area,timezones";

export const countriesApi = createApi({
  reducerPath: "countriesApi",
  baseQuery: fetchBaseQuery({ baseUrl: "https://restcountries.com/v3.1/" }),
  endpoints: (b) => ({
    // LISTA
    getCountries: b.query<Country[], { q?: string }>({
      query: ({ q }) =>
        q && q.trim().length > 0
          ? `name/${encodeURIComponent(q)}?fields=${FIELDS_LIST}`
          : `all?fields=${FIELDS_LIST}`,
    }),

    // DETALLE DE SOLO UN PAÍS
    getCountryByCode: b.query<Country, string>({
      query: (code) =>
        `alpha/${encodeURIComponent(code)}?fields=${FIELDS_DETAIL}`,
      transformResponse: (resp: Country | Country[]) =>
        Array.isArray(resp) ? resp[0] : resp,
    }),

    // VECINOS DEL PAÍS 
    getBordersByCodes: b.query<Country[], string>({
      query: (codesCsv) =>
        `alpha?codes=${encodeURIComponent(
          codesCsv
        )}&fields=name,cca2,cca3,flags,region`,
    }),
  }),
});

export const {
  useGetCountriesQuery,
  useGetCountryByCodeQuery,
  useGetBordersByCodesQuery,
} = countriesApi;