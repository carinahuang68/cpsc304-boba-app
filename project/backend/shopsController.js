const express = require('express');
const router = express.Router();
const shopsService = require('./shopsService');


//delete
router.post('/shops/delete', async (req, res) => {
  try {
    const { shopName } = req.body;
    const result = await shopsService.deleteShop(shopName);
    res.json(result);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: 'delete failed' });
  }
});


// update
router.post('/shops/drink/update', async (req, res) => {
  try {
    const result = await shopsService.updateDrink(req.body);
    res.json(result);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: 'update failed' });
  }
});


//projection
router.post('/shops/drink/projection', async (req, res) => {
  try {
    const { columns } = req.body;
    const result = await shopsService.projectionDrinks(columns);
    res.json({ drinks: result });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: 'projection failed' });
  }
});


//shop detail
router.get('/shops/detail/:shopName', async (req, res) => {
  try {
    const { shopName } = req.params;
    const conn = await require('./db')();
    const shop = await conn.execute(
      `SELECT * FROM Shop WHERE shopName = :s`,
      { s: shopName }
    );
    const drinks = await conn.execute(
      `SELECT * FROM Drink WHERE shopName = :s`,
      { s: shopName }
    );
    res.json({
      shop: shop.rows[0] || null,
      drinks: drinks.rows || []
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({ error: "shop detail fetch failed" });
  }
});


module.exports = router;
