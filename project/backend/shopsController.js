const express = require('express');
const router = express.Router();
const shopsService = require('./shopsService');

//get shops
router.get('/', async (req, res) => {
  const shops = await shopsService.getAllShops();
  res.json(shops);
});

// get shopName
router.get('/:shopName', async (req, res) => {
  const shop = await shopsService.getShopByName(req.params.shopName);
  if (!shop) return res.json({ success: false, message: "Shop not found" });
  res.json(shop);
});

// post shops
router.post('/', async (req, res) => {
  const { shopName, location, description } = req.body;

  //not login in
  if (!req.session.user) {
    return res.json({ success: false, message: "Please login first." });
  }

  const user = req.session.user;

  //Customer
  if (!("VERIFIED" in user)) {
    return res.json({ success: false, message: "Only shop owners can add shops." });
  }

  // No verified shopowner
  if (user.VERIFIED !== 'Y') {
    return res.json({ success: false, message: "Account not verified for adding shop." });
  }

  //shopname duplicate or not
  if (await shopsService.shopNameExists(shopName)) {
    return res.json({ success: false, message: "Shop name already exists." });
  }

  //add shops
  try {
    await shopsService.insertShop(shopName, location, description);
    res.json({ success: true, message: "Shop created successfully." });
  } catch (err) {
    console.error(err);
    res.json({ success: false, message: "Failed to create shop." });
  }
});

module.exports = router;
