const oracle = require('./db'); 

//delete shop
async function deleteShop(shopName) {
  return oracle(async (conn) => {
    const sql = `DELETE FROM Shop WHERE shopName = :shopName`;
    await conn.execute(sql, { shopName }, { autoCommit: true });
    return { success: true };
  });
}

// update for drinks
async function updateDrink(data) {
  return oracle(async (conn) => {
    const sql = `
      UPDATE Drink
      SET base = :base,
          topping = :topping,
          drinkName = :drinkName,
          shopName = :shopName,
          email = :email
      WHERE drinkID = :drinkID
    `;
    await conn.execute(sql, data, { autoCommit: true });
    return { success: true };
  });
}

//projection drinks for selecting columns 
async function projectionDrinks(columns) {
  return oracle(async (conn) => {
    const allowed = ["drinkID","drinkName","base","topping","shopName","email"];
    const col = columns.filter(c => allowed.includes(c));
    const colStr = col.length ? col.join(",") : "*";
    const sql = `SELECT ${colStr} FROM Drink`;
    const result = await conn.execute(sql);
    return result.rows;
  });
}

module.exports = { deleteShop, updateDrink, projectionDrinks };
