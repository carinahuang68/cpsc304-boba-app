// backend/reviewsService.js
const oracledb = require('oracledb');
const loadEnvFile = require('../utils/envUtil');
const env = loadEnvFile('./.env');

const dbConfig = {
    user: env.ORACLE_USER,
    password: env.ORACLE_PASS,
    connectString: `${env.ORACLE_HOST}:${env.ORACLE_PORT}/${env.ORACLE_DBNAME}`,
    poolMin: 1,
    poolMax: 3,
    poolIncrement: 1,
    poolTimeout: 60
};

// start pool once
async function initPool() {
    try {
        await oracledb.createPool(dbConfig);
        console.log('reviewsService: connection pool started');
    } catch (err) {
        console.error('reviewsService: pool init error:', err.message);
    }
}
initPool();

async function withOracleDB(action) {
    let conn;
    try {
        conn = await oracledb.getConnection();
        return await action(conn);
    } finally {
        if (conn) {
            try { await conn.close(); } catch { }
        }
    }
}

// ---------- INSERT REVIEW ----------

async function insertReview({ shopName, drinkName, rating, reviewComment, price = 5.0, post_email = 'alice@gmail.com' }) {
    return await withOracleDB(async (connection) => {
        const drinkRes = await connection.execute(
            `SELECT drinkID FROM Drink WHERE shopName = :shop AND drinkName = :drink`,
            [shopName, drinkName]
        );

        if (drinkRes.rows.length === 0) {
            throw new Error('Drink not found');
        }

        const drinkID = drinkRes.rows[0][0];

        const result = await connection.execute(
            `INSERT INTO PostedReview 
        (reviewID, rating, reviewComment, price, post_email, postDate, drinkID, iceLevel, sugarLevel, drinkSize, extraTopping)
       VALUES (POSTEDREVIEW_SEQ.NEXTVAL, :rating, :comment, :price, :email, SYSTIMESTAMP, :drinkID, 0, 0, 'Medium', 'None')`,
            { rating, comment: reviewComment, price, email: post_email, drinkID },
            { autoCommit: true }
        );

        return result.rowsAffected && result.rowsAffected > 0;
    }).catch(err => {
        console.error('insertReview error:', err);
        return false;
    });
}

// ---------- SELECTION ----------

async function searchReviews({ rating = null, shopName = '', drinkName = '' } = {}) {
  return await withOracleDB(async (connection) => {

    let sql = `
      SELECT
        pr.reviewID,
        pr.rating,
        pr.reviewComment,
        pr.price,
        pr.iceLevel,
        pr.sugarLevel,
        pr.drinkSize,
        pr.extraTopping,
        pr.postDate,
        c.email    AS post_email,
        c.nickname AS nickname,
        d.drinkName,
        d.shopName
      FROM PostedReview pr
      JOIN Drink d   ON pr.drinkID = d.drinkID
      JOIN Customer c ON pr.post_email = c.email
      WHERE 1=1
    `;

    const binds = {};

    // rating = ?
    if (rating !== null && rating !== undefined && rating !== '') {
      sql += ` AND pr.rating = :rating`;
      binds.rating = rating;
    }

    // shopName contains (case-insensitive)
    if (shopName && shopName.trim() !== '') {
      sql += ` AND UPPER(d.shopName) LIKE UPPER(:shopName)`;
      binds.shopName = `%${shopName.trim()}%`;
    }

    // drinkName contains (case-insensitive)
    if (drinkName && drinkName.trim() !== '') {
      sql += ` AND UPPER(d.drinkName) LIKE UPPER(:drinkName)`;
      binds.drinkName = `%${drinkName.trim()}%`;
    }

    sql += `
      ORDER BY pr.postDate DESC
      FETCH NEXT 10 ROWS ONLY
    `;

    const result = await connection.execute(sql, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT
    });

    console.log('DEBUG searchReviews SQL:', sql, 'binds=', binds, 'rows=', result.rows.length);
    return result.rows;
  }).catch(err => {
    console.error('searchReviews error:', err);
    return [];
  });
}

module.exports = { insertReview, searchReviews };
