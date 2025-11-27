const urlParams = new URLSearchParams(window.location.search);
const shopID = urlParams.get("shopID");

let currentProjection = ["drinkName", "base", "topping"];
let editingDrinkID = null;

async function loadShopInfo() {
  try {
    const res = await fetch(`/shops/${encodeURIComponent(shopID)}`);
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
    const res = await fetch(`/shops/${encodeURIComponent(shopID)}/drinks?${qs}`);
    const drinks = await res.json();

    const headRow = document.getElementById("drinksHeaderRow");
    const body = document.getElementById("drinksTableBody");

    headRow.innerHTML = "";
    currentProjection.forEach(col => {
      const th = document.createElement("th");
      th.textContent = col === "drinkName" ? "Drink Name" :
                       col === "base" ? "Base" : "Topping";
      headRow.appendChild(th);
    });
    headRow.innerHTML += "<th></th><th></th>";

    body.innerHTML = "";
    drinks.forEach(d => {
      const tr = document.createElement("tr");
      let colsHTML = "";
      currentProjection.forEach(col => {
        colsHTML += `<td>${d[col]}</td>`;
      });

      tr.innerHTML = `
        ${colsHTML}
        <td><button class="edit-btn" data-id="${d.drinkID}">Edit</button></td>
        <td><button class="delete-btn danger" data-id="${d.drinkID}">Delete</button></td>
      `;
      body.appendChild(tr);
    });

    attachDrinkRowHandlers();
  } catch (err) {
    console.error("Failed to load drinks", err);
  }
}

function attachDrinkRowHandlers() {
  document.querySelectorAll(".edit-btn").forEach(btn => {
    btn.addEventListener("click", () => beginEditDrink(btn.dataset.id));
  });

  document.querySelectorAll(".delete-btn").forEach(btn => {
    btn.addEventListener("click", () => deleteDrink(btn.dataset.id));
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

  const url = editingDrinkID
    ? `/drinks/${encodeURIComponent(editingDrinkID)}`
    : `/shops/${encodeURIComponent(shopID)}/drinks`;

  const method = editingDrinkID ? "PUT" : "POST";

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

async function deleteDrink(id) {
  const confirmed = window.confirm("Delete this drink?");
  if (!confirmed) return;

  try {
    const res = await fetch(`/drinks/${encodeURIComponent(id)}`, { method: "DELETE" });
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

function beginEditDrink(id) {
  editingDrinkID = id;
  document.getElementById("drinkFormTitle").textContent = "Edit Drink";

  fetch(`/drinks/${encodeURIComponent(id)}`)
    .then(res => res.json())
    .then(d => {
      document.getElementById("drinkNameInput").value = d.drinkName;
      document.getElementById("baseInput").value = d.base;
      document.getElementById("toppingInput").value = d.topping;
    });
}

function resetDrinkForm() {
  editingDrinkID = null;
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
