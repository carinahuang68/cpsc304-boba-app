const { withOracleDB } = require('./db');
const oracledb = require('oracledb');

// get all shops (for shops.html table)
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

// get single shop detail — JOIN AtLocation
async function getShopByName(name) {
  return await withOracleDB(async (connection) => {
    const result = await connection.execute(
      `SELECT s.shopName,
              s.description,
              a.address,
              a.region
       FROM Shop s
       JOIN AtLocation a ON s.shopName = a.shopName
       WHERE s.shopName = :name`,
      [name],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    return result.rows[0];
  });
}

// duplicate shopName check
async function shopNameExists(name) {
  return await withOracleDB(async (connection) => {
    const r = await connection.execute(
      `SELECT COUNT(*) FROM Shop WHERE shopName = :name`,
      [name]
    );
    return r.rows[0][0] > 0;
  });
}

// insert into Shop
async function insertShop(name, description) {
  return await withOracleDB(async (connection) => {
    await connection.execute(
      `INSERT INTO Shop (shopName, description)
       VALUES (:name, :desc)`,
      { name, desc: description }
    );
  });
}

// insert into AtLocation
async function insertLocation(name, address) {
  return await withOracleDB(async (connection) => {
    await connection.execute(
      `INSERT INTO AtLocation (address, region, shopName)
       VALUES (:addr, NULL, :name)`,
      { addr: address, name }
    );
  });
}

// delete drinks + shop
async function deleteShopWithDrinks(name) {
  return await withOracleDB(async (connection) => {
    await connection.execute(`DELETE FROM Drink WHERE shopName = :name`, [name]);
    await connection.execute(`DELETE FROM Shop WHERE shopName = :name`, [name]);
  });
}

module.exports = {
  getAllShops,
  getShopByName,
  shopNameExists,
  insertShop,
  insertLocation,
  deleteShopWithDrinks
};
