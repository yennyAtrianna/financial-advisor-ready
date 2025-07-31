import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db, provider } from "./firebase";
import { createUserWithEmailAndPassword, signInWithPopup } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";

function Signup() {
  const [formData, setFormData] = useState({
    nombre: "",
    apellido: "",
    edad: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { nombre, apellido, edad, email, password } = formData;
    if (!nombre || !apellido || !edad || !email || !password) {
      setError("Por favor completa todos los campos.");
      return;
    }
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const uid = userCredential.user.uid;

      await setDoc(doc(db, "usuarios", uid), {
        nombre,
        apellido,
        edad,
        email,
      });

      navigate("/FinancialInform");
    } catch (err) {
      setError("Error al crear la cuenta. Intenta con otro correo.");
    }
  };

  const handleGoogleSignup = async () => {
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      await setDoc(doc(db, "usuarios", user.uid), {
        nombre: user.displayName?.split(" ")[0] || "",
        apellido: user.displayName?.split(" ").slice(1).join(" ") || "",
        email: user.email,
        edad: "",
      });

      navigate("/dashboard");
    } catch (err) {
      setError("Error con Google. Intenta nuevamente.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f1f7fd] px-4">
      <div className="w-full max-w-md p-8 space-y-6 rounded-xl shadow-lg bg-white border border-gray-200 min-h-[700px] flex flex-col justify-center">
        <div className="flex flex-col items-center space-y-2">
          <div className="bg-blue-100 p-4 rounded-full">
            <img
              src="https://cdn-icons-png.flaticon.com/512/9131/9131529.png"
              alt="avatar"
              className="w-12 h-12"
            />
          </div>
          <h1 className="text-xl font-bold text-blue-900">Crear cuenta</h1>
          <p className="text-sm text-gray-500">Únete a nuestro asesor financiero</p>
        </div>

        <form className="space-y-3" onSubmit={handleSubmit}>
          {['nombre', 'apellido', 'edad', 'email', 'password'].map((field) => (
            <div key={field} className="flex flex-col">
              <label className="text-sm font-medium text-gray-700 capitalize">
                {field}
              </label>
              <input
                type={field === 'edad' ? 'number' : field === 'password' ? 'password' : 'text'}
                name={field}
                placeholder={`Tu ${field}`}
                value={formData[field]}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
          ))}

          {error && <div className="text-red-600 text-sm text-center">{error}</div>}

          <button type="submit" className="w-full bg-[#002d5d] text-white py-2 rounded-md hover:bg-[#001a40] transition">
            Crear cuenta
          </button>
        </form>

        <div className="my-3 text-center text-sm text-gray-500">o</div>

        <button
          onClick={handleGoogleSignup}
          className="w-full bg-white text-gray-700 border border-gray-300 py-2 rounded-md flex items-center justify-center gap-2 hover:bg-gray-100 transition"
        >
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/Google_%22G%22_Logo.svg/512px-Google_%22G%22_Logo.svg.png"
            alt="google"
            className="w-5 h-5"
          />
          Registrarse con Google
        </button>

        <p className="text-center text-sm text-gray-700 mt-4">
          ¿Ya tienes cuenta?{" "}
          <a href="/" className="text-blue-600 font-medium hover:underline">
            Inicia sesión
          </a>
        </p>
      </div>
    </div>
  );
}

export default Signup;
