const express = require('express');
const router = express.Router();
const shopsService = require('./shopsService');

//all shops
router.get('/', async (req, res) => {
  const shops = await shopsService.getAllShops();
  res.json(shops);
});

// shops detail
router.get('/:shopName', async (req, res) => {
  const shop = await shopsService.getShopByName(req.params.shopName);
  if (!shop) return res.json({ success: false, message: "Shop not found" });
  res.json(shop);
});

// add shop
router.post('/', async (req, res) => {
  const { shopName, location, description } = req.body;

  // not login
  if (!req.session.user) {
    return res.json({ success: false, message: "Please login first." });
  }

  const user = req.session.user;

  // Customer has no verified
  if (!("VERIFIED" in user)) {
    return res.json({ success: false, message: "Only shop owners can add shops." });
  }

  // ShopOwner but not verified
  if (user.VERIFIED !== 'Y') {
    return res.json({ success: false, message: "Account not verified to add shops." });
  }

  // Duplicate shopName
  if (await shopsService.shopNameExists(shopName)) {
    return res.json({ success: false, message: "Shop name already exists." });
  }

  try {
    await shopsService.insertShop(shopName, location, description);
    res.json({ success: true, message: "Shop created successfully." });
  } catch (err) {
    console.error(err);
    res.json({ success: false, message: "Failed to create shop." });
  }
});

// remove shop
router.delete('/:shopName', async (req, res) => {
  const shopName = req.params.shopName;

  // must login
  if (!req.session.user) {
    return res.json({ success: false, message: "Please login first." });
  }

  const user = req.session.user;

  // Customer cannot delete
  if (!("VERIFIED" in user)) {
    return res.json({ success: false, message: "Only shop owners can delete shops." });
  }

  // ShopOwner not verified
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
