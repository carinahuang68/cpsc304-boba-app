async function loadShops() {
    const res = await fetch('/shops');
    const data = await res.json();
    const table = document.getElementById("shopsTable");
    table.innerHTML = data.map(r => `
      <tr>
        <td>${r.SHOPNAME}</td>
        <td>
          <button onclick="location.href='shopDetail.html?shopName=${r.SHOPNAME}'">
            Detail
          </button>
        </td>
        <td>
          <button onclick="deleteShop('${r.SHOPNAME}')">
            Delete
          </button>
        </td>
      </tr>
    `).join("");
  }
  
  
  async function deleteShop(name) {
    await fetch('/shops/delete', {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ shopName: name })
    });
    loadShops();
  }
  
  
  async function loadDrinks() {
    const res = await fetch('/drinks'); 
    const data = await res.json();
    const table = document.getElementById("drinksTable");
    table.innerHTML = data.map(d => `
      <tr>
        <td>${d.DRINKNAME}</td>
        <td>${d.BASE}</td>
        <td>${d.TOPPING}</td>
        <td>
          <button onclick="editDrink('${d.DRINKID}', '${d.DRINKNAME}', '${d.BASE}', '${d.TOPPING}', '${d.SHOPNAME}', '${d.EMAIL}')">
            Edit
          </button>
        </td>
      </tr>
    `).join("");
  }
  
  
  let editingID = null;
  
  function editDrink(id, name, base, topping, shopName, email) {
    editingID = id;
    document.getElementById("editBox").style.display = "block";
    drinkName.value = name;
    baseInput.value = base;
    toppingInput.value = topping;
    shopNameInput.value = shopName;
    emailInput.value = email;
  }
  
  async function saveDrink() {
    await fetch('/shops/drink/update', {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        drinkID: editingID,
        drinkName: drinkName.value,
        base: baseInput.value,
        topping: toppingInput.value,
        shopName: shopNameInput.value,
        email: emailInput.value
      })
    });
    //refreshing
    loadDrinks(); 
    document.getElementById("editBox").style.display = "none";
  }
  
  
  async function projection() {
    const cols = [...document.querySelectorAll(".colChk:checked")].map(x => x.value);
    const res = await fetch('/shops/drink/projection', {
      method: 'POST',
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ columns: cols })
    });
  
    const data = await res.json();
    //demo example for 2
    alert(JSON.stringify(data.drinks, null, 2)); 
  }
  
  
  loadShops();
  //update
  loadDrinks(); 
  