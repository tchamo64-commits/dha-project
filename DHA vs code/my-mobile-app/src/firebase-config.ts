// src/firebase-config.ts
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDZnP4LdyFVHFSQ1GJKWWAPr6E5zwm_9b8",
  authDomain: "dhaprojectbai.firebaseapp.com",
  projectId: "dhaprojectbai",
  storageBucket: "dhaprojectbai.firebasestorage.app",
  messagingSenderId: "834326401183",
  appId: "1:834326401183:web:ea676c48e1a95d2b4c52aa",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
