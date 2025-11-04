// src/firebase.js
// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAwocywyXDnPf-QtcZMpfK_F-y0FO2kCRs",
  authDomain: "studymatch-791f1.firebaseapp.com",
  projectId: "studymatch-791f1",
  storageBucket: "studymatch-791f1.firebasestorage.app",
  messagingSenderId: "89415868608",
  appId: "1:89415868608:web:b65433de3d0a06f8fb4d25"
};
// Initialize Firebase
const app = initializeApp(firebaseConfig);
// Initialize Services
export const auth = getAuth(app);
export const db = getFirestore(app);








