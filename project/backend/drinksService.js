const { withOracleDB } = require('./db');
const oracledb = require('oracledb');

// Drinks — projection
async function getDrinks(shopName, cols) {
  let selected = cols?.length > 0
    ? cols.map(c => `${c} AS "${c}"`).join(", ")
    : `drinkName AS "drinkName", base AS "base", topping AS "topping"`;

  return await withOracleDB(async (connection) => {
    const r = await connection.execute(
      `SELECT ${selected}
       FROM Drink
       WHERE shopName = :name
       ORDER BY drinkName`,
      [shopName],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    return r.rows;
  });
}

// One drink for editing
async function getDrink(shopName, drinkName) {
  return await withOracleDB(async (connection) => {
    const r = await connection.execute(
      `SELECT drinkName AS "drinkName", base AS "base", topping AS "topping"
       FROM Drink
       WHERE shopName = :s AND drinkName = :d`,
      [shopName, drinkName],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    return r.rows[0];
  });
}

// Duplicate check
async function drinkExists(shopName, drinkName) {
  return await withOracleDB(async (connection) => {
    const r = await connection.execute(
      `SELECT COUNT(*) FROM Drink WHERE shopName = :s AND drinkName = :d`,
      [shopName, drinkName]
    );
    return r.rows[0][0] > 0;
  });
}

// INSERT (with auto-generated ID + autoCommit)
async function insertDrink(shopName, drinkName, base, topping, email) {
  return await withOracleDB(async (connection) => {

    const r = await connection.execute(
      `SELECT NVL(MAX(drinkID), 0) + 1 FROM Drink`
    );
    const newID = r.rows[0][0];

    await connection.execute(
      `INSERT INTO Drink (drinkID, shopName, drinkName, base, topping, email)
       VALUES (:id, :s, :d, :b, :t, :e)`,
      { id: newID, s: shopName, d: drinkName, b: base, t: topping, e: email },
      { autoCommit: true }          //  *** HERE ***
    );

  });
}

// UPDATE (autoCommit)
async function updateDrink(shopName, drinkName, base, topping) {
  return await withOracleDB(async (connection) => {
    await connection.execute(
      `UPDATE Drink
       SET base = :b, topping = :t
       WHERE shopName = :s AND drinkName = :d`,
      { s: shopName, d: drinkName, b: base, t: topping },
      { autoCommit: true }         //  *** HERE ***
    );
  });
}

// DELETE (autoCommit)
async function deleteDrink(shopName, drinkName) {
  return await withOracleDB(async (connection) => {
    await connection.execute(
      `DELETE FROM Drink WHERE shopName = :s AND drinkName = :d`,
      [shopName, drinkName],
      { autoCommit: true }        //  *** HERE ***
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
