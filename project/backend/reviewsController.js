const express = require('express');
const router = express.Router();
const reviewsService = require('./reviewsService');

// ---------- helper: requireLogin ----------

function requireLogin(req, res, next) {
    if (req.session && req.session.user) {
        return next();
    }
    return res.status(401).json({
        success: false,
        message: 'You must be logged in to post a review.',
    });
}

// ---------- insert review ----------

router.post('/reviews/insert', requireLogin, async (req, res) => {
    try {
        const user = req.session.user;

        const post_email = user.EMAIL || user.email;

        const shopName = req.body.shopName;
        const drinkName = req.body.drinkName;

        const rating = req.body.rating !== undefined
            ? Number(req.body.rating)
            : null;

        const reviewComment =
            req.body.reviewComment ||
            req.body.reviewText ||
            '';

        const price = req.body.price !== undefined
            ? Number(req.body.price)
            : undefined;

        // NEW: customization fields from frontend
        const iceLevel = req.body.iceLevel !== undefined
            ? Number(req.body.iceLevel)
            : undefined;

        const sugarLevel = req.body.sugarLevel !== undefined
            ? Number(req.body.sugarLevel)
            : undefined;

        const drinkSize = req.body.drinkSize || req.body.size;
        const extraTopping = req.body.extraTopping || req.body.topping;

        const ok = await reviewsService.insertReview({
            shopName,
            drinkName,
            rating,
            reviewComment,
            price,
            post_email,
            iceLevel,
            sugarLevel,
            drinkSize,
            extraTopping,
        });

        if (ok) {
            res.json({ success: true });
        } else {
            res.status(500).json({ success: false });
        }
    } catch (err) {
        console.error('Error in /reviews/insert:', err);
        res.status(500).json({ success: false });
    }
});

// ---------- GET /reviews/search for filters ----------

router.get('/reviews/search', async (req, res) => {
    try {
        const rawRating = req.query.rating;
        let rating = null;

        if (rawRating !== undefined && rawRating !== '') {
            const parsed = Number(rawRating);
            if (Number.isInteger(parsed)) {
                rating = parsed;
            }
        }

        const shopName = req.query.shopName || '';
        const drinkName = req.query.drinkName || '';

        const data = await reviewsService.searchReviews({ rating, shopName, drinkName });
        res.json(data);
    } catch (err) {
        console.error('Error in /reviews/search:', err);
        res.status(500).json({ error: 'Failed to load reviews' });
    }
});

// ---------- GET /reviews/shops -> list of shop names ----------

router.get('/reviews/shops', async (req, res) => {
    try {
        const rows = await reviewsService.getAllShops();
        // rows is like [ [ 'Chatime' ], [ 'Gong Cha' ], ... ]
        const shops = rows.map(r => r[0]);
        res.json(shops);
    } catch (err) {
        console.error('Error in /reviews/shops:', err);
        res.status(500).json({ error: 'Failed to load shops' });
    }
});

// ---------- GET /reviews/drinks?shopName=... -> drinks for that shop ----------

router.get('/reviews/drinks', async (req, res) => {
    try {
        const shopName = req.query.shopName;
        if (!shopName) {
            return res.status(400).json({ error: 'shopName query param is required' });
        }

        const rows = await reviewsService.getDrinksForShop(shopName);
        // rows is like [ [ 'Pearl Milk Tea' ], [ 'Oolong Milk Tea' ], ... ]
        const drinks = rows.map(r => r[0]);
        res.json(drinks);
    } catch (err) {
        console.error('Error in /reviews/drinks:', err);
        res.status(500).json({ error: 'Failed to load drinks' });
    }
});

// ---------- GET /reviews/top-shops ----------
//
// Returns shops whose AVG(rating) >= 4.0

router.get('/reviews/top-shops', async (req, res) => {
    try {
        const rows = await reviewsService.getTopShops();
        res.json(rows);
    } catch (err) {
        console.error('Error in /reviews/top-shops:', err);
        res.status(500).json({ error: 'Failed to load top shops' });
    }
});



module.exports = router;
