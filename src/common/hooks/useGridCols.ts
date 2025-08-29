import { useEffect, useState } from "react";

/**
 * Devuelve el # de columnas activas del grid según tus breakpoints Tailwind:
 *  - base: 1 col
 *  - md (≥768px): 2 cols
 *  - lg (≥1024px): 3 cols
 */
export function useGridCols() {
  const [cols, setCols] = useState(1);

  useEffect(() => {
    const mqMd = window.matchMedia("(min-width: 768px)");
    const mqLg = window.matchMedia("(min-width: 1024px)");

    const recalc = () => {
      setCols(mqLg.matches ? 3 : mqMd.matches ? 2 : 1);
    };

    recalc();
    mqMd.addEventListener("change", recalc);
    mqLg.addEventListener("change", recalc);
    return () => {
      mqMd.removeEventListener("change", recalc);
      mqLg.removeEventListener("change", recalc);
    };
  }, []);

  return cols;
}
