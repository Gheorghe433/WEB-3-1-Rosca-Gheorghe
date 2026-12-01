const STORAGE_KEY = "elevi";

let elevi = [];
let editId = null; 

const form = document.getElementById("student-form");
const numeInput = document.getElementById("nume");
const varstaInput = document.getElementById("varsta");
const grupaInput = document.getElementById("grupa");
const emailInput = document.getElementById("email");
const errorBox = document.getElementById("error-box");
const container = document.getElementById("students-container");
const searchInput = document.getElementById("search");
const countEl = document.getElementById("count");
const submitBtn = document.getElementById("submit-btn");
const cancelBtn = document.getElementById("cancel-btn");
const formTitle = document.getElementById("form-title");
const deleteAllBtn = document.getElementById("delete-all-btn");


function salveazaElevi() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(elevi));
}

function incarcaElevi() {
  const date = localStorage.getItem(STORAGE_KEY);
  if (!date) return [];
  try {
    const parsed = JSON.parse(date);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}


function valideaza(nume, varsta, grupa, email) {
  if (!nume || !varsta || !grupa || !email) {
    return "Toate câmpurile trebuie completate.";
  }
  const v = Number(varsta);
  if (isNaN(v) || v <= 0) {
    return "Vârsta trebuie să fie un număr pozitiv.";
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return "E-mailul nu are un format valid.";
  }
  return null;
}

function arataEroare(mesaj) {
  errorBox.textContent = mesaj;
  errorBox.classList.remove("d-none");
}

function ascundeEroare() {
  errorBox.classList.add("d-none");
  errorBox.textContent = "";
}

function afiseazaElevi() {
  const termen = searchInput.value.trim().toLowerCase();
  const filtrati = elevi.filter((e) => e.nume.toLowerCase().includes(termen));

  countEl.textContent = elevi.length;
  container.innerHTML = "";

  if (filtrati.length === 0) {
    const msg = document.createElement("div");
    msg.className = "col-12";
    const alert = document.createElement("div");
    alert.className = "alert alert-info text-center mb-0";
    alert.textContent = elevi.length === 0
      ? "Nu există elevi înregistrați"
      : "Niciun elev nu corespunde căutării";
    msg.appendChild(alert);
    container.appendChild(msg);
    return;
  }

  filtrati.forEach((elev) => {
    const col = document.createElement("div");
    col.className = "col-12 col-md-6 col-lg-4";

    const card = document.createElement("div");
    card.className = "card h-100 shadow-sm";

    const body = document.createElement("div");
    body.className = "card-body";

    const titlu = document.createElement("h5");
    titlu.className = "card-title";
    titlu.textContent = elev.nume;

    const lista = document.createElement("ul");
    lista.className = "list-unstyled mb-0";
    [
      ["Vârstă", elev.varsta],
      ["Grupă/clasă", elev.grupa],
      ["E-mail", elev.email],
    ].forEach(([eticheta, valoare]) => {
      const li = document.createElement("li");
      const b = document.createElement("strong");
      b.textContent = eticheta + ": ";
      li.appendChild(b);
      li.appendChild(document.createTextNode(valoare));
      lista.appendChild(li);
    });

    body.appendChild(titlu);
    body.appendChild(lista);

    const footer = document.createElement("div");
    footer.className = "card-footer bg-white d-flex gap-2";

    const editBtn = document.createElement("button");
    editBtn.className = "btn btn-sm btn-outline-primary";
    editBtn.textContent = "Editează";
    editBtn.addEventListener("click", () => porneșteEditarea(elev.id));

    const delBtn = document.createElement("button");
    delBtn.className = "btn btn-sm btn-danger";
    delBtn.textContent = "Șterge";
    delBtn.addEventListener("click", () => stergeElev(elev.id));

    footer.appendChild(editBtn);
    footer.appendChild(delBtn);

    card.appendChild(body);
    card.appendChild(footer);
    col.appendChild(card);
    container.appendChild(col);
  });
}


function stergeElev(id) {
  elevi = elevi.filter((e) => e.id !== id);
  if (editId === id) iesiDinEditare();
  salveazaElevi();
  afiseazaElevi();
}

function porneșteEditarea(id) {
  const elev = elevi.find((e) => e.id === id);
  if (!elev) return;
  editId = id;
  numeInput.value = elev.nume;
  varstaInput.value = elev.varsta;
  grupaInput.value = elev.grupa;
  emailInput.value = elev.email;
  submitBtn.textContent = "Salvează modificările";
  formTitle.textContent = "Editează elev";
  cancelBtn.classList.remove("d-none");
  ascundeEroare();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function iesiDinEditare() {
  editId = null;
  form.reset();
  submitBtn.textContent = "Adaugă elev";
  formTitle.textContent = "Adaugă elev";
  cancelBtn.classList.add("d-none");
  ascundeEroare();
}


form.addEventListener("submit", (event) => {
  event.preventDefault();

  const nume = numeInput.value.trim();
  const varsta = varstaInput.value.trim();
  const grupa = grupaInput.value.trim();
  const email = emailInput.value.trim();

  const eroare = valideaza(nume, varsta, grupa, email);
  if (eroare) {
    arataEroare(eroare);
    return;
  }
  ascundeEroare();

  if (editId !== null) {
    const elev = elevi.find((e) => e.id === editId);
    if (elev) {
      elev.nume = nume;
      elev.varsta = Number(varsta);
      elev.grupa = grupa;
      elev.email = email;
    }
  } else {
    elevi.push({
      id: Date.now(),
      nume: nume,
      varsta: Number(varsta),
      grupa: grupa,
      email: email,
    });
  }

  salveazaElevi();
  afiseazaElevi();
  iesiDinEditare();
});

cancelBtn.addEventListener("click", iesiDinEditare);
searchInput.addEventListener("input", afiseazaElevi);

deleteAllBtn.addEventListener("click", () => {
  if (elevi.length === 0) return;
  if (confirm("Sigur doriți să ștergeți toți elevii? Acțiunea nu poate fi anulată.")) {
    elevi = [];
    iesiDinEditare();
    salveazaElevi();
    afiseazaElevi();
  }
});

document.addEventListener("DOMContentLoaded", () => {
  elevi = incarcaElevi();
  afiseazaElevi();
});