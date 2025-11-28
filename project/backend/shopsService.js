const { withOracleDB } = require('./db');
const oracledb = require('oracledb');

// all shops
async function getAllShops() {
  return await withOracleDB(async (connection) => {
    const result = await connection.execute(
      `SELECT shopName AS "shopName"
       FROM Shop
       ORDER BY shopName`,
      [],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    return result.rows;
  });
}

// detail of one shop 
async function getShopByName(name) {
  return await withOracleDB(async (connection) => {
    const result = await connection.execute(
      `SELECT 
         s.shopName AS "shopName",
         s.description AS "description",
         l.address AS "address"
       FROM Shop s
       LEFT JOIN AtLocation l ON s.shopName = l.shopName
       WHERE s.shopName = :name`,
      [name],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    return result.rows[0];
  });
}

// Check duplicate shopName
async function shopNameExists(name) {
  return await withOracleDB(async (connection) => {
    const r = await connection.execute(
      `SELECT COUNT(*) FROM Shop WHERE shopName = :name`,
      [name]
    );
    return r.rows[0][0] > 0;
  });
}

// Insert new shop + location
async function insertShop(name, address, description) {
  return await withOracleDB(async (connection) => {
    await connection.execute(
      `INSERT INTO Shop (shopName, description)
       VALUES (:name, :desc)`,
      { name, desc: description }
    );

    await connection.execute(
      `INSERT INTO AtLocation (address, shopName)
       VALUES (:addr, :name)`,
      { addr: address, name }
    );
  });
}

// Delete shop + drinks
async function deleteShopWithDrinks(name) {
  return await withOracleDB(async (connection) => {
    await connection.execute(`DELETE FROM Drink WHERE shopName = :name`, [name]);
    await connection.execute(`DELETE FROM Shop WHERE shopName = :name`, [name]);
  });
}

module.exports = {
  getAllShops,
  getShopByName,
  insertShop,
  deleteShopWithDrinks,
  shopNameExists
};
