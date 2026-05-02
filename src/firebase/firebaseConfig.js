import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyANobnDZMHgc3DRj6sSRHwCI4PIrCil01A",
  authDomain: "my-recipe-app-eb059.firebaseapp.com",
  projectId: "my-recipe-app-eb059",
  storageBucket: "my-recipe-app-eb059.firebasestorage.app",
  messagingSenderId: "50942403052",
  appId: "1:50942403052:web:961c6624283366eb3ba0c9"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app); 
export { auth, db, storage};
