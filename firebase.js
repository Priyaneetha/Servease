// =============================
// FIREBASE IMPORTS
// =============================

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
  getFirestore,
  doc,
  setDoc,
  getDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";


// =============================
// FIREBASE CONFIG
// =============================

const firebaseConfig = {
  apiKey: "AIzaSyCinPRgsZhbOuURYGapkCLJTzXxoFu1dok",
  authDomain: "servease-63bbb.firebaseapp.com",
  projectId: "servease-63bbb",
  storageBucket: "servease-63bbb.firebasestorage.app",
  messagingSenderId: "516296923777",
  appId: "1:516296923777:web:cc16bf6a3acb2a49cb8b80",
  measurementId: "G-CJSQKQY88Y"
};


// =============================
// INITIALIZE
// =============================

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);


// =============================
// SIGNUP
// =============================

const signupForm = document.getElementById("signupForm");

if (signupForm) {
  signupForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const formData = Object.fromEntries(new FormData(signupForm));

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        formData.email,
        formData.password
      );

      await setDoc(doc(db, "users", userCredential.user.uid), {
        email: formData.email,
        role: formData.role
      });

      alert("Signup successful");
      window.location.href = "login.html";

    } catch (error) {
      alert(error.message);
    }
  });
}


// =============================
// LOGIN
// =============================

const loginForm = document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const formData = Object.fromEntries(new FormData(loginForm));

    try {
      await signInWithEmailAndPassword(
        auth,
        formData.email,
        formData.password
      );
      // No redirect here

    } catch (error) {
      alert(error.message);
    }
  });
}


// =============================
// LOGOUT
// =============================

window.logout = async function () {
  await signOut(auth);
  window.location.href = "login.html";
};


// =============================
// AUTH STATE LISTENER
// =============================

onAuthStateChanged(auth, async (user) => {

  const path = window.location.pathname;

  if (!user) {
    if (!path.includes("login") && !path.includes("signup")) {
      window.location.href = "login.html";
    }
    return;
  }

  // If logged in and on login/signup page
  if (path.includes("login") || path.includes("signup")) {

    const docSnap = await getDoc(doc(db, "users", user.uid));
    if (!docSnap.exists()) return;

    const role = docSnap.data().role;

    if (role === "admin") {
        window.location.href = "admin.html";
    } else if (role === "provider") {
        window.location.href = "provider-dashboard.html";
    } else {
        window.location.href = "services.html";
    }

    return;
}

  const docSnap = await getDoc(doc(db, "users", user.uid));
  if (!docSnap.exists()) return;

  const role = docSnap.data().role;

  // Protect admin page
  if (path.includes("admin") && role !== "admin") {
    window.location.href = "index.html";
  }

  // Protect provider dashboard
  if (path.includes("provider-dashboard") && role !== "provider") {
    window.location.href = "index.html";
  }

});