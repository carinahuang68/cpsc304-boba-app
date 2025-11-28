const urlParams = new URLSearchParams(window.location.search);
const shopName = urlParams.get("shopName");

let currentProjection = ["drinkName", "base", "topping"];
let editingDrinkName = null;

async function loadShopInfo() {
  try {
    const res = await fetch(`/shops/${encodeURIComponent(shopName)}`);
    const data = await res.json();

    document.getElementById("shopNameHeader").textContent = data.shopName;
    document.getElementById("locationText").textContent = data.location;
    document.getElementById("descriptionText").textContent = data.description;
  } catch (err) {
    console.error("Failed to load shop info", err);
  }
}

async function loadDrinks() {
  try {
    const qs = currentProjection.map(c => `cols=${encodeURIComponent(c)}`).join("&");
    const res = await fetch(`/shops/${encodeURIComponent(shopName)}/drinks?${qs}`);
    const drinks = await res.json();

    const headRow = document.getElementById("drinksHeaderRow");
    const body = document.getElementById("drinksTableBody");

    //header
    headRow.innerHTML = "";
    currentProjection.forEach(col => {
      const th = document.createElement("th");
      th.textContent = col === "drinkName" ? "Drink Name" :
                       col === "base" ? "Base" : "Topping";
      headRow.appendChild(th);
    });
    headRow.innerHTML += "<th></th><th></th>"; //edit and delete

    //Table rows
    body.innerHTML = "";
    drinks.forEach(d => {
      const tr = document.createElement("tr");
      let colsHTML = "";
      currentProjection.forEach(col => {
        colsHTML += `<td>${d[col]}</td>`;
      });

      tr.innerHTML = `
        ${colsHTML}
      <td><button class="edit-btn" data-name="${d.drinkName}">Edit</button></td>
      <td><button class="delete-btn danger" data-name="${d.drinkName}">Delete</button></td>

      `;
      body.appendChild(tr);
    });

    attachDrinkRowHandlers();
  } catch (err) {
    console.error("Failed to load drinks", err);
  }
}

// bind button
function attachDrinkRowHandlers() {
  document.querySelectorAll(".edit-btn").forEach(btn => {
    btn.addEventListener("click", () => beginEditDrink(btn.dataset.name));
  });

  document.querySelectorAll(".delete-btn").forEach(btn => {
    btn.addEventListener("click", () => deleteDrink(btn.dataset.name));
  });
}

async function addOrUpdateDrink(evt) {
  evt.preventDefault();
  const status = document.getElementById("drinkStatus");

  const payload = {
    drinkName: document.getElementById("drinkNameInput").value.trim(),
    base: document.getElementById("baseInput").value.trim(),
    topping: document.getElementById("toppingInput").value.trim(),
  };

  const url = editingDrinkName
  ? `/shops/${encodeURIComponent(shopName)}/drinks/${encodeURIComponent(editingDrinkName)}`
  : `/shops/${encodeURIComponent(shopName)}/drinks`;

  const method = editingDrinkName ? "PUT" : "POST";


  try {
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const data = await res.json();
    status.textContent = data.message;

    if (!data.success) return;

    resetDrinkForm();
    await loadDrinks();
  } catch (err) {
    console.error(err);
    status.textContent = "Request failed.";
  }
}

async function deleteDrink(drinkName) {
  const confirmed = window.confirm("Delete this drink?");
  if (!confirmed) return;

  try {
    const res = await fetch(
      `/shops/${encodeURIComponent(shopName)}/drinks/${encodeURIComponent(drinkName)}`,
      { method: "DELETE" }
    );
    const data = await res.json();

    if (!data.success) {
      alert(data.message);
      return;
    }

    loadDrinks();
  } catch (err) {
    console.error(err);
    alert("Delete failed.");
  }
}

function beginEditDrink(drinkName) {
  editingDrinkName = drinkName;
  document.getElementById("drinkFormTitle").textContent = "Edit Drink";

  fetch(`/shops/${encodeURIComponent(shopName)}/drinks/${encodeURIComponent(drinkName)}`)
    .then(res => res.json())
    .then(d => {
      document.getElementById("drinkNameInput").value = d.drinkName;
      document.getElementById("baseInput").value = d.base;
      document.getElementById("toppingInput").value = d.topping;
    });
}

function resetDrinkForm() {
  editingDrinkName = null;
  document.getElementById("drinkFormTitle").textContent = "Add Drink";
  document.getElementById("drinkForm").reset();
  document.getElementById("drinkStatus").textContent = "";
}

function setupProjection() {
  const form = document.getElementById("projectionForm");
  form.addEventListener("submit", evt => {
    evt.preventDefault();
    const boxes = [...document.querySelectorAll("input[name='cols']")];
    currentProjection = boxes.filter(b => b.checked).map(b => b.value);

    if (currentProjection.length === 0) {
      alert("Select at least one column.");
      return;
    }

    loadDrinks();
  });
}

function setupDrinkForm() {
  document.getElementById("drinkForm").addEventListener("submit", addOrUpdateDrink);
  document.getElementById("cancelDrink").addEventListener("click", resetDrinkForm);
}

window.addEventListener("load", () => {
  loadShopInfo();
  loadDrinks();
  setupProjection();
  setupDrinkForm();
});