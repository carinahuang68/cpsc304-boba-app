const express = require('express');
const router = express.Router();
const reviewsService = require('./reviewsService');

// require a logged-in user for posting reviews
function requireLogin(req, res, next) {
    if (req.session && req.session.user) {
        return next();
    }
    return res.status(401).json({
        success: false,
        message: 'you must be logged in to post a review',
    });
}

// insert (post) a new review
router.post('/reviews/insert', requireLogin, async (req, res) => {
    try {
        const user = req.session.user;
        const post_email = user.EMAIL || user.email;

        const shopName = req.body.shopName;
        const drinkName = req.body.drinkName;

        const rating =
            req.body.rating !== undefined ? Number(req.body.rating) : null;

        const reviewComment =
            req.body.reviewComment ||
            req.body.reviewText ||
            '';

        const price =
            req.body.price !== undefined ? Number(req.body.price) : undefined;

        const iceLevel =
            req.body.iceLevel !== undefined ? Number(req.body.iceLevel) : undefined;

        const sugarLevel =
            req.body.sugarLevel !== undefined ? Number(req.body.sugarLevel) : undefined;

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

// selection with simple filters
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

        const data = await reviewsService.searchReviews({
            rating,
            shopName,
            drinkName,
        });
        res.json(data);
    } catch (err) {
        console.error('Error in /reviews/search:', err);
        res.status(500).json({ error: 'failed to load reviews' });
    }
});

// distinct shop names for dropdown
router.get('/reviews/shops', async (req, res) => {
    try {
        const rows = await reviewsService.getAllShops();
        const shops = rows.map((r) => r[0]);
        res.json(shops);
    } catch (err) {
        console.error('Error in /reviews/shops:', err);
        res.status(500).json({ error: 'failed to load shops' });
    }
});

// drinks for a given shop
router.get('/reviews/drinks', async (req, res) => {
    try {
        const shopName = req.query.shopName;
        if (!shopName) {
            return res
                .status(400)
                .json({ error: 'shopName query param is required' });
        }

        const rows = await reviewsService.getDrinksForShop(shopName);
        const drinks = rows.map((r) => r[0]);
        res.json(drinks);
    } catch (err) {
        console.error('Error in /reviews/drinks:', err);
        res.status(500).json({ error: 'failed to load drinks' });
    }
});

// aggregation with having: top shops by average rating
router.get('/reviews/top-shops', async (req, res) => {
    try {
        const rows = await reviewsService.getTopShops();
        res.json(rows);
    } catch (err) {
        console.error('Error in /reviews/top-shops:', err);
        res.status(500).json({ error: 'failed to load top shops' });
    }
});

// aggregation with group by: reaction counts per review
router.get('/reactions/summary', async (req, res) => {
    try {
        const rows = await reviewsService.getReactionCounts();
        res.json(rows);
    } catch (err) {
        console.error('Error in /reactions/summary:', err);
        res.status(500).json({ error: 'failed to load reaction summary' });
    }
});

// add chosen reaction for current user
router.post('/reactions/add', requireLogin, async (req, res) => {
    try {
        const { reviewID, emoji } = req.body;

        const user = req.session.user;
        const email = user.EMAIL || user.email;

        const result = await reviewsService.addReaction({
            reviewID,
            email,
            emoji,
        });

        res.json(result);
    } catch (err) {
        console.error('Error in /reactions/add:', err);
        res.status(500).json({
            success: false,
            error: 'failed to add reaction',
        });
    }
});

// clear current user's reaction on a review
router.post('/reactions/clear', requireLogin, async (req, res) => {
    try {
        const { reviewID } = req.body;

        const user = req.session.user;
        const email = user.EMAIL || user.email;

        const result = await reviewsService.clearReaction({
            reviewID,
            email,
        });
        res.json(result);
    } catch (err) {
        console.error('Error in /reactions/clear:', err);
        res.status(500).json({
            success: false,
            error: 'failed to clear reaction',
        });
    }
});

module.exports = router;