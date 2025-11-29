const { withOracleDB } = require('./db');
const oracledb = require('oracledb');

// get all shops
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

// get shop detail (JOIN AtLocation)
async function getShopByName(name) {
  return await withOracleDB(async (connection) => {
    const result = await connection.execute(
      `SELECT s.shopName AS "shopName",
              a.address AS "address",
              s.description AS "description"
       FROM Shop s
       JOIN AtLocation a
       ON s.shopName = a.shopName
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
      `SELECT COUNT(*) 
       FROM Shop 
       WHERE shopName = :name`,
      [name]
    );
    return r.rows[0][0] > 0;
  });
}

// INSERT shop + location (with autoCommit TRUE)
async function insertShop(shopName, address, description) {
  return await withOracleDB(async (connection) => {
    // Insert Shop
    await connection.execute(
      `INSERT INTO Shop (shopName, description)
       VALUES (:n, :d)`,
      { n: shopName, d: description }
    );

    // Insert AtLocation 
    await connection.execute(
      `INSERT INTO AtLocation (address, region, shopName)
       VALUES (:a, 'Unknown', :n)`,
      { a: address, n: shopName },
      { autoCommit: true }   // ★ commit executed here so both are saved
    );
  });
}

// delete shop (cascade will delete AtLocation automatically)
async function deleteShopWithDrinks(shopName) {
  return await withOracleDB(async (connection) => {
    // delete drinks
    await connection.execute(
      `DELETE FROM Drink WHERE shopName = :n`,
      [shopName]
    );

    // delete shop
    await connection.execute(
      `DELETE FROM Shop WHERE shopName = :n`,
      [shopName],
      { autoCommit: true }  // ★ commit delete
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
