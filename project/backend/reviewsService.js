const oracledb = require('oracledb');
const { withOracleDB } = require('./db');

// ---------- INSERT PostedReview ----------

async function insertReview({
    shopName,
    drinkName,
    rating,
    reviewComment,
    price = 5.0,
    post_email = 'alice@gmail.com',
    iceLevel = 0,
    sugarLevel = 0,
    drinkSize = 'Medium',
    extraTopping = 'None',
}) {
    return await withOracleDB(async (connection) => {
        // 1. Lookup drinkID using selected shopName + drinkName
        const drinkRes = await connection.execute(
            `SELECT drinkID
             FROM Drink
             WHERE shopName = :shop
               AND drinkName = :drink`,
            {
                shop: shopName,
                drink: drinkName,
            }
        );

        if (!drinkRes.rows || drinkRes.rows.length === 0) {
            throw new Error('Drink not found');
        }

        const drinkID = drinkRes.rows[0][0];

        // 2. Ensure matching row exists in Customization
        const custRes = await connection.execute(
            `SELECT 1
             FROM Customization
             WHERE iceLevel     = :iceLevel
               AND sugarLevel   = :sugarLevel
               AND drinkSize    = :drinkSize
               AND extraTopping = :extraTopping`,
            {
                iceLevel,
                sugarLevel,
                drinkSize,
                extraTopping,
            }
        );

        // If no such row currently exists, insert it into Customization
        if (!custRes.rows || custRes.rows.length === 0) {
            await connection.execute(
                `INSERT INTO Customization 
                     (iceLevel, sugarLevel, drinkSize, extraTopping)
                 VALUES
                     (:iceLevel, :sugarLevel, :drinkSize, :extraTopping)`,
                {
                    iceLevel,
                    sugarLevel,
                    drinkSize,
                    extraTopping,
                }
            );
        }

        // 3. Finally, INSERT the review into PostedReview
        const result = await connection.execute(
            `INSERT INTO PostedReview 
                 (reviewID, rating, reviewComment, price, post_email, postDate, 
                  drinkID, iceLevel, sugarLevel, drinkSize, extraTopping)
             VALUES (
                 (SELECT NVL(MAX(reviewID), 0) + 1 FROM PostedReview),
                 :rating,
                 :reviewComment,
                 :price,
                 :email,
                 SYSTIMESTAMP,
                 :drinkID,
                 :iceLevel,
                 :sugarLevel,
                 :drinkSize,
                 :extraTopping
             )`,
            {
                rating,
                reviewComment,
                price,
                email: post_email,
                drinkID,
                iceLevel,
                sugarLevel,
                drinkSize,
                extraTopping,
            },
            { autoCommit: true }
        );

        return result.rowsAffected > 0;
    }).catch((err) => {
        console.error('insertReview error:', err);
        return false;
    });
}

// ---------- Shop and Drink logic for posting reviews ----------

async function getAllShops() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT DISTINCT shopName
             FROM Drink
             ORDER BY shopName`
        );
        // e.g. [ [ 'Chatime' ], [ 'Gong Cha' ], ... ]
        return result.rows;
    }).catch((err) => {
        console.error('getAllShops error:', err);
        return [];
    });
}

async function getDrinksForShop(shopName) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT drinkName
             FROM Drink
             WHERE shopName = :shopName
             ORDER BY drinkName`,
            { shopName }
        );
        return result.rows;
    }).catch((err) => {
        console.error('getDrinksForShop error:', err);
        return [];
    });
}

// ---------- SELECTION with AND (search filters) ----------

async function searchReviews({ rating = null, shopName = null, drinkName = null } = {}) {
    return await withOracleDB(async (connection) => {
        const sql = `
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
                c.email       AS post_email,
                c.nickname,
                d.drinkName,
                d.shopName
            FROM PostedReview pr
                 JOIN Drink    d ON pr.drinkID    = d.drinkID
                 JOIN Customer c ON pr.post_email = c.email
            WHERE
                  ( :rating    IS NULL OR pr.rating       = :rating )
              AND ( :shopName  IS NULL OR UPPER(d.shopName)  LIKE UPPER(:shopName) )
              AND ( :drinkName IS NULL OR UPPER(d.drinkName) LIKE UPPER(:drinkName) )
            ORDER BY pr.postDate DESC
            FETCH NEXT 20 ROWS ONLY
        `;

        const binds = {
            rating: rating ?? null,
            shopName: shopName ? `%${shopName}%` : null,
            drinkName: drinkName ? `%${drinkName}%` : null,
        };

        const result = await connection.execute(sql, binds, {
            outFormat: oracledb.OUT_FORMAT_OBJECT,
        });

        return result.rows;
    });
}

// ---------- Aggregation with GROUP BY and HAVING (shops with avg rating >= 4) ----------

async function getTopShops() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT
                 d.shopName          AS shopName,
                 AVG(pr.rating)      AS avgRating,
                 COUNT(*)            AS numReviews
             FROM PostedReview pr
                  JOIN Drink d ON pr.drinkID = d.drinkID
             GROUP BY d.shopName
             HAVING AVG(pr.rating) >= 4.0
             ORDER BY
                 avgRating  DESC,
                 numReviews DESC,
                 d.shopName`,
            {},
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        return result.rows;
    }).catch((err) => {
        console.error('getTopShops error:', err);
        return [];
    });
}

module.exports = {
    insertReview,
    searchReviews,
    getAllShops,
    getDrinksForShop,
    getTopShops,
};
