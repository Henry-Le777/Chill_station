
import { initializeApp } from
    "https://www.gstatic.com/firebasejs/12.15.0/firebase-app.js";

import { getAuth } from
    "https://www.gstatic.com/firebasejs/12.15.0/firebase-auth.js";

import { getFirestore } from
    "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";

// Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyBmu2zZFCrO94sIn6Y4JD90TSq2dWB2UmQ",
    authDomain: "science-ssp.firebaseapp.com",
    projectId: "science-ssp",
    storageBucket: "science-ssp.firebasestorage.app",
    messagingSenderId: "2399687533",
    appId: "1:2399687533:web:9f5968ce0a9918ce1c4064"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
const auth = getAuth(app);
const db = getFirestore(app);

// Export services
export { app, auth, db };
