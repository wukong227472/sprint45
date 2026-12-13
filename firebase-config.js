import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth, GoogleAuthProvider } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, getFirestore } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAFHtbRIF7rUwfLzi3KrIFOnLLM2j-jC9A",
  authDomain: "sprint45-12ea4.firebaseapp.com",
  projectId: "sprint45-12ea4",
  storageBucket: "sprint45-12ea4.firebasestorage.app",
  messagingSenderId: "981623522816",
  appId: "1:981623522816:web:8ce3877b8c3dff08fabae5"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
// Offline mode: Firestore keeps a local copy and syncs queued writes when the phone is back online.
let store;
try { store = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) }); }
catch { store = getFirestore(app); }
export const db = store;
export const googleProvider = new GoogleAuthProvider();