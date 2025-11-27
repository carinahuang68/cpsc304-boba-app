const oracledb = require('oracledb');
const { withOracleDB } = require('./db');

// insert into PostedReview; ensure customization row exists
async function insertReview({
    shopName,
    drinkName,
    rating,
    reviewComment,
    price = 5.0,
    post_email,
    iceLevel = 0,
    sugarLevel = 0,
    drinkSize = 'Medium',
    extraTopping = 'None',
}) {
    return await withOracleDB(async (connection) => {
        const drinkResult = await connection.execute(
            `SELECT drinkID
             FROM Drink
             WHERE shopName = :shopName
               AND drinkName = :drinkName`,
            { shopName, drinkName },
        );

        if (!drinkResult.rows || drinkResult.rows.length === 0) {
            return false;
        }
        const drinkID = drinkResult.rows[0][0];

        const custResult = await connection.execute(
            `SELECT 1
             FROM Customization
             WHERE iceLevel     = :iceLevel
               AND sugarLevel   = :sugarLevel
               AND drinkSize    = :drinkSize
               AND extraTopping = :extraTopping`,
            { iceLevel, sugarLevel, drinkSize, extraTopping },
        );

        if (!custResult.rows || custResult.rows.length === 0) {
            await connection.execute(
                `INSERT INTO Customization (
                     iceLevel,
                     sugarLevel,
                     drinkSize,
                     extraTopping
                 )
                 VALUES (
                     :iceLevel,
                     :sugarLevel,
                     :drinkSize,
                     :extraTopping
                 )`,
                { iceLevel, sugarLevel, drinkSize, extraTopping },
            );
        }

        const result = await connection.execute(
            `INSERT INTO PostedReview (
                 reviewID,
                 rating,
                 reviewComment,
                 price,
                 post_email,
                 postDate,
                 drinkID,
                 iceLevel,
                 sugarLevel,
                 drinkSize,
                 extraTopping
             )
             VALUES (
                 (SELECT NVL(MAX(reviewID), 0) + 1
                  FROM PostedReview),
                 :rating,
                 :reviewComment,
                 :price,
                 :post_email,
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
                post_email,
                drinkID,
                iceLevel,
                sugarLevel,
                drinkSize,
                extraTopping,
            },
            { autoCommit: true },
        );

        return result.rowsAffected > 0;
    }).catch((err) => {
        console.log('insertReview error:', err);
        return false;
    });
}

// projection / distinct for shop list
async function getAllShops() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT DISTINCT shopName
             FROM Drink
             ORDER BY shopName`,
        );
        return result.rows;
    }).catch((err) => {
        console.log('getAllShops error:', err);
        return [];
    });
}

// projection with selection on shopName
async function getDrinksForShop(shopName) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT drinkName
             FROM Drink
             WHERE shopName = :shopName
             ORDER BY drinkName`,
            { shopName },
        );
        return result.rows;
    }).catch((err) => {
        console.log('getDrinksForShop error:', err);
        return [];
    });
}

// selection with and filters on rating, shopName, drinkName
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
                c.email     AS post_email,
                c.nickname,
                d.drinkName,
                d.shopName
            FROM PostedReview pr
            JOIN Drink d
              ON pr.drinkID = d.drinkID
            JOIN Customer c
              ON pr.post_email = c.email
            WHERE (:rating   IS NULL OR pr.rating = :rating)
              AND (:shopName IS NULL OR UPPER(d.shopName)  LIKE UPPER(:shopName))
              AND (:drinkName IS NULL OR UPPER(d.drinkName) LIKE UPPER(:drinkName))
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
    }).catch((err) => {
        console.log('searchReviews error:', err);
        return [];
    });
}

// aggregation with group by and having: shops with avg rating >= 4
async function getTopShops() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT d.shopName        AS shopName,
                    AVG(pr.rating)    AS avgRating,
                    COUNT(*)          AS numReviews
             FROM PostedReview pr
             JOIN Drink d
               ON pr.drinkID = d.drinkID
             GROUP BY d.shopName
             HAVING AVG(pr.rating) >= 4.0
             ORDER BY avgRating  DESC,
                      numReviews DESC,
                      d.shopName`,
            {},
            { outFormat: oracledb.OUT_FORMAT_OBJECT },
        );
        return result.rows;
    }).catch((err) => {
        console.log('getTopShops error:', err);
        return [];
    });
}

// aggregation with group by: reaction counts per review and emoji
async function getReactionCounts() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT reviewID,
                    emoji,
                    COUNT(*) AS numReactions
             FROM MadeReaction
             GROUP BY reviewID, emoji
             ORDER BY reviewID, emoji`,
            {},
            { outFormat: oracledb.OUT_FORMAT_OBJECT },
        );
        return result.rows;
    }).catch((err) => {
        console.log('getReactionCounts error:', err);
        return [];
    });
}

// insert into MadeReaction; one reaction per user per review, reactionID generated
async function addReaction({ reviewID, email, emoji }) {
    return await withOracleDB(async (connection) => {
        const checkSql = `
            SELECT 1
            FROM   MadeReaction
            WHERE  reviewID    = :reviewID
              AND  react_email = :email
        `;
        const check = await connection.execute(
            checkSql,
            { reviewID, email },
        );

        if (check.rows && check.rows.length > 0) {
            return { success: false, alreadyReacted: true };
        }

        const insertSql = `
            INSERT INTO MadeReaction (
                reviewID,
                reactionID,
                react_email,
                emoji
            )
            VALUES (
                :reviewID,
                (SELECT NVL(MAX(reactionID), 0) + 1
                 FROM   MadeReaction),
                :email,
                :emoji
            )
        `;
        await connection.execute(
            insertSql,
            { reviewID, email, emoji },
            { autoCommit: true },
        );

        return { success: true, alreadyReacted: false };
    }).catch((err) => {
        console.log('addReaction error:', err);
        return { success: false, alreadyReacted: false };
    });
}

// delete from MadeReaction for a given user and review
async function clearReaction({ reviewID, email }) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `DELETE FROM MadeReaction
             WHERE reviewID    = :reviewID
               AND react_email = :email`,
            { reviewID, email },
            { autoCommit: true },
        );
        return { success: result.rowsAffected > 0 };
    }).catch((err) => {
        console.log('clearReaction error:', err);
        return { success: false };
    });
}

module.exports = {
    insertReview,
    searchReviews,
    getAllShops,
    getDrinksForShop,
    getTopShops,
    getReactionCounts,
    addReaction,
    clearReaction,
};