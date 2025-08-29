import { Link, useParams } from "react-router-dom";
import { useEffect, useMemo } from "react";
import {
  useGetCountryByCodeQuery,
  useGetBordersByCodesQuery,
} from "../api";
import FeedbackForm from "../../reviews/components/FeedbackForm";
import ReviewsSection from "../../reviews/components/ReviewsSection";
import ErrorAlert from "../../../common/ui/ErrorAlert";

const nf = new Intl.NumberFormat();

export default function CountryDetail() {
  const { code = "" } = useParams();

  // 'country' ya viene normalizado a un solo objeto (transformResponse en api.ts)
  const { data: country, isLoading, isError } = useGetCountryByCodeQuery(code);

  // Códigos alpha-3 separados por coma para vecinos
  const bordersCsv = useMemo(
    () => (country?.borders?.length ? country.borders.join(",") : ""),
    [country?.borders]
  );

  const { data: neighbors } = useGetBordersByCodesQuery(bordersCsv, {
    skip: !bordersCsv,
  });

  // Título de la pestaña
  useEffect(() => {
    if (!country?.name?.common) return;
    const prev = document.title;
    document.title = `${country.name.common} — World Explorer`;
    return () => {
      document.title = prev;
    };
  }, [country?.name?.common]);

  // Loading
  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl p-4">
        <div className="h-40 card animate-pulse" />
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="h-48 card animate-pulse" />
          <div className="h-48 card animate-pulse" />
        </div>
      </div>
    );
  }

  // Error
  if (isError || !country) {
  return (
    <div className="mx-auto max-w-5xl p-6">
     <div className="card">
       <p className="text-red-600">No se pudo cargar el país.</p>
       <Link to="/countries" className="btn btn-ghost mt-3 inline-block">← Volver</Link>
     </div>
     <ErrorAlert message="No se pudo cargar el país." onRetry={() => window.location.reload()} />
     <Link to="/countries" className="btn btn-ghost mt-3 inline-block">← Volver</Link>
    </div>
  );
}

  const langs = country.languages ? Object.values(country.languages) : [];
  const currencies = country.currencies
    ? Object.values(country.currencies).map(
        (c) => `${c.name}${c.symbol ? ` (${c.symbol})` : ""}`
      )
    : [];

  return (
    <div className="mx-auto max-w-5xl p-4">
      {/* Back */}
      <div className="flex items-center justify-between">
        <Link to="/countries" className="btn btn-ghost">
          ← Volver
        </Link>
      </div>

      {/* HERO */}
      <section className="mt-4 card flex items-center gap-4 md:gap-6">
        <img
          src={country.flags?.png || country.flags?.svg}
          alt={country.flags?.alt || `${country.name.common} flag`}
          className="h-28 w-44 rounded-xl object-cover ring-1 ring-slate-100"
        />
        <div className="min-w-0">
          <h1 className="title-gradient text-3xl font-extrabold">
            {country.name.common}
          </h1>
          <p className="mt-1 text-slate-600">
            {country.region} {country.subregion ? `· ${country.subregion}` : ""}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {langs.slice(0, 4).map((l) => (
              <span key={l} className="chip chip-outline">
                {l}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* INFO GRID */}
      <section className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="card">
          <h2 className="mb-2 text-lg font-semibold">Datos generales</h2>
          <dl className="space-y-1 text-sm">
            <Row label="Capital" value={country.capital?.[0] ?? "—"} />
            <Row
              label="Población"
              value={country.population ? nf.format(country.population) : "—"}
            />
            <Row
              label="Área (km²)"
              value={country.area ? nf.format(country.area) : "—"}
            />
            <Row
              label="Husos horarios"
              value={country.timezones?.join(", ") ?? "—"}
            />
            <Row
              label="Monedas"
              value={currencies.length ? currencies.join(", ") : "—"}
            />
            <Row
              label="Código"
              value={`${country.cca2}${country.cca3 ? ` / ${country.cca3}` : ""}`}
            />
          </dl>
        </div>

        <div className="card">
          <h2 className="mb-2 text-lg font-semibold">Países fronterizos</h2>
          {neighbors?.length ? (
            <div className="flex flex-wrap gap-2">
              {neighbors.map((n) => (
                <Link
                  key={n.cca3 || n.cca2}
                  to={`/countries/${n.cca2 || n.cca3}`}
                  className="chip"
                  title={n.name.common}
                >
                  {n.name.common}
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-600">—</p>
          )}
        </div>
      </section>

      {/* FORM: Crear reseña */}
      <section className="mt-6 card">
        <h2 className="mb-3 text-lg font-semibold">Comparte una reseña</h2>
        <FeedbackForm
          countryCode={country.cca2 || country.cca3 || ""}
          countryName={country.name.common}
        />
      </section>

      {/* LISTA / EDITAR / BORRAR reseñas */}
      <section className="mt-6">
        <ReviewsSection
          countryCode={country.cca2 || country.cca3 || ""}
          countryName={country.name.common}
        />
      </section>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-wrap gap-2">
      <dt className="min-w-28 text-slate-500">{label}:</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  );
}
