import { initializeApp, getApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  projectId: "match-trade-live-yash",
  appId: "1:751069280842:web:f2b1eba3480ded7da244b3",
  storageBucket: "match-trade-live-yash.firebasestorage.app",
  apiKey: "AIzaSyD9TItPhTNLg6EI6H3cGQ3K_q-NFHA4H3w",
  authDomain: "match-trade-live-yash.firebaseapp.com",
  messagingSenderId: "751069280842"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);

export { app, auth };
