/* =========================================================
   CRYSTAL CHEMISTRY CLASSES - OPTIONAL FIREBASE SYNC BRIDGE
   Connects local CrystalCMS with Firebase Firestore & Auth
   when served over http(s)://
   ========================================================= */

import {
    app,
    auth,
    db,
    storage,
    onAuthStateChanged,
    ref,
    uploadBytes,
    getDownloadURL
} from "./firebase.js";
import {
    doc,
    getDoc,
    setDoc,
    onSnapshot,
    collection,
    getDocs,
    addDoc,
    deleteDoc,
    orderBy,
    query
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";
import {
    signInWithEmailAndPassword,
    signOut
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";

const CONFIG_DOC_REF = doc(db, "siteConfig", "main");

async function pushConfigToFirestore(configObj) {
    await setDoc(CONFIG_DOC_REF, {
        payload: JSON.stringify(configObj),
        updatedAt: new Date().toISOString()
    });
    return true;
}

async function pullConfigFromFirestore() {
    const snap = await getDoc(CONFIG_DOC_REF);
    if (!snap.exists()) return null;
    const data = snap.data();
    if (data && data.payload) {
        return JSON.parse(data.payload);
    }
    return null;
}

function subscribeConfigFromFirestore(onUpdate) {
    return onSnapshot(
        CONFIG_DOC_REF,
        (snap) => {
            if (!snap.exists()) return;
            const data = snap.data();
            if (data && data.payload && typeof onUpdate === "function") {
                try {
                    onUpdate(JSON.parse(data.payload), data.updatedAt || "");
                } catch (err) {
                    console.warn("CrystalCloudSync: failed parsing live config", err);
                }
            }
        },
        (err) => {
            console.warn("CrystalCloudSync: live listener error", err);
        }
    );
}

async function pushEnquiryToFirestore(enquiry) {
    await addDoc(collection(db, "enquiries"), enquiry);
    return true;
}

async function pullEnquiriesFromFirestore() {
    const q = query(collection(db, "enquiries"), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
    const items = [];
    snap.forEach((docSnap) => {
        items.push({ firestoreId: docSnap.id, ...docSnap.data() });
    });
    return items;
}

async function deleteFirestoreEnquiry(firestoreId) {
    if (!firestoreId) return;
    await deleteDoc(doc(db, "enquiries", firestoreId));
}

async function signInFirebaseAdmin(email, password) {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    return cred.user;
}

async function signOutFirebaseAdmin() {
    await signOut(auth);
}

async function uploadFileToFirebaseStorage(file, folder) {
    if (!file) throw new Error("No file selected.");
    const safeFolder = String(folder || "media").replace(/[^a-zA-Z0-9/_-]/g, "");
    const safeName = String(file.name || "file").replace(/[^a-zA-Z0-9._-]/g, "_");
    const objectPath = safeFolder + "/" + Date.now() + "_" + safeName;
    const storageRef = ref(storage, objectPath);
    const snapshot = await uploadBytes(storageRef, file, {
        contentType: file.type || "application/octet-stream"
    });
    const url = await getDownloadURL(snapshot.ref);
    return {
        url: url,
        path: objectPath,
        name: file.name
    };
}

async function uploadDataUrlToFirebaseStorage(dataUrl, fileName, folder) {
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    const ext = (blob.type && blob.type.split("/")[1]) || "jpg";
    const file = new File([blob], fileName || ("upload." + ext), { type: blob.type || "image/jpeg" });
    return uploadFileToFirebaseStorage(file, folder || "media");
}

async function getFirebaseIdToken() {
    if (auth && auth.currentUser) {
        return auth.currentUser.getIdToken();
    }
    return "";
}

window.CrystalCloudSync = {
    app,
    auth,
    db,
    storage,
    onAuthStateChanged,
    pushConfigToFirestore,
    pullConfigFromFirestore,
    subscribeConfigFromFirestore,
    pushEnquiryToFirestore,
    pullEnquiriesFromFirestore,
    deleteFirestoreEnquiry,
    uploadFileToFirebaseStorage,
    uploadDataUrlToFirebaseStorage,
    getFirebaseIdToken,
    signInFirebaseAdmin,
    signOutFirebaseAdmin
};
