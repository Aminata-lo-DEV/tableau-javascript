import {getFirestore, addDoc, collection, getDocs, doc,   updateDoc, deleteDoc, onSnapshot} from "https://www.gstatic.com/firebasejs/12.4.0/firebase-firestore.js";
 // Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-app.js";
//   import { getAnalytics } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-analytics.js";
  // TODO: Add SDKs for Firebase products that you want to use
  // https://firebase.google.com/docs/web/setup#available-libraries

  // Your web app's Firebase configuration
  // For Firebase JS SDK v7.20.0 and later, measurementId is optional

// ✅ Configuration Firebase
const firebaseConfig = {
  apiKey: "AIzaSyByTLlVLdjcrbCoMhb7z8xjBmrori-DY04",
  authDomain: "tableaux-javascript.firebaseapp.com",
  projectId: "tableaux-javascript",
  storageBucket: "tableaux-javascript.firebasestorage.app",
  messagingSenderId: "110391532691",
  appId: "1:110391532691:web:899d88af1ebacee1814166"
};

// ✅ Initialisation
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const tableBody = document.getElementById("table-body");
const maxAgeEl = document.getElementById("maxAge");
const maxMoyenneEl = document.getElementById("maxMoyenne");
const searchInput = document.getElementById("searchInput");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const pageInfo = document.getElementById("pageInfo");

let currentPage = 1;
const rowsPerPage = 5;
let etudiants = [];

// 🔁 Fonction pour afficher les étudiants avec pagination
function renderTable(snapshot) {
  etudiants = [];
  snapshot.forEach(docSnap => {
    const etu = { id: docSnap.id, ...docSnap.data() };
    etudiants.push(etu);
  });

  updatePagination();
}

// 🧮 Gère la pagination
function updatePagination() {
  const searchTerm = searchInput.value.toLowerCase();

  let filtered = etudiants.filter(e =>
    e.prenom.toLowerCase().includes(searchTerm) ||
    e.nom.toLowerCase().includes(searchTerm)
  );

  const totalPages = Math.ceil(filtered.length / rowsPerPage);
  if (currentPage > totalPages) currentPage = totalPages || 1;

  const start = (currentPage - 1) * rowsPerPage;
  const end = start + rowsPerPage;
  const currentData = filtered.slice(start, end);

  // 👴 Trouver plus âgé et meilleure moyenne
  if (filtered.length > 0) {
    const maxAge = filtered.reduce((a, b) => (a.age > b.age ? a : b));
    const maxMoy = filtered.reduce((a, b) => (a.moyenne > b.moyenne ? a : b));
    maxAgeEl.textContent = `${maxAge.prenom} ${maxAge.nom} (${maxAge.age} ans)`;
    maxMoyenneEl.textContent = `${maxMoy.prenom} ${maxMoy.nom} (${maxMoy.moyenne})`;
  } else {
    maxAgeEl.textContent = "-";
    maxMoyenneEl.textContent = "-";
  }

  tableBody.innerHTML = "";
currentData.forEach(etu => {
  const row = document.createElement("tr");

  // Si l'étudiant est bloqué → on ajoute la classe CSS
  const rowClass = etu.bloque ? "bloque" : "";

  row.innerHTML = `
      <td class="${rowClass}">${etu.prenom}</td>
      <td class="${rowClass}">${etu.nom}</td>
      <td class="${rowClass}">${etu.age}</td>
      <td class="${rowClass}">${etu.moyenne}</td>
      <td class="${rowClass}">${etu.estEtudiant ? "Oui" : "Non"}</td>
      <td>
        <button class="btn btn-sm btn-warning editBtn"><i class="fa fa-pen"></i></button>
        <button class="btn btn-sm btn-danger deleteBtn"><i class="fa fa-trash"></i></button>
        <button class="btn btn-sm ${etu.bloque ? 'btn-success' : 'btn-dark'} blockBtn">
          <i class="fa ${etu.bloque ? 'fa-unlock' : 'fa-ban'}"></i>
        </button>
      </td>
  `;


    // Modifier
    row.querySelector(".editBtn").addEventListener("click", () => {
      document.getElementById("editId").value = etu.id;
      document.getElementById("editPrenom").value = etu.prenom;
      document.getElementById("editNom").value = etu.nom;
      document.getElementById("editAge").value = etu.age;
      document.getElementById("editMoyenne").value = etu.moyenne;
      document.getElementById("editEtudiant").value = etu.estEtudiant;
      new bootstrap.Modal(document.getElementById("editModal")).show();
    });

    // Supprimer
    row.querySelector(".deleteBtn").addEventListener("click", async () => {
      if (confirm("Voulez-vous vraiment supprimer cet étudiant ?")) {
        await deleteDoc(doc(db, "etudiants", etu.id));
      }
    });

    // Bloquer / Débloquer
    row.querySelector(".blockBtn").addEventListener("click", async () => {
      await updateDoc(doc(db, "etudiants", etu.id), { bloque: !etu.bloque });
    });

    tableBody.appendChild(row);
  });

  //  MàJ boutons
  pageInfo.textContent = `Page ${currentPage} / ${totalPages || 1}`;
  prevBtn.disabled = currentPage === 1;
  nextBtn.disabled = currentPage === totalPages || totalPages === 0;
}

//  Écoute en temps réel Firestore
onSnapshot(collection(db, "etudiants"), renderTable);

// Ajouter
document.getElementById("addForm").addEventListener("submit", async e => {
  e.preventDefault();
  await addDoc(collection(db, "etudiants"), {
    prenom: document.getElementById("prenom").value,
    nom: document.getElementById("nom").value,
    age: parseInt(document.getElementById("age").value),
    moyenne: parseFloat(document.getElementById("moyenne").value),
    estEtudiant: document.getElementById("estEtudiant").value === "true",
    bloque: false
  });
  e.target.reset();
  bootstrap.Modal.getInstance(document.getElementById("addModal")).hide();
});

// Modifier
document.getElementById("editForm").addEventListener("submit", async e => {
  e.preventDefault();
  const id = document.getElementById("editId").value;
  await updateDoc(doc(db, "etudiants", id), {
    prenom: document.getElementById("editPrenom").value,
    nom: document.getElementById("editNom").value,
    age: parseInt(document.getElementById("editAge").value),
    moyenne: parseFloat(document.getElementById("editMoyenne").value),
    estEtudiant: document.getElementById("editEtudiant").value === "true"
  });
  bootstrap.Modal.getInstance(document.getElementById("editModal")).hide();
});

// Recherche
searchInput.addEventListener("input", () => {
  currentPage = 1;
  updatePagination();
});

// Boutons pagination
prevBtn.addEventListener("click", () => {
  if (currentPage > 1) {
    currentPage--;
    updatePagination();
  }
});
nextBtn.addEventListener("click", () => {
  currentPage++;
  updatePagination();
});


