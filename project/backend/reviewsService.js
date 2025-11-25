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

// ---------- FLEXIBLE SELECTION (used by simple + advanced) ----------

/**
 * filters: array of objects like
 *   { field: 'rating'|'shopName'|'drinkName'|'post_email',
 *     operator: '='|'<'|'<='|'>'|'>='|'LIKE',
 *     logic: 'AND'|'OR',
 *     value: any }
 */
async function searchReviews(filters = []) {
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

        const fieldMap = {
            rating: 'pr.rating',
            shopName: 'd.shopName',
            drinkName: 'd.drinkName',
            post_email: 'c.email'
        };

        filters.forEach((f, i) => {
            const col = fieldMap[f.field];
            if (!col) return; // ignore unknown fields

            const bindName = `v${i}`;
            const logic = (i === 0) ? 'AND' : (f.logic === 'OR' ? 'OR' : 'AND');

            let op = '=';
            switch ((f.operator || '=').toUpperCase()) {
                case '=': op = '='; break;
                case '>': op = '>'; break;
                case '<': op = '<'; break;
                case '>=': op = '>='; break;
                case '<=': op = '<='; break;
                case 'LIKE':
                case 'CONTAINS':
                    op = 'LIKE';
                    break;
                default:
                    op = '=';
            }

            // Case-insensitive for text fields (shopName, drinkName)
            if (f.field === 'shopName' || f.field === 'drinkName') {
                if (op === 'LIKE') {
                    sql += ` ${logic} UPPER(${col}) LIKE UPPER(:${bindName})`;
                    binds[bindName] = `%${f.value}%`;
                } else {
                    sql += ` ${logic} UPPER(${col}) = UPPER(:${bindName})`;
                    binds[bindName] = f.value;
                }
            } else {
                // Numeric / other fields (e.g., rating) stay normal
                sql += ` ${logic} ${col} ${op} :${bindName}`;
                binds[bindName] = f.value;
            }
        });

        sql += `
      ORDER BY pr.postDate DESC
      FETCH NEXT 10 ROWS ONLY
    `;

        const result = await connection.execute(sql, binds, {
            outFormat: oracledb.OUT_FORMAT_OBJECT
        });

        console.log('DEBUG: searchReviews filters=', filters, 'rows=', result.rows.length);
        return result.rows;
    }).catch(err => {
        console.error('searchReviews error:', err);
        return [];
    });
}

module.exports = { insertReview, searchReviews };
