import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "./firebase";
import { signOut } from "firebase/auth";
import { doc, getDoc, deleteDoc } from "firebase/firestore";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer
} from "recharts";

function Dashboard() {
  const [usuario, setUsuario] = useState({ nombre: "Yenny", nivel: "Principiante" });
  const [datos, setDatos] = useState({ ingreso: 0, deudas: [], inversiones: [] });
  const [recomendacion, setRecomendacion] = useState("Presiona el botón para generar una recomendación.");
  const [cargando, setCargando] = useState(false);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [borrando, setBorrando] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const cargarDatos = async () => {
      const uid = auth.currentUser?.uid;
      if (!uid) return;
      const docRef = doc(db, "usuarios", uid);
      const snap = await getDoc(docRef);
      if (snap.exists()) setDatos(snap.data());
    };
    cargarDatos();
  }, []);

  const totalDeudas = datos.deudas?.reduce((acc, d) => acc + parseInt(d.monto || 0), 0);
  const totalInversiones = datos.inversiones?.reduce((acc, i) => acc + parseInt(i.valor || 0), 0);
  const patrimonioNeto = totalInversiones - totalDeudas;

  const cerrarSesion = async () => {
    await signOut(auth);
    navigate("/");
  };

  const generarRecomendacion = async () => {
    setCargando(true);
    try {
      const prompt = `
Tengo el siguiente perfil financiero:

- Ingreso mensual: $${datos.ingreso}
- Deudas: ${JSON.stringify(datos.deudas)}
- Inversiones: ${JSON.stringify(datos.inversiones)}

Dame recomendaciones claras y realistas para mejorar mis finanzas personales.
Ordénalas por prioridad y explícamelas brevemente.
`;

      const respuesta = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.REACT_APP_OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: "gpt-3.5-turbo",
          messages: [{ role: "user", content: prompt }],
        }),
      });

      const data = await respuesta.json();
      const texto = data.choices?.[0]?.message?.content;
      setRecomendacion(texto || "No se pudo generar una recomendación.");
    } catch (err) {
      console.error("Error al generar recomendación:", err);
      setRecomendacion("Error al obtener recomendación.");
    } finally {
      setCargando(false);
    }
  };

  const confirmarRegenerar = async () => {
    setBorrando(true);
    const uid = auth.currentUser?.uid;
    if (!uid) return alert("Usuario no identificado");

    try {
      await deleteDoc(doc(db, "usuarios", uid, "analisis", "resultado"));
      setMostrarModal(false);
      navigate("/analisis");
    } catch (err) {
      alert("❌ Error al eliminar el análisis.");
      console.error(err);
    } finally {
      setBorrando(false);
    }
  };

  const dataGrafica = [
    { mes: "Ene", Deudas: totalDeudas * 0.8, Inversiones: totalInversiones * 0.7 },
    { mes: "Feb", Deudas: totalDeudas * 0.9, Inversiones: totalInversiones * 0.75 },
    { mes: "Mar", Deudas: totalDeudas * 1.0, Inversiones: totalInversiones * 0.8 },
    { mes: "Abr", Deudas: totalDeudas, Inversiones: totalInversiones },
  ];

  return (
    <div className="min-h-screen p-6 bg-[#f9fbfd]">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-xl font-bold text-[#002d5d]">Bienvenida, {usuario.nombre}</h1>
          <p className="text-sm text-gray-500">Nivel: {usuario.nivel} - Te ayudaremos paso a paso</p>
        </div>
        <div className="flex gap-2">
          <button onClick={cerrarSesion} className="border px-3 py-1 rounded hover:bg-gray-100">Cerrar Sesión</button>
          <button onClick={() => navigate("/datos-financieros")} className="border px-3 py-1 rounded hover:bg-gray-100">Actualizar Datos</button>
          <button onClick={generarRecomendacion} className="bg-[#002d5d] text-white px-3 py-1 rounded">
            {cargando ? "Generando..." : "Ver Recomendaciones"}
          </button>
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-4 rounded shadow border">
          <p className="text-sm text-gray-500">Total Deudas</p>
          <h2 className="text-red-600 font-bold text-xl">${totalDeudas.toLocaleString()}</h2>
          <p className="text-xs text-red-400">-5% desde el mes pasado</p>
        </div>
        <div className="bg-white p-4 rounded shadow border">
          <p className="text-sm text-gray-500">Inversiones</p>
          <h2 className="text-green-600 font-bold text-xl">${totalInversiones.toLocaleString()}</h2>
          <p className="text-xs text-green-500">+12% desde el mes pasado</p>
        </div>
        <div className="bg-white p-4 rounded shadow border">
          <p className="text-sm text-gray-500">Patrimonio Neto</p>
          <h2 className="font-bold text-xl">${patrimonioNeto.toLocaleString()}</h2>
          <p className="text-xs text-gray-400">Mejorando gradualmente</p>
        </div>
      </div>

      <div className="bg-blue-100 border-l-4 border-blue-500 p-4 rounded mb-6">
        <h3 className="font-semibold text-[#002d5d] mb-1">Recomendación semanal</h3>
        <p className="text-sm whitespace-pre-wrap mb-3">{recomendacion}</p>
        <div className="flex gap-2">
          <button
            onClick={() => navigate("/analisis")}
            className="bg-[#002d5d] text-white px-4 py-2 text-sm rounded hover:bg-[#001a40]"
          >
            Ver Análisis Completo
          </button>
          <button
            onClick={() => setMostrarModal(true)}
            className="text-sm px-4 py-2 border border-gray-300 rounded hover:bg-gray-100"
          >
            Regenerar análisis
          </button>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="bg-white rounded shadow p-4 border">
          <h3 className="font-semibold mb-2">Evolución Financiera</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={dataGrafica}>
              <XAxis dataKey="mes" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="Deudas" stroke="#ef4444" strokeWidth={2} />
              <Line type="monotone" dataKey="Inversiones" stroke="#22c55e" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white rounded shadow p-4 border">
          <h3 className="font-semibold mb-2">Acciones Rápidas</h3>
          <ul className="space-y-2">
            <li><button onClick={() => navigate("/datos-financieros")} className="w-full border px-3 py-1 rounded hover:bg-gray-100">Actualizar mis datos financieros</button></li>
            <li><button onClick={generarRecomendacion} className="w-full border px-3 py-1 rounded hover:bg-gray-100">Obtener nueva recomendación</button></li>
            <li><button onClick={() => navigate("/comparar-tasas")} className="w-full border px-3 py-1 rounded hover:bg-gray-100">Comparar tasas del mercado</button></li>
          </ul>
          {totalDeudas > 0 && (
            <div className="mt-4 text-sm text-orange-700 bg-orange-100 p-2 rounded">
              Tu tarjeta de crédito tiene una tasa del 35%. Considera consolidar esta deuda.
            </div>
          )}
        </div>
      </div>

      {mostrarModal && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow-lg w-80 text-center">
            <h2 className="text-lg font-semibold text-[#002d5d] mb-4">¿Regenerar análisis?</h2>
            <p className="text-sm text-gray-600 mb-6">
              Esto eliminará el análisis actual y generará uno nuevo. ¿Deseas continuar?
            </p>
            <div className="flex justify-center gap-4">
              <button
                onClick={() => setMostrarModal(false)}
                className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300 text-sm"
                disabled={borrando}
              >
                Cancelar
              </button>
              <button
                onClick={confirmarRegenerar}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 text-sm"
                disabled={borrando}
              >
                {borrando ? "Eliminando..." : "Sí, regenerar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
