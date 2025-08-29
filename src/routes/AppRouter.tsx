import { Routes, Route, Navigate } from "react-router-dom";
import CountriesList from "../features/countries/pages/CountriesList";
import CountryDetail from "../features/countries/pages/CountryDetail";

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/countries" />} />
      <Route path="/countries" element={<CountriesList />} />
      <Route path="/countries/:code" element={<CountryDetail />} />
      <Route path="*" element={<div className="p-6">404 - Página no encontrada</div>} />
    </Routes>
  );
}