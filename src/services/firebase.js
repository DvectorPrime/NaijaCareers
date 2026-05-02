import { initializeApp } from "firebase/app";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  // authDomain: "your-app.firebaseapp.com",
  // projectId: "your-app-id",
  // storageBucket: "your-app.appspot.com",
  // messagingSenderId: "your-sender-id",
  // appId: "your-app-id"
};

const app = initializeApp(firebaseConfig);
export default app;
