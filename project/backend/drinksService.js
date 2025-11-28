const { withOracleDB } = require('./db');
const oracledb = require('oracledb');

// drinks with selection
async function getDrinks(shopName, cols) {
  const selected = cols && cols.length > 0 ? cols.join(", ") : "drinkName, base, topping";
  return await withOracleDB(async (connection) => {
    const result = await connection.execute(
      `SELECT ${selected} FROM Drink WHERE shopName = :name ORDER BY drinkName`,
      [shopName],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    return result.rows;
  });
}

// one drink
async function getDrink(shopName, drinkName) {
  return await withOracleDB(async (connection) => {
    const result = await connection.execute(
      `SELECT drinkName, base, topping
       FROM Drink
       WHERE shopName = :s AND drinkName = :d`,
      [shopName, drinkName],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    return result.rows[0];
  });
}

// Check duplicate
async function drinkExists(shopName, drinkName) {
  return await withOracleDB(async (connection) => {
    const result = await connection.execute(
      `SELECT COUNT(*) FROM Drink WHERE shopName = :s AND drinkName = :d`,
      [shopName, drinkName]
    );
    return result.rows[0][0] > 0;
  });
}

// add drink
async function insertDrink(shopName, drinkName, base, topping) {
  return await withOracleDB(async (connection) => {
    await connection.execute(
      `INSERT INTO Drink (shopName, drinkName, base, topping)
       VALUES (:s, :d, :b, :t)`,
      { s: shopName, d: drinkName, b: base, t: topping }
    );
  });
}

// Update drink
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

// Delete drink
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
