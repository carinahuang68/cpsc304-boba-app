const express = require('express');
const router = express.Router();
const reviewsService = require('./reviewsService');

router.post('/reviews/insert', async (req, res) => {
    const result = await reviewsService.insertReview(req.body);
    if (result) res.json({ success: true });
    else res.status(500).json({ success: false });
});

router.get('/reviews/search', async (req, res) => {
    const filters = {
        shopName: req.query.shopName,
        rating: req.query.rating ? parseInt(req.query.rating) : null,
        time: req.query.time,
        offset: parseInt(req.query.offset) || 0,
        limit: parseInt(req.query.limit) || 10
    };
    const data = await reviewsService.searchReviews(filters);
    res.json(data);
});

module.exports = router;
