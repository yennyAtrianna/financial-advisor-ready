// index.js
import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import App from "./App";
import Dashboard from "./Dashboard";
import Signup from "./SignUp";
import DatosFinancieros from "./DatosFinancieros";
import AnalisisCompleto from "./AnalisisCompleto";
import CompararTasas from "./CompararTasas"; // ✅ nombre correcto que coincide con el archivo y export
 // 👈 asegúrate que exista el archivo y sea default export ✅ NUEVO: importamos el componente de tasas

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<App />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/datos-financieros" element={<DatosFinancieros />} />
      <Route path="/analisis" element={<AnalisisCompleto />} />
      <Route path="/comparar-tasas" element={<CompararTasas />} />

    </Routes>
  </BrowserRouter>
);
