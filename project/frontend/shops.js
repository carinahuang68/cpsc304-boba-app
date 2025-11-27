async function loadShops() {
  try {
    const res = await fetch("/shops");
    if (!res.ok) throw new Error("Failed to load shops");

    const shops = await res.json();
    const body = document.getElementById("shopsTableBody");
    body.innerHTML = "";

    shops.forEach((s) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${s.shopName}</td>
        <td><button class="detail-btn" data-shopid="${s.shopID}">Detail</button></td>
        <td><button class="remove-btn danger" data-shopid="${s.shopID}">Remove</button></td>
      `;
      body.appendChild(tr);
    });

    attachDetailHandlers();
    attachRemoveHandlers();
  } catch (err) {
    console.error(err);
  }
}

function attachDetailHandlers() {
  document.querySelectorAll(".detail-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const shopID = btn.dataset.shopid;
      window.location.href = `/shopDetail.html?shopID=${encodeURIComponent(shopID)}`;
    });
  });
}

function attachRemoveHandlers() {
  document.querySelectorAll(".remove-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const shopID = btn.dataset.shopid;
      const confirmed = window.confirm("Delete this shop and all its drinks?");
      if (!confirmed) return;

      try {
        const res = await fetch(`/shops/${encodeURIComponent(shopID)}`, {
          method: "DELETE",
        });
        const data = await res.json();

        // backend permission for not logged in / customer / shopowner-not verified
        if (!data.success) {
          alert(data.message);
          return;
        }

        await loadShops();
      } catch (err) {
        console.error(err);
        alert("Delete failed.");
      }
    });
  });
}

function setupAddShopForm() {
  const form = document.getElementById("newShopForm");
  const nameInput = document.getElementById("shopNameInput");
  const locationInput = document.getElementById("locationInput");
  const descInput = document.getElementById("descInput");
  const statusDiv = document.getElementById("addShopStatus");
  const cancelBtn = document.getElementById("cancelAddShop");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    statusDiv.textContent = "";

    const payload = {
      shopName: nameInput.value.trim(),
      location: locationInput.value.trim(),
      description: descInput.value.trim(),
    };

    if (!payload.shopName || !payload.location) {
      statusDiv.textContent = "Shop name and location are required.";
      return;
    }

    try {
      const res = await fetch("/shops", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      statusDiv.textContent = data.message;

      // backend rejects for (not logged in / customer / shopowner-not verified)
      if (!data.success) return;

      // success (ShopOwner with verified)
      form.reset();
      await loadShops();
    } catch (err) {
      console.error(err);
      statusDiv.textContent = "Failed to add shop.";
    }
  });

  cancelBtn.addEventListener("click", () => {
    form.reset();
    statusDiv.textContent = "";
  });
}

window.addEventListener("load", () => {
  loadShops();
  setupAddShopForm();
});
