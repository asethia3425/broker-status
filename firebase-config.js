import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";


const firebaseConfig = {
  apiKey: "AIzaSyB1WNyH2I3qjYxZdmwlBghpVyRgFj19UMs",
  authDomain: "grain-broker-5a319.firebaseapp.com",
  projectId: "grain-broker-5a319",
  storageBucket: "grain-broker-5a319.firebasestorage.app",
  messagingSenderId: "918192159128",
  appId: "1:918192159128:web:9fdb960cbf84e30a0e53ed",
  measurementId: "G-J217BBTFG2"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);