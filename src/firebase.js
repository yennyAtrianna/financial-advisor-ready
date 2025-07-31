// src/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore"; // 👈 Esto faltaba

const firebaseConfig = {
  apiKey: "AIzaSyD5mHSVtQMv4upWCH-l5KQoan9PIfWiQO0",
  authDomain: "financial-advisor-fdc12.firebaseapp.com",
  projectId: "financial-advisor-fdc12",
  storageBucket: "financial-advisor-fdc12.appspot.com", // Corregido .app a .app**spot**
  messagingSenderId: "1033039747419",
  appId: "1:1033039747419:web:c3314c9801526cdffee27e",
  measurementId: "G-GQCFFBPZCB"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();
export const db = getFirestore(app); // ✅ Ya está bien exportado
