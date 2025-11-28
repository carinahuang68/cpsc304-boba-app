const express = require('express');
const router = express.Router();
const drinksService = require('./drinksService');

// drinks for projection
router.get('/:shopName/drinks', async (req, res) => {
  const shopName = req.params.shopName;
  const cols = req.query.cols; // array from checkboxes

  try {
    const drinks = await drinksService.getDrinks(shopName, cols);
    res.json(drinks);
  } catch (err) {
    console.error(err);
    res.json([]);
  }
});

// edit for one drink
router.get('/:shopName/drinks/:drinkName', async (req, res) => {
  const { shopName, drinkName } = req.params;
  const drink = await drinksService.getDrink(shopName, drinkName);
  if (!drink) return res.json({ success: false, message: "Drink not found" });
  res.json(drink);
});

// Add drink
router.post('/:shopName/drinks', async (req, res) => {
  const { shopName } = req.params;
  const { drinkName, base, topping } = req.body;

  // login
  if (!req.session.user) {
    return res.json({ success: false, message: "Please login first." });
  }

  const user = req.session.user;

  // Customer
  if (!("VERIFIED" in user)) {
    return res.json({ success: false, message: "Only shop owners can add drinks." });
  }

  // ShopOwner not verified
  if (user.VERIFIED !== 'Y') {
    return res.json({ success: false, message: "Account not verified to add drinks." });
  }

  // Duplicate drink
  if (await drinksService.drinkExists(shopName, drinkName)) {
    return res.json({ success: false, message: "Drink already exists." });
  }

  try {
    await drinksService.insertDrink(shopName, drinkName, base, topping);
    res.json({ success: true, message: "Drink added successfully." });
  } catch (err) {
    console.error(err);
    res.json({ success: false, message: "Failed to add drink." });
  }
});

// Update drink
router.put('/:shopName/drinks/:drinkName', async (req, res) => {
  const { shopName, drinkName } = req.params;
  const { base, topping } = req.body;

  if (!req.session.user) {
    return res.json({ success: false, message: "Please login first." });
  }

  const user = req.session.user;

  if (!("VERIFIED" in user)) {
    return res.json({ success: false, message: "Only shop owners can update drinks." });
  }

  if (user.VERIFIED !== 'Y') {
    return res.json({ success: false, message: "Account not verified to update drinks." });
  }

  try {
    await drinksService.updateDrink(shopName, drinkName, base, topping);
    res.json({ success: true, message: "Drink updated successfully." });
  } catch (err) {
    console.error(err);
    res.json({ success: false, message: "Failed to update drink." });
  }
});

// Delete drink
router.delete('/:shopName/drinks/:drinkName', async (req, res) => {
  const { shopName, drinkName } = req.params;

  if (!req.session.user) {
    return res.json({ success: false, message: "Please login first." });
  }

  const user = req.session.user;

  if (!("VERIFIED" in user)) {
    return res.json({ success: false, message: "Only shop owners can delete drinks." });
  }

  if (user.VERIFIED !== 'Y') {
    return res.json({ success: false, message: "Account not verified to delete drinks." });
  }

  try {
    await drinksService.deleteDrink(shopName, drinkName);
    res.json({ success: true, message: "Drink deleted successfully." });
  } catch (err) {
    console.error(err);
    res.json({ success: false, message: "Failed to delete drink." });
  }
});

module.exports = router;
