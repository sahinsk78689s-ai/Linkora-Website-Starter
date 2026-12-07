import { initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const config = {
  apiKey: "AIzaSyDVujnlMISv6vFTc6xlsFav9oFSk-6yKOM",
  authDomain: "linkora-3d9ae.firebaseapp.com",
  projectId: "linkora-3d9ae",
  storageBucket: "linkora-3d9ae.firebasestorage.app",
  messagingSenderId: "22351081247",
  appId: "1:22351081247:web:8d05712680bce9366e4a2a"
};

export const firebaseReady = true;

const app = initializeApp(config);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();
