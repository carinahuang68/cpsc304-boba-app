const express = require('express');
const usersService = require('./usersService');

const router = express.Router();

router.post('/login-user', async (req, res) => {
    const { email, isCustomer } = req.body;
    if (isCustomer) {
        const user = await usersService.loginCustomer(email);
    } else {
        const user = await usersService.loginShopOwner(email);
    }
    if (user) {
        req.session.user = user;
        res.json({success: true, message: "Logged in!", user});
    } else {
        res.status(500).json({success: false});
    }
})

module.exports = router;