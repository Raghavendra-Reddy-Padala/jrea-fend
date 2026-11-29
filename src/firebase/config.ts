import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Web app's Firebase configuration provided by user
const firebaseConfig = {
  apiKey: "AIzaSyB_wy078xwqMqPgj_fwIEuot6FnMlxvmX4",
  authDomain: "jrea-automation.firebaseapp.com",
  projectId: "jrea-automation",
  storageBucket: "jrea-automation.firebasestorage.app",
  messagingSenderId: "993371051734",
  appId: "1:993371051734:web:b75667e036962fa7f71b77"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);
