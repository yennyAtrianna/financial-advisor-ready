import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "./firebase";
import { doc, getDoc } from "firebase/firestore";

function AnalisisCompleto() {
  const [loading, setLoading] = useState(true);
  const [analisis, setAnalisis] = useState(null);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const cargarYGenerar = async () => {
      try {
        const uid = auth.currentUser?.uid;
        if (!uid) return navigate("/");

        const snap = await getDoc(doc(db, "usuarios", uid));
        if (!snap.exists()) return;

        const datos = snap.data();
        const totalDeudas = datos.deudas?.reduce((acc, d) => acc + parseFloat(d.monto || 0), 0);
        const tasas = datos.deudas?.map(d => parseFloat(d.tasa || 0));
        const tasaPromedio = tasas.length ? (tasas.reduce((a, b) => a + b, 0) / tasas.length).toFixed(1) : 0;

        const prompt = `
Eres un asesor financiero profesional en colombia para personas que no tienen mucho conocimiento sobre sus finanzas . Elabora un análisis financiero realista y personalizado basado en estos datos del usuario:

Ingreso mensual: $${datos.ingreso}
Total deudas: $${totalDeudas}
Tasa promedio de deuda: ${tasaPromedio}%

Deudas:
${datos.deudas.map(d => `- ${d.tipo}, monto: $${d.monto}, tasa: ${d.tasa}%, plazo: ${d.plazo} meses`).join("\n")}

Inversiones:
${datos.inversiones.map(i => `- ${i.tipo}, monto: $${i.valor}, descripcion: ${i.descripcion}`).join("\n")}

Genera un JSON con:
{
  resumen: {
    totalDeudas: "...",
    tasaPromedio: "...",
    tiempoEstimado: "..."
  },
  recomendaciones: [
    {
      titulo: "...",
      prioridad: "Alta | Media | Baja",
      descripcion: "...",
      plan: "...",
      beneficio: "..."
    },
    ...
  ],
  proyeccion: [
    { mes: "6 meses", deuda: "...", mensaje?: "..." },
    { mes: "12 meses", deuda: "..." },
    ...
  ],
  fuentes: ["Bancos Recomendados", "ETFs sugeridos", "Fuentes confiables"]
}
Elabora el análisis con instituciones financieras reales, ETFs reconocidos (como SPY, VTI, etc), CDTs de bancos conocidos, recomendaciones conservadoras si hay poco ingreso, y explica de forma clara. NO INCLUYAS texto explicativo fuera del JSON.`;

        const res = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.REACT_APP_OPENAI_API_KEY}`,
          },
          body: JSON.stringify({
            model: "gpt-4",
            messages: [{ role: "user", content: prompt }],
          }),
        });

        const data = await res.json();
        const texto = data.choices?.[0]?.message?.content;
        const parsed = JSON.parse(texto);
        setAnalisis(parsed);
      } catch (err) {
        console.error("❌ Error al generar análisis:", err);
        setError("No se pudo generar el análisis. Intenta nuevamente.");
      } finally {
        setLoading(false);
      }
    };

    cargarYGenerar();
  }, [navigate]);

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#f9fbfd] text-blue-700">
      <div className="animate-spin rounded-full h-10 w-10 border-t-4 border-blue-600 border-solid"></div>
      <p className="mt-4">Generando análisis personalizado...</p>
    </div>
  );

  if (error) return <div className="p-6 text-red-600">{error}</div>;

  return (
    <div className="min-h-screen bg-[#f9fbfd] p-4 sm:p-6 space-y-6">
      <button onClick={() => navigate("/dashboard")} className="text-blue-600 hover:underline">← Volver al Dashboard</button>

      {/* Resumen */}
      <details open className="bg-white p-4 rounded shadow border">
        <summary className="text-lg font-semibold text-[#002d5d] cursor-pointer"> Resumen del Análisis</summary>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center mt-4">
          <div className="bg-red-100 p-4 rounded">
            <p className="text-sm text-red-800">Total de deudas</p>
            <h3 className="text-xl font-bold text-red-600">{analisis.resumen.totalDeudas}</h3>
          </div>
          <div className="bg-yellow-100 p-4 rounded">
            <p className="text-sm text-yellow-800">Tasa promedio</p>
            <h3 className="text-xl font-bold text-yellow-600">{analisis.resumen.tasaPromedio}</h3>
          </div>
          <div className="bg-green-100 p-4 rounded">
            <p className="text-sm text-green-800">Plan recomendado</p>
            <h3 className="text-xl font-bold text-green-600">{analisis.resumen.tiempoEstimado}</h3>
          </div>
        </div>
      </details>

      {/* Recomendaciones */}
      <details open className="bg-white p-4 rounded shadow border">
        <summary className="text-lg font-semibold text-[#002d5d] cursor-pointer">Recomendaciones Personalizadas</summary>
        <div className="space-y-4 mt-4">
          {analisis.recomendaciones.map((r, idx) => (
            <div key={idx} className="p-4 bg-blue-50 rounded border">
              <div className="flex justify-between items-center mb-1">
                <h3 className="text-md font-semibold text-[#002d5d]">{r.titulo}</h3>
                <span className={`text-xs px-2 py-1 rounded ${r.prioridad === "Alta" ? "bg-red-200 text-red-700" : "bg-yellow-100 text-yellow-700"}`}>{r.prioridad}</span>
              </div>
              <p className="text-sm mb-1">{r.descripcion}</p>
              <p className="text-sm bg-white border rounded p-2 mb-1"><strong>Plan de Acción:</strong> {r.plan}</p>
              <p className="text-green-700 text-sm">{r.beneficio}</p>
            </div>
          ))}
        </div>
      </details>

      {/* Proyección */}
      <details open className="bg-white p-4 rounded shadow border">
        <summary className="text-lg font-semibold text-[#002d5d] cursor-pointer">📈 Proyección Financiera</summary>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center mt-4">
          {analisis.proyeccion.map((p, i) => (
            <div key={i} className="bg-green-50 p-3 rounded">
              <p className="text-sm text-gray-700">{p.mes}</p>
              <h4 className="text-xl font-bold text-green-700">{p.deuda}</h4>
              {p.mensaje && <p className="text-xs text-green-600">{p.mensaje}</p>}
            </div>
          ))}
        </div>
      </details>

      {/* Fuentes */}
      <details open className="bg-white p-4 rounded shadow border">
        <summary className="text-lg font-semibold text-[#002d5d] cursor-pointer">🔎 Fuentes de Información</summary>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm mt-4">
          {analisis.fuentes.map((f, i) => (
            <div key={i} className="bg-gray-100 p-2 rounded text-center">{f}</div>
          ))}
        </div>
        <p className="text-xs text-gray-500 mt-4">
          Las recomendaciones son simuladas y no constituyen asesoría financiera formal. Consulta con un experto.
        </p>
      </details>
    </div>
  );
}

export default AnalisisCompleto;
