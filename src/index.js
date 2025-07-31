// index.js
import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import App from "./App";
import Dashboard from "./Dashboard";
import Signup from "./SignUp";
import DatosFinancieros from "./DatosFinancieros"; // 👈 Asegúrate de importar esto correctamente
import AnalisisCompleto from "./AnalisisCompleto";


const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<App />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/dashboard" element={<Dashboard />} /> {/* ✅ Esta es la ruta final */}
     <Route path="/datos-financieros" element={<DatosFinancieros />} /> {/* ✅ Nombre consistente */}
     <Route path="/analisis" element={<AnalisisCompleto />} />
    
    </Routes>
  </BrowserRouter>
);
