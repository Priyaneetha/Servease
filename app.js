import { 
  collection,
  addDoc,
  getDocs,
  query,
  where,
  updateDoc,
  deleteDoc,
  doc,
  getDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

import { onAuthStateChanged } 
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import { auth, db } from "./firebase.js";


// ======================================
// AUTH GUARD
// ======================================

onAuthStateChanged(auth, async (user) => {

  if (!user) {
    if (!window.location.pathname.includes("login") &&
        !window.location.pathname.includes("signup")) {
      window.location.href = "login.html";
    }
    return;
  }

  const snap = await getDoc(doc(db, "users", user.uid));
  const role = snap.data().role;

  protectPages(role);
  loadData(role, user);
});


// ======================================
// PAGE PROTECTION
// ======================================

function protectPages(role) {

  if (window.location.pathname.includes("admin") && role !== "admin") {
    alert("Access denied");
    window.location.href = "index.html";
  }

  if (window.location.pathname.includes("provider-dashboard") && role !== "provider") {
    alert("Access denied");
    window.location.href = "index.html";
  }
}


// ======================================
// LOAD DATA BASED ON ROLE
// ======================================

function loadData(role, user) {

  if (document.getElementById("providerList")) {
    loadApprovedProviders();
  }

  if (document.getElementById("pendingList") && role === "admin") {
    loadPendingProviders();
  }

  if (document.getElementById("providerSubmitForm") && role === "provider") {
    setupProviderSubmit(user);
  }
}


// ======================================
// PROVIDER SUBMISSION
// ======================================

function setupProviderSubmit(user) {

  const form = document.getElementById("providerSubmitForm");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const data = Object.fromEntries(new FormData(form));

    await addDoc(collection(db, "providers"), {
      ...data,
      ownerId: user.uid,
      status: "pending",
      createdAt: serverTimestamp()
    });

    alert("Submitted for approval!");
    form.reset();
  });
}


// ======================================
// LOAD APPROVED PROVIDERS
// ======================================

async function loadApprovedProviders() {

  const container = document.getElementById("providerList");
  if (!container) return;

  const q = query(
    collection(db, "providers"),
    where("status", "==", "approved")
  );

  const snapshot = await getDocs(q);

  container.innerHTML = "";

  snapshot.forEach(docSnap => {
    const p = docSnap.data();
    const id = docSnap.id;

    container.innerHTML += `
      <div class="bg-gray-800 p-6 rounded">
        <h3 class="font-bold">${p.name}</h3>
        <p>${p.service}</p>
        <p>${p.location}</p>
        <p>${p.phone}</p>
      </div>
    `;
  });
}


// ======================================
// LOAD PENDING (ADMIN)
// ======================================

async function loadPendingProviders() {

  const container = document.getElementById("pendingList");
  if (!container) return;

  const q = query(
    collection(db, "providers"),
    where("status", "==", "pending")
  );

  const snapshot = await getDocs(q);

  container.innerHTML = "";

  snapshot.forEach(docSnap => {
    const p = docSnap.data();
    const id = docSnap.id;

    container.innerHTML += `
      <div class="bg-gray-800 p-4 rounded mb-3">
        <h4>${p.name}</h4>
        <p>${p.service}</p>

        <button onclick="approveProvider('${id}')"
          class="bg-green-600 px-3 py-1 rounded text-sm mt-2">
          Approve
        </button>

        <button onclick="rejectProvider('${id}')"
          class="bg-red-600 px-3 py-1 rounded text-sm mt-2 ml-2">
          Reject
        </button>
      </div>
    `;
  });
}


// ======================================
// APPROVE / REJECT
// ======================================

window.approveProvider = async function (id) {
  await updateDoc(doc(db, "providers", id), {
    status: "approved"
  });
  loadPendingProviders();
  loadApprovedProviders();
};

window.rejectProvider = async function (id) {
  await deleteDoc(doc(db, "providers", id));
  loadPendingProviders();
};


// ======================================
// LOGOUT
// ======================================

window.logout = async function () {
  await auth.signOut();
  window.location.href = "login.html";
};