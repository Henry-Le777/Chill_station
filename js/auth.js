import { auth, db } from "./firebase.js";
import { setupSiteHeader } from "./siteHeader.js";

import {
    doc,
    getDoc,
    setDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";

import {
    GoogleAuthProvider,
    signInWithPopup,
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-auth.js";

// Google provider
const googleProvider = new GoogleAuthProvider();

// Login with Google
export async function loginWithGoogle() {
    try {
        const result = await signInWithPopup(auth, googleProvider);
        console.log("Logged in:", result.user);
        return result.user;
    } catch (error) {
        console.error("Google Login Error:", error);
        throw error;
    }
}

// Logout
export async function logout() {
    try {
        await signOut(auth);
        console.log("Logged out successfully");
    } catch (error) {
        console.error("Logout Error:", error);
        throw error;
    }
}

// Listen to authentication state
export function observeAuthState(callback) {
    return onAuthStateChanged(auth, (user) => {

        if (user) {
            void syncUserProfile(user);
        }

        callback(user);
    });
}

export function setupAuthButton() {
    setupSiteHeader();

    const authBtn = document.getElementById("auth-btn");

    const userProfile = document.getElementById("user-profile");
    const avatarBtn = document.getElementById("avatar-btn");
    const userAvatar = document.getElementById("user-avatar");

    const userMenu = document.getElementById("user-menu");
    const menuAvatar = document.getElementById("menu-avatar");
    const userName = document.getElementById("user-name");
    const userEmail = document.getElementById("user-email");
    const logoutBtn = document.getElementById("logout-btn");

    if (!authBtn || !userProfile) return;

    let currentUser = null;

    // Listen to authentication state
    observeAuthState((user) => {
        currentUser = user;

        if (user) {
            authBtn.hidden = true;
            userProfile.hidden = false;

            setAvatarSource(userAvatar, user.photoURL);
            setAvatarSource(menuAvatar, user.photoURL);

            userName.textContent = user.displayName || "User";
            userEmail.textContent = user.email || "";

            userMenu.hidden = true;
        } else {
            authBtn.hidden = false;
            userProfile.hidden = true;
            userMenu.hidden = true;
        }
    });

    // Login button
    authBtn.addEventListener("click", async () => {
        authBtn.disabled = true;

        try {
            await loginWithGoogle();
        } catch (error) {
            alert("Google Login failed. Please try again.");
        } finally {
            authBtn.disabled = false;
        }
    });

    // Toggle user menu
    avatarBtn?.addEventListener("click", () => {
        userMenu.hidden = !userMenu.hidden;
    });

    // Logout button
    logoutBtn?.addEventListener("click", async () => {
        logoutBtn.disabled = true;

        try {
            await logout();
        } catch (error) {
            alert("Logout failed. Please try again.");
        } finally {
            logoutBtn.disabled = false;
        }
    });
}

function setAvatarSource(image, photoURL) {
    if (!image) return;

    image.onerror = () => {
        image.onerror = null;
        image.src = "./assets/default-avatar.svg";
    };

    image.src = photoURL || "./assets/default-avatar.svg";
}

async function syncUserProfile(user) {
    try {
        const userRef = doc(db, "users", user.uid);
        const userSnapshot = await getDoc(userRef);

        const userData = {
            uid: user.uid,
            displayName: user.displayName || "User",
            email: user.email || "",
            photoURL: user.photoURL || "",
            lastLoginAt: serverTimestamp()
        };

        if (!userSnapshot.exists()) {
            await setDoc(userRef, {
                ...userData,
                createdAt: serverTimestamp()
            });

            console.log("User profile created!");
        } else {
            await setDoc(userRef, userData, { merge: true });

            console.log("User profile updated!");
        }

    } catch (error) {
        console.error("User Profile Sync Error:", error);
    }
}