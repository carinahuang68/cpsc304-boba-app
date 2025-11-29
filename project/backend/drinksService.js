const { withOracleDB } = require('./db');
const oracledb = require('oracledb');

// drinks with projection
async function getDrinks(shopName, cols) {
  let selected;

  if (cols && cols.length > 0) {
    selected = cols.map(c => `${c} AS "${c}"`).join(", ");
  } else {
    selected = `drinkName AS "drinkName", base AS "base", topping AS "topping"`;
  }

  return await withOracleDB(async (connection) => {
    const result = await connection.execute(
      `SELECT ${selected}
       FROM Drink 
       WHERE shopName = :name
       ORDER BY drinkName`,
      [shopName],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    return result.rows;
  });
}

// one drink for editing
async function getDrink(shopName, drinkName) {
  return await withOracleDB(async (connection) => {
    const result = await connection.execute(
      `SELECT drinkName AS "drinkName", base AS "base", topping AS "topping"
       FROM Drink
       WHERE shopName = :s AND drinkName = :d`,
      [shopName, drinkName],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    return result.rows[0];
  });
}

// duplicate check
async function drinkExists(shopName, drinkName) {
  return await withOracleDB(async (connection) => {
    const result = await connection.execute(
      `SELECT COUNT(*) FROM Drink WHERE shopName = :s AND drinkName = :d`,
      [shopName, drinkName]
    );
    return result.rows[0][0] > 0;
  });
}

// Insert drink with auto generated drinkID
async function insertDrink(shopName, drinkName, base, topping) {
  return await withOracleDB(async (connection) => {
    try {
        const r = await connection.execute(
            `SELECT NVL(MAX(drinkID), 0) + 1 FROM Drink`
          );
          const newID = r.rows[0][0];
      
          await connection.execute(
            `INSERT INTO Drink (drinkID, shopName, drinkName, base, topping, createDate)
             VALUES (:id, :s, :d, :b, :t, SYSDATE)`,
            { id: newID, s: shopName, d: drinkName, b: base, t: topping }
          );
    } catch (err) {
        console.log(err);
    }
    
  });
}

// update
async function updateDrink(shopName, drinkName, base, topping) {
  return await withOracleDB(async (connection) => {
    await connection.execute(
      `UPDATE Drink
       SET base = :b, topping = :t
       WHERE shopName = :s AND drinkName = :d`,
      { s: shopName, d: drinkName, b: base, t: topping }
    );
  });
}

// delete
async function deleteDrink(shopName, drinkName) {
  return await withOracleDB(async (connection) => {
    await connection.execute(
      `DELETE FROM Drink
       WHERE shopName = :s AND drinkName = :d`,
      [shopName, drinkName]
    );
  });
}

module.exports = {
  getDrinks,
  getDrink,
  drinkExists,
  insertDrink,
  updateDrink,
  deleteDrink
};
