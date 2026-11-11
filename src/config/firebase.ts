import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAAEVUvGZS1c6n6e5Sc7bpI7f88MayY3eM",
  authDomain: "skyroute-18e3d.firebaseapp.com",
  projectId: "skyroute-18e3d",
  storageBucket: "skyroute-18e3d.firebasestorage.app",
  messagingSenderId: "1079421571534",
  appId: "1:1079421571534:web:34b54b28834af23d589b9f",
  measurementId: "G-55KMQ5ERLP"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export default app;