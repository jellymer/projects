import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";
import { getAnalytics, isSupported, Analytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyDYrMlyrfS8IZM4LXrepcAg4nLrFOLY_MI",
  authDomain: "fire-homes-course-2e166.firebaseapp.com",
  projectId: "fire-homes-course-2e166",
  storageBucket: "fire-homes-course-2e166.firebasestorage.app",
  messagingSenderId: "694941019519",
  appId: "1:694941019519:web:d38117ae6631f30272be4a",
  measurementId: "G-G27494XM3N"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

const auth = getAuth(app);
const storage = getStorage(app);

let analytics : Analytics | null = null;
if (typeof window !== "undefined") {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
    }
  });
}

export { app, auth, storage, analytics };