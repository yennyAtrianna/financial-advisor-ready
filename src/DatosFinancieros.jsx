import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "./firebase";
import { doc, setDoc } from "firebase/firestore";

function DatosFinancieros() {
  const [ingreso, setIngreso] = useState(0);
  const [moneda, setMoneda] = useState("USD");
  const [deudas, setDeudas] = useState([
    { tipo: "Tarjeta de crédito", monto: "", tasa: "", plazo: "", editando: true },
  ]);
  const [inversiones, setInversiones] = useState([
    { tipo: "Fondo de Inversión", descripcion: "", valor: "", editando: true },
  ]);
  const navigate = useNavigate();

  // ✅ Corrección: usar onAuthStateChanged para esperar usuario
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (!user) {
        alert("No has iniciado sesión. Te llevamos al login.");
        navigate("/");
      }
    });
    return () => unsubscribe();
  }, [navigate]);

  const formatNumber = (value) => new Intl.NumberFormat("es-CO").format(value.replace(/\D/g, ""));
  const parseNumber = (formatted) => formatted.replace(/\D/g, "");

  const sugerenciasPorTipo = {
    "CDT": ["Banco de Bogotá", "Bancolombia CDT Plus", "Davivienda CDT"],
    "Fondo de Inversión": ["Fondo ABC", "Fondo Estable", "Fondo de Retiro"],
    "Acciones": ["Apple", "Microsoft", "Tesla", "Amazon", "Google"]
  };

  const handleAddDeuda = () => setDeudas([...deudas, { tipo: "", monto: "", tasa: "", plazo: "", editando: true }]);
  const handleAddInversion = () => setInversiones([...inversiones, { tipo: "", descripcion: "", valor: "", editando: true }]);

  const handleDeudaChange = (i, field, value) => {
    const nuevas = [...deudas];
    nuevas[i][field] = ["monto", "tasa", "plazo"].includes(field) ? parseNumber(value) : value;
    setDeudas(nuevas);
  };

  const handleInversionChange = (i, field, value) => {
    const nuevas = [...inversiones];
    nuevas[i][field] = field === "valor" ? parseNumber(value) : value;
    setInversiones(nuevas);
  };

  const toggleEditDeuda = (i) => {
    const nuevas = [...deudas];
    nuevas[i].editando = !nuevas[i].editando;
    setDeudas(nuevas);
  };

  const toggleEditInversion = (i) => {
    const nuevas = [...inversiones];
    nuevas[i].editando = !nuevas[i].editando;
    setInversiones(nuevas);
  };

  const eliminarDeuda = (i) => setDeudas(deudas.filter((_, index) => index !== i));
  const eliminarInversion = (i) => setInversiones(inversiones.filter((_, index) => index !== i));

  // ✅ Función corregida: guarda y navega al dashboard
  const guardarDatos = async () => {
    try {
      const user = auth.currentUser;

      if (!user) {
        alert("⚠️ No hay sesión activa. Te llevamos al login.");
        navigate("/");
        return;
      }

      const uid = user.uid;

      await setDoc(doc(db, "usuarios", uid), {
        ingreso: parseInt(ingreso),
        moneda,
        deudas,
        inversiones,
      }, { merge: true });

      alert("✅ Tus datos fueron guardados. Te llevaremos al dashboard.");
      navigate("/dashboard");
    } catch (err) {
      console.error("❌ Error al guardar datos:", err);
      alert("❌ Ocurrió un error al guardar tus datos.");
    }
  };

  return (
    <div className="min-h-screen p-6 bg-[#f5f9ff] text-gray-700">
      <div className="max-w-4xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold text-[#002d5d]">Hola, Yenny! 👋</h1>
        <p className="text-sm text-gray-500">Completa tus datos financieros para recibir recomendaciones personalizadas.</p>

        {/* INGRESO */}
        <div className="bg-white shadow p-4 rounded-xl border">
          <h2 className="font-semibold text-lg mb-3 text-green-700">$ Ingreso Mensual</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm">Ingreso mensual neto</label>
              <input type="text" value={formatNumber(ingreso.toString())} onChange={(e) => setIngreso(parseNumber(e.target.value))} className="w-full border rounded px-3 py-2 mt-1" />
            </div>
            <div>
              <label className="text-sm">Moneda</label>
              <select value={moneda} onChange={(e) => setMoneda(e.target.value)} className="w-full border rounded px-3 py-2 mt-1">
                <option>USD</option><option>COP</option><option>EUR</option>
              </select>
            </div>
          </div>
        </div>

        {/* DEUDAS */}
        <div className="bg-white shadow p-4 rounded-xl border">
          <div className="flex justify-between items-center mb-3">
            <h2 className="font-semibold text-lg text-black">Mis Deudas</h2>
            <button onClick={handleAddDeuda} className="bg-[#002d5d] text-white px-3 py-1 rounded">+ Agregar Deuda</button>
          </div>
          {deudas.map((d, i) => (
            <div key={i} className="grid grid-cols-1 sm:grid-cols-5 gap-3 mb-2">
              <div>
                <label className="text-xs">Tipo de deuda</label>
                <select value={d.tipo} onChange={(e) => handleDeudaChange(i, "tipo", e.target.value)} className="w-full border rounded px-2 py-1" disabled={!d.editando}>
                  <option>Tarjeta de crédito</option><option>Préstamo</option><option>Hipoteca</option>
                </select>
              </div>
              <div>
                <label className="text-xs">Monto</label>
                <input type="text" value={formatNumber(d.monto.toString())} onChange={(e) => handleDeudaChange(i, "monto", e.target.value)} disabled={!d.editando} className="w-full border rounded px-2 py-1" />
              </div>
              <div>
                <label className="text-xs">Tasa anual (%)</label>
                <input type="text" value={formatNumber(d.tasa.toString())} onChange={(e) => handleDeudaChange(i, "tasa", e.target.value)} disabled={!d.editando} className="w-full border rounded px-2 py-1" />
              </div>
              <div>
                <label className="text-xs">Plazo (meses)</label>
                <input type="text" value={formatNumber(d.plazo.toString())} onChange={(e) => handleDeudaChange(i, "plazo", e.target.value)} disabled={!d.editando} className="w-full border rounded px-2 py-1" />
              </div>
              <div className="flex gap-2 items-end">
                <button onClick={() => toggleEditDeuda(i)} className="bg-green-400 hover:bg-green-500 text-white px-2 py-1 rounded text-sm">
                  {d.editando ? "Guardar" : "Actualizar"}
                </button>
                <button onClick={() => eliminarDeuda(i)} className="bg-red-400 hover:bg-red-500 text-white px-2 py-1 rounded text-sm">Eliminar</button>
              </div>
            </div>
          ))}
        </div>

        {/* INVERSIONES */}
        <div className="bg-white shadow p-4 rounded-xl border">
          <div className="flex justify-between items-center mb-3">
            <h2 className="font-semibold text-lg text-green-600">Mis Inversiones</h2>
            <button onClick={handleAddInversion} className="bg-[#002d5d] text-white px-3 py-1 rounded">+ Agregar Inversión</button>
          </div>
          {inversiones.map((inv, i) => (
            <div key={i} className="grid grid-cols-1 sm:grid-cols-4 gap-3 mb-2">
              <div>
                <label className="text-xs">Tipo de inversión</label>
                <select value={inv.tipo} onChange={(e) => handleInversionChange(i, "tipo", e.target.value)} className="w-full border rounded px-2 py-1" disabled={!inv.editando}>
                  <option>Fondo de Inversión</option>
                  <option>Acciones</option>
                  <option>CDT</option>
                </select>
              </div>
              <div>
                <label className="text-xs">Nombre/Descripción</label>
                <select value={inv.descripcion} onChange={(e) => handleInversionChange(i, "descripcion", e.target.value)} className="w-full border rounded px-2 py-1" disabled={!inv.editando}>
                  {(sugerenciasPorTipo[inv.tipo] || []).map((op, idx) => (
                    <option key={idx} value={op}>{op}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs">Valor actual</label>
                <input type="text" value={formatNumber(inv.valor.toString())} onChange={(e) => handleInversionChange(i, "valor", e.target.value)} className="w-full border rounded px-2 py-1" disabled={!inv.editando} />
              </div>
              <div className="flex gap-2 items-end">
                <button onClick={() => toggleEditInversion(i)} className="bg-green-400 hover:bg-green-500 text-white px-2 py-1 rounded text-sm">
                  {inv.editando ? "Guardar" : "Actualizar"}
                </button>
                <button onClick={() => eliminarInversion(i)} className="bg-red-400 hover:bg-red-500 text-white px-2 py-1 rounded text-sm">
                  Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>

        <button onClick={guardarDatos} className="block w-full bg-[#002d5d] text-white py-2 mt-6 rounded hover:bg-[#001a40]">
          Obtener Recomendación Personalizada
        </button>
      </div>
    </div>
  );
}

export default DatosFinancieros;
