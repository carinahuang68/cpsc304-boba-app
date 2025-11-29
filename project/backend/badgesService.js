const { withOracleDB } = require('./db');
const oracledb = require('oracledb');

// JOIN
async function fetchEarnedBadges(email) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT b.bname, b.criteria 
             FROM Earn e JOIN Badge b On b.bname = e.bname 
             WHERE e.email=:email`,
            [email],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );
        return result.rows;
    }).catch(() => {
        return false;
    });
}

async function fetchEarnedBadgesByNickname(nickname) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT b.bname
             FROM Earn e JOIN Badge b ON b.bname = e.bname JOIN Customer c ON e.email = c.email
             WHERE c.nickname=:nickname`,
            [nickname],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );
        const bnames = result.rows.map(row => row.BNAME);
        return bnames;
    }).catch(err => {
        console.log(err);
        return false;
    });
}

async function updateEarnTable(bname, emails) {
    return await withOracleDB(async (connection) => {
        const earns = []
        for (const email of emails) {
            try {
                await connection.execute(
                    `INSERT INTO Earn VALUES (:email, :bname)`,
                    { email, bname },
                    { autoCommit: true }
                );
                console.log("email: " + email);
                console.log('bname' + bname);
                earns.push({email, bname});
            } catch (e) {
                console.log('Error inserting:', e.message);
            }
        }
        return earns;
    }).catch(() => {
        return false;
    });
}

async function updateEarnAndGetNicknames(bname, res) {
    const emails = res.rows.map(row => row.EMAIL);
    const earns = await updateEarnTable(bname, emails);
    const nicknames = res.rows.map(row => row.NICKNAME);
    console.log(nicknames);
    return {nicknames, earns}; 
}

async function fetchReviewersAndUpdateEarn() {
    return await withOracleDB(async (connection) => {
        const res = await connection.execute(
            `SELECT DISTINCT c.email, c.nickname
             FROM PostedReview pr JOIN Customer c On pr.post_email = c.email`,
             {},
             { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );
        console.log("Reviewers: " + res);
        return await updateEarnAndGetNicknames('Reviewer Lv1', res);
    }).catch(() => {
        return false;
    });
}


// DIVISION
async function fetchTopReactorsAndUpdateEarn() {
    return await withOracleDB(async (connection) => {
        const res = await connection.execute(
            `SELECT c.nickname, c.email
             FROM Customer c
             WHERE NOT EXISTS
                 ((SELECT reviewID
                 FROM PostedReview)
                 MINUS
                 (SELECT reviewID
                 FROM MadeReaction mr
                 WHERE mr.react_email = c.email))`,
            {},
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );
        console.log("Reactors: " + res);
        return await updateEarnAndGetNicknames('Top Reactor', res);
    }).catch(() => {
        return false;
    });
}

// NESTED AGGREGATION with GROUP BY
async function fetchTopAchieversAndUpdateEarn() {
    return await withOracleDB(async (connection) => {
        const res = await connection.execute(
            `SELECT c.nickname, c.email
            FROM Earn e JOIN Customer c On e.email = c.email
            GROUP BY c.email, c.nickname
            HAVING COUNT(*) >= All(SELECT COUNT(*)
                            FROM Earn
                            WHERE bname <> 'Top Achiever'
                            GROUP BY email)`,
            {},
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );
        console.log("Achievers: " + res.rows);
        return await updateEarnAndGetNicknames('Top Achiever', res);
    }).catch(() => {
        return false;
    });
}

module.exports = {
    fetchEarnedBadges,
    fetchEarnedBadgesByNickname,
    fetchReviewersAndUpdateEarn,
    fetchTopReactorsAndUpdateEarn,
    fetchTopAchieversAndUpdateEarn
}

