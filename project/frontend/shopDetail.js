// Get shopName from URL shopName
const params = new URLSearchParams(window.location.search);
const shopName = params.get("shopName");

// Redirect if no shopName passed
if (!shopName) {
  alert("Missing shopName");
  location.href = "/shops.html";
}

document.getElementById("shopName").innerText = shopName;

// Load shop detail from backend
async function loadShopDetail() {
  const res = await fetch(`/shops/detail/${shopName}`);
  const data = await res.json();

  // Handle shop info
  if (!data.shop) {
    document.getElementById("shopInfo").innerText = "Shop not found";
    return;
  }

  const s = data.shop;
  document.getElementById("shopInfo").innerText =
    `Address: ${s.ADDRESS || "Unknown"}   |   Contact: ${s.EMAIL || "Unknown"}`;

  // Drinks list
  const table = document.getElementById("drinkTable");
  table.innerHTML = data.drinks.length
    ? data.drinks.map(d => `
      <tr>
        <td>${d.DRINKNAME}</td>
        <td>${d.BASE}</td>
        <td>${d.TOPPING}</td>
      </tr>
    `).join("")
    : "<tr><td colspan='3'>No drinks found</td></tr>";
}

loadShopDetail();
