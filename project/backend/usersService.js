const { withOracleDB, testOracleConnection } = require('./db');
const oracledb = require('oracledb');

async function loginCustomer(email) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT * FROM Customer WHERE email=:email`,
            [email],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );
        return result.rows[0];
    })
    .catch((err) => {
        console.error(err);
        return false;
    });
}

async function loginShopOwner(email) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT * FROM ShopOwner WHERE email=:email`,
            [email],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );
        return result.rows[0];
    }).catch(() => {
        return false;
    });
}

// JOIN
async function fetchEarnedBadges(email) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT b.bname, b.criteria 
             FROM Earn e JOIN Badge b On b.bname = e.bname 
             WHERE e.email=:email AND achieved=1`,
            [email],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );
        return result.rows;
    }).catch(() => {
        return false;
    });
}

async function fetchNumReviews(email) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT COUNT(*)
             FROM PostedReview
             WHERE post_email=:email`,
            [email]
        );
        return result.rows[0][0];
    }).catch(() => {
        return false;
    });
}



module.exports = {
    loginCustomer,
    loginShopOwner,
    fetchEarnedBadges,
    fetchNumReviews
}

