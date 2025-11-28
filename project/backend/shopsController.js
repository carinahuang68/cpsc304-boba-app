const express = require('express');
const router = express.Router();
const shopsService = require('./shopsService');

// all shops
router.get('/shops', async (req, res) => {
  const shops = await shopsService.getAllShops();
  res.json(shops);
});

// shop detail
router.get('/shops/:shopName', async (req, res) => {
  const shop = await shopsService.getShopByName(req.params.shopName);
  if (!shop) return res.json({ success: false, message: "Shop not found" });
  res.json(shop);
});

// add shop
router.post('/shops', async (req, res) => {
  const { shopName, location, description } = req.body;

  if (!req.session.user) return res.json({ success: false, message: "Please login first." });
  if (!("VERIFIED" in req.session.user)) return res.json({ success: false, message: "Only shop owners can add shops." });
  if (req.session.user.VERIFIED !== 'Y') return res.json({ success: false, message: "Account not verified." });
  if (await shopsService.shopNameExists(shopName)) return res.json({ success: false, message: "Shop name already exists." });

  try {
    await shopsService.insertShop(shopName, location, description);
    res.json({ success: true, message: "Shop created successfully." });
  } catch (err) {
    console.error(err);
    res.json({ success: false, message: "Failed to create shop." });
  }
});

// delete
router.delete('/shops/:shopName', async (req, res) => {
  const { shopName } = req.params;

  if (!req.session.user) return res.json({ success: false, message: "Please login first." });
  if (!("VERIFIED" in req.session.user)) return res.json({ success: false, message: "Only shop owners can delete shops." });
  if (req.session.user.VERIFIED !== 'Y') return res.json({ success: false, message: "Account not verified." });

  try {
    await shopsService.deleteShopWithDrinks(shopName);
    res.json({ success: true, message: "Shop deleted successfully." });
  } catch (err) {
    console.error(err);
    res.json({ success: false, message: "Failed to delete shop." });
  }
});

module.exports = router;
