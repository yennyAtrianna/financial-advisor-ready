import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword, signInWithPopup, sendPasswordResetEmail } from "firebase/auth";
import { auth, provider } from "./firebase";

function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Por favor completa todos los campos.");
      return;
    }

    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate("/datos-financieros"); // 🔁 Redirige a DatosFinancieros.jsx
    } catch (err) {
      setError("Credenciales inválidas o usuario no registrado.");
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await signInWithPopup(auth, provider);
      navigate("/datos-financieros"); // 🔁 Redirige a DatosFinancieros.jsx también desde Google
    } catch (err) {
      setError("Error al iniciar sesión con Google.");
    }
  };

  const handlePasswordReset = async () => {
    if (!email) {
      setError("Ingresa tu correo electrónico primero.");
      return;
    }

    try {
      await sendPasswordResetEmail(auth, email);
      alert("📩 Te hemos enviado un correo para restablecer tu contraseña.");
      setError("");
    } catch (err) {
      setError("Hubo un error al enviar el correo de recuperación.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f1f7fd] px-4">
      <div className="w-full max-w-md p-8 space-y-6 rounded-xl shadow-lg bg-white border border-gray-200 min-h-[650px] flex flex-col justify-center">
        {/* Logo y título */}
        <div className="flex flex-col items-center space-y-2">
          <div className="bg-blue-100 p-4 rounded-full">
            <img
              src="https://cdn-icons-png.flaticon.com/512/9131/9131529.png"
              alt="avatar"
              className="w-12 h-12"
            />
          </div>
          <h1 className="text-xl font-bold text-blue-900">Financial Advisor</h1>
          <p className="text-sm text-gray-500">Tu asesor financiero personal</p>
        </div>

        {/* Formulario de login */}
        <form className="space-y-4" onSubmit={handleSubmit}>
          <label className="text-sm font-medium text-gray-700">Email</label>
          <div className="flex items-center border border-gray-300 rounded-md px-3 py-2">
            <span className="text-gray-400 mr-2">📧</span>
            <input
              type="email"
              placeholder="usuario@empresa.com"
              className="flex-1 outline-none text-sm bg-transparent"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <label className="text-sm font-medium text-gray-700">Contraseña</label>
          <div className="flex items-center border border-gray-300 rounded-md px-3 py-2">
            <span className="text-gray-400 mr-2">🔒</span>
            <input
              type="password"
              placeholder="••••••••"
              className="flex-1 outline-none text-sm bg-transparent"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <span className="text-gray-400 text-sm cursor-pointer">👁️</span>
          </div>

          {error && (
            <div className="text-red-600 text-sm text-center mt-2">{error}</div>
          )}

          <button
            type="submit"
            className="w-full bg-[#002d5d] text-white py-2 mt-2 rounded-md hover:bg-[#001a40] transition"
          >
            Iniciar sesión
          </button>
        </form>

        <button
          onClick={handleGoogleLogin}
          className="w-full mt-3 bg-white text-gray-700 border border-gray-300 py-2 rounded-md hover:bg-gray-100"
        >
          Iniciar sesión con Google
        </button>

        <button
          type="button"
          onClick={handlePasswordReset}
          className="text-sm text-blue-600 hover:underline text-center mt-3 mb-4 w-full"
        >
          ¿Olvidaste tu contraseña?
        </button>
        <button
      type="button"
      onClick={() => navigate("/dashboard")}
    >
      Dashboard
    </button>
        

        <div className="flex items-center my-4">
          <hr className="flex-grow border-t border-gray-200" />
          <span className="text-xs text-gray-400 mx-2">O SELECCIONA TU PERFIL</span>
          <hr className="flex-grow border-t border-gray-200" />
        </div>

        <div className="space-y-2">
          <button className="w-full flex items-center gap-2 border border-gray-200 rounded-md px-4 py-2 text-sm hover:bg-orange-50">
            <span className="h-2 w-2 bg-yellow-400 rounded-full"></span>
            Empleado sin conocimientos financieros
          </button>

          <button className="w-full flex items-center gap-2 border border-gray-200 rounded-md px-4 py-2 text-sm hover:bg-green-50">
            <span className="h-2 w-2 bg-green-400 rounded-full"></span>
            Empleado con conocimientos intermedios
          </button>
        </div>

        <p className="text-center text-sm text-gray-700 mt-4">
          ¿No tienes cuenta?{" "}
          <button
            onClick={() => navigate("/signup")}
            className="text-blue-600 font-medium hover:underline"
          >
            Crear cuenta
          </button>
        </p>
      </div>
    </div>
  );
}

export default App;
