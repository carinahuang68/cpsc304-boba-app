const urlParams = new URLSearchParams(window.location.search);
const shopName = urlParams.get("shopName");

let currentProjection = ["drinkName", "base", "topping"];
let editingDrinkName = null;

// load shop info
async function loadShopInfo() {
  try {
    const res = await fetch(`/shops/${encodeURIComponent(shopName)}`, {
      credentials: "include"
    });
    const data = await res.json();
    if (!data || !data.shopName) return;

    document.getElementById("shopNameHeader").textContent = data.shopName;
    document.getElementById("locationText").textContent = data.address;
    document.getElementById("descriptionText").textContent = data.description ?? "";
  } catch (err) {
    console.error("Failed to load shop info", err);
  }
}

// load drinks table
async function loadDrinks() {
  try {
    const qs = currentProjection.map(c => `cols=${encodeURIComponent(c)}`).join("&");
    const res = await fetch(`/shops/${encodeURIComponent(shopName)}/drinks?${qs}`, {
      credentials: "include"
    });
    const drinks = await res.json();

    const headRow = document.getElementById("drinksHeaderRow");
    const body = document.getElementById("drinksTableBody");

    // table header
    headRow.innerHTML = "";
    currentProjection.forEach(col => {
      const th = document.createElement("th");
      th.textContent =
        col === "drinkName" ? "Drink Name" :
        col === "base" ? "Base" : "Topping";
      headRow.appendChild(th);
    });
    headRow.innerHTML += "<th></th><th></th>"; // edit, delete

    // table body
    body.innerHTML = "";
    drinks.forEach(d => {
      const tr = document.createElement("tr");
      let colsHTML = "";
      currentProjection.forEach(col => {
        colsHTML += `<td>${d[col]}</td>`;
      });

      tr.innerHTML = `
        ${colsHTML}
        <td><button class="edit-btn btn btn-primary" data-name="${d.drinkName}">Edit</button></td>
        <td><button class="delete-btn btn btn-danger" data-name="${d.drinkName}">Delete</button></td>
      `;
      body.appendChild(tr);
    });

    attachDrinkRowHandlers();
  } catch (err) {
    console.error("Failed to load drinks", err);
  }
}

// button handlers for rows
function attachDrinkRowHandlers() {
  document.querySelectorAll(".edit-btn").forEach(btn =>
    btn.addEventListener("click", () => beginEditDrink(btn.dataset.name))
  );
  document.querySelectorAll(".delete-btn").forEach(btn =>
    btn.addEventListener("click", () => deleteDrink(btn.dataset.name))
  );
}

// add or update drink
async function addOrUpdateDrink(evt) {
  evt.preventDefault();
  const status = document.getElementById("drinkStatus");

  const payload = {
    drinkName: document.getElementById("drinkNameInput").value.trim(),
    base: document.getElementById("baseInput").value.trim(),
    topping: document.getElementById("toppingInput").value.trim(),
  };

  console.log(payload);

  const url = editingDrinkName
    ? `/shops/${encodeURIComponent(shopName)}/drinks/${encodeURIComponent(editingDrinkName)}`
    : `/shops/${encodeURIComponent(shopName)}/drinks`;

  const method = editingDrinkName ? "PUT" : "POST";

  try {
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      credentials: "include",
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

// delete drink
async function deleteDrink(drinkName) {
  if (!window.confirm("Delete this drink?")) return;

  const res = await fetch(
    `/shops/${encodeURIComponent(shopName)}/drinks/${encodeURIComponent(drinkName)}`,
    { method: "DELETE", credentials: "include" }
  );
  const data = await res.json();

  alert(data.message);
  if (data.success) loadDrinks();
}

// begin edit drink
function beginEditDrink(drinkName) {
  editingDrinkName = drinkName;
  document.getElementById("drinkFormTitle").textContent = "Edit Drink";

  fetch(`/shops/${encodeURIComponent(shopName)}/drinks/${encodeURIComponent(drinkName)}`, {
    credentials: "include"
  })
    .then(res => res.json())
    .then(d => {
      document.getElementById("drinkNameInput").value = d.drinkName;
      document.getElementById("baseInput").value = d.base;
      document.getElementById("toppingInput").value = d.topping;
    });
}

// reset form
function resetDrinkForm() {
  editingDrinkName = null;
  document.getElementById("drinkFormTitle").textContent = "Add Drink";
  document.getElementById("drinkForm").reset();
  document.getElementById("drinkStatus").textContent = "";
}

// projection handler
function setupProjection() {
  document.getElementById("projectionForm").addEventListener("submit", evt => {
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

// add form handler
function setupDrinkForm() {
  document.getElementById("drinkForm").addEventListener("submit", addOrUpdateDrink);
  document.getElementById("cancelDrink").addEventListener("click", resetDrinkForm);
}

// on page load
window.addEventListener("load", () => {
  loadShopInfo();
  loadDrinks();
  setupProjection();
  setupDrinkForm();
});
