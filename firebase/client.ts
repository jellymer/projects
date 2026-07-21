import { initializeApp, getApps } from "firebase/app";
import { Auth, getAuth } from "firebase/auth";
import { FirebaseStorage, getStorage } from "firebase/storage";


const firebaseConfig = {
  apiKey: "AIzaSyDYrMlyrfS8IZM4LXrepcAg4nLrFOLY_MI",
  authDomain: "fire-homes-course-2e166.firebaseapp.com",
  projectId: "fire-homes-course-2e166",
  storageBucket: "fire-homes-course-2e166.firebasestorage.app",
  messagingSenderId: "694941019519",
  appId: "1:694941019519:web:d38117ae6631f30272be4a"
};

//Initialize Firebase
const currentApps = getApps();
let auth: Auth;
let storage: FirebaseStorage;

if (!currentApps.length){
    const app =  initializeApp(firebaseConfig);
    auth = getAuth(app);
    storage = getStorage(app);
}else{
    const app = currentApps[0];
}

export {auth, storage};
//import {auth, storage} from "@/firebase/client";