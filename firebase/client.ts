import { initializeApp,getApp,getApps} from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
const firebaseConfig = {
  apiKey: "AIzaSyBhB8Ve-I9pCiK-XvNasihJu4zjEtMcRLk",
  authDomain: "prepwise-2e11f.firebaseapp.com",
  projectId: "prepwise-2e11f",
  storageBucket: "prepwise-2e11f.firebasestorage.app",
  messagingSenderId: "447915694790",
  appId: "1:447915694790:web:99845ab75760af35de55c7",
  measurementId: "G-T6Z2PBPW0Q"
};

// Initialize Firebase
const app = !getApps.length ? initializeApp(firebaseConfig) : getApp()

export const auth = getAuth(app);
export const db = getFirestore(app);