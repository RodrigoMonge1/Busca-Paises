import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useGetCountriesQuery } from "../api";
import type { Country } from "../types";
import { useDebounce } from "../../../common/hooks/useDebounce";
import { useGridCols } from "../../../common/hooks/useGridCols";
import ErrorAlert from "../../../common/ui/ErrorAlert";

const nf = new Intl.NumberFormat();

export default function CountriesList() {
  // búsqueda
  const [q, setQ] = useState("");
  const debouncedQ = useDebounce(q, 350);

  // columnas activas del grid (1 / 2 / 3 según breakpoint)
  const cols = useGridCols();
  const rows = 4;
  const perPage = cols * rows;

  // datos
  const { data, isLoading, isError, refetch } = useGetCountriesQuery(
  { q: debouncedQ || undefined },
);

  // Ordenar alfabéticamente sin mutar la caché de RTK
  const sorted: Country[] = useMemo(() => {
    if (!data) return [];
    return [...data].sort((a, b) =>
      (a.name?.common || "").localeCompare(b.name?.common || "", "es", {
        sensitivity: "base",
      }),
    );
  }, [data]);

  // paginación
  const [page, setPage] = useState(1);
  useEffect(() => {
    setPage(1);
  }, [debouncedQ, cols]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / perPage));
  const start = (page - 1) * perPage;
  const pageItems = sorted.slice(start, start + perPage);

  // estados
  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl p-4">
        <Header q={q} setQ={setQ} />
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: perPage || 9 }).map((_, i) => (
            <div key={i} className="h-48 animate-pulse rounded-2xl bg-slate-100" />
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
  return (
    <div className="mx-auto max-w-6xl p-4">
      <Header q={q} setQ={setQ} />
     <div className="mt-4 card">
       <p className="text-red-600">No se pudo cargar la lista de países.</p>
     </div>
     <div className="mt-4">
       <ErrorAlert
         message="No se pudo cargar la lista de países."
         onRetry={() => refetch()}
       />
+     </div>
    </div>
  );
}

  return (
    <div className="mx-auto max-w-6xl p-4">
      <Header q={q} setQ={setQ} />

      {/* GRID */}
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {pageItems.map((c) => (
          <CountryCard key={c.cca2 || c.cca3} c={c} />
        ))}
      </div>

      {/* VACÍO */}
      {!pageItems.length && (
        <div className="mt-6 card">
          <p className="text-sm text-slate-600">No hay resultados para “{q}”.</p>
        </div>
      )}

      {/* PAGINACIÓN */}
      {sorted.length > 0 && (
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            className="btn btn-ghost"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            ← Anterior
          </button>

          <span className="select-none rounded-xl border border-slate-200 px-3 py-1 text-sm">
            Página {page} de {totalPages}
          </span>

          <button
            className="btn btn-primary"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages}
          >
            Siguiente →
          </button>
        </div>
      )}
    </div>
  );
}

function Header({ q, setQ }: { q: string; setQ: (v: string) => void }) {
  return (
    <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="title-gradient text-3xl font-extrabold">Busca Paises</h1>
        <p className="text-sm text-slate-600">Explora países, regiones y lenguas.</p>
      </div>
      <input
        className="input w-full sm:w-96"
        placeholder="Busca por país (ej. Peru, United, Bra...)"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
    </div>
  );
}

function CountryCard({ c }: { c: Country }) {
  const to = `/countries/${c.cca2 || c.cca3 || ""}`;
  const langs = c.languages ? Object.values(c.languages) : [];

  return (
    <Link to={to} className="card block transition hover:shadow-md">
      <div className="flex gap-4">
        <img
          src={c.flags?.png || c.flags?.svg}
          alt={c.flags?.alt || `${c.name.common} flag`}
          className="h-24 w-36 rounded-xl object-cover ring-1 ring-slate-100"
        />
        <div className="min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="truncate text-lg font-semibold">{c.name.common}</h3>
            <span className="chip-soft">{c.region || "—"}</span>
          </div>

          <dl className="mt-1 text-sm text-slate-700">
            <Row label="Capital" value={c.capital?.[0] ?? "—"} />
            <Row
              label="Población"
              value={c.population ? nf.format(c.population) : "—"}
            />
          </dl>

          <div className="mt-2 flex flex-wrap gap-2">
            {c.subregion && <span className="chip-outline">{c.subregion}</span>}
            {langs.slice(0, 2).map((l) => (
              <span key={l} className="chip">
                {l}
              </span>
            ))}
          </div>
        </div>
      </div>
    </Link>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-2">
      <dt className="min-w-16 text-slate-500">{label}:</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  );
}
