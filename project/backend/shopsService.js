const { withOracleDB } = require('./db');
const oracledb = require('oracledb');

//All shops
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

//use shopname to get shop detail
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

//should not have duplicate shopname
async function shopNameExists(name) {
  return await withOracleDB(async (connection) => {
    const r = await connection.execute(
      `SELECT COUNT(*) FROM Shop WHERE shopName = :name`,
      [name]
    );
    return r.rows[0][0] > 0;
  });
}

// add shops
async function insertShop(name, location, description) {
  return await withOracleDB(async (connection) => {
    await connection.execute(
      `INSERT INTO Shop (shopName, location, description)
       VALUES (:name, :loc, :desc)`,
      { name, loc: location, desc: description }
    );
  });
}

module.exports = {
  getAllShops,
  getShopByName,
  insertShop,
  shopNameExists
};
