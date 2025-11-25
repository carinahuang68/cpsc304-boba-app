// backend/reviewsController.js
const express = require('express');
const router = express.Router();
const reviewsService = require('./reviewsService');

// ---------- INSERT REVIEW ----------

router.post('/reviews/insert', async (req, res) => {
  try {
    const ok = await reviewsService.insertReview(req.body);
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

module.exports = router;
