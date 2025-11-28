const { withOracleDB } = require('./db');
const oracledb = require('oracledb');

// all shops
async function getAllShops() {
  return await withOracleDB(async (connection) => {
    const result = await connection.execute(
      `SELECT shopName FROM Shop ORDER BY shopName`,
      [],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    return result.rows;
  });
}

// shop detail
async function getShopByName(name) {
  return await withOracleDB(async (connection) => {
    const result = await connection.execute(
      `SELECT shopName, location, description
       FROM Shop
       WHERE shopName = :name`,
      [name],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    return result.rows[0];
  });
}

// shopName duplicate
async function shopNameExists(name) {
  return await withOracleDB(async (connection) => {
    const r = await connection.execute(
      `SELECT COUNT(*) FROM Shop WHERE shopName = :name`,
      [name]
    );
    return r.rows[0][0] > 0;
  });
}

// add shop
async function insertShop(name, location, description) {
  return await withOracleDB(async (connection) => {
    await connection.execute(
      `INSERT INTO Shop (shopName, location, description)
       VALUES (:name, :loc, :desc)`,
      { name, loc: location, desc: description }
    );
  });
}

// Delete shop and drinks 
async function deleteShopWithDrinks(name) {
  return await withOracleDB(async (connection) => {
    // delete drinks first (because FK might not be cascade)
    await connection.execute(
      `DELETE FROM Drink WHERE shopName = :name`,
      [name]
    );

    // delete shop
    await connection.execute(
      `DELETE FROM Shop WHERE shopName = :name`,
      [name]
    );
  });
}

module.exports = {
  getAllShops,
  getShopByName,
  insertShop,
  deleteShopWithDrinks,
  shopNameExists
};
