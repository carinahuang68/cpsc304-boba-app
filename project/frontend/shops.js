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
        <td><button class="detail-btn" data-name="${s.shopName}">Detail</button></td>
        <td><button class="remove-btn danger" data-name="${s.shopName}">Remove</button></td>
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
      const shopName = btn.dataset.name;
      window.location.href = `/shopDetail.html?shopName=${encodeURIComponent(shopName)}`;
    });
  });
}

function attachRemoveHandlers() {
  document.querySelectorAll(".remove-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const shopName = btn.dataset.name;
      const confirmed = window.confirm("Delete this shop and all its drinks?");
      if (!confirmed) return;

      try {
        const res = await fetch(`/shops/${encodeURIComponent(shopName)}`, { method: "DELETE" });
        const data = await res.json();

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
