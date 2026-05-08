import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCzAKxJVINWCzy5MNQ7Pm1KyCVEyXk1Dis",
  authDomain: "pet-care-journal-f5097.firebaseapp.com",
  projectId: "pet-care-journal-f5097",
  storageBucket: "pet-care-journal-f5097.firebasestorage.app",
  messagingSenderId: "583807315432",
  appId: "1:583807315432:web:d5e05586c8c85ae0e8085d",
  measurementId: "G-8D9R59M865"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
const db = getFirestore(app);

export default db;