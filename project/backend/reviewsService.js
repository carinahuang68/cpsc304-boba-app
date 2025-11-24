const oracledb = require('oracledb');
const loadEnvFile = require('../utils/envUtil');
const envVariables = loadEnvFile('./.env');

const dbConfig = {
    user: envVariables.ORACLE_USER,
    password: envVariables.ORACLE_PASS,
    connectString: `${envVariables.ORACLE_HOST}:${envVariables.ORACLE_PORT}/${envVariables.ORACLE_DBNAME}`,
    poolMin: 1,
    poolMax: 3,
    poolIncrement: 1,
    poolTimeout: 60
};

async function initializeConnectionPool() {
    try {
        await oracledb.createPool(dbConfig);
        console.log('Connection pool started');
    } catch (err) {
        console.error('Initialization error: ' + err.message);
    }
}

initializeConnectionPool();

async function withOracleDB(action) {
    let connection;
    try {
        connection = await oracledb.getConnection();
        return await action(connection);
    } catch (err) {
        console.error(err);
        throw err;
    } finally {
        if (connection) {
            try { await connection.close(); } catch (err) { console.error(err); }
        }
    }
}

// Insert a new review
async function insertReview({ shopName, drinkName, rating, reviewComment, price = 5.0, post_email = 'alice@gmail.com' }) {
    return await withOracleDB(async (connection) => {
        // find drinkID
        const drinkRes = await connection.execute(
            `SELECT drinkID FROM Drink WHERE shopName = :shop AND drinkName = :drink`,
            [shopName, drinkName]
        );

        let drinkID;
        if (drinkRes.rows.length > 0) {
            drinkID = drinkRes.rows[0][0];
        } else {
            throw new Error('Drink not found');
        }

        const result = await connection.execute(
            `INSERT INTO PostedReview 
            (reviewID, rating, reviewComment, price, post_email, postDate, drinkID, iceLevel, sugarLevel, drinkSize, extraTopping)
            VALUES (POSTEDREVIEW_SEQ.NEXTVAL, :rating, :comment, :price, :email, SYSTIMESTAMP, :drinkID, 0, 0, 'Medium', 'None')`,
            { rating, comment: reviewComment, price, email: post_email, drinkID },
            { autoCommit: true }
        );

        return result.rowsAffected && result.rowsAffected > 0;
    }).catch(err => {
        console.error(err);
        return false;
    });
}

// TEMPORARY: minimal searchReviews to always return first 5 reviews
async function searchReviews({ offset = 0, limit = 5 } = {}) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT pr.reviewID, pr.rating, pr.reviewComment, c.email AS post_email,
                    d.drinkName, d.shopName
             FROM PostedReview pr
             JOIN Drink d ON pr.drinkID = d.drinkID
             JOIN Customer c ON pr.post_email = c.email
             ORDER BY pr.postDate DESC
             OFFSET :offset ROWS FETCH NEXT :limit ROWS ONLY`,
            { offset, limit },
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );
        console.log('DEBUG: searchReviews result:', result.rows); // logging
        return result.rows;
    }).catch(err => {
        console.error('ERROR in searchReviews:', err);
        return [];
    });
}


module.exports = { insertReview, searchReviews };
