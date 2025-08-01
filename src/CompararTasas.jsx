import React, { useState } from "react";
import { ChevronLeft, Star } from "lucide-react";

const tasasData = {
  Colombia: {
    prestamos: [
      { nombre: "Banco Pichincha", tasa: "16.38 % E.A.", requisitos: "Ingresos comprobables" },
      { nombre: "FNA", tasa: "16.76 % E.A.", requisitos: "Empleado formal" },
      { nombre: "Davivienda", tasa: "17.5 % E.A.", requisitos: "Buen historial crediticio" },
      { nombre: "Bancolombia", tasa: "18.0 % E.A.", requisitos: "Ingresos mínimos" },
    ],
    tarjetas: [
      { nombre: "Banco Popular (TC)", tasa: "24.76 % E.A.", cashback: "2 %" },
      { nombre: "Banco XYZ Clásica", tasa: "32.0 %", cashback: "1.5 %" },
      { nombre: "Banco Express", tasa: "35.5 %", cashback: "1 %" },
      { nombre: "Banco Regional", tasa: "38.2 %", cashback: "0.5 %" },
    ],
    ahorros: [
      { nombre: "Banco Ahorro+", tasa: "6.2 % E.A.", detalle: "Sin comisiones" },
      { nombre: "Banco Tradicional", tasa: "5.8 % E.A.", detalle: "Red nacional" },
      { nombre: "Banco Online", tasa: "5.5 % E.A.", detalle: "Digital 24/7" },
      { nombre: "Banco Regional", tasa: "4.9 % E.A.", detalle: "Asesoría presencial" },
    ],
    inversiones: [
      { nombre: "ETF S&P 500 (SPY)", rendimiento: "8‑10 % anual", riesgo: "Medio" },
      { nombre: "Fondo Mixto", rendimiento: "6‑8 % anual", riesgo: "Bajo" },
      { nombre: "Bonos gubernamentales", rendimiento: "4‑5 % anual", riesgo: "Muy bajo" },
      { nombre: "FIBRAS", rendimiento: "7‑9 % anual", riesgo: "Medio" },
    ],
    acciones: [
      { nombre: "Ecopetrol", sector: "Energía", rendimiento: "4‑6 % dividendos" },
      { nombre: "Bancolombia Acción", sector: "Finanzas", rendimiento: "3‑5 %" },
      { nombre: "Grupo Nutresa", sector: "Consumo", rendimiento: "2‑4 %" },
      { nombre: "Cemex Latam", sector: "Industria", rendimiento: "1‑3 %" },
    ],
  },
  USA: {
    prestamos: [
      { nombre: "Promedio bancario", tasa: "12.6 % APR", requisitos: "Buen crédito" },
      { nombre: "SoFi", tasa: "6.5 % APR", requisitos: "Excelente crédito" },
      { nombre: "Marcus by Goldman", tasa: "8‑10 % APR", requisitos: "Ingreso comprobable" },
      { nombre: "LightStream", tasa: "7‑9 % APR", requisitos: "Préstamos grandes" },
    ],
    tarjetas: [
      { nombre: "Visa Signature", tasa: "19‑22 % APR", anualidad: "$95", cashback: "1‑2 %" },
      { nombre: "Mastercard Platinum", tasa: "18‑21 %", anualidad: "$99", cashback: "1.5 %" },
      { nombre: "Discover it", tasa: "16‑20 %", anualidad: "$0", cashback: "5 % rotativo" },
      { nombre: "Chase Freedom", tasa: "18‑22 %", anualidad: "$0", cashback: "1 ‑1.5 %" },
    ],
    ahorros: [
      { nombre: "Ally Bank (HYSA)", tasa: "4.0 % APY", detalle: "Sin mínimo" },
      { nombre: "Marcus Savings", tasa: "3.9 % APY", detalle: "Sin comisiones" },
      { nombre: "Capital One 360", tasa: "3.8 % APY", detalle: "Digital 24/7" },
      { nombre: "Synchrony Bank", tasa: "4.1 % APY", detalle: "Sin mínimo" },
    ],
    inversiones: [
      { nombre: "ETF VTI", rendimiento: "8‑10 %", riesgo: "Medio" },
      { nombre: "ETF QQQ", rendimiento: "9‑11 %", riesgo: "Alto" },
      { nombre: "Fondos indexados Vanguard", rendimiento: "7‑9 %", riesgo: "Medio" },
      { nombre: "Bonos del Tesoro USA", rendimiento: "3 % anual", riesgo: "Muy bajo" },
    ],
    acciones: [
      { nombre: "Apple (AAPL)", sector: "Tecnología", rendimiento: "0.5‑1 % dividendos" },
      { nombre: "Microsoft (MSFT)", sector: "Tecnología", rendimiento: "0.8‑1 %" },
      { nombre: "Coca‑Cola (KO)", sector: "Consumo", rendimiento: "3 %" },
      { nombre: "Johnson & Johnson (JNJ)", sector: "Salud", rendimiento: "2.5 %" },
    ],
  },
  China: {
    prestamos: [
      { nombre: "Banco Industrial (LPR)", tasa: "≈3.1 %", requisitos: "Según perfil" },
      { nombre: "ABC Bank consumo", tasa: "≈3.3 %", requisitos: "Credencial local" },
      { nombre: "Banco de construcción", tasa: "≈3.2 %", requisitos: "Residencia China" },
      { nombre: "Banco Comercial", tasa: "≈3.5 %", requisitos: "Evaluación local" },
    ],
    tarjetas: [
      { nombre: "UnionPay estándar", tasa: "≈3.5 %", anualidad: "Variable", cashback: "Puntos" },
      { nombre: "Tarjeta de Consumo China", tasa: "≈4 %", cashback: "No común" },
      { nombre: "Tarjeta Preferente", tasa: "≈3.0 %", cashback: "1 %" },
      { nombre: "Visa China", tasa: "≈3.2 %", cashback: "0.5 %" },
    ],
    ahorros: [
      { nombre: "Cuenta ahorro China", tasa: "≈1 % E.A.", detalle: "Depósito RMB" },
      { nombre: "CDT Banco Estatal", tasa: "≈1.2 % E.A.", detalle: "Plazo 1 año" },
      { nombre: "Cuenta digital China", tasa: "≈0.8 %", detalle: "Digital sin mínimo" },
      { nombre: "Depósito Banco Popular", tasa: "≈1.1 %", detalle: "60‑90 días" },
    ],
    inversiones: [
      { nombre: "Bonos gubernamentales China", rendimiento: "≈3 %", riesgo: "Muy bajo" },
      { nombre: "ETF CSI 300", rendimiento: "≈5 %", riesgo: "Alto" },
      { nombre: "Fondo mixto estatal", rendimiento: "≈4 %", riesgo: "Medio" },
      { nombre: "Acciones Tencent‑Huawei", rendimiento: "≈2‑3 %", riesgo: "Alto" },
    ],
    acciones: [
      { nombre: "Tencent Holdings", sector: "Tecnología", rendimiento: "≈1 % dividendos" },
      { nombre: "Alibaba (BABA)", sector: "E‑commerce", rendimiento: "≈2 %" },
      { nombre: "ICBC", sector: "Banca", rendimiento: "≈3 %" },
      { nombre: "China Mobile", sector: "Telecom.", rendimiento: "≈2.5 %" },
    ],
  },
};

export default function CompararTasas() {
  const [pais, setPais] = useState("Colombia");
  const datos = tasasData[pais];

  return (
    <div className="min-h-screen bg-[#f9fbfd] px-4 py-6 sm:px-10">
      <div className="flex justify-between items-center mb-6">
        <button
          onClick={() => window.history.back()}
          className="flex items-center text-[#002d5d] hover:underline text-sm"
        >
          <ChevronLeft className="w-4 h-4 mr-1" /> Volver
        </button>
        <select
          value={pais}
          onChange={(e) => setPais(e.target.value)}
          className="border px-3 py-1 rounded text-sm"
        >
          {Object.keys(tasasData).map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
      </div>

      <h2 className="text-2xl font-bold text-[#002d5d] mb-4">
        Comparación de Tasas
      </h2>
      <p className="text-sm text-gray-500 mb-6">Compara las mejores opciones del mercado financiero</p>

      {[
        { key: "prestamos", titulo: "Préstamos Personales" },
        { key: "tarjetas", titulo: "Tarjetas de Crédito" },
        { key: "ahorros", titulo: "Cuentas de Ahorro" },
        { key: "inversiones", titulo: "Opciones de Inversión" },
        { key: "acciones", titulo: "Acciones" },
      ].map(({ key, titulo }) => (
        <div key={key} className="mb-8">
          <h3 className="text-[#002d5d] font-semibold text-lg mb-2">{titulo}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {datos[key]?.map((item, i) => (
              <div key={i} className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                <p className="font-semibold text-[#002d5d] mb-1">{item.nombre || item.banco}</p>
                <p className="text-lg font-bold text-[#002d5d]">
                  {item.tasa || item.rendimiento || "-"}
                </p>
                {item.requisitos && (
                  <p className="text-sm text-gray-500 mt-1">Requisitos: {item.requisitos}</p>
                )}
                {item.cashback && (
                  <p className="text-sm text-gray-500">Cashback: {item.cashback}</p>
                )}
                {item.detalle && (
                  <p className="text-sm text-gray-500">{item.detalle}</p>
                )}
                {item.riesgo && (
                  <p className="text-xs text-gray-400 mt-1">Riesgo: {item.riesgo}</p>
                )}
                {item.sector && (
                  <p className="text-xs text-gray-400 mt-1">Sector: {item.sector}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}

      <p className="text-xs text-gray-400 mt-10">
        Última actualización: 31 de julio de 2025. Las tasas pueden variar según el perfil del solicitante. Consulta directamente con la entidad financiera.
      </p>
    </div>
  );
}
