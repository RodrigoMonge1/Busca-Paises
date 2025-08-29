export type Country = {
  cca2: string;
  cca3?: string;
  name: { common: string; official: string };
  flags: { png?: string; svg?: string; alt?: string };
  region?: string;
  subregion?: string;
  capital?: string[];
  population?: number;
  languages?: Record<string, string>;
  borders?: string[]; // alpha-3
  currencies?: Record<string, { name: string; symbol?: string }>;
  area?: number;
  timezones?: string[];
};