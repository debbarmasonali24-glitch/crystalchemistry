
import { initializeApp } from
"https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";

import {
    getAuth,
    onAuthStateChanged
} from
"https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";

import {
    getFirestore,
    collection,
    addDoc,
    getDocs,
    deleteDoc,
    doc,
    query,
    where,
    orderBy,
    serverTimestamp
} from
"https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

import {
    getStorage,
    ref,
    uploadBytes,
    getDownloadURL,
    deleteObject
} from
"https://www.gstatic.com/firebasejs/11.6.0/firebase-storage.js";


const firebaseConfig = {
    apiKey: "AIzaSyBOQbkS9lxPDdygpX-RAKcH_ZnA6t0yG08",
    authDomain: "chemistry-5808b.firebaseapp.com",
    projectId: "chemistry-5808b",
    storageBucket: "chemistry-5808b.firebasestorage.app",
    messagingSenderId: "279386893780",
    appId: "1:279386893780:web:710a9a7536be9cc325fa41",
    measurementId: "G-3EJE6T54WW"
};


// INITIALIZE FIREBASE

const app = initializeApp(firebaseConfig);

const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);


// EXPORT FIREBASE SERVICES

export {
    app,
    auth,
    db,
    storage,
    onAuthStateChanged,
    collection,
    addDoc,
    getDocs,
    deleteDoc,
    doc,
    query,
    where,
    orderBy,
    serverTimestamp,
    ref,
    uploadBytes,
    getDownloadURL,
    deleteObject
};
