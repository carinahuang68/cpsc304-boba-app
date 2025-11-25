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

// ---------- SIMPLE RATING FILTER (GET) ----------

router.get('/reviews/search', async (req, res) => {
  try {
    const raw = req.query.rating;
    let ratingFilter = null;

    if (raw !== undefined && raw !== '') {
      const parsed = Number(raw);
      if (Number.isInteger(parsed)) {
        ratingFilter = parsed;
      }
    }

    const filters = [];
    if (ratingFilter !== null) {
      filters.push({
        field: 'rating',
        operator: '=',
        logic: 'AND',
        value: ratingFilter
      });
    }

    console.log('DEBUG: /reviews/search filters=', filters);

    const data = await reviewsService.searchReviews(filters);
    res.json(data);
  } catch (err) {
    console.error('Error in /reviews/search:', err);
    res.status(500).json({ error: 'Failed to load reviews' });
  }
});

// ---------- ADVANCED SELECTION (POST) ----------

router.post('/reviews/selection', async (req, res) => {
  try {
    const filters = Array.isArray(req.body.filters) ? req.body.filters : [];
    console.log('DEBUG: /reviews/selection filters=', filters);

    const data = await reviewsService.searchReviews(filters);
    res.json(data);
  } catch (err) {
    console.error('Error in /reviews/selection:', err);
    res.status(500).json({ error: 'Failed to run selection' });
  }
});

module.exports = router;
