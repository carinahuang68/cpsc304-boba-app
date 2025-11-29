const express = require('express');
const router = express.Router();
const drinksService = require('./drinksService');

// drinks for projection
router.get('/shops/:shopName/drinks', async (req, res) => {
  const shopName = req.params.shopName;
  const cols = req.query.cols;

  try {
    const drinks = await drinksService.getDrinks(shopName, cols);
    res.json(drinks);
  } catch (err) {
    console.error(err);
    res.json([]);
  }
});

// one drink for editing
router.get('/shops/:shopName/drinks/:drinkName', async (req, res) => {
  const { shopName, drinkName } = req.params;
  const drink = await drinksService.getDrink(shopName, drinkName);
  if (!drink) return res.json({ success: false, message: "Drink not found" });
  res.json(drink);
});

// add drink
router.post('/shops/:shopName/drinks', async (req, res) => {
  const { shopName } = req.params;
  const { drinkName, base, topping } = req.body;

  if (!req.session.user) return res.json({ success: false, message: "Please login first." });

  const user = req.session.user;
  if (!("VERIFIED" in user)) return res.json({ success: false, message: "Only shop owners can add drinks." });
  if (user.VERIFIED !== 'Y') return res.json({ success: false, message: "Account not verified to add drinks." });
  if (user.SHOPNAME !== shopName) return res.json({ success: false, message: "Not authorized to add drink to this shop." });

  if (await drinksService.drinkExists(shopName, drinkName))
    return res.json({ success: false, message: "Drink already exists." });

  try {
    await drinksService.insertDrink(shopName, drinkName, base, topping);
    res.json({ success: true, message: "Drink added successfully." });
  } catch (err) {
    console.error(err);
    res.json({ success: false, message: "Failed to add drink." });
  }
});

// update drink
router.put('/shops/:shopName/drinks/:drinkName', async (req, res) => {
  const { shopName, drinkName } = req.params;
  const { base, topping } = req.body;

  if (!req.session.user) return res.json({ success: false, message: "Please login first." });

  const user = req.session.user;
  if (!("VERIFIED" in user)) return res.json({ success: false, message: "Only shop owners can update drinks." });
  if (user.VERIFIED !== 'Y') return res.json({ success: false, message: "Account not verified to update drinks." });

  try {
    await drinksService.updateDrink(shopName, drinkName, base, topping);
    res.json({ success: true, message: "Drink updated successfully." });
  } catch (err) {
    console.error(err);
    res.json({ success: false, message: "Failed to update drink." });
  }
});

// delete
router.delete('/shops/:shopName/drinks/:drinkName', async (req, res) => {
  const { shopName, drinkName } = req.params;

  if (!req.session.user) return res.json({ success: false, message: "Please login first." });

  const user = req.session.user;
  if (!("VERIFIED" in user)) return res.json({ success: false, message: "Only shop owners can delete drinks." });
  if (user.VERIFIED !== 'Y') return res.json({ success: false, message: "Account not verified to delete drinks." });

  try {
    await drinksService.deleteDrink(shopName, drinkName);
    res.json({ success: true, message: "Drink deleted successfully." });
  } catch (err) {
    console.error(err);
    res.json({ success: false, message: "Failed to delete drink." });
  }
});

module.exports = router;
