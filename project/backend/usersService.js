const { withOracleDB, testOracleConnection } = require('./db');

async function loginCustomer(email) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT * FROM Customer WHERE email=:email`,
            [email]
        );
        return result.rows[0];
    }).catch(() => {
        return false;
    });
}

async function loginShopOwner(email) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT * FROM ShopOwner WHERE email=:email`,
            [email]
        );
        return result.rows[0];
    }).catch(() => {
        return false;
    });
}

module.exports = {
    loginCustomer,
    loginShopOwner
}

