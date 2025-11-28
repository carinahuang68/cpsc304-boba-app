const express = require('express');
const router = express.Router();
const shopsService = require('./shopsService');

// GET all shops
router.get('/shops', async (req, res) => {
  const shops = await shopsService.getAllShops();
  res.json(shops);
});

// GET single shop detail
router.get('/shops/:shopName', async (req, res) => {
  const shop = await shopsService.getShopByName(req.params.shopName);
  if (!shop) return res.json({ success: false, message: "Shop not found" });
  res.json(shop);
});

// POST add shop
router.post('/shops', async (req, res) => {
  const { shopName, location, description } = req.body; // location = address

  if (!req.session.user) {
    return res.json({ success: false, message: "Please login first." });
  }

  const user = req.session.user;

  if (!("VERIFIED" in user)) {
    return res.json({ success: false, message: "Only shop owners can add shops." });
  }

  if (user.VERIFIED !== 'Y') {
    return res.json({ success: false, message: "Account not verified to add shops." });
  }

  if (await shopsService.shopNameExists(shopName)) {
    return res.json({ success: false, message: "Shop name already exists." });
  }

  try {
    await shopsService.insertShop(shopName, description);
    await shopsService.insertLocation(shopName, location);
    res.json({ success: true, message: "Shop created successfully." });
  } catch (err) {
    console.error(err);
    res.json({ success: false, message: "Failed to create shop." });
  }
});

// DELETE shop
router.delete('/shops/:shopName', async (req, res) => {
  const shopName = req.params.shopName;

  if (!req.session.user) {
    return res.json({ success: false, message: "Please login first." });
  }

  const user = req.session.user;

  if (!("VERIFIED" in user)) {
    return res.json({ success: false, message: "Only shop owners can delete shops." });
  }

  if (user.VERIFIED !== 'Y') {
    return res.json({ success: false, message: "Account not verified to delete shops." });
  }

  try {
    await shopsService.deleteShopWithDrinks(shopName);
    res.json({ success: true, message: "Shop deleted successfully." });
  } catch (err) {
    console.error(err);
    res.json({ success: false, message: "Failed to delete shop." });
  }
});

module.exports = router;
